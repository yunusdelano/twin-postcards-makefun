// Twin Postcards sound: tiny WebAudio synth, no audio files.
// A soft marimba-ish blip for finds, a dull thud for misses, a little
// postcard-stamp arpeggio for clearing a scene. Muted until first input.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFound(combo = 1) {
  const base = 523.25 * Math.pow(2, Math.min(combo - 1, 7) / 12);
  tone(base, 0, 0.22, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.26, 'sine', 0.16);
}

export function playWrong() {
  tone(147, 0, 0.2, 'square', 0.07);
  tone(110, 0.05, 0.24, 'sine', 0.14);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1174.66, 0.1, 0.2, 'sine', 0.1);
}

export function playStamp() {
  // The satisfying "thunk" of a postmark stamp landing.
  tone(196, 0, 0.14, 'sine', 0.26);
  tone(98, 0, 0.2, 'triangle', 0.2);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.18));
  playStamp();
}

export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.32, 'sine', 0.14));
}

export function playClick() { tone(740, 0, 0.07, 'triangle', 0.07); }
