import { Router } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { writeFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { db, CLIP_DIR } from './db.js';
import { requireAuth } from './auth.js';
import { parseUtterance } from '../shared/parse.js';
import { findCustomers } from '../shared/match.js';
import { REMINDER, RECEIPT, SPEECH_LOCALES, fill } from '../shared/i18n.js';
import { formatRupees } from '../shared/text.js';
import { esc, receiptText, receiptHTML } from '../shared/receipt.js';
import { geminiEnabled, understandAudio, translate } from './gemini.js';

export const api = Router();
api.use(requireAuth);

const MAX_CLIP_BYTES = 2 * 1024 * 1024;
const LANGS = new Set(['hi', 'en', 'mr', 'ta', 'te', 'bn', 'gu', 'kn', 'ml', 'pa', 'or']);
const rupees = paise => Math.round(Number(paise || 0)) / 100;
const toPaise = amount => Math.round(Number(amount) * 100);
const validAmount = a => Number.isFinite(Number(a)) && Number(a) > 0 && Number(a) <= 1e7;

const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });

function customerRow(c) {
  return { id: c.id, name: c.name, aliases: JSON.parse(c.aliases || '[]'), phone: c.phone, lang: c.lang, balance: rupees(c.balance_paise), last_at: c.last_at || null, entry_count: c.entry_count || 0 };
}

const CUSTOMERS_SQL = `
SELECT c.*,
  COALESCE(SUM(CASE WHEN e.undone_at IS NULL THEN CASE e.type WHEN 'udhaar' THEN e.amount_paise ELSE -e.amount_paise END END), 0) AS balance_paise,
  MAX(CASE WHEN e.undone_at IS NULL THEN e.created_at END) AS last_at,
  COUNT(CASE WHEN e.id IS NOT NULL AND e.undone_at IS NULL THEN 1 END) AS entry_count
FROM customers c LEFT JOIN entries e ON e.customer_id = c.id
WHERE c.shop_id = ?`;

const listCustomers = shopId => db.prepare(`${CUSTOMERS_SQL} GROUP BY c.id ORDER BY balance_paise DESC, c.name`).all(shopId).map(customerRow);
const getCustomer = (shopId, id) => {
  const c = db.prepare(`${CUSTOMERS_SQL} AND c.id = ? GROUP BY c.id`).get(shopId, Number(id));
  return c ? customerRow(c) : null;
};

function entryRow(e) {
  return { id: e.id, customer_id: e.customer_id, customer_name: e.customer_name, type: e.type, amount: rupees(e.amount_paise), items: e.items ? JSON.parse(e.items) : [], status: e.status, clip: e.clip_path ? `/api/clips/${e.clip_path}` : null, clip_sha256: e.clip_sha256, transcript: e.transcript, lang: e.lang, created_at: e.created_at };
}

/** Save a base64 audio clip for this shop; returns { file, sha256 } or throws. */
function saveClip(shopId, base64, mime) {
  if (!base64) return null;
  const buf = Buffer.from(String(base64), 'base64');
  if (!buf.length || buf.length > MAX_CLIP_BYTES) throw Object.assign(new Error('Audio clip too large or empty'), { status: 413 });
  const ext = /wav/.test(mime || '') ? 'wav' : /ogg/.test(mime || '') ? 'ogg' : 'webm';
  const file = `${shopId}-${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  writeFileSync(join(CLIP_DIR, file), buf);
  return { file, sha256: createHash('sha256').update(buf).digest('hex') };
}

// --- Customers ---------------------------------------------------------------

api.get('/customers', (req, res) => res.json({ customers: listCustomers(req.shop.id) }));

api.get('/customers/:id', (req, res) => {
  const c = getCustomer(req.shop.id, req.params.id);
  if (!c) return bad(res, 'Customer not found', 404);
  const entries = db.prepare(`SELECT e.*, c.name AS customer_name FROM entries e JOIN customers c ON c.id = e.customer_id
    WHERE e.shop_id = ? AND e.customer_id = ? AND e.undone_at IS NULL ORDER BY e.id DESC LIMIT 200`).all(req.shop.id, c.id).map(entryRow);
  res.json({ customer: c, entries });
});

api.post('/customers', (req, res) => {
  const { name, phone, lang, aliases } = req.body || {};
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  if (!clean || clean.length > 60) return bad(res, 'Customer name is required (max 60 characters)');
  if (phone && !/^[6-9]\d{9}$/.test(phone)) return bad(res, 'Phone must be a 10-digit mobile number');
  const al = Array.isArray(aliases) ? aliases.map(a => String(a).trim()).filter(Boolean).slice(0, 5) : [];
  const r = db.prepare('INSERT INTO customers (shop_id, name, aliases, phone, lang) VALUES (?, ?, ?, ?, ?)')
    .run(req.shop.id, clean, JSON.stringify(al), phone || null, LANGS.has(lang) ? lang : req.shop.lang);
  res.status(201).json({ customer: getCustomer(req.shop.id, r.lastInsertRowid) });
});

api.patch('/customers/:id', (req, res) => {
  const c = getCustomer(req.shop.id, req.params.id);
  if (!c) return bad(res, 'Customer not found', 404);
  const { phone, lang, name } = req.body || {};
  if (phone && !/^[6-9]\d{9}$/.test(phone)) return bad(res, 'Phone must be a 10-digit mobile number');
  if (name !== undefined && (!String(name).trim() || String(name).length > 60)) return bad(res, 'Invalid name');
  db.prepare('UPDATE customers SET phone = COALESCE(?, phone), lang = COALESCE(?, lang), name = COALESCE(?, name) WHERE id = ? AND shop_id = ?')
    .run(phone || null, LANGS.has(lang) ? lang : null, name ? String(name).trim() : null, c.id, req.shop.id);
  res.json({ customer: getCustomer(req.shop.id, c.id) });
});

// --- Entries -----------------------------------------------------------------

api.get('/entries', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 10, 100);
  const rows = db.prepare(`SELECT e.*, c.name AS customer_name FROM entries e JOIN customers c ON c.id = e.customer_id
    WHERE e.shop_id = ? AND e.undone_at IS NULL ORDER BY e.id DESC LIMIT ?`).all(req.shop.id, limit);
  res.json({ entries: rows.map(entryRow) });
});

api.post('/entries', (req, res) => {
  const { customer_id, type, amount, items, status, transcript, lang, clip, clip_mime } = req.body || {};
  const c = getCustomer(req.shop.id, customer_id);
  if (!c) return bad(res, 'Customer not found', 404);
  if (!['udhaar', 'payment'].includes(type)) return bad(res, 'type must be udhaar or payment');
  if (!validAmount(amount)) return bad(res, 'Amount must be between ₹0.01 and ₹1,00,00,000');
  const st = ['both', 'shop_only', 'declined'].includes(status) ? status : 'shop_only';
  let saved;
  try {
    saved = saveClip(req.shop.id, clip, clip_mime);
  } catch (e) {
    return bad(res, e.message, e.status || 400);
  }
  const r = db.prepare(`INSERT INTO entries (shop_id, customer_id, type, amount_paise, items, status, clip_path, clip_sha256, transcript, lang)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    req.shop.id, c.id, type, toPaise(amount), JSON.stringify(Array.isArray(items) ? items.slice(0, 20).map(String) : []), st,
    saved?.file ?? null, saved?.sha256 ?? null, transcript ? String(transcript).slice(0, 500) : null, LANGS.has(lang) ? lang : null);
  const row = db.prepare('SELECT e.*, c.name AS customer_name FROM entries e JOIN customers c ON c.id = e.customer_id WHERE e.id = ?').get(r.lastInsertRowid);
  res.status(201).json({ entry: entryRow(row), customer: getCustomer(req.shop.id, c.id) });
});

api.get('/entries/last', (req, res) => {
  const row = db.prepare(`SELECT e.*, c.name AS customer_name FROM entries e JOIN customers c ON c.id = e.customer_id
    WHERE e.shop_id = ? AND e.undone_at IS NULL ORDER BY e.id DESC LIMIT 1`).get(req.shop.id);
  res.json({ entry: row ? entryRow(row) : null });
});

api.post('/entries/:id/undo', (req, res) => {
  const r = db.prepare("UPDATE entries SET undone_at = datetime('now') WHERE id = ? AND shop_id = ? AND undone_at IS NULL").run(Number(req.params.id), req.shop.id);
  if (!r.changes) return bad(res, 'Entry not found or already removed', 404);
  res.json({ ok: true });
});

// --- Summary -----------------------------------------------------------------

api.get('/summary', (req, res) => {
  const customers = listCustomers(req.shop.id);
  const owing = customers.filter(c => c.balance > 0);
  const today = db.prepare(`SELECT
      COALESCE(SUM(CASE WHEN type='udhaar' THEN amount_paise END),0) AS given,
      COALESCE(SUM(CASE WHEN type='payment' THEN amount_paise END),0) AS received,
      COUNT(*) AS n
    FROM entries WHERE shop_id = ? AND undone_at IS NULL AND date(created_at) = date('now')`).get(req.shop.id);
  const pending = db.prepare('SELECT COUNT(*) AS n FROM pending WHERE shop_id = ? AND resolved_at IS NULL').get(req.shop.id).n;
  res.json({
    total_due: Math.round(owing.reduce((s, c) => s + c.balance, 0) * 100) / 100,
    customers_owing: owing.length,
    top: owing.slice(0, 5),
    today: { given: rupees(today.given), received: rupees(today.received), entries: today.n },
    pending,
  });
});

// --- Pending (raw clips saved when there was no time) ------------------------

api.get('/pending', (req, res) => {
  const rows = db.prepare('SELECT * FROM pending WHERE shop_id = ? AND resolved_at IS NULL ORDER BY id DESC').all(req.shop.id);
  res.json({ pending: rows.map(p => ({ id: p.id, transcript: p.transcript, clip: p.clip_path ? `/api/clips/${p.clip_path}` : null, created_at: p.created_at })) });
});

api.post('/pending', (req, res) => {
  const { clip, clip_mime, transcript } = req.body || {};
  let saved;
  try {
    saved = saveClip(req.shop.id, clip, clip_mime);
  } catch (e) {
    return bad(res, e.message, e.status || 400);
  }
  if (!saved && !transcript) return bad(res, 'Nothing to save');
  const r = db.prepare('INSERT INTO pending (shop_id, clip_path, transcript) VALUES (?, ?, ?)').run(req.shop.id, saved?.file ?? null, transcript ? String(transcript).slice(0, 500) : null);
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

api.post('/pending/:id/resolve', (req, res) => {
  const r = db.prepare("UPDATE pending SET resolved_at = datetime('now') WHERE id = ? AND shop_id = ? AND resolved_at IS NULL").run(Number(req.params.id), req.shop.id);
  if (!r.changes) return bad(res, 'Pending item not found', 404);
  res.json({ ok: true });
});

// --- Clips (owner only) ------------------------------------------------------

api.get('/clips/:file', (req, res) => {
  const file = basename(req.params.file);
  if (!/^\d+-\d+-[a-f0-9]{12}\.(webm|wav|ogg)$/.test(file) || !file.startsWith(`${req.shop.id}-`)) return bad(res, 'Not found', 404);
  const path = join(CLIP_DIR, file);
  if (!existsSync(path)) return bad(res, 'Not found', 404);
  res.sendFile(path);
});

// --- Understanding -----------------------------------------------------------

api.post('/understand', async (req, res) => {
  const { text, audio, mime, expect } = req.body || {};
  const customers = listCustomers(req.shop.id);
  let parsed = null;
  if (audio && geminiEnabled()) {
    if (String(audio).length > MAX_CLIP_BYTES * 1.4) return bad(res, 'Audio too long', 413);
    parsed = await understandAudio(String(audio), mime, customers, expect);
  }
  // text comes from browser speech (keyless mode, or fallback while Gemini is down): rules only
  if (!parsed && text) parsed = { ...parseUtterance(String(text).slice(0, 500)), source: 'rules' };
  if (!parsed) return res.json({ parsed: null, matches: [], fallback: true });
  const matches = parsed.name ? findCustomers(parsed.name, customers) : [];
  res.json({ parsed, matches });
});

api.post('/translate', async (req, res) => {
  const { lang, texts } = req.body || {};
  if (!LANGS.has(lang) || !Array.isArray(texts) || texts.length > 20) return bad(res, 'Bad request');
  if (!geminiEnabled()) return res.json({ texts: null });
  res.json({ texts: await translate(texts.map(t => String(t).slice(0, 400)), lang) });
});

// --- Receipt and reminder ----------------------------------------------------

const labelCache = new Map();
/** Receipt labels in the customer's language; Gemini covers unwritten ones, else Hindi. */
async function labelsFor(lang) {
  if (RECEIPT[lang]) return RECEIPT[lang];
  if (!labelCache.has(lang) && geminiEnabled()) {
    const keys = Object.keys(RECEIPT.en);
    const out = await translate(keys.map(k => RECEIPT.en[k]), lang);
    if (out) labelCache.set(lang, Object.fromEntries(keys.map((k, i) => [k, out[i]])));
  }
  return labelCache.get(lang) || RECEIPT.hi;
}

const shortDate = d => d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', timeZone: 'Asia/Kolkata' });

/** Last 8 entries plus the balance carried from before them, so the rows add up to the total. */
async function receiptFor(shop, c, lang = c.lang) {
  const recent = db.prepare(`SELECT type, amount_paise, created_at FROM entries
    WHERE shop_id = ? AND customer_id = ? AND undone_at IS NULL ORDER BY id DESC LIMIT 8`).all(shop.id, c.id).reverse();
  const shown = recent.reduce((s, e) => s + (e.type === 'payment' ? -e.amount_paise : e.amount_paise), 0);
  return {
    shop: shop.shop_name,
    customer: c.name,
    date: shortDate(new Date()),
    labels: await labelsFor(lang),
    previous: rupees(toPaise(c.balance) - shown),
    lines: recent.map(e => ({ type: e.type, amount: rupees(e.amount_paise), date: shortDate(new Date(`${e.created_at.replace(' ', 'T')}Z`)) })),
    due: c.balance,
  };
}

const upiLink = (shop, amount) => shop.upi_id && amount > 0
  ? `upi://pay?${new URLSearchParams({ pa: shop.upi_id, pn: shop.shop_name, am: amount.toFixed(2), cu: 'INR', tn: 'Bol Khata' }).toString()}`
  : null;

/** Address a customer's phone can open, or null when the app only runs on this machine or network. */
function publicOrigin(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, '');
  const host = req.get('host') || '';
  if (/^(localhost|127\.|0\.0\.0\.0|\[|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return null;
  const proto = req.get('x-forwarded-proto')?.split(',')[0] || req.protocol;
  return `${proto}://${host}`;
}

function payToken(id) {
  db.prepare('UPDATE customers SET pay_token = ? WHERE id = ? AND pay_token IS NULL').run(randomBytes(16).toString('hex'), id);
  return db.prepare('SELECT pay_token FROM customers WHERE id = ?').get(id).pay_token;
}

api.get('/customers/:id/reminder', async (req, res) => {
  const c = getCustomer(req.shop.id, req.params.id);
  if (!c) return bad(res, 'Customer not found', 404);
  // the shopkeeper's selected app language wins; the customer's saved language is the fallback
  const lang = SPEECH_LOCALES[req.query.lang] ? req.query.lang : c.lang;
  const receipt = await receiptFor(req.shop, c, lang);
  const upi = upiLink(req.shop, c.balance);
  let text = '';
  if (c.balance > 0) {
    const vars = { name: c.name.split(' ')[0], shop: req.shop.shop_name, amount: formatRupees(c.balance).slice(1), link: '' };
    text = fill(REMINDER[lang] || REMINDER.hi, vars);
    if (!REMINDER[lang] && geminiEnabled()) text = (await translate([text], lang))?.[0] || text;
  }
  const page = `/r/${payToken(c.id)}`;
  const origin = publicOrigin(req);
  const { labels } = receipt;
  const message = [
    text,
    receiptText(receipt),
    origin && `${labels.view}: ${origin}${page}`,
    upi && `${labels.upiId}: ${req.shop.upi_id}\n${labels.pay}: ${upi}`,
  ].filter(Boolean).join('\n\n');
  const wa = `https://wa.me/${c.phone ? '91' + c.phone : ''}?text=${encodeURIComponent(message)}`;
  res.json({ text, message, receipt, upi_link: upi, whatsapp_link: wa, page, link_public: !!origin, balance: c.balance, lang });
});

/** Public page behind the link sent to a customer. The random token is the only key; it shows the live balance. */
export async function receiptPage(req, res) {
  const row = db.prepare('SELECT id, shop_id FROM customers WHERE pay_token = ?').get(String(req.params.token));
  if (!row) return res.status(404).type('text').send('Receipt not found');
  const shop = db.prepare('SELECT * FROM shops WHERE id = ?').get(row.shop_id);
  const c = getCustomer(shop.id, row.id);
  const receipt = await receiptFor(shop, c);
  const upi = upiLink(shop, c.balance);
  res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }).type('html').send(`<!doctype html>
<html lang="${esc(c.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(receipt.labels.title)} · ${esc(shop.shop_name)}</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/styles.css"></head>
<body><main class="auth"><div class="auth-card">${receiptHTML(receipt)}
${upi ? `<a class="btn primary big" href="${esc(upi)}">${esc(receipt.labels.pay)}</a><p class="fineprint">${esc(receipt.labels.upiId)}: <strong>${esc(shop.upi_id)}</strong></p>` : ''}
</div></main></body></html>`);
}
