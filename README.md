# Bol Khata · बोल खाता

**A voice-first udhaar (credit) ledger for kirana shopkeepers.** Speak one sentence, hear it read back, and the customer says "haan" too. Both sides agree on the same record.

> "Ramesh ji ne 450 ka saman liya, udhaar likh do."
> → *"Ramesh Sharma, ₹450 udhaar. Sahi hai?"* → "Haan"
> → *"Ramesh ji, aapke naam par ₹450 udhaar likh raha hoon. Theek hai?"* → "Haan" (recorded, SHA-256 hashed)
> → **✅ Dono ne maana** (both agreed)

Built for the Scaler × Wispr Flow *Build for Bharat* hackathon. Theme: **Livelihoods and small business**.

---

## Run it (one command, no keys needed)

```bash
git clone https://github.com/KushKK29/bol-khata.git
cd bol-khata
docker compose up --build
```

Open **http://localhost:3000** in **Chrome**, register a shop (mobile number + 4–6 digit PIN), allow the microphone, and tap the big mic.

- No `.env` and no API keys are needed. The app starts in **offline voice** mode.
- New shops come with 5 sample customers (Ramesh Sharma, Ramesh Verma, Sunita Patil, Murugan, Imran Khan), so you can try it straight away.
- Data is kept in a Docker volume (`bolkhata-data`) and survives restarts.

### Optional: AI voice mode with Gemini

```bash
cp .env.example .env
# put your key in .env:  GEMINI_API_KEY=...
docker compose up --build
```

The header badge changes from **🔌 Offline voice** to **✨ AI voice**.

### Run without Docker

```bash
npm install
npm start        # http://localhost:3000 (Node 22.13+)
npm test         # parser, matcher and API tests
```

---

## What works

| Feature | How |
|---|---|
| First run | Pick a language first, then a short guide explains the product and every button, in that language (7 written languages). The **?** button opens it again. |
| Accounts | Register and log in with mobile number + PIN (scrypt-hashed). HttpOnly session cookie. Each shop sees only its own data. 5 wrong PINs lock the number for 15 minutes. |
| Voice entry | Tap the mic and speak. Recording stops on its own when you stop talking, or tap again to stop. |
| Understanding | Intent, customer, amount and items. Number words work: "chaar sau pachaas", "saadhe teen sau" (350), "dedh hazaar" (1500), "4,500", "₹450". |
| Customer matching | Fuzzy and suffix-aware ("Ramesh ji", "Imran bhai", "Sunita tai", "इमरान"). If two match, the app asks aloud "Kaun se?". If none match, it offers to add a new customer. |
| Dual confirmation | Read-back to the shopkeeper, then to the customer in **the customer's language**. The customer's reply is recorded as a short clip and stored with a SHA-256 hash. Entries are marked ✅ *Dono ne maana*, ⚠️ *Customer confirm nahi hua* or ❌ *Customer ne mana kiya*. |
| Consent | Before the first recording, a spoken notice says that only the customer's short "yes" is recorded. |
| Corrections | "Nahi, 350" fixes the amount. "Nahi, Ramesh Verma" switches the customer. |
| Money safety | Amounts over ₹2,000, or more than 10× the customer's usual amount, get a warning and are read back slowly in words. |
| Commands | Payment ("Ramesh ne 200 diye"), balance ("Ramesh ka kitna hua?"), top dues ("Aaj kis kis ka baaki hai?"), undo ("Pichli entry hatao"), reminder ("Ramesh ko yaad dilao"), new customer ("Naya customer Raju add karo"). |
| Receipt and reminders | Open a customer to see the receipt (recent entries and total due) in the customer's language. Send it on WhatsApp as a picture of the receipt with the message: UPI link, plus a link to a web receipt page with a **Pay** button and the live balance. The voice reminder shows the send button only after a spoken yes. |
| Failure ladder | 1st miss: "Dheere boliye, pehle naam phir rakam". 2nd miss: short questions ("Kiska?" then "Kitne rupaye?"). 3rd miss: **tap mode** (recent customers, A–Z, number pad, quick amounts). |
| Pending queue | "Baad mein" saves the raw voice clip to the **Pending** tab to sort out later. Nothing is lost. |
| Buttons everywhere | Every voice question also has big on-screen buttons. Text is 20px or larger and tap targets are 64px or larger. |

## Two voice modes

| | 🔌 Offline voice (default, no key) | ✨ AI voice (`GEMINI_API_KEY` set) |
|---|---|---|
| Speech to text | Chrome Web Speech API, one language at a time (picked in the header) | Gemini hears the recorded audio directly |
| Language | Hindi/Hinglish and English best; other Indian languages via the selector | **Auto-detected**: any Indian language, code-mixed speech |
| Understanding | Built-in rule parser (`shared/parse.js`, 44-phrase test set) | Gemini returns JSON (intent, customer, amount, items, yes/no) |
| Spoken replies | Hindi, English, Marathi, Tamil, Telugu, Bengali, Gujarati, if the device has that voice (else Hindi, with a notice) | Same, plus other languages translated by Gemini |
| If it fails | — | 9 s timeout, then falls back to offline mode automatically |

## Architecture

```
Browser (vanilla JS, no build step)              Node 24 + Express (one container, :3000)
┌───────────────────────────────┐                ┌───────────────────────────────────┐
│ voice.js   conversation flow  │  /api/understand│ routes.js  ledger API (shop-scoped)│
│ speech.js  mic, VAD, TTS, WAV │ ──────────────▶ │ auth.js    phone+PIN, sessions     │
│ tapmode.js fallback keypad    │                │ gemini.js  optional, REST + schema │
│ app.js     screens, auth      │ ◀────────────── │ db.js      SQLite (node:sqlite)    │
└──────────────┬────────────────┘                └──────────────┬────────────────────┘
               └──── shared/ (parse.js, match.js, text.js, i18n.js) ──┘
```

- **No external services are needed.** SQLite is built into Node. Voice clips are files on the volume and are served only to the shop that owns them.
- **Money** is stored as integer paise. Undo is a soft delete (`undone_at`), so history is never lost.
- **Security:** scrypt PIN hashes, constant-time comparison, HttpOnly SameSite cookies, a strict Content-Security-Policy, and every query scoped by `shop_id`. Keys stay on the server only.

## Environment variables

All optional. See [.env.example](.env.example).

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | *(empty)* | Turns on AI voice mode |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Must accept audio input |
| `PORT` | `3000` | Server port |
| `PUBLIC_URL` | *(address in use)* | Base address for the receipt link sent to customers |
| `COOKIE_SECURE` | `false` | Set to `true` when served over HTTPS |

## Honest limits

- **Chrome is recommended.** Offline mode uses Chrome's Web Speech API (Firefox and Safari don't support it). Tap mode works everywhere, and AI mode works in any browser that can record audio.
- Offline recognition handles **one chosen language at a time**. Auto-detection needs AI mode.
- **Noisy shops:** accuracy has not been measured at scale. Every amount is read back to both the shopkeeper and the customer for this reason.
- On some Android phones, Chrome's speech recognition takes the microphone for itself, so the customer's clip may not be saved in offline mode. AI mode records and understands the same audio, so the clip is always kept.
- The voice clip is a **record of agreement, not guaranteed legal proof**. Customers can refuse to be recorded.
- Nothing is sent automatically; the shopkeeper taps send. On phones that can share files, the share sheet opens with the image and message, and the shopkeeper picks the customer's chat. Elsewhere the image is copied (or downloaded) and the customer's chat opens with the message, so the shopkeeper pastes the image. A WhatsApp link alone cannot carry an image. UPI links need a UPI ID entered at registration. WhatsApp does not make `upi://` links tappable, so the customer pays from the receipt web page. That link is only added when the app is reachable online (not on `localhost`). Anyone who has the link can see that customer's receipt. Payments are not detected automatically; record them by voice or tap mode.
- No OTP at signup (that needs a paid SMS provider) and no PIN reset yet.

## Project layout

```
server/   index.js (app, security headers) · auth.js · routes.js · db.js · gemini.js
shared/   parse.js (rule parser) · match.js (fuzzy names) · text.js (numbers, Devanagari) · i18n.js (prompts)
web/      index.html · app.js · voice.js · speech.js · tapmode.js · onboarding.js · styles.css
tests/    parse.test.js · match.test.js · api.test.js
```
