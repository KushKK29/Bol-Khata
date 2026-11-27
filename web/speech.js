// Browser speech layer: mic capture with silence detection, optional live
// recognition (keyless mode), text-to-speech, WAV conversion and a chime.

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canRecognize = !!Recognition;
export const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

let stream = null;
let audioCtx = null;
let active = null; // current capture controller

async function getMic() {
  if (stream && stream.getTracks().every(t => t.readyState === 'live')) return stream;
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  return stream;
}

function ctx() {
  audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/** Stop the capture in progress (user tapped "stop" or a button answered instead). */
export function stopCapture(reason = 'manual') {
  active?.stop(reason);
}
export const isCapturing = () => !!active;

/**
 * Record one utterance. Stops on silence after speech, on max length, or via stopCapture().
 * @returns {Promise<{transcript:string, blob:Blob|null, mime:string, reason:string, spoke:boolean}>}
 */
export async function capture({ lang = 'hi-IN', recognize = true, onInterim, onLevel, maxMs = 9000, silenceMs = 1400, waitMs = 6000 } = {}) {
  if (active) active.stop('replaced');
  const mic = canRecord ? await getMic() : null;
  const chunks = [];
  let recorder = null;
  let mime = '';
  if (mic) {
    mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(m => MediaRecorder.isTypeSupported(m)) || '';
    recorder = new MediaRecorder(mic, mime ? { mimeType: mime } : undefined);
    recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  }

  let finalText = '';
  let interim = '';
  let rec = null;
  let recDone = Promise.resolve();
  if (recognize && Recognition) {
    rec = new Recognition();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    recDone = new Promise(resolve => {
      rec.onresult = e => {
        interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ' ';
          else interim += e.results[i][0].transcript;
        }
        onInterim?.((finalText + interim).trim());
      };
      rec.onerror = e => {
        if (e.error === 'not-allowed') console.warn('[speech] mic permission denied');
        resolve();
      };
      rec.onend = () => {
        resolve();
        // recognition decided the utterance is over: stop recording too
        controller.stop('recognized');
      };
    });
  }

  let stopReason = null;
  let spoke = false;
  let resolveStopped;
  const stopped = new Promise(r => (resolveStopped = r));
  const timers = [];
  let raf = 0;

  const controller = {
    stop(reason) {
      if (stopReason) return;
      stopReason = reason;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      try { rec?.stop(); } catch { /* already stopped */ }
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      else resolveStopped();
    },
  };
  active = controller;
  if (recorder) recorder.onstop = () => resolveStopped();

  // Level meter + silence detection
  if (mic) {
    const analyser = ctx().createAnalyser();
    analyser.fftSize = 1024;
    const source = ctx().createMediaStreamSource(mic);
    source.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    let lastLoud = performance.now();
    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      onLevel?.(Math.min(1, rms * 8));
      const now = performance.now();
      if (rms > 0.025) { spoke = true; lastLoud = now; }
      if (spoke && now - lastLoud > silenceMs) return controller.stop('silence');
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    stopped.then(() => source.disconnect());
  }

  timers.push(setTimeout(() => controller.stop('max'), maxMs));
  timers.push(setTimeout(() => { if (!spoke && !finalText && !interim) controller.stop('nospeech'); }, waitMs));

  recorder?.start(250);
  try { rec?.start(); } catch (e) { console.warn('[speech] recognition start failed', e.message); }

  await stopped;
  // give recognition a moment to deliver its final result
  await Promise.race([recDone, new Promise(r => setTimeout(r, 1200))]);
  if (active === controller) active = null;
  onLevel?.(0);
  const blob = chunks.length ? new Blob(chunks, { type: mime || 'audio/webm' }) : null;
  return { transcript: (finalText || interim).trim(), blob, mime: mime || 'audio/webm', reason: stopReason, spoke: spoke || !!(finalText || interim) };
}

// --- Text to speech ----------------------------------------------------------

let voices = [];
const loadVoices = () => (voices = window.speechSynthesis?.getVoices() || []);
loadVoices();
window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);

// compare the whole language code: "pa" must not pick Papiamento ("pap")
const langOf = tag => tag.toLowerCase().split(/[-_]/)[0];

/** Locale whose installed voice can read text in `locale`'s language, or null. */
export function voiceLocaleFor(locale) {
  const has = l => !voices.length || voices.some(v => langOf(v.lang) === langOf(l));
  if (has(locale)) return locale;
  return locale === 'mr-IN' && has('hi-IN') ? 'hi-IN' : null; // Marathi shares Hindi's script
}

function pickVoice(locale) {
  const norm = v => v.lang.replace('_', '-').toLowerCase();
  const l = locale.toLowerCase();
  return voices.find(v => norm(v) === l && /google/i.test(v.name))
    || voices.find(v => norm(v) === l)
    || voices.find(v => langOf(v.lang) === langOf(l))
    || null;
}

/** Speak text; resolves when finished (with a safety timeout for flaky engines). */
export function speak(text, locale = 'hi-IN', { rate = 1 } = {}) {
  if (!window.speechSynthesis || !text) return Promise.resolve();
  window.speechSynthesis.cancel();
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(locale) || pickVoice('hi-IN');
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = locale;
    u.rate = rate;
    const done = () => { clearTimeout(t); resolve(); };
    const t = setTimeout(done, 1500 + text.length * 110 / rate);
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
  });
}

export const stopSpeaking = () => window.speechSynthesis?.cancel();

// --- Audio utils -------------------------------------------------------------

export function chime(kind = 'ok') {
  try {
    const c = ctx();
    const notes = kind === 'ok' ? [660, 880] : kind === 'listen' ? [520] : [330, 247];
    notes.forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = f;
      o.type = 'sine';
      const t0 = c.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(g).connect(c.destination);
      o.start(t0);
      o.stop(t0 + 0.2);
    });
  } catch { /* audio not available */ }
}

export const blobToBase64 = blob => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = reject;
  r.readAsDataURL(blob);
});

/** Convert any recorded blob to 16 kHz mono 16-bit WAV (base64) for the speech model. */
export async function toWavBase64(blob) {
  const decoded = await ctx().decodeAudioData(await blob.arrayBuffer());
  const rate = 16000;
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const pcm = (await off.startRendering()).getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const str = (o, s) => [...s].forEach((ch, i) => view.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF'); view.setUint32(4, 36 + pcm.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  str(36, 'data'); view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
  return blobToBase64(new Blob([view.buffer], { type: 'audio/wav' }));
}
