import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'bolkhata-'));
process.env.DATA_DIR = dir;
process.env.NODE_ENV = 'test';
process.env.GEMINI_API_KEY = '';
process.env.PUBLIC_URL = 'https://khata.example';

let server;
let base;
before(async () => {
  const { default: app } = await import('../server/index.js');
  server = app.listen(0);
  await new Promise(r => server.once('listening', r));
  base = `http://localhost:${server.address().port}`;
});
after(() => {
  server?.close();
  rmSync(dir, { recursive: true, force: true });
});

function client() {
  let cookie = '';
  return async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, body: await res.json() };
  };
}

const shopA = { phone: '9876543210', pin: '1234', shop_name: 'Gupta Kirana', owner_name: 'Raj Gupta', upi_id: 'gupta@okaxis' };

test('health works without keys', async () => {
  const r = await client()('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.mode, 'keyless');
});

test('register validates input', async () => {
  const c = client();
  assert.equal((await c('POST', '/api/auth/register', { ...shopA, phone: '123' })).status, 400);
  assert.equal((await c('POST', '/api/auth/register', { ...shopA, pin: '12' })).status, 400);
  assert.equal((await c('POST', '/api/auth/register', { ...shopA, shop_name: '' })).status, 400);
});

test('full ledger flow: register, entries, balance, undo, reminder, logout', async () => {
  const c = client();
  const reg = await c('POST', '/api/auth/register', shopA);
  assert.equal(reg.status, 201);
  assert.equal((await c('POST', '/api/auth/register', shopA)).status, 409, 'duplicate phone');

  const { body: { customers } } = await c('GET', '/api/customers');
  assert.equal(customers.length, 5, 'sample customers seeded');
  const ramesh = customers.find(x => x.name === 'Ramesh Sharma');

  const u = await c('POST', '/api/understand', { text: 'Ramesh Sharma ne 450 ka saman liya udhaar likh do' });
  assert.equal(u.body.parsed.intent, 'add_udhaar');
  assert.equal(u.body.parsed.amount, 450);
  assert.deepEqual(u.body.matches.map(m => m.id), [ramesh.id]);

  const clip = Buffer.from('fake-audio-bytes').toString('base64');
  const e1 = await c('POST', '/api/entries', { customer_id: ramesh.id, type: 'udhaar', amount: 450, status: 'both', clip, clip_mime: 'audio/webm' });
  assert.equal(e1.status, 201);
  assert.match(e1.body.entry.clip_sha256, /^[a-f0-9]{64}$/);
  assert.equal(e1.body.customer.balance, 450);

  const clipRes = await fetch(base + e1.body.entry.clip, { headers: {} });
  assert.equal(clipRes.status, 401, 'clips need login');

  await c('POST', '/api/entries', { customer_id: ramesh.id, type: 'payment', amount: 200, status: 'both' });
  const bal = await c('GET', `/api/customers/${ramesh.id}`);
  assert.equal(bal.body.customer.balance, 250);
  assert.equal(bal.body.entries.length, 2);

  assert.equal((await c('POST', '/api/entries', { customer_id: ramesh.id, type: 'udhaar', amount: -5 })).status, 400);
  assert.equal((await c('POST', '/api/entries', { customer_id: ramesh.id, type: 'gift', amount: 5 })).status, 400);

  const last = await c('GET', '/api/entries/last');
  assert.equal(last.body.entry.type, 'payment');
  assert.equal((await c('POST', `/api/entries/${last.body.entry.id}/undo`)).status, 200);
  assert.equal((await c('POST', `/api/entries/${last.body.entry.id}/undo`)).status, 404, 'cannot undo twice');

  const sum = await c('GET', '/api/summary');
  assert.equal(sum.body.total_due, 450);
  assert.equal(sum.body.top[0].id, ramesh.id);

  const rem = await c('GET', `/api/customers/${ramesh.id}/reminder`);
  assert.match(rem.body.upi_link, /^upi:\/\/pay\?pa=gupta%40okaxis/);
  assert.match(rem.body.whatsapp_link, /^https:\/\/wa\.me\/919800000001\?text=/);

  // reminder follows the language selected in the app, not only the customer's saved one
  const ta = (await c('GET', `/api/customers/${ramesh.id}/reminder?lang=ta`)).body;
  assert.equal(ta.lang, 'ta');
  assert.match(ta.text, /வணக்கம்/);
  assert.equal(ta.receipt.labels.due, 'மொத்த பாக்கி');
  assert.match(decodeURIComponent(ta.whatsapp_link), /வணக்கம்/);
  const en = (await c('GET', `/api/customers/${ramesh.id}/reminder?lang=en`)).body;
  assert.match(en.text, /^Namaste Ramesh, your balance/);
  const junk = (await c('GET', `/api/customers/${ramesh.id}/reminder?lang=xx`)).body;
  assert.equal(junk.lang, rem.body.lang, 'unknown language falls back to the customer language');

  // receipt rows add up to the balance, and the customer's link opens without login
  const { receipt, message, page } = rem.body;
  const sum8 = receipt.lines.reduce((s, l) => s + (l.type === 'payment' ? -l.amount : l.amount), receipt.previous);
  assert.equal(sum8, receipt.due);
  assert.ok(message.includes(`https://khata.example${page}`) && message.includes(rem.body.upi_link));
  assert.match(page, /^\/r\/[a-f0-9]{32}$/);
  const pub = await fetch(base + page);
  assert.equal(pub.status, 200);
  const html = await pub.text();
  assert.ok(html.includes('upi://pay?pa=gupta%40okaxis') && html.includes('Ramesh Sharma') && !html.includes('9800000001'));
  assert.equal((await fetch(`${base}/r/${'0'.repeat(32)}`)).status, 404);

  for (let i = 1; i <= 9; i++) await c('POST', '/api/entries', { customer_id: ramesh.id, type: 'udhaar', amount: i });
  const long = (await c('GET', `/api/customers/${ramesh.id}/reminder`)).body.receipt;
  assert.equal(long.lines.length, 8);
  assert.equal(long.lines.reduce((s, l) => s + l.amount, long.previous), 495, 'older entries carried into previous balance');

  const p = await c('POST', '/api/pending', { transcript: 'unclear audio' });
  assert.equal(p.status, 201);
  assert.equal((await c('GET', '/api/pending')).body.pending.length, 1);
  assert.equal((await c('POST', `/api/pending/${p.body.id}/resolve`)).status, 200);

  assert.equal((await c('POST', '/api/auth/logout')).status, 200);
  assert.equal((await c('GET', '/api/customers')).status, 401);
});

test('login, wrong PIN, lockout and shop isolation', async () => {
  const a = client();
  assert.equal((await a('POST', '/api/auth/login', { phone: shopA.phone, pin: '0000' })).status, 401);
  assert.equal((await a('POST', '/api/auth/login', { phone: shopA.phone, pin: shopA.pin })).status, 200);
  const aCustomers = (await a('GET', '/api/customers')).body.customers;

  const b = client();
  const regB = await b('POST', '/api/auth/register', { ...shopA, phone: '9123456780', lang: 'ta' });
  assert.equal(regB.status, 201);
  assert.equal(regB.body.shop.lang, 'ta', 'first-run language is kept');
  const other = await b('GET', `/api/customers/${aCustomers[0].id}`);
  assert.equal(other.status, 404, 'shop B cannot read shop A customer');
  assert.equal((await b('POST', '/api/entries', { customer_id: aCustomers[0].id, type: 'udhaar', amount: 10 })).status, 404);

  const x = client();
  for (let i = 0; i < 5; i++) await x('POST', '/api/auth/login', { phone: '9123456780', pin: '9999' });
  assert.equal((await x('POST', '/api/auth/login', { phone: '9123456780', pin: '1234' })).status, 429, 'locked after 5 fails');
});
