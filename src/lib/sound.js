let ctx = null;
let master = 0.7;

export const setMasterVolume = (v) => { master = v; };
export const getVolume = () => master;

const ac = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};

const noiseBurst = (c, at, dur, freq, gain) => {
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 2.5;
  const g = c.createGain(); g.gain.value = gain * master;
  src.connect(f).connect(g).connect(c.destination);
  src.start(at);
};

const tone = (c, at, freq, dur, gain, type = "sine") => {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, at);
  const g = c.createGain();
  g.gain.setValueAtTime(gain * master, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(c.destination);
  o.start(at); o.stop(at + dur);
};

export const sfx = {
  clack() {
    const c = ac(); if (!c || !master) return;
    const t = c.currentTime;
    noiseBurst(c, t, 0.07, 2600, 1.2);
    tone(c, t, 1900, 0.06, 0.25, "triangle");
    noiseBurst(c, t + 0.012, 0.05, 900, 0.6);
  },
  tap() {
    const c = ac(); if (!c || !master) return;
    tone(c, c.currentTime, 1200, 0.04, 0.15, "triangle");
  },
  dice() {
    const c = ac(); if (!c || !master) return;
    const t = c.currentTime;
    for (let i = 0; i < 9; i++) noiseBurst(c, t + i * 0.07 + Math.random() * 0.03, 0.04, 1800 + Math.random() * 1500, 0.9);
  },
  gong() {
    const c = ac(); if (!c || !master) return;
    const t = c.currentTime;
    [180, 270, 361, 452].forEach((f, i) => tone(c, t, f, 2.2 - i * 0.3, 0.35 / (i + 1)));
  },
  bell() {
    const c = ac(); if (!c || !master) return;
    const t = c.currentTime;
    [1568, 2093, 2637].forEach((f, i) => tone(c, t + i * 0.12, f, 1.1, 0.22));
  },
  chime() {
    const c = ac(); if (!c || !master) return;
    const t = c.currentTime;
    [880, 1320].forEach((f, i) => tone(c, t + i * 0.08, f, 0.4, 0.15));
  },
};

// Voice character per seat wind: East male adult, South cheerful woman, West calm male, North young woman
const VOICES = [
  { pitch: 0.9, rate: 1.18, playback: 1.12 },
  { pitch: 1.6, rate: 1.25, playback: 1.3 },
  { pitch: 0.75, rate: 1.15, playback: 1.06 },
  { pitch: 1.95, rate: 1.22, playback: 1.38 },
];
const TTS = `${process.env.REACT_APP_BACKEND_URL}/api/tts?text=`;
const buffers = new Map();
const ready = new Set();

const decode = (c, data) => new Promise((res, rej) => {
  const p = c.decodeAudioData(data, res, rej);
  if (p && p.then) p.then(res, rej);
});

const getBuffer = (text) => {
  const c = ac();
  if (!c) return Promise.reject(new Error("no audio"));
  if (!buffers.has(text)) {
    const p = fetch(TTS + encodeURIComponent(text))
      .then((r) => { if (!r.ok) throw new Error("tts"); return r.arrayBuffer(); })
      .then((d) => decode(c, d))
      .then((b) => { ready.add(text); return b; });
    p.catch(() => buffers.delete(text));
    buffers.set(text, p);
  }
  return buffers.get(text);
};

export const preloadSpeech = (texts) => texts.forEach((t) => getBuffer(t).catch(() => {}));

let unlocked = false;
const unlock = () => {
  const c = ac();
  if (unlocked) return;
  unlocked = true;
  if (c) {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  }
  if (window.speechSynthesis) {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis.speak(u);
    pickVoice();
  }
};
if (typeof window !== "undefined") {
  ["pointerdown", "touchstart", "touchend", "keydown", "click"].forEach((ev) =>
    window.addEventListener(ev, unlock, { once: false, passive: true, capture: true }));
}

let zhVoice = null;
const pickVoice = () => {
  if (!window.speechSynthesis) return null;
  const vs = window.speechSynthesis.getVoices();
  zhVoice = vs.find((v) => v.lang === "zh-CN" || v.lang === "zh_CN") || vs.find((v) => v.lang?.toLowerCase().startsWith("zh")) || null;
  return zhVoice;
};
if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = pickVoice;
}

const speakLocal = (text, wind) => {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  const v = zhVoice || pickVoice();
  if (v) u.voice = v;
  const p = VOICES[wind % 4];
  u.pitch = p.pitch; u.rate = p.rate; u.volume = Math.min(1, master * 1.4);
  stopCurrent();
  window.speechSynthesis.speak(u);
};

let comp = null;
const playBuffer = (c, buf, wind) => {
  if (!comp) {
    comp = c.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4;
    comp.connect(c.destination);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const rate = VOICES[wind % 4].playback;
  src.playbackRate.value = rate;
  const g = c.createGain();
  g.gain.value = Math.min(2.2, master * 2.2);
  src.connect(g).connect(comp);
  stopCurrent();
  current = src;
  src.onended = () => { if (current === src) current = null; };
  src.start(c.currentTime + 0.02);
};
let current = null;
const stopCurrent = () => {
  if (current) { try { current.stop(); } catch {} current = null; }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
};

// Online zh-CN TTS through the backend (works on phones without a local Chinese voice), local voice as fallback.
let speakToken = 0;
export const speak = (text, wind = 0) => {
  if (!master) return;
  const token = ++speakToken;
  const c = ac();
  if (!c) return speakLocal(text, wind);
  if (!ready.has(text) && (zhVoice || pickVoice())) {
    getBuffer(text).catch(() => {});
    return speakLocal(text, wind);
  }
  getBuffer(text).then((buf) => token === speakToken && playBuffer(c, buf, wind))
    .catch(() => token === speakToken && speakLocal(text, wind));
};
