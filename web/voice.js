// The voice conversation: command → understand → resolve customer → read back →
// shopkeeper yes → customer yes (recorded) → save. Plus queries, undo, remind,
// the failure ladder (repeat → short questions → tap mode) and the Pending queue.
import { PROMPTS, prompt, SPEECH_LOCALES, LANG_NAMES } from '/shared/i18n.js';
import { findCustomers } from '/shared/match.js';
import { amountInWords, formatRupees, skel } from '/shared/text.js';
import { t, uiLang } from './strings.js';
import { capture, stopCapture, isCapturing, speak, stopSpeaking, chime, toWavBase64, blobToBase64, canRecognize, canRecord, voiceLocaleFor } from './speech.js';

class Cancelled extends Error {}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BIG_AMOUNT = 2000;
const ORDINALS = [['pehla', 'pahla', 'first', 'ek', '1', 'one', 'pehle'], ['dusra', 'doosra', 'second', 'do', '2', 'two', 'dusre'], ['tisra', 'teesra', 'third', 'teen', '3', 'three'], ['chautha', 'fourth', 'char', '4', 'four']].map(l => l.map(skel));

export function createVoice({ state, api, toast, refreshHome, entryHTML, openTapMode, prepareSend }) {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let busy = false;
  let cancelled = false;
  let currentLang = state.lang === 'auto' ? (state.shop?.lang || 'hi') : state.lang;
  let lastClip = null;
  let lastTranscript = '';
  let geminiDownUntil = 0;
  const translations = new Map();
  const warnedNoVoice = new Set();

  const useGemini = () => state.mode === 'gemini' && Date.now() > geminiDownUntil && canRecord;
  const locale = code => SPEECH_LOCALES[code] || 'hi-IN';
  const shopLang = () => (state.lang === 'auto' ? currentLang : state.lang);
  const guard = () => { if (cancelled) throw new Cancelled(); };

  // --- UI ------------------------------------------------------------------
  const setStatus = t => ($('#status').textContent = t);
  const setTranscript = t => ($('#transcript').textContent = t ? `“${t}”` : '');
  function setMic(mode, label) {
    const mic = $('#mic');
    mic.dataset.state = mode;
    $('#mic-label').textContent = label || t({ idle: 'micIdle', listening: 'micListening', thinking: 'micThinking', speaking: 'micSpeaking' }[mode]);
    $('#btn-stop').hidden = mode === 'idle';
  }
  const setLevel = v => ($('#level i').style.transform = `scaleX(${v})`);

  let buttonResolver = null;
  let cardReject = null;
  function card(html, buttons = []) {
    const el = $('#card');
    el.innerHTML = html + (buttons.length ? `<div class="card-actions">${buttons.map((b, i) => `<button type="button" class="btn ${b.cls || 'ghost'} big" data-card-btn="${i}">${esc(b.label)}</button>`).join('')}</div>` : '');
    el.hidden = false;
    let resolve;
    const promise = new Promise((r, j) => { resolve = r; cardReject = j; });
    promise.catch(() => {}); // cancellation is handled by whoever awaits it
    let pressed = false;
    buttonResolver = i => { pressed = true; resolve(buttons[i].value); };
    promise.isPressed = () => pressed;
    return promise;
  }
  const closeCard = () => { $('#card').hidden = true; buttonResolver = null; };
  $('#card').addEventListener('click', e => {
    const b = e.target.closest('[data-card-btn]');
    if (b && buttonResolver) buttonResolver(Number(b.dataset.cardBtn));
  });

  const entryCard = (title, c, type, amount, note = '') => `
    <p class="card-title">${esc(title)}</p>
    <div class="card-entry">
      <strong>${esc(c?.name || '?')}</strong>
      <span class="amt ${type}">${formatRupees(amount || 0)}</span>
      <small>${type === 'payment' ? t('jama') : t('udhaar')} · ${esc(amountInWords(amount || 0))} ${t('rupees')}</small>
    </div>${note}`;

  // --- Speaking --------------------------------------------------------------
  /** @returns {Promise<[string, string]>} the prompt and the language it is written in */
  async function localized(key, vars, lang) {
    if (PROMPTS[lang]) return [prompt(key, vars, lang), lang];
    const en = prompt(key, vars, 'en');
    const cacheKey = `${lang}|${en}`;
    if (translations.has(cacheKey)) return [translations.get(cacheKey), lang];
    if (state.mode === 'gemini') {
      const r = await api('/api/translate', { method: 'POST', body: { lang, texts: [en] } }).catch(() => null);
      if (r?.texts?.[0]) {
        translations.set(cacheKey, r.texts[0]);
        return [r.texts[0], lang];
      }
    }
    return [prompt(key, vars, 'hi'), 'hi'];
  }

  async function say(key, vars = {}, { lang = shopLang(), rate = 1 } = {}) {
    guard();
    const [text, textLang] = await localized(key, vars, lang);
    setStatus(text);
    setMic('speaking');
    // no voice on this device for the language: show the text, say so once, speak Hindi
    const voice = voiceLocaleFor(locale(textLang));
    if (!voice && !warnedNoVoice.has(textLang)) {
      warnedNoVoice.add(textLang);
      toast(t('noVoice', { lang: LANG_NAMES[textLang] }), 'warn');
    }
    await speak(voice ? text : prompt(key, vars, 'hi'), voice || 'hi-IN', { rate });
    guard();
  }

  // --- Listening -------------------------------------------------------------
  async function hear(expect, { lang } = {}) {
    guard();
    setMic('listening');
    chime('listen');
    setTranscript('');
    const gemini = useGemini();
    if (!gemini && !canRecognize) {
      toast(t('noVoiceBrowser'), 'bad');
      return { parsed: { intent: 'empty' }, matches: [], cap: null };
    }
    const recLang = locale(lang || (state.lang === 'auto' ? currentLang : state.lang));
    let cap;
    try {
      cap = await capture({ lang: recLang, recognize: !gemini, onInterim: setTranscript, onLevel: setLevel });
    } catch (e) {
      console.warn('[voice] mic unavailable', e);
      toast(t('micMissing'), 'bad');
      return { parsed: { intent: 'empty' }, matches: [], cap: null, micError: true };
    }
    guard();
    if (cap.reason === 'button') return { parsed: { intent: 'empty' }, matches: [], cap };
    setMic('thinking');
    let res = null;
    try {
      if (gemini && cap.blob && cap.spoke) {
        res = await api('/api/understand', { method: 'POST', body: { audio: await toWavBase64(cap.blob), mime: 'audio/wav', expect } });
        if (!res.parsed) {
          geminiDownUntil = Date.now() + 60000;
          toast(t('aiSlow'), 'warn');
        }
      } else if (cap.transcript) {
        res = await api('/api/understand', { method: 'POST', body: { text: cap.transcript, expect } });
      }
    } catch (e) {
      toast(e.message, 'bad');
    }
    guard();
    const parsed = res?.parsed || { intent: 'empty', transcript: cap.transcript };
    if (parsed.lang && state.lang === 'auto' && parsed.intent !== 'empty') currentLang = PROMPTS[parsed.lang] || SPEECH_LOCALES[parsed.lang] ? parsed.lang : currentLang;
    setTranscript(parsed.transcript || cap.transcript);
    return { parsed, matches: res?.matches || [], cap };
  }

  /** Ask a yes/no question by voice; on-screen buttons answer too. */
  async function askYesNo(key, vars, { html, lang = shopLang(), extraKey, rate = 1, customerFacing = false, absentButton = false } = {}) {
    const buttons = [{ label: customerFacing ? t('custYes') : t('yes'), value: 'yes', cls: 'primary' }, { label: t('no'), value: 'no', cls: 'danger' }];
    if (absentButton) buttons.push({ label: t('custAbsent'), value: 'absent' });
    const raw = card(html || '', buttons);
    const buttonPromise = raw.then(v => ({ answer: v, parsed: null, cap: null, byButton: true }));
    buttonPromise.catch(() => {});
    // a button press interrupts the spoken question
    const speaking = (async () => {
      if (extraKey) await say(extraKey, vars, { lang, rate: 0.9 });
      await say(key, vars, { lang, rate });
    })();
    await Promise.race([speaking, buttonPromise]);
    if (raw.isPressed()) {
      stopSpeaking();
      speaking.catch(() => {});
      return buttonPromise;
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      if (raw.isPressed()) return buttonPromise;
      const heard = hear(customerFacing ? 'the customer answering yes or no' : 'a yes/no answer, maybe with a corrected amount or name', { lang }).catch(e => { if (e instanceof Cancelled) throw e; return null; });
      const winner = await Promise.race([buttonPromise, heard.then(h => ({ heard: h }))]);
      if (winner.byButton) {
        if (isCapturing()) stopCapture('button');
        await Promise.race([heard.catch(() => {}), sleep(1500)]);
        return winner;
      }
      const h = winner.heard;
      if (h?.micError) break;
      const answer = h?.parsed?.answer || (h?.parsed?.intent === 'later' ? 'no' : null);
      if (answer) return { answer, parsed: h.parsed, cap: h.cap };
      if (h?.parsed?.amount && !customerFacing) return { answer: 'no', parsed: h.parsed, cap: h.cap }; // restated amount = correction
      if (attempt === 0) await say('yesNoHint', {}, { lang });
    }
    setStatus(t('tapPlease'));
    setMic('idle', t('tapPlease'));
    return buttonPromise;
  }

  // --- Customer resolution ---------------------------------------------------
  async function askName() {
    for (let i = 0; i < 2; i++) {
      await say(i ? 'needName' : 'askName');
      const { parsed, matches } = await hear('a customer name');
      const name = parsed.name || (parsed.intent === 'unknown' ? parsed.transcript : null);
      if (name) return { name, matches: matches.length ? matches : findCustomers(name, state.customers) };
    }
    return null;
  }

  async function askAmount() {
    for (let i = 0; i < 2; i++) {
      await say('askAmount');
      const { parsed } = await hear('an amount in rupees');
      if (parsed.amount) return parsed.amount;
    }
    return null;
  }

  async function resolveCustomer(name, matches, { allowNew = false } = {}) {
    if (!name) {
      const got = await askName();
      if (!got) return null;
      ({ name, matches } = got);
    }
    matches = matches?.length ? matches : findCustomers(name, state.customers);
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) {
      const options = matches.slice(0, 4);
      const pick = card(`<p class="card-title">${esc(t('whichOne', { name }))}</p>`, options.map((c, i) => ({ label: c.name, value: i, cls: 'primary' })));
      await say('whichOne', { options: options.map(c => c.name).join(', ') });
      for (let i = 0; i < 2; i++) {
        if (pick.isPressed()) return options[await pick];
        const heard = hear('which of these customers: ' + options.map(c => c.name).join(', ')).then(h => ({ h }));
        const win = await Promise.race([pick.then(v => ({ v })), heard]);
        if ('v' in win) {
          stopCapture('button');
          await Promise.race([heard.catch(() => {}), sleep(1500)]);
          return options[win.v];
        }
        const { parsed } = win.h;
        const said = parsed.name || parsed.transcript || '';
        const m = findCustomers(said, options);
        if (m.length === 1) return m[0];
        const toks = (parsed.transcript || '').split(/\s+/).map(skel);
        const idx = ORDINALS.findIndex(list => toks.some(t => list.includes(t)));
        if (idx >= 0 && options[idx]) return options[idx];
      }
      return options[await pick];
    }
    if (!allowNew) {
      await say('notUnderstood');
      return null;
    }
    const { answer } = await askYesNo('newCustomer', { name });
    if (answer !== 'yes') return null;
    const { customer } = await api('/api/customers', { method: 'POST', body: { name, lang: currentLang } });
    state.customers.push(customer);
    await say('customerAdded', { name: customer.name });
    return customer;
  }

  async function isUnusual(c, amount) {
    if (amount > BIG_AMOUNT) return true;
    try {
      const { entries } = await api(`/api/customers/${c.id}`);
      const amts = entries.filter(e => e.type === 'udhaar').map(e => e.amount).sort((a, b) => a - b);
      if (amts.length < 3) return false;
      return amount > 10 * amts[Math.floor(amts.length / 2)];
    } catch {
      return false;
    }
  }

  // --- Flows -----------------------------------------------------------------
  async function entryFlow({ type, name, amount, items = [], matches, transcript }) {
    let c = await resolveCustomer(name, matches, { allowNew: true });
    if (!c) return say('cancelled');
    if (!amount) amount = await askAmount();
    if (!amount) {
      await say('tapMode');
      return tapFlow({ customer: c, type });
    }
    for (let round = 0; round < 3; round++) {
      const big = await isUnusual(c, amount);
      const key = type === 'payment' ? 'confirmPayment' : 'confirmUdhaar';
      const note = big ? `<p class="warn-box">${esc(t('largeAmount'))}</p>` : '';
      const { answer, parsed } = await askYesNo(key, { name: c.name, amount, words: amountInWords(amount) }, {
        html: entryCard(t('isCorrect'), c, type, amount, note),
        extraKey: big ? 'confirmBig' : null,
        rate: big ? 0.85 : 1,
      });
      if (answer === 'yes') {
        if (big && parsed?.amount && parsed.amount !== amount) { amount = parsed.amount; continue; }
        return finalize(c, type, amount, { items, transcript });
      }
      if (answer === 'no' && parsed?.amount && parsed.amount !== amount) { amount = parsed.amount; continue; }
      if (answer === 'no' && parsed?.name) {
        const c2 = await resolveCustomer(parsed.name, null);
        if (c2) { c = c2; continue; }
      }
      closeCard();
      return say('cancelled');
    }
    closeCard();
    return say('cancelled');
  }

  /** Shopkeeper has confirmed: ask the customer, record their answer, save. */
  async function finalize(c, type, amount, { items = [], transcript = '' } = {}) {
    if (!state.shop.consent_done) {
      await say('consent');
      api('/api/auth/me', { method: 'PATCH', body: { consent_done: true } }).catch(() => {});
      state.shop.consent_done = true;
    }
    const custLang = c.lang || 'hi';
    const key = type === 'payment' ? 'askCustomerPayment' : 'askCustomerUdhaar';
    const first = c.name.split(' ')[0];
    const res = await askYesNo(key, { name: first, amount }, {
      html: entryCard(t('askingCustomer'), c, type, amount),
      lang: custLang,
      customerFacing: true,
      absentButton: true,
    });
    const status = res.answer === 'yes' ? 'both' : res.answer === 'no' ? 'declined' : 'shop_only';
    const body = { customer_id: c.id, type, amount, items, status, transcript: transcript || lastTranscript, lang: currentLang };
    if (res.cap?.blob && !res.byButton) {
      body.clip = await blobToBase64(res.cap.blob);
      body.clip_mime = res.cap.mime;
    }
    guard();
    setMic('thinking', t('writing'));
    const { entry } = await api('/api/entries', { method: 'POST', body });
    chime(status === 'both' ? 'ok' : 'warn');
    card(`<p class="card-title">${status === 'both' ? t('saved') : t('savedFlag')}</p><ul class="entries">${entryHTML(entry)}</ul>`);
    refreshHome();
    await say(status === 'both' ? 'savedBoth' : status === 'declined' ? 'savedDeclined' : 'savedShopOnly');
    setTimeout(() => { if (!busy) closeCard(); }, 4000);
  }

  async function tapFlow(prefill = {}) {
    const res = await openTapMode({ customers: state.customers, ...prefill });
    if (!res) return false;
    await finalize(res.customer, res.type, res.amount, { transcript: '(tap mode)' });
    return true;
  }

  async function balanceFlow(name, matches) {
    const c = await resolveCustomer(name, matches);
    if (!c) return;
    const { customer } = await api(`/api/customers/${c.id}`);
    card(`<p class="card-title">${t('balanceTitle')}</p><div class="card-entry"><strong>${esc(customer.name)}</strong><span class="amt udhaar">${formatRupees(Math.max(0, customer.balance))}</span></div>`);
    await say(customer.balance > 0 ? 'balance' : 'balanceZero', { name: customer.name, amount: customer.balance });
  }

  async function listFlow() {
    const { top, total_due } = await api('/api/summary');
    if (!top.length) return say('nobodyOwes');
    card(`<p class="card-title">${esc(t('topDues', { total: formatRupees(total_due) }))}</p><ol class="toplist">${top.map(c => `<li><span>${esc(c.name)}</span><b>${formatRupees(c.balance)}</b></li>`).join('')}</ol>`);
    await say('topList', { list: top.map(c => `${c.name} ₹${c.balance}`).join(', ') });
  }

  async function undoFlow() {
    const { entry } = await api('/api/entries/last');
    if (!entry) return say('nothingToUndo');
    const { answer } = await askYesNo('undoConfirm', { name: entry.customer_name, amount: entry.amount }, { html: `<p class="card-title">${t('removeLast')}</p><ul class="entries">${entryHTML(entry)}</ul>` });
    if (answer !== 'yes') { closeCard(); return say('cancelled'); }
    await api(`/api/entries/${entry.id}/undo`, { method: 'POST' });
    closeCard();
    refreshHome();
    await say('undone');
  }

  async function remindFlow(name, matches) {
    const c = await resolveCustomer(name, matches);
    if (!c) return;
    const r = await api(`/api/customers/${c.id}/reminder?lang=${uiLang()}`);
    if (r.balance <= 0) return say('noDue', { name: c.name });
    const html = `<p class="card-title">${esc(t('reminderFor', { name: c.name }))}</p><p class="reminder-text">${esc(r.text)}</p>`;
    const { answer } = await askYesNo('remindConfirm', { name: c.name, amount: r.balance }, { html });
    if (answer !== 'yes') { closeCard(); return say('cancelled'); }
    const send = await prepareSend(r);
    // sharing the receipt image needs a tap, so a spoken yes ends on this button
    card(`${html}<div class="card-actions"><button class="btn primary big" type="button" data-send>${t('openWa')}</button></div>`);
    $('#card [data-send]').onclick = send;
    setStatus(t('openWaHint'));
  }

  async function addCustomerFlow(name) {
    const { answer } = await askYesNo('newCustomer', { name });
    if (answer !== 'yes') return say('cancelled');
    const { customer } = await api('/api/customers', { method: 'POST', body: { name, lang: currentLang } });
    state.customers.push(customer);
    closeCard();
    await say('customerAdded', { name: customer.name });
  }

  async function savePending(clip, transcript) {
    const body = { transcript: transcript || null };
    if (clip) {
      body.clip = await blobToBase64(clip);
      body.clip_mime = clip.type;
    }
    if (!body.clip && !body.transcript) return say('notUnderstood');
    await api('/api/pending', { method: 'POST', body });
    lastClip = null;
    refreshHome();
    await say('savedPending');
  }

  async function dispatch({ parsed, matches }) {
    const { intent, name, amount, items } = parsed;
    switch (intent) {
      case 'add_udhaar':
      case 'add_payment':
        return entryFlow({ type: intent === 'add_payment' ? 'payment' : 'udhaar', name, amount, items, matches, transcript: parsed.transcript });
      case 'query_balance': return balanceFlow(name, matches);
      case 'query_list': return listFlow();
      case 'undo': return undoFlow();
      case 'remind': return remindFlow(name, matches);
      case 'later': return savePending(lastClip, lastTranscript);
      case 'add_customer': return addCustomerFlow(name);
      default: return say('notUnderstood');
    }
  }

  const ACTIONABLE = new Set(['add_udhaar', 'add_payment', 'query_balance', 'query_list', 'undo', 'remind', 'later', 'add_customer']);

  /** Failure ladder around one command. */
  async function commandLoop() {
    for (let miss = 0; ; miss++) {
      const r = await hear('a ledger command');
      if (r.micError) break;
      if (r.parsed.intent !== 'later' && r.cap?.blob) {
        lastClip = r.cap.blob;
        lastTranscript = r.parsed.transcript || r.cap.transcript || '';
      }
      if (ACTIONABLE.has(r.parsed.intent)) return dispatch(r);
      if (r.parsed.amount && miss < 2) return entryFlow({ type: 'udhaar', amount: r.parsed.amount, transcript: r.parsed.transcript });
      if (miss === 0) { await say('repeat1'); continue; }
      if (miss === 1) {
        // short questions: name first, then amount
        const got = await askName();
        const amount = got ? await askAmount() : null;
        if (got && amount) return entryFlow({ type: 'udhaar', name: got.name, matches: got.matches, amount });
      }
      break;
    }
    await say('tapMode');
    return tapFlow();
  }

  async function run(fn) {
    if (busy) return;
    busy = true;
    cancelled = false;
    try {
      await fn();
    } catch (e) {
      if (!(e instanceof Cancelled)) {
        console.error(e);
        toast(e.message || t('errorGeneric'), 'bad');
      }
    } finally {
      busy = false;
      setMic('idle');
      setLevel(0);
      if (cancelled) { closeCard(); setStatus(t('stopped')); }
    }
  }

  return {
    onMic() {
      if (busy) {
        if (isCapturing()) stopCapture('manual');
        return;
      }
      closeCard();
      run(commandLoop);
    },
    cancel() {
      cancelled = true;
      stopCapture('cancel');
      stopSpeaking();
      cardReject?.(new Cancelled());
    },
    speakBalance(c) {
      const lang = state.lang === 'auto' ? (state.shop?.lang || 'hi') : state.lang;
      run(() => say(c.balance > 0 ? 'balance' : 'balanceZero', { name: c.name, amount: c.balance }, { lang }));
    },
    tapEntry() {
      return new Promise(resolve => run(async () => resolve(await tapFlow())).then(() => resolve(false)));
    },
    saveLater() {
      if (busy) {
        const clip = lastClip;
        const t = lastTranscript;
        this.cancel();
        setTimeout(() => run(() => savePending(clip, t)), 50);
        return;
      }
      // no time now: just record the entry as a raw clip, no questions asked
      run(async () => {
        setStatus(t('speakLater'));
        setMic('listening');
        const cap = await capture({ lang: locale(shopLang()), recognize: canRecognize && !useGemini(), onInterim: setTranscript, onLevel: setLevel });
        await savePending(cap.blob, cap.transcript);
      });
    },
  };
}
