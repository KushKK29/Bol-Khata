// Rule-based understanding for keyless mode. Works on Hinglish, Devanagari Hindi
// and English, with a few common words from other Indian languages.
// Gemini mode replaces this with a model call but returns the same shape.
import { tokenize, translit, skel, levenshtein, numberKind, evalNumber } from './text.js';

const list = s => s.split(',').map(p => p.trim().split(/\s+/).map(skel).join(' '));

const KW = {
  payment: list('diye, diya, die, diyo, de gaya, de gaye, de gayi, de diye, jama, chukaya, chuka diya, lautaya, wapas diye, wapas kiye, paid, pay kiya, payment, received, mile, mila, bhara, bhar diya, dile, dila, kuduthar, kuduthaar, ichadu, ichchadu, diyechhe, deposit, return kiya, gave'),
  udhaar: list('udhaar, udhar, udhari, likh, likho, likhna, likhdo, likh do, khate, khata, khaate, saman liya, liya, lia, le gaya, le gaye, le gayi, credit, kharida, kharide, ghetla, ghetle, vangi, vaangi, tisukunnadu, nilo, niyechhe, took, taken, bought'),
  balance: list('kitna, kitne, kitni, hisab, hisaab, balance, baki, baaki, bakaya, total, kiti, evvalavu, entha, koto, how much, owe, owes'),
  list: list('kis kis, kaun kaun, kon kon, sabka, sab ka, sabhi, list, top, sabse jyada, sabse zyada, sabse adhik, kisne, kiska kiska, everyone, sagle, who owes'),
  remind: list('yaad, remind, reminder, message, msg, whatsapp, sms, bhej, bhejo, tagada, takaza, notify'),
  undo: list('undo, cancel karo, galti, mita, mitao, mita do, hata, hatao, hata do, delete, pichla, pichli, last wala, last entry'),
  later: list('baad mein, baad me, baadme, later, abhi nahi, ruko, pending, rakh lo, save karo'),
  newCustomer: list('naya, nayi, naye, new customer, add customer, naya grahak'),
};
const YES = new Set(list('haan, han, haa, haanji, hanji, sahi, theek, thik, thikhai, okay, okk, yes, yeah, yep, bilkul, hoy, aama, aamam, avunu, avnu, haudu, hya, hyan, sari, correct, done, confirm, chalega, haji'));
const WEAK_YES = new Set(list('ha, ji, ho, ok, hmm, h'));
const NO = new Set(list('nahi, nahin, nai, na, naa, no, nope, galat, mat, nako, illa, illai, ledu, kadu, wrong, cancel, rehne'));

const CURRENCY = new Set(list('rupaye, rupay, rupae, rupees, rupee, rs, rupiya, rupiye, rupaiya, rupya, rupaiye, rupaye, taka, rubai, rupayalu, inr'));
const OF = new Set(list('ka, ki, ke, kaa, cha, chi, che, of'));
const QTY = new Set(list('kilo, kg, kilogram, gram, gm, g, litre, liter, ltr, packet, paket, dozen, darjan, piece, pis, bori, bag, bottle, ml, pav, paav, kilos, packets'));

const ITEMS = list('chawal, chaval, rice, doodh, dudh, milk, aata, atta, flour, cheeni, chini, shakkar, sugar, tel, oil, dal, daal, sabun, soap, biscuit, chai, chaipatti, tea, namak, salt, masala, ghee, anda, ande, eggs, egg, bread, pav, maggi, paneer, dahi, makhan, butter, maida, besan, sooji, suji, rava, poha, haldi, mirch, jeera, rajma, chana, sabzi, sabji, coldrink, cold drink, sharbat, cigarette, agarbatti, battery, recharge, shampoo, toothpaste, colgate, surf, detergent, namkeen, chips, kurkure');
const GENERIC = new Set(list('saman, samaan, sauda, grocery, kirana, goods, items, cheez, cheezein'));

const PARTICLES = list('ne, ka, ki, ke, ko, se, me, mein, mai, main, hai, he, hain, ho, hua, hue, hui, tha, the, thi, aaj, abhi, kal, naam, par, pe, wala, wali, wale, kya, kar, karo, kardo, kar do, do, de, dena, dedo, aur, and, please, plz, the, of, has, to, for, a, an, is, was, gaya, gaye, gayi, bol, bolo, batao, bata, bataiye, mera, meri, mere, uska, uski, uske, unka, unki, unke, apna, apne, abhi, ab, toh, to, bhi, sirf, bas, ek, entry, account, add, karna, kijiye, karde, dijiye, de do, hamare, hamara, yahan, wahan, how, much, does, did, send, give, what, who, today, please, worth, on, by, from, with, in, ji, bhai, bhaiya, anna, akka, tai, didi, aunty, auntie, uncle, saab, sahab, sir, madam, mausi, chacha, chachi, kaka, kaki, dada, dadi, babu, seth, lala, bhabhi, garu, amma, appa, dilao, dila, de, karo, wapas, jodo, jod, jodiye, jodna, jodo ji, aaj ka, abhi tak, tak, kis, kaun, kon, sab, sabse, jyada, zyada');

const STOP = new Set([...Object.values(KW).flat(), ...YES, ...WEAK_YES, ...NO, ...CURRENCY, ...QTY, ...ITEMS, ...GENERIC, ...PARTICLES].flatMap(p => p.split(' ')));

function phraseHits(skels, phrases) {
  const joined = ` ${skels.join(' ')} `;
  return phrases.some(p => {
    if (joined.includes(` ${p} `)) return true;
    if (p.includes(' ')) return false;
    // Devanagari keeps medial schwas ("कितना" → "kitana"), so compare without "a" too
    const bare = p.replace(/a/g, '');
    return skels.some(s => (p.length >= 4 && bare.length >= 3 && s.replace(/a/g, '') === bare)
      || (p.length >= 6 && s.length >= 6 && levenshtein(s, p) <= 1));
  });
}

/** Find the money amount among number runs, preferring runs next to currency words. */
export function findAmount(tokens) {
  const runs = [];
  for (let i = 0; i < tokens.length; i++) {
    const kind = numberKind(tokens[i]);
    if (!kind) continue;
    const start = i;
    const run = [];
    while (i < tokens.length) {
      const k = numberKind(tokens[i]);
      if (!k) break;
      // "200 do" → the "do" after a digit is the verb "give", not 2
      if (k === 'ambiguous' && run.length && numberKind(run[run.length - 1]) === 'digit') break;
      run.push(tokens[i]);
      i++;
    }
    i--;
    const next = skel(tokens[start + run.length] || '');
    const prev = skel(tokens[start - 1] || '');
    const meaningful = run.some(t => numberKind(t) !== 'ambiguous') || CURRENCY.has(next) || OF.has(next) || QTY.has(next);
    if (!meaningful) continue;
    if (run.length === 1 && skel(run[0]) === 'k') continue;
    let score = 0;
    if (CURRENCY.has(next) || CURRENCY.has(prev)) score += 3;
    if (OF.has(next)) score += 1;
    if (QTY.has(next)) score -= 3;
    runs.push({ value: evalNumber(run), score, start });
  }
  if (!runs.length) return null;
  runs.sort((a, b) => b.score - a.score || b.start - a.start);
  return runs[0].value > 0 ? runs[0].value : null;
}

// Works on the original words so a Devanagari name stays "राजू", not "Raajoo".
function findName(text) {
  const words = [];
  for (const raw of String(text).split(/[\s,.?!।"'“”]+/).filter(Boolean)) {
    const k = skel(raw);
    const isStop = !k || STOP.has(k) || numberKind(translit(raw).toLowerCase()) || /^[₹\d]/.test(raw) || k.length < 2;
    if (isStop) {
      if (words.length) break;
      continue;
    }
    words.push(raw);
    if (words.length === 3) break;
  }
  if (!words.length) return null;
  return words.map(w => (/^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
}

const SCRIPTS = [[/[஀-௿]/, 'ta'], [/[ఀ-౿]/, 'te'], [/[ঀ-৿]/, 'bn'], [/[઀-૿]/, 'gu'], [/[ಀ-೿]/, 'kn'], [/[ഀ-ൿ]/, 'ml'], [/[਀-੿]/, 'pa'], [/[଀-୿]/, 'or'], [/[ऀ-ॿ]/, 'hi']];
const HINDI_HINTS = new Set(list('ne, ka, ki, ke, ko, hai, udhaar, udhar, diye, liya, kitna, haan, nahi, likh, rupaye, sau, hazaar, baki, yaad'));

export function detectLang(text, skels) {
  for (const [re, code] of SCRIPTS) if (re.test(text)) return code;
  return skels.some(s => HINDI_HINTS.has(s)) ? 'hi' : 'en';
}

// yes/no in scripts the transliterator does not read
const words = s => s.normalize('NFC').split(/[\s,.?!।"'“”]+/).filter(Boolean);
const NATIVE_YES = new Set(words('ஆமாம் ஆமா ஆம் சரி అవును ఔను సరే হ্যাঁ হ্যা হা ঠিক હા હાં બરાબર સાચું'));
const NATIVE_NO = new Set(words('இல்லை இல்ல வேண்டாம் కాదు లేదు వద్దు না নয় ভুল ના નહીં નહિ ખોટું'));

function nativeAnswer(text) {
  const said = words(text);
  if (said.some(w => NATIVE_NO.has(w))) return 'no';
  return said.some(w => NATIVE_YES.has(w)) ? 'yes' : null;
}

export function answerOf(skels) {
  if (skels.some(s => NO.has(s))) return 'no';
  if (skels.some(s => YES.has(s))) return 'yes';
  if (skels.length <= 3 && skels.some(s => WEAK_YES.has(s))) return 'yes';
  return null;
}

/**
 * Parse one utterance.
 * @returns {{intent:string, name:string|null, amount:number|null, items:string[], answer:'yes'|'no'|null, lang:string, confidence:number, transcript:string}}
 */
export function parseUtterance(text) {
  const transcript = String(text || '').trim();
  const tokens = tokenize(transcript);
  const skels = tokens.map(skel);
  const amount = findAmount(tokens);
  const name = findName(transcript);
  const items = [...new Set(tokens.filter(t => ITEMS.includes(skel(t))))];
  const answer = answerOf(skels) || nativeAnswer(transcript);
  const lang = detectLang(transcript, skels);
  const has = key => phraseHits(skels, KW[key]);

  let intent = 'unknown';
  if (!tokens.length) intent = answer ? 'answer' : 'empty';
  else if (has('undo')) intent = 'undo';
  else if (has('later')) intent = 'later';
  else if (amount != null && (name || has('udhaar') || has('payment'))) intent = has('payment') ? 'add_payment' : 'add_udhaar';
  else if (has('remind')) intent = 'remind';
  else if (has('list')) intent = 'query_list';
  else if (has('balance')) intent = name ? 'query_balance' : 'query_list';
  else if (has('newCustomer') && name) intent = 'add_customer';
  else if (answer) intent = 'answer';

  let confidence = 0.4;
  if (intent !== 'unknown' && intent !== 'empty') confidence += 0.3;
  if (amount != null) confidence += 0.15;
  if (name) confidence += 0.15;

  return { intent, name, amount, items, answer, lang, confidence: Math.min(1, Math.round(confidence * 100) / 100), transcript };
}
