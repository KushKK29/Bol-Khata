import { formatRupees } from '/shared/text.js';
import { LANG_NAMES, SPEECH_LOCALES } from '/shared/i18n.js';
import { receiptHTML, receiptPNG } from '/shared/receipt.js';
import { initOnboarding } from './onboarding.js';
import { createVoice } from './voice.js';
import { openTapMode } from './tapmode.js';
import { t, setUiLang, uiLang } from './strings.js';

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const state = { shop: null, mode: 'keyless', customers: [], lang: localStorage.getItem('bk_lang') || 'auto', currentCustomer: null };

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('/api/auth/login')) {
    showAuth();
    throw new Error(data.error || 'Please log in');
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

let toastTimer;
export function toast(msg, kind = '') {
  const t = $('#toast');
  t.textContent = msg;
  t.className = `toast ${kind}`;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3500);
}

const timeAgo = iso => {
  const d = new Date(iso.replace(' ', 'T') + 'Z');
  const s = (Date.now() - d) / 1000;
  if (s < 60) return t('justNow');
  if (s < 3600) return t('minAgo', { n: Math.floor(s / 60) });
  if (s < 86400) return t('hoursAgo', { n: Math.floor(s / 3600) });
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const STATUS = {
  both: ['stBoth', 'ok'],
  shop_only: ['stShopOnly', 'warn'],
  declined: ['stDeclined', 'bad'],
};

export function entryHTML(e, { showName = true } = {}) {
  const [label, cls] = STATUS[e.status] || STATUS.shop_only;
  const sign = e.type === 'payment' ? '−' : '+';
  // ledger row: who/what on the left, money in its own ruled column on the right
  return `<li class="entry ${e.type}">
    <div class="entry-body">
      ${showName ? `<strong>${esc(e.customer_name)}</strong>` : ''}
      <span class="entry-meta">${e.type === 'payment' ? t('jama') : t('udhaar')}${e.items?.length ? ' · ' + esc(e.items.join(', ')) : ''} · ${timeAgo(e.created_at)}</span>
      <span class="pill ${cls}">${t(label)}</span>
    </div>
    <span class="amt ${e.type}">${sign}${formatRupees(e.amount)}</span>
    ${e.clip ? `<div class="entry-clip"><audio controls preload="none" src="${esc(e.clip)}"></audio><code title="SHA-256 of the recorded clip">#${esc(e.clip_sha256?.slice(0, 12))}</code></div>` : ''}
  </li>`;
}

// --- Views -------------------------------------------------------------------

const VIEWS = ['home', 'baaki', 'customer', 'pending'];
let currentView = 'home';
export function show(view) {
  currentView = view;
  VIEWS.forEach(v => ($(`#view-${v}`).hidden = v !== view));
  $$('.bottomnav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.nav === view || (view === 'customer' && b.dataset.nav === 'baaki')));
  if (view === 'home') refreshHome();
  if (view === 'baaki') refreshCustomers();
  if (view === 'pending') refreshPending();
  window.scrollTo(0, 0);
}

function showAuth() {
  $('#app').hidden = true;
  $('#view-auth').hidden = false;
}

async function enterApp(shop) {
  state.shop = shop;
  $('#view-auth').hidden = true;
  $('#app').hidden = false;
  $('#shop-name').textContent = shop.shop_name;
  if (state.lang === 'auto' && state.mode !== 'gemini') state.lang = shop.lang || 'hi';
  currentView = 'home';
  await applyLang();
}

export async function refreshHome() {
  try {
    const [{ entries }, sum, { customers }] = await Promise.all([api('/api/entries?limit=5'), api('/api/summary'), api('/api/customers')]);
    state.customers = customers;
    $('#recent').innerHTML = entries.length ? entries.map(e => entryHTML(e)).join('') : `<li class="empty">${t('noEntries')}</li>`;
    $('#stat-due').textContent = formatRupees(sum.total_due);
    $('#stat-given').textContent = formatRupees(sum.today.given);
    $('#stat-received').textContent = formatRupees(sum.today.received);
    const pc = $('#pending-count');
    pc.textContent = sum.pending;
    pc.hidden = !sum.pending;
  } catch (e) {
    toast(e.message, 'bad');
  }
}

export async function refreshCustomers() {
  const { customers } = await api('/api/customers');
  state.customers = customers;
  renderCustomerList();
}

function renderCustomerList() {
  const q = $('#search').value.trim().toLowerCase();
  const list = state.customers.filter(c => !q || c.name.toLowerCase().includes(q) || c.aliases.some(a => a.toLowerCase().includes(q)));
  $('#customer-list').innerHTML = list.length ? list.map(c => `
    <li><button class="customer" data-customer="${c.id}">
      <span class="avatar" aria-hidden="true">${esc(c.name[0])}</span>
      <span class="who"><strong>${esc(c.name)}</strong><small>${c.aliases.length ? esc(c.aliases.join(', ')) + ' · ' : ''}${esc(LANG_NAMES[c.lang] || c.lang)}${c.last_at ? ' · ' + timeAgo(c.last_at) : ''}</small></span>
      <span class="bal ${c.balance > 0 ? 'due' : 'clear'}">${c.balance > 0 ? formatRupees(c.balance) : c.balance < 0 ? t('advance') + ' ' + formatRupees(-c.balance) : '✓'}</span>
    </button></li>`).join('') : `<li class="empty">${t('noCustomers')}</li>`;
}

export async function openCustomer(id) {
  const { customer, entries } = await api(`/api/customers/${id}`);
  state.currentCustomer = customer;
  $('#customer-head').innerHTML = `
    <span class="avatar lg" aria-hidden="true">${esc(customer.name[0])}</span>
    <div><h2>${esc(customer.name)}</h2>
      <p class="muted">${customer.phone ? '📱 ' + esc(customer.phone) : t('noPhone')} · ${esc(LANG_NAMES[customer.lang] || customer.lang)}</p></div>
    <div class="big-bal ${customer.balance > 0 ? 'due' : 'clear'}"><small>${t('due')}</small>${formatRupees(Math.max(0, customer.balance))}</div>`;
  $('#customer-entries').innerHTML = entries.length ? entries.map(e => entryHTML(e, { showName: false })).join('') : `<li class="empty">${t('noEntriesCust')}</li>`;
  $('#reminder').hidden = true;
  show('customer');
  showReceipt(customer).catch(err => toast(err.message, 'bad'));
}

async function showReceipt(customer) {
  const r = await api(`/api/customers/${customer.id}/reminder?lang=${uiLang()}`);
  const send = await prepareSend(r);
  if (state.currentCustomer?.id !== customer.id) return; // another customer was opened meanwhile
  const box = $('#reminder');
  box.innerHTML = `${receiptHTML(r.receipt)}
    <button class="btn primary big" type="button" data-send>${t('sendWa')}</button>
    <div class="row">
      ${r.upi_link ? `<a class="btn ghost small" href="${esc(r.upi_link)}">${t('upiLink')}</a>` : ''}
      <a class="btn ghost small" href="${esc(r.page)}" target="_blank" rel="noopener">${t('viewPage')}</a>
    </div>
    ${state.shop.upi_id ? '' : `<p class="muted">${t('addUpiHint')}</p>`}
    ${r.link_public ? '' : `<p class="fineprint">${t('localLinkHint')}</p>`}`;
  box.querySelector('[data-send]').onclick = send;
  box.hidden = false;
}

/** Draws the image before the tap (sharing must start directly from the tap) and returns the tap handler. */
async function prepareSend(r) {
  const footer = r.upi_link ? `${r.receipt.labels.upiId}: ${state.shop.upi_id}` : '';
  const image = new File([await receiptPNG(r.receipt, footer)], 'receipt.png', { type: 'image/png' });
  return () => sendReceipt(r, image).catch(err => toast(err.message, 'bad'));
}

/** Phones share image + message to WhatsApp. Elsewhere the image is copied (or saved) and the chat opens. */
async function sendReceipt(r, image) {
  if (navigator.canShare?.({ files: [image] })) {
    try { return await navigator.share({ files: [image], text: r.message }); }
    catch (err) { if (err.name === 'AbortError') return; } // closed by the shopkeeper; other errors use the fallback
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })]);
    toast(t('imgCopied'), 'warn');
  } catch {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(image), download: image.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    toast(t('imgSaved'), 'warn');
  }
  window.open(r.whatsapp_link, '_blank', 'noopener');
}

async function refreshPending() {
  const { pending } = await api('/api/pending');
  $('#pending-list').innerHTML = pending.length ? pending.map(p => `
    <li class="entry pending">
      <div class="entry-main"><strong>${esc(p.transcript || t('voiceClip'))}</strong><span class="muted">${timeAgo(p.created_at)}</span></div>
      ${p.clip ? `<audio controls preload="none" src="${esc(p.clip)}"></audio>` : ''}
      <div class="row"><button class="btn primary small" data-resolve-tap="${p.id}">${t('addEntry')}</button><button class="btn ghost small" data-resolve="${p.id}">${t('done')}</button></div>
    </li>`).join('') : `<li class="empty">${t('nothingPending')}</li>`;
}

function renderLangSelect() {
  const sel = $('#lang-select');
  const opts = state.mode === 'gemini' ? [['auto', t('autoLang')]] : [];
  for (const code of Object.keys(SPEECH_LOCALES)) opts.push([code, LANG_NAMES[code]]);
  sel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
  if (state.mode !== 'gemini' && state.lang === 'auto') state.lang = state.shop?.lang || 'hi';
  sel.value = state.lang;
  const authSel = $('#auth-lang');
  authSel.innerHTML = Object.entries(LANG_NAMES).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
  authSel.value = state.lang === 'auto' ? 'hi' : state.lang;
  $('#customer-lang').innerHTML = Object.entries(LANG_NAMES).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
}

// --- Wiring ------------------------------------------------------------------

function authTab(which) {
  $('#form-login').hidden = which !== 'login';
  $('#form-register').hidden = which !== 'register';
  $('#tab-login').setAttribute('aria-selected', which === 'login');
  $('#tab-register').setAttribute('aria-selected', which === 'register');
  $('#auth-error').textContent = '';
}

async function submitAuth(e, path) {
  e.preventDefault();
  const form = e.target;
  const body = Object.fromEntries(new FormData(form));
  if (path.endsWith('register')) body.lang = state.lang === 'auto' ? 'hi' : state.lang;
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  $('#auth-error').textContent = '';
  try {
    const { shop } = await api(path, { method: 'POST', body });
    form.reset();
    await enterApp(shop);
  } catch (err) {
    $('#auth-error').textContent = err.message;
  } finally {
    btn.disabled = false;
  }
}

async function loadMode() {
  const health = await fetch('/api/health').then(r => r.json()).catch(() => ({ mode: 'keyless' }));
  state.mode = health.mode;
  state.model = health.model;
  renderBadge();
}

function renderBadge() {
  const badge = $('#mode-badge');
  badge.textContent = state.mode === 'gemini' ? t('modeAi') : t('modeOffline');
  badge.className = `badge ${state.mode}`;
  badge.title = state.mode === 'gemini' ? `Gemini (${state.model}): any Indian language, auto-detected` : 'Browser speech + built-in Hinglish parser (no API key set)';
}

/** Re-render all screen text in the chosen language. */
async function applyLang() {
  const code = state.lang === 'auto' ? (state.shop?.lang || 'hi') : state.lang;
  const ok = await setUiLang(code, { aiMode: state.mode === 'gemini' });
  if (!ok) toast(t('englishFallback'));
  // offline parser only knows Hindi/English: say so when another language is picked
  $('#help-note').hidden = state.mode === 'gemini' || ['hi', 'en'].includes(code);
  renderBadge();
  renderLangSelect();
  if (state.shop && !$('#app').hidden) {
    if (currentView === 'customer' && state.currentCustomer) openCustomer(state.currentCustomer.id).catch(() => {});
    else show(currentView);
  }
}

function changeLang(value) {
  state.lang = value;
  localStorage.setItem('bk_lang', value);
  return applyLang();
}

async function init() {
  setUiLang(state.lang === 'auto' ? 'hi' : state.lang); // static text before the network answers
  const modeReady = loadMode();
  const voice = createVoice({ state, api, toast, refreshHome, entryHTML, openTapMode, prepareSend });

  $$('[data-auth-tab]').forEach(b => b.addEventListener('click', () => authTab(b.dataset.authTab)));
  $('#form-login').addEventListener('submit', e => submitAuth(e, '/api/auth/login'));
  $('#form-register').addEventListener('submit', e => submitAuth(e, '/api/auth/register'));
  $('#btn-logout').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    state.shop = null;
    showAuth();
  });
  $('#lang-select').addEventListener('change', e => changeLang(e.target.value));
  $('#auth-lang').addEventListener('change', e => changeLang(e.target.value));

  document.addEventListener('click', async e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) return show(nav.dataset.nav);
    const cust = e.target.closest('[data-customer]');
    if (cust) return openCustomer(cust.dataset.customer).catch(err => toast(err.message, 'bad'));
    const res = e.target.closest('[data-resolve]');
    if (res) {
      await api(`/api/pending/${res.dataset.resolve}/resolve`, { method: 'POST' });
      return show('pending');
    }
    const resTap = e.target.closest('[data-resolve-tap]');
    if (resTap) {
      const done = await voice.tapEntry();
      if (done) await api(`/api/pending/${resTap.dataset.resolveTap}/resolve`, { method: 'POST' });
      return show('pending');
    }
  });

  $('#mic').addEventListener('click', () => voice.onMic());
  $('#btn-stop').addEventListener('click', () => voice.cancel());
  $('#btn-tap').addEventListener('click', () => voice.tapEntry());
  $('#btn-later').addEventListener('click', () => voice.saveLater());
  $('#search').addEventListener('input', renderCustomerList);

  $('#btn-add-customer').addEventListener('click', () => { $('#form-customer').hidden = false; $('#form-customer [name=name]').focus(); });
  $('#btn-cancel-customer').addEventListener('click', () => { $('#form-customer').hidden = true; });
  $('#form-customer').addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      await api('/api/customers', { method: 'POST', body: { name: f.name, phone: f.phone || undefined, lang: f.lang, aliases: f.aliases.split(',').map(s => s.trim()).filter(Boolean) } });
      e.target.reset();
      e.target.hidden = true;
      toast(t('customerAdded'), 'ok');
      refreshCustomers();
    } catch (err) {
      toast(err.message, 'bad');
    }
  });

  $('#btn-speak-balance').addEventListener('click', () => state.currentCustomer && voice.speakBalance(state.currentCustomer));

  await modeReady;
  await applyLang();
  initOnboarding(changeLang);
  try {
    const { shop } = await api('/api/auth/me');
    await enterApp(shop);
  } catch {
    showAuth();
  }
}

init();
