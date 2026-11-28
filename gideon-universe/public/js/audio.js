// Sound: synthesised effects + optional ambient music (WebAudio, no audio files), and voice:
// text-to-speech narration and optional speech-to-text for the tutor (browser APIs).
let ctx = null, musicNodes = null;
export const prefs = { sound: true, music: false, speech: true };
const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx?.state === 'suspended') ctx.resume(); return ctx; };

function tone(freq, t0, dur, type = 'sine', vol = 0.12) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02);
}
const SFX = {
  tap: () => tone(520, 0, 0.06, 'triangle', 0.07),
  ok: () => { tone(523, 0, 0.12, 'triangle'); tone(659, 0.09, 0.12, 'triangle'); tone(784, 0.18, 0.2, 'triangle'); },
  no: () => { tone(330, 0, 0.14, 'sine', 0.09); tone(294, 0.12, 0.2, 'sine', 0.09); }, // soft "not yet", never a buzzer
  place: () => tone(392, 0, 0.08, 'square', 0.05),
  fuse: () => { tone(440, 0, 0.1, 'sawtooth', 0.06); tone(880, 0.08, 0.18, 'sawtooth', 0.06); },
  done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle')),
  step: () => tone(300, 0, 0.05, 'square', 0.04),
};
export function sfx(name) { if (prefs.sound) try { SFX[name]?.(); } catch { /* audio unavailable */ } }

export function setMusic(on) {
  prefs.music = on;
  const a = ac(); if (!a) return;
  if (!on) { if (musicNodes) { musicNodes.g.gain.linearRampToValueAtTime(0, a.currentTime + 0.5); const n = musicNodes; setTimeout(() => n.os.forEach((o) => o.stop()), 700); musicNodes = null; } return; }
  if (musicNodes) return;
  const g = a.createGain(); g.gain.value = 0; g.connect(a.destination);
  const os = [130.81, 196, 261.63, 329.63].map((f, i) => { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f; const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 0.05 + i * 0.03; lg.gain.value = 1.5; l.connect(lg).connect(o.frequency); l.start(); o.connect(g); o.start(); return o; });
  g.gain.linearRampToValueAtTime(0.025, a.currentTime + 2);
  musicNodes = { g, os };
}

// ---------- speech ----------
// In the standalone page a Claude voice may be available from the page runtime; it is used only
// when the viewer explicitly asks to hear something (a speaker button, or a video they started).
let claudeVoice = null;
try { window.claude?.use?.('tts').then((t) => { claudeVoice = t; }).catch(() => {}); } catch { /* not in a viewer */ }
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { voices = synth ? synth.getVoices() : []; };
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
export function voiceFor(lang) {
  const want = lang === 'af' ? ['af-ZA', 'af', 'nl-NL', 'nl'] : ['en-ZA', 'en-GB', 'en-AU', 'en'];
  for (const w of want) { const v = voices.find((x) => x.lang.replace('_', '-').toLowerCase().startsWith(w.toLowerCase())); if (v) return v; }
  return null;
}
/** Is there a real Afrikaans voice on this device? (Dutch is a rough stand-in; we tell the parent.) */
export const hasAfrikaansVoice = () => !!claudeVoice || voices.some((v) => /^af/i.test(v.lang));

export function speak(text, lang = 'en', opts = {}) {
  if (opts.force && claudeVoice && text) {
    stopSpeaking();
    return claudeVoice.speak(String(text).slice(0, 1900), { language: lang === 'af' ? 'af' : 'en', rate: opts.rate && opts.rate < 0.9 ? 0.85 : 1 }).then(() => true).catch((e) => (e && (e.code === 'not_granted' || e.code === 'rate_limited' || e.code === 'busy') ? false : browserSpeak(text, lang, opts)));
  }
  return browserSpeak(text, lang, opts);
}
function browserSpeak(text, lang = 'en', { rate = 0.92, force = false } = {}) {
  return new Promise((done) => {
    if (!synth || (!prefs.speech && !force) || !text) return done(false);
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/_+/g, ' ... ').replace(/×/g, lang === 'af' ? ' maal ' : ' times ').replace(/÷/g, lang === 'af' ? ' gedeel deur ' : ' divided by '));
      const v = voiceFor(lang); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lang === 'af' ? 'af-ZA' : 'en-ZA';
      u.rate = rate; u.onend = () => done(true); u.onerror = () => done(false);
      synth.speak(u);
      setTimeout(() => done(false), Math.min(30000, 2500 + text.length * 110)); // never hang a scene
    } catch { done(false); }
  });
}
export const stopSpeaking = () => { try { synth?.cancel(); } catch { /* ignore */ } try { claudeVoice?.stop(); } catch { /* ignore */ } };

/** One-shot speech recognition. Resolves with text, or null if unsupported / nothing heard. Audio is processed by the browser's speech service and is not stored by this app. */
export const canListen = () => !window.GU_STANDALONE && !!(window.SpeechRecognition || window.webkitSpeechRecognition); // the hosted page frame has no microphone access
export function listen(lang = 'en') {
  return new Promise((done) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return done(null);
    const r = new R(); r.lang = lang === 'af' ? 'af-ZA' : 'en-ZA'; r.interimResults = false; r.maxAlternatives = 1;
    let got = null;
    r.onresult = (e) => { got = e.results[0]?.[0]?.transcript || null; };
    r.onerror = () => done(null); r.onend = () => done(got);
    try { r.start(); } catch { done(null); }
  });
}
