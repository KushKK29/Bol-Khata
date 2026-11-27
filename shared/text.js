// Text helpers shared by browser and server: Devanagari → Latin transliteration,
// spelling-tolerant "skeleton" keys, edit distance, and number-word parsing.

const CONS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l', 'क़': 'q', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
};
const VOWELS = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o' };
const MATRAS = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
const VIRAMA = '्';
const NUKTA = '़';

/** Transliterate Devanagari to rough Hinglish Latin. Non-Devanagari text passes through. */
export function translit(input) {
  let out = '';
  let pendingA = false; // consonant waiting for its inherent "a"
  for (const ch of String(input).normalize('NFC')) {
    if (CONS[ch]) {
      if (pendingA) out += 'a';
      out += CONS[ch];
      pendingA = true;
    } else if (MATRAS[ch]) {
      out += MATRAS[ch];
      pendingA = false;
    } else if (ch === VIRAMA) {
      pendingA = false;
    } else if (ch === NUKTA) {
      // ignore
    } else if (ch === 'ं' || ch === 'ँ') {
      if (pendingA) out += 'a';
      pendingA = false;
      out += 'n';
    } else if (ch === 'ः') {
      if (pendingA) out += 'a';
      pendingA = false;
      out += 'h';
    } else if (VOWELS[ch]) {
      if (pendingA) out += 'a';
      pendingA = false;
      out += VOWELS[ch];
    } else if (ch >= '०' && ch <= '९') {
      pendingA = false;
      out += String(ch.charCodeAt(0) - 0x0966);
    } else {
      pendingA = false; // word end: schwa deletion drops the inherent "a"
      out += ch === '।' ? '.' : ch;
    }
  }
  return out;
}

/** Spelling-tolerant key: "udhaar", "udhar", "उधार" → "udhar". */
export function skel(word) {
  return translit(word).toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/w/g, 'v').replace(/z/g, 'j').replace(/ph/g, 'f').replace(/q/g, 'k')
    .replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u')
    .replace(/([a-z])\1+/g, '$1');
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

export const similarity = (a, b) => 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1);

/** Split text into tokens after transliteration, separating ₹/rs from digits and joining "4,500". */
export function tokenize(text) {
  return translit(text).toLowerCase()
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/₹\s*/g, ' rs ')
    .replace(/(\d)(rs|k)\b/g, '$1 $2')
    .replace(/\brs\.?(\d)/g, 'rs $1')
    .split(/[^a-z0-9.]+/)
    .map(t => t.replace(/^\.+|\.+$/g, ''))
    .filter(Boolean);
}

// --- Number words -----------------------------------------------------------

// Index = value. Variants separated by "|". Hinglish spellings as people type/ASR outputs them.
const HINDI_1_99 = [
  'shunya|zero', 'ek', 'do', 'teen|tin', 'chaar|char', 'paanch|panch', 'chhah|chhe|chah|che', 'saat|sat', 'aath|ath', 'nau|nao',
  'das|dus', 'gyarah|gyara|igyarah', 'barah|bara', 'terah|tera', 'chaudah|chauda|choda', 'pandrah|pandra', 'solah|sola', 'satrah|satra', 'atharah|athara', 'unnis|unees',
  'bees|bis', 'ikkis|ikis', 'bais|baais', 'teis|taees|teyis', 'chaubis|chobis', 'pachchis|pachis', 'chhabbis|chabbis', 'sattais|sataees', 'atthais|athais', 'untis|unatis',
  'tees|tis', 'iktis|ikattis', 'battis', 'taintis|tetis', 'chauntis|chautis', 'paintis|petis', 'chhattis|chattis', 'saintis|setis', 'adtis|artis', 'untalis|unchalis',
  'chalis|chaalis', 'iktalis|ikchalis', 'bayalis|byalis', 'taintalis|tetalis', 'chavalis|chauvalis', 'paintalis|petalis', 'chhiyalis|chiyalis', 'saintalis|setalis', 'adtalis|artalis', 'unchas|unchaas',
  'pachaas|pachas', 'ikyavan|ikyawan', 'bavan|baawan', 'tirpan|tirepan', 'chauvan|chauwan', 'pachpan', 'chhappan|chappan', 'sattavan|sattawan', 'atthavan|athawan', 'unsath',
  'saath|sath', 'iksath', 'basath|baasath', 'tirsath|tiresath', 'chausath|chaunsath', 'painsath|pensath', 'chhiyasath|chiyasath', 'sarsath|sadsath', 'arsath|adsath', 'unhattar',
  'sattar', 'ikhattar', 'bahattar', 'tihattar', 'chauhattar', 'pachhattar|pachattar', 'chhihattar|chihattar', 'satattar|sathattar', 'athhattar|athattar', 'unasi|unyasi',
  'assi|asi', 'ikyasi', 'bayasi', 'tirasi', 'chaurasi', 'pachasi', 'chhiyasi', 'sattasi', 'atthasi', 'navasi|nawasi',
  'nabbe|nabe', 'ikyanve', 'banve|baanve', 'tiranve', 'chauranve', 'pachanve', 'chhiyanve', 'sattanve', 'atthanve', 'ninyanve|ninyaanve',
];
const ENGLISH = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
// Small regional set (keyless mode only; Gemini mode covers regional languages properly).
const REGIONAL = { onnu: 1, rendu: 2, moonu: 3, naalu: 4, anju: 5, pathu: 10, ondu: 1, eradu: 2, okati: 1, aidu: 5, ekta: 1, dui: 2 };

const UNITS = new Map();
HINDI_1_99.forEach((v, i) => v.split('|').forEach(w => UNITS.set(skel(w), i)));
for (const [w, n] of Object.entries({ ...ENGLISH, ...REGIONAL })) UNITS.set(skel(w), n);

const MULT = new Map();
for (const w of ['sau', 'sao', 'shau', 'hundred', 'nooru', 'nuru', 'vanda', 'shambhar', 'shambar', 'sho', 'shoo']) MULT.set(skel(w), 100);
for (const w of ['hazaar', 'hazar', 'hajar', 'hajaar', 'thousand', 'aayiram', 'ayiram', 'veyyi', 'k']) MULT.set(skel(w), 1000);
for (const w of ['lakh', 'lac', 'lakhs', 'laakh']) MULT.set(skel(w), 100000);

const FRACTION = new Map([['dedh', 1.5], ['derh', 1.5], ['dhai', 2.5], ['dhaai', 2.5], ['adhai', 2.5]].map(([w, n]) => [skel(w), n]));
const PREFIX = new Map([['saadhe', 0.5], ['sadhe', 0.5], ['sava', 0.25], ['sawa', 0.25], ['paune', -0.25], ['pone', -0.25]].map(([w, n]) => [skel(w), n]));

// "do" (2) is also the verb "give" ("likh do"); words like these only count as
// numbers when another number word or a currency/unit word follows.
const AMBIGUOUS = new Set(['do', 'sat', 'saath', 'ath', 'tin', 'che', 'chhe', 'sath', 'tera', 'bara'].map(skel));

export function numberKind(tok) {
  if (/^\d+(\.\d+)?$/.test(tok)) return 'digit';
  const k = skel(tok);
  if (MULT.has(k)) return 'mult';
  if (FRACTION.has(k)) return 'frac';
  if (PREFIX.has(k)) return 'prefix';
  if (UNITS.has(k)) return AMBIGUOUS.has(k) ? 'ambiguous' : 'unit';
  return null;
}

/** Evaluate a run of number tokens: ["saadhe","teen","sau"] → 350, ["4","hazaar","500"] → 4500. */
export function evalNumber(tokens) {
  let total = 0;
  let current = 0;
  let adjust = 0;
  for (const tok of tokens) {
    const kind = numberKind(tok);
    const k = skel(tok);
    if (kind === 'digit') current += Number(tok);
    else if (kind === 'unit' || kind === 'ambiguous') current += UNITS.get(k);
    else if (kind === 'frac') current += FRACTION.get(k);
    else if (kind === 'prefix') adjust = PREFIX.get(k);
    else if (kind === 'mult') {
      const m = MULT.get(k);
      const base = (current || 1) + adjust;
      adjust = 0;
      if (m === 100) current = base * 100;
      else { total += base * m; current = 0; }
    }
  }
  const n = total + current + adjust;
  return Math.round(n * 100) / 100;
}

/** Hinglish words for an amount, used for the money-safety read-back on screen. */
export function amountInWords(n) {
  const words = i => HINDI_1_99[i].split('|')[0];
  n = Math.floor(n);
  if (n === 0) return words(0);
  const parts = [];
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  const hundred = Math.floor(n / 100); n %= 100;
  if (lakh) parts.push(`${lakh < 100 ? words(lakh) : lakh} lakh`);
  if (thousand) parts.push(`${words(thousand)} hazaar`);
  if (hundred) parts.push(`${words(hundred)} sau`);
  if (n) parts.push(words(n));
  return parts.join(' ');
}

export const formatRupees = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
