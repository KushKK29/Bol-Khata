// One receipt renderer for the app screen, the customer's pay page, the WhatsApp text and image.
import { formatRupees } from './text.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const money = n => (n < 0 ? '−' : '') + formatRupees(Math.abs(n));
const signed = l => (l.type === 'payment' ? '−' : '+') + formatRupees(l.amount);

/** Rows shared by both renderers; r = { labels, lines, previous, due } */
function rows(r) {
  const out = r.previous ? [['', r.labels.previous, money(r.previous)]] : [];
  for (const l of r.lines) out.push([l.date, r.labels[l.type], signed(l)]);
  return out;
}
const total = r => (r.due < 0 ? [r.labels.advance, formatRupees(-r.due)] : [r.labels.due, formatRupees(r.due)]);

/** Plain text for WhatsApp. */
export function receiptText(r) {
  return [
    `${r.shop} · ${r.labels.title} ${r.date}`,
    r.customer,
    ...rows(r).map(cells => cells.filter(Boolean).join('  ')),
    `*${total(r).join(': ')}*`,
  ].join('\n');
}

export function receiptHTML(r) {
  const [label, amount] = total(r);
  return `<div class="receipt">
    <p class="receipt-head"><strong>${esc(r.shop)}</strong><span>${esc(r.labels.title)} · ${esc(r.date)}</span></p>
    <p class="receipt-name">${esc(r.customer)}</p>
    <table><tbody>${rows(r).map(([d, what, amt]) => `<tr><td>${esc(d)}</td><td>${esc(what)}</td><td>${esc(amt)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><th colspan="2">${esc(label)}</th><td>${esc(amount)}</td></tr></tfoot></table>
  </div>`;
}

/** Browser only: the receipt drawn as a PNG, so it can be sent as a picture. `footer` is the UPI ID line. */
export function receiptPNG(r, footer = '') {
  const W = 720, PAD = 40, ROW = 56;
  const lines = rows(r);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = 270 + lines.length * ROW + (footer ? 60 : 0);
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, canvas.height);
  g.fillStyle = '#111';
  // the last argument of fillText squeezes long names instead of letting them overlap
  const text = (s, x, y, { size = 28, bold = false, right = false, max = W - 2 * PAD } = {}) => {
    g.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
    g.textAlign = right ? 'right' : 'left';
    g.fillText(s, x, y, max);
  };
  const rule = y => g.fillRect(PAD, y, W - 2 * PAD, 3);
  text(r.shop, PAD, 70, { size: 38, bold: true });
  text(`${r.labels.title} · ${r.date}`, PAD, 110, { size: 24 });
  rule(130);
  text(r.customer, PAD, 178, { size: 32, bold: true });
  let y = 232;
  for (const [date, what, amount] of lines) {
    text(date, PAD, y, { max: 110 });
    text(what, PAD + 130, y, { max: 320 });
    text(amount, W - PAD, y, { right: true, max: 180 });
    y += ROW;
  }
  rule(y - 30);
  const [label, amount] = total(r);
  text(label, PAD, y + 20, { size: 34, bold: true, max: 360 });
  text(amount, W - PAD, y + 20, { size: 44, bold: true, right: true, max: 260 });
  if (footer) text(footer, PAD, y + 80, { size: 26 });
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Receipt image failed'))), 'image/png'));
}
