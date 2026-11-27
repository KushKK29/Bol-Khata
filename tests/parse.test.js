import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUtterance } from '../shared/parse.js';
import { evalNumber, tokenize, translit, amountInWords, skel } from '../shared/text.js';
import { PROMPTS } from '../shared/i18n.js';

// [utterance, intent, name (or null), amount (or null)]
const CASES = [
  ['Ramesh ji ne 450 ka saman liya, udhaar likh do', 'add_udhaar', 'Ramesh', 450],
  ['रमेश जी ने 450 का सामान लिया उधार लिख दो', 'add_udhaar', 'Ramesh', 450],
  ['Ramesh ji ne chaar sau pachaas ka saman liya', 'add_udhaar', 'Ramesh', 450],
  ['रमेश ने चार सौ पचास का सामान लिया', 'add_udhaar', 'Ramesh', 450],
  ['Sunita tai ne saadhe teen sau ka saman liya', 'add_udhaar', 'Sunita', 350],
  ['Imran bhai ka dedh sau udhaar likho', 'add_udhaar', 'Imran', 150],
  ['Murugan anna 2 kilo chawal 120 rupaye udhaar', 'add_udhaar', 'Murugan', 120],
  ['Sharma ji 1,200 rupaye udhaar', 'add_udhaar', 'Sharma', 1200],
  ['Ramesh ₹450 udhaar', 'add_udhaar', 'Ramesh', 450],
  ['Ramesh ka 4 hazaar 500 likh do', 'add_udhaar', 'Ramesh', 4500],
  ['Imran ne do hazaar paanch sau ka saman liya', 'add_udhaar', 'Imran', 2500],
  ['दो हज़ार पाँच सौ रुपये उधार इमरान', 'add_udhaar', null, 2500],
  ['Ramesh ne ek sau do rupaye ka saman liya', 'add_udhaar', 'Ramesh', 102],
  ['Sunita ne dhai sau ka doodh liya', 'add_udhaar', 'Sunita', 250],
  ['Ramesh took goods worth 300 rupees on credit', 'add_udhaar', 'Ramesh', 300],
  ['Add 75 rupees credit for Imran', 'add_udhaar', 'Imran', 75],
  ['Ramesh pachas rupaye', 'add_udhaar', 'Ramesh', 50],
  ['Murugan ne sava sau ka saman liya', 'add_udhaar', 'Murugan', 125],
  ['Ramesh ne 200 diye', 'add_payment', 'Ramesh', 200],
  ['रमेश ने 200 दिए', 'add_payment', 'Ramesh', 200],
  ['Imran bhai ne paanch sau jama kiye', 'add_payment', 'Imran', 500],
  ['Sunita ne 1000 rupaye wapas diye', 'add_payment', 'Sunita', 1000],
  ['Murugan paid 250', 'add_payment', 'Murugan', 250],
  ['Ramesh se teen sau mile', 'add_payment', 'Ramesh', 300],
  ['Ramesh ka kitna hua', 'query_balance', 'Ramesh', null],
  ['रमेश का कितना हुआ', 'query_balance', 'Ramesh', null],
  ['Imran bhai ka hisaab batao', 'query_balance', 'Imran', null],
  ['How much does Sunita owe', 'query_balance', 'Sunita', null],
  ['Aaj kis kis ka udhaar baaki hai', 'query_list', null, null],
  ['Sabse jyada udhaar kiska hai', 'query_list', null, null],
  ['kitna baaki hai sabka', 'query_list', null, null],
  ['Ramesh ko yaad dilao', 'remind', 'Ramesh', null],
  ['Imran bhai ko reminder bhejo', 'remind', 'Imran', null],
  ['Send reminder to Sunita', 'remind', 'Sunita', null],
  ['pichli entry hatao', 'undo', null, null],
  ['undo', 'undo', null, null],
  ['galti ho gayi mita do', 'undo', null, null],
  ['baad mein', 'later', null, null],
  ['abhi nahi baad me karenge', 'later', null, null],
  ['naya customer Raju add karo', 'add_customer', 'Raju', null],
  ['नया ग्राहक राजू जोड़ो', 'add_customer', 'Raju', null],
  ['haan', 'answer', null, null],
  ['हाँ सही है', 'answer', null, null],
  ['nahi', 'answer', null, null],
  ['nahi 540', 'answer', null, 540],
];

test('parser phrase set: at least 90% correct', () => {
  const failures = [];
  for (const [text, intent, name, amount] of CASES) {
    const r = parseUtterance(text);
    // names keep their spoken script ("रमेश"), so compare by sound
    const nameOk = name === null || skel(r.name || '').startsWith(skel(name));
    if (r.intent !== intent || !nameOk || r.amount !== amount) failures.push({ text, got: { intent: r.intent, name: r.name, amount: r.amount } });
  }
  const pass = (CASES.length - failures.length) / CASES.length;
  if (failures.length) console.log('parser misses:', JSON.stringify(failures, null, 1));
  assert.ok(CASES.length >= 40, 'phrase set should have 40+ cases');
  assert.ok(pass >= 0.9, `pass rate ${Math.round(pass * 100)}%`);
});

test('yes/no answers across languages', () => {
  for (const y of ['haan', 'haan ji', 'sahi hai', 'theek hai', 'ok', 'yes', 'aama', 'avunu', 'ho', 'हाँ', 'bilkul']) assert.equal(parseUtterance(y).answer, 'yes', y);
  for (const n of ['nahi', 'nahin', 'no', 'galat hai', 'nako', 'illa', 'ledu', 'नहीं', 'ji nahi']) assert.equal(parseUtterance(n).answer, 'no', n);
});

test('number evaluation', () => {
  const ev = s => evalNumber(tokenize(s));
  assert.equal(ev('saadhe teen sau'), 350);
  assert.equal(ev('dedh hazaar'), 1500);
  assert.equal(ev('dhai sau'), 250);
  assert.equal(ev('paune do sau'), 175);
  assert.equal(ev('ek lakh bees hazaar'), 120000);
  assert.equal(ev('four hundred fifty'), 450);
  assert.equal(ev('4 hazaar 500'), 4500);
  assert.equal(ev('nooru'), 100);
});

test('"do" after a digit is the verb, not 2', () => {
  assert.equal(parseUtterance('Ramesh ko 200 do').amount, 200);
  assert.equal(parseUtterance('udhaar likh do').amount, null);
});

test('quantity numbers lose to rupee amounts', () => {
  assert.equal(parseUtterance('Imran 5 kilo aata 230 ka').amount, 230);
});

test('transliteration', () => {
  assert.equal(translit('उधार'), 'udhaar');
  assert.equal(translit('रमेश'), 'ramesh');
  assert.equal(translit('पाँच'), 'paanch');
});

test('amount in words', () => {
  assert.equal(amountInWords(2500), 'do hazaar paanch sau');
  assert.equal(amountInWords(450), 'chaar sau pachaas');
});

test('Hindi help-screen examples all parse', () => {
  const r = t => parseUtterance(t);
  assert.equal(r('रमेश को याद दिलाओ').intent, 'remind');
  assert.equal(r('पिछली एंट्री हटाओ').intent, 'undo');
  assert.equal(r('नया ग्राहक राजू जोड़ो').name, 'राजू');
});

test('every written language has every spoken prompt, with the same blanks', () => {
  // {words} is Hinglish number words, used by the Hindi prompt only
  const blanks = s => (s.match(/\{\w+\}/g) || []).filter(b => b !== '{words}').sort().join();
  for (const [lang, set] of Object.entries(PROMPTS)) {
    assert.deepEqual(Object.keys(set).sort(), Object.keys(PROMPTS.en).sort(), lang);
    for (const [key, text] of Object.entries(set)) assert.equal(blanks(text), blanks(PROMPTS.en[key]), `${lang}.${key}`);
  }
});

test('yes/no said in Tamil, Telugu, Bengali and Gujarati script', () => {
  for (const y of ['ஆமாம்', 'சரி', 'అవును', 'হ্যাঁ', 'હા']) assert.deepEqual([parseUtterance(y).answer, parseUtterance(y).intent], ['yes', 'answer'], y);
  for (const n of ['இல்லை', 'కాదు', 'না', 'ના']) assert.equal(parseUtterance(n).answer, 'no', n);
});
