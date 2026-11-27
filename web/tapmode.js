// Tap mode: the last rung of the failure ladder. Recent customers, first-letter
// search, a big number pad and quick amounts. No keyboard needed.
import { formatRupees } from '/shared/text.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAX_AMOUNT = 10000000;

export function openTapMode({ customers = [], customer = null, type = 'udhaar' } = {}) {
  const root = $('#tapmode');
  let selected = customer;
  let letter = '';
  let digits = '';
  let kind = type;

  const recent = () => [...customers].sort((a, b) => (b.last_at || '').localeCompare(a.last_at || '')).slice(0, 6);
  const letters = [...new Set(customers.map(c => c.name[0].toUpperCase()))].sort();

  function render() {
    root.querySelectorAll('[data-tap-type]').forEach(b => b.setAttribute('aria-checked', b.dataset.tapType === kind));
    $('#tap-letters').innerHTML = letters.map(l => `<button type="button" data-letter="${esc(l)}" aria-pressed="${l === letter}">${esc(l)}</button>`).join('');
    const list = letter ? customers.filter(c => c.name[0].toUpperCase() === letter) : recent();
    $('#tap-customers').innerHTML = list.map(c => `<button type="button" class="chip" data-pick="${c.id}" aria-pressed="${selected?.id === c.id}">${esc(c.name)}${c.balance > 0 ? ` <small>${formatRupees(c.balance)}</small>` : ''}</button>`).join('');
    $('#tap-amount').textContent = `${selected ? selected.name + ' · ' : ''}${formatRupees(Number(digits || 0))}`;
    $('#tap-ok').disabled = !selected || !Number(digits);
  }

  $('#tap-quick').innerHTML = [50, 100, 200, 500].map(n => `<button type="button" data-quick="${n}">+₹${n}</button>`).join('');
  $('#tap-keys').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k => `<button type="button" data-key="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('');

  return new Promise(resolve => {
    const close = value => {
      root.hidden = true;
      root.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      resolve(value);
    };
    function onClick(e) {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.tap === 'close') return close(null);
      if (t.dataset.tap === 'ok') return close({ customer: selected, amount: Number(digits), type: kind });
      if (t.dataset.tapType) kind = t.dataset.tapType;
      if (t.dataset.letter) letter = letter === t.dataset.letter ? '' : t.dataset.letter;
      if (t.dataset.pick) selected = customers.find(c => String(c.id) === t.dataset.pick) || null;
      if (t.dataset.quick) digits = String(Math.min(MAX_AMOUNT, Number(digits || 0) + Number(t.dataset.quick)));
      if (t.dataset.key) {
        if (t.dataset.key === '⌫') digits = digits.slice(0, -1);
        else if (Number(digits + t.dataset.key) <= MAX_AMOUNT) digits = String(Number(digits + t.dataset.key) || '');
      }
      render();
    }
    const onKey = e => { if (e.key === 'Escape') close(null); };
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    root.hidden = false;
    render();
    root.querySelector('[data-tap="close"]').focus();
  });
}
