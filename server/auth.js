import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { db, seedCustomers, tx } from './db.js';
import { SPEECH_LOCALES } from '../shared/i18n.js';

const SESSION_DAYS = 30;
const COOKIE = 'bk_session';
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
// ponytail: in-memory login throttle, resets on restart; move to DB if running several instances
const fails = new Map();

const hashPin = (pin, salt) => scryptSync(pin, salt, 64).toString('hex');

export function validateRegistration({ phone, pin, shop_name, owner_name }) {
  if (!/^[6-9]\d{9}$/.test(phone || '')) return 'Enter a valid 10-digit mobile number';
  if (!/^\d{4,6}$/.test(pin || '')) return 'PIN must be 4 to 6 digits';
  if (!shop_name?.trim() || shop_name.trim().length > 60) return 'Shop name is required (max 60 characters)';
  if (!owner_name?.trim() || owner_name.trim().length > 60) return 'Owner name is required (max 60 characters)';
  return null;
}

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(p => p.trim().split('=')).filter(p => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
}

function startSession(res, shopId) {
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, shop_id, expires_at) VALUES (?, ?, ?)').run(token, shopId, Date.now() + SESSION_DAYS * 864e5);
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: SESSION_DAYS * 864e5,
  });
}

export const publicShop = s => ({ id: s.id, phone: s.phone, shop_name: s.shop_name, owner_name: s.owner_name, upi_id: s.upi_id, lang: s.lang, consent_done: !!s.consent_done });

export function requireAuth(req, res, next) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) {
    const row = db.prepare('SELECT s.* FROM sessions x JOIN shops s ON s.id = x.shop_id WHERE x.token = ? AND x.expires_at > ?').get(token, Date.now());
    if (row) {
      req.shop = row;
      req.token = token;
      return next();
    }
  }
  res.status(401).json({ error: 'Please log in' });
}

export const authRouter = Router();

authRouter.post('/register', (req, res) => {
  const body = req.body || {};
  const err = validateRegistration(body);
  if (err) return res.status(400).json({ error: err });
  if (body.upi_id && !/^[\w.-]{2,64}@[a-zA-Z]{2,32}$/.test(body.upi_id)) return res.status(400).json({ error: 'UPI ID looks wrong (example: name@okaxis)' });
  if (db.prepare('SELECT 1 FROM shops WHERE phone = ?').get(body.phone)) return res.status(409).json({ error: 'This number is already registered. Please log in.' });
  const salt = randomBytes(16).toString('hex');
  const shopId = tx(() => {
    const r = db.prepare('INSERT INTO shops (phone, pin_hash, salt, shop_name, owner_name, upi_id, lang) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(body.phone, hashPin(body.pin, salt), salt, body.shop_name.trim(), body.owner_name.trim(), body.upi_id || null, Object.hasOwn(SPEECH_LOCALES, body.lang) ? body.lang : 'hi');
    seedCustomers(r.lastInsertRowid);
    return Number(r.lastInsertRowid);
  });
  startSession(res, shopId);
  res.status(201).json({ shop: publicShop(db.prepare('SELECT * FROM shops WHERE id = ?').get(shopId)) });
});

authRouter.post('/login', (req, res) => {
  const { phone = '', pin = '' } = req.body || {};
  const f = fails.get(phone);
  if (f && f.count >= MAX_FAILS && Date.now() - f.at < LOCK_MS) return res.status(429).json({ error: 'Too many wrong PINs. Try again in 15 minutes.' });
  const shop = db.prepare('SELECT * FROM shops WHERE phone = ?').get(String(phone));
  const ok = shop && timingSafeEqual(Buffer.from(hashPin(String(pin), shop.salt), 'hex'), Buffer.from(shop.pin_hash, 'hex'));
  if (!ok) {
    fails.set(phone, { count: (f && Date.now() - f.at < LOCK_MS ? f.count : 0) + 1, at: Date.now() });
    return res.status(401).json({ error: 'Wrong mobile number or PIN' });
  }
  fails.delete(phone);
  startSession(res, shop.id);
  res.json({ shop: publicShop(shop) });
});

authRouter.post('/logout', requireAuth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(req.token);
  res.clearCookie(COOKIE);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ shop: publicShop(req.shop) }));

authRouter.patch('/me', requireAuth, (req, res) => {
  const { upi_id, lang, consent_done } = req.body || {};
  if (upi_id !== undefined && upi_id !== '' && !/^[\w.-]{2,64}@[a-zA-Z]{2,32}$/.test(upi_id)) return res.status(400).json({ error: 'UPI ID looks wrong' });
  db.prepare('UPDATE shops SET upi_id = COALESCE(?, upi_id), lang = COALESCE(?, lang), consent_done = COALESCE(?, consent_done) WHERE id = ?')
    .run(upi_id === undefined ? null : upi_id || null, lang ?? null, consent_done === undefined ? null : consent_done ? 1 : 0, req.shop.id);
  res.json({ shop: publicShop(db.prepare('SELECT * FROM shops WHERE id = ?').get(req.shop.id)) });
});
