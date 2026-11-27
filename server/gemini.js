// Optional Gemini integration. Every function returns null on any failure so
// callers fall back to the keyless rule-based path.

const KEY = () => process.env.GEMINI_API_KEY?.trim();
const MODEL = () => process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
const TIMEOUT_MS = 9000;

export const geminiEnabled = () => {
  const k = KEY();
  return !!k && !/your-gemini-api-key/i.test(k);
};
export const geminiModel = MODEL;

const INTENTS = ['add_udhaar', 'add_payment', 'query_balance', 'query_list', 'remind', 'undo', 'later', 'add_customer', 'answer', 'unknown', 'empty'];

const UNDERSTAND_SCHEMA = {
  type: 'OBJECT',
  properties: {
    transcript: { type: 'STRING', description: 'Exact words spoken, in the original script' },
    lang: { type: 'STRING', description: 'ISO 639-1 code of the main spoken language: hi, en, mr, ta, te, bn, gu, kn, ml, pa, or' },
    intent: { type: 'STRING', enum: INTENTS },
    customer_name: { type: 'STRING', nullable: true, description: 'Customer name in Latin script, without honorifics like ji/bhai/anna/tai' },
    amount: { type: 'NUMBER', nullable: true, description: 'Money amount in rupees as a number' },
    items: { type: 'ARRAY', items: { type: 'STRING' } },
    answer: { type: 'STRING', enum: ['yes', 'no', 'none'] },
    confidence: { type: 'NUMBER' },
  },
  required: ['transcript', 'lang', 'intent', 'answer', 'confidence'],
};

function instructions(customers, expect) {
  return `You understand short spoken commands from an Indian kirana (grocery) shopkeeper who keeps a credit ledger (udhaar khata).
Speech may be in any Indian language or a mix (Hinglish, Tanglish, etc.). Numbers may be words ("paanch sau", "nooru", "saadhe teen sau" = 350, "dedh hazaar" = 1500) or digits.
Intents:
- add_udhaar: customer took goods on credit ("Ramesh ji ne 450 ka saman liya, udhaar likh do")
- add_payment: customer paid money back ("Ramesh ne 200 diye")
- query_balance: how much one customer owes ("Ramesh ka kitna hua")
- query_list: who owes / top dues ("aaj kis kis ka baaki hai")
- remind: send payment reminder to a customer ("Ramesh ko yaad dilao")
- undo: remove the last entry
- later: save for later / no time now ("baad mein")
- add_customer: add a new customer by name
- answer: only a yes/no reply, possibly with a corrected amount or name
- unknown / empty: anything else, or silence/noise
"answer" field: yes/no if the utterance contains agreement or refusal in any language (haan, aama, avunu, ho, hya, sari, ok = yes; nahi, illa, ledu, nako = no), else none.
Known customers (prefer these spellings when the spoken name matches): ${customers.map(c => c.name).join(', ') || 'none'}.
The app is currently expecting: ${expect || 'a command'}.
Never invent an amount or name that was not spoken. If the audio is silent or unclear, return intent "empty" with confidence below 0.3.`;
}

async function call(parts, schema) {
  if (!geminiEnabled()) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL())}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY() },
      signal: ctrl.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0,
          responseMimeType: 'application/json',
          ...(schema && { responseSchema: schema }),
          ...(/2\.5-flash/.test(MODEL()) && { thinkingConfig: { thinkingBudget: 0 } }),
        },
      }),
    });
    if (!res.ok) {
      console.warn(`[gemini] HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return null;
    }
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('');
    return text ? JSON.parse(text) : null;
  } catch (e) {
    console.warn(`[gemini] ${e.name === 'AbortError' ? 'timeout' : e.message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function normalize(r) {
  if (!r || typeof r !== 'object') return null;
  const amount = typeof r.amount === 'number' && r.amount > 0 && r.amount < 1e7 ? Math.round(r.amount * 100) / 100 : null;
  return {
    transcript: String(r.transcript || ''),
    lang: /^[a-z]{2}$/.test(r.lang) ? r.lang : 'hi',
    intent: INTENTS.includes(r.intent) ? r.intent : 'unknown',
    name: r.customer_name ? String(r.customer_name).slice(0, 60) : null,
    amount,
    items: Array.isArray(r.items) ? r.items.slice(0, 10).map(String) : [],
    answer: r.answer === 'yes' || r.answer === 'no' ? r.answer : null,
    confidence: typeof r.confidence === 'number' ? r.confidence : 0.5,
    source: 'gemini',
  };
}

/** Understand recorded audio (base64 WAV) in one model call: transcript + language + intent. */
export async function understandAudio(base64, mime, customers, expect) {
  return normalize(await call([
    { text: instructions(customers, expect) },
    { inline_data: { mime_type: mime || 'audio/wav', data: base64 } },
  ], UNDERSTAND_SCHEMA));
}


// ponytail: in-memory translation cache, unbounded; fine for a fixed set of prompts per language
const cache = new Map();

/** Translate short UI/spoken strings into a language, keeping names and numbers. */
export async function translate(texts, lang) {
  const out = new Array(texts.length);
  const missing = [];
  texts.forEach((t, i) => {
    const hit = cache.get(`${lang}\u0000${t}`);
    if (hit) out[i] = hit; else missing.push(i);
  });
  if (missing.length) {
    const r = await call([{ text: `Translate each string into the language with ISO code "${lang}", in its native script, in a warm spoken tone a shopkeeper would use. Keep people's names, numbers, ₹ amounts and URLs unchanged. Return a JSON array of strings in the same order.\n${JSON.stringify(missing.map(i => texts[i]))}` }],
      { type: 'ARRAY', items: { type: 'STRING' } });
    if (!Array.isArray(r) || r.length !== missing.length) return null;
    missing.forEach((i, j) => {
      out[i] = String(r[j]);
      cache.set(`${lang}\u0000${texts[i]}`, out[i]);
    });
  }
  return out;
}
