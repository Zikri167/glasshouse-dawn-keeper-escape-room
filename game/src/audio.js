// audio.js — every sound in the glasshouse is synthesised live with
// WebAudio: snips, jingles, keypad beeps, running water, dawn birdsong.
// No audio files, no network; the context only starts on first input.

let ctx = null;
let master = null;
let waterNodes = null;
let birdTimer = 0;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  scheduleBirdsong();
  return ctx;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.18, gain = 0.18, delay = 0 }) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.15, from = 3000, to = 600, delay = 0 }) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone({ freq: 660, end: 520, type: 'triangle', dur: 0.07, gain: 0.08 }); },
  pickup() {
    tone({ freq: 740, type: 'triangle', dur: 0.1, gain: 0.12 });
    tone({ freq: 1108, type: 'triangle', dur: 0.16, gain: 0.1, delay: 0.07 });
  },
  snip() {
    noiseBurst({ dur: 0.09, gain: 0.22, from: 5200, to: 1800 });
    noiseBurst({ dur: 0.09, gain: 0.18, from: 4600, to: 1500, delay: 0.16 });
    tone({ freq: 190, end: 90, type: 'sawtooth', dur: 0.14, gain: 0.05, delay: 0.02 });
  },
  jingle() {
    [1568, 2093, 1760, 2349].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.22, gain: 0.07, delay: i * 0.06 }));
  },
  unlock() {
    tone({ freq: 240, end: 140, type: 'square', dur: 0.09, gain: 0.08 });
    tone({ freq: 880, type: 'triangle', dur: 0.2, gain: 0.12, delay: 0.09 });
    tone({ freq: 1318, type: 'triangle', dur: 0.3, gain: 0.1, delay: 0.18 });
  },
  beep(digit) {
    const base = 620 + (Number(digit) || 0) * 45;
    tone({ freq: base, type: 'sine', dur: 0.11, gain: 0.14 });
    tone({ freq: base * 2, type: 'sine', dur: 0.08, gain: 0.04 });
  },
  denied() {
    tone({ freq: 196, type: 'square', dur: 0.16, gain: 0.09 });
    tone({ freq: 165, type: 'square', dur: 0.24, gain: 0.09, delay: 0.15 });
  },
  ratchet() {
    noiseBurst({ dur: 0.05, gain: 0.16, from: 2400, to: 900 });
    tone({ freq: 320, end: 210, type: 'triangle', dur: 0.07, gain: 0.07 });
  },
  clunk() {
    tone({ freq: 120, end: 55, type: 'sine', dur: 0.32, gain: 0.28 });
    noiseBurst({ dur: 0.1, gain: 0.1, from: 900, to: 250 });
  },
  doorSwing() {
    noiseBurst({ dur: 0.9, gain: 0.06, from: 500, to: 1600 });
    tone({ freq: 98, end: 147, type: 'sine', dur: 0.9, gain: 0.1 });
  },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      tone({ freq: f, type: 'triangle', dur: 0.55, gain: 0.13, delay: i * 0.13 }));
    [262, 330, 392].forEach((f) =>
      tone({ freq: f, type: 'sine', dur: 1.4, gain: 0.05, delay: 0.5 }));
  },
};

// A soft looping rush for the irrigation channel once the valve opens.
export function startWater() {
  if (!ensureAudio() || waterNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28; // brown-ish, gentle
    data[i] = last * 1.6;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1100;
  filter.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 1.2);
  src.connect(filter).connect(g).connect(master);
  src.start();
  waterNodes = { src, g };
}

export function stopWater() {
  if (!waterNodes || !ctx) return;
  const { src, g } = waterNodes;
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
  setTimeout(() => { try { src.stop(); } catch { /* already stopped */ } }, 500);
  waterNodes = null;
}

// Occasional two-note dawn birds, quiet enough to sit under everything.
function scheduleBirdsong() {
  clearTimeout(birdTimer);
  birdTimer = setTimeout(() => {
    if (ctx && ctx.state === 'running') {
      const base = 2400 + Math.random() * 900;
      tone({ freq: base, end: base * 1.35, type: 'sine', dur: 0.14, gain: 0.028 });
      tone({ freq: base * 1.2, end: base * 0.9, type: 'sine', dur: 0.18, gain: 0.024, delay: 0.19 });
    }
    scheduleBirdsong();
  }, 5000 + Math.random() * 7000);
}
