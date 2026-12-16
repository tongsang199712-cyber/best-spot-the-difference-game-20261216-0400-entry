// Lantern Market — tiny WebAudio sound effects, no audio files.
let ctx = null;
let master = null;
let muted = false;

function ensureAudio() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, startOffset, dur, type, peak) {
  if (muted || !ensureAudio()) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t0 = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind() {
  tone(880, 0, 0.12, 'sine', 0.35);
  tone(1318, 0.09, 0.18, 'sine', 0.3);
}

export function playMiss() {
  tone(140, 0, 0.14, 'square', 0.18);
  tone(96, 0.02, 0.16, 'triangle', 0.22);
}

export function playHint() {
  tone(1560, 0, 0.3, 'sine', 0.16);
  tone(2093, 0.08, 0.26, 'sine', 0.12);
}

export function playTick() {
  tone(1000, 0, 0.04, 'sine', 0.1);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.24, 'triangle', 0.28));
}

export function playClick() {
  tone(660, 0, 0.06, 'sine', 0.14);
}
