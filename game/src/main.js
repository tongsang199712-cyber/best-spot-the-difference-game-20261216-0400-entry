// Lantern Market — boot, game loop and timer.
import { VIEW_W, VIEW_H, LOW_TIME_S } from './config.js';
import { createState } from './state.js';
import { renderFrame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { playTick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const state = createState();
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) applyShot(state, shotName, performance.now());
attachInput(canvas, state);

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (!state.shotMode && state.screen === 'play' && !state.paused && !state.failed) {
    state.timeLeft -= dt;
    state.elapsed += dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft <= LOW_TIME_S && whole !== state.lastTickSecond && whole > 0) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.failed = true;
    }
  }
  renderFrame(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the maker's own play-tests (no network, no storage).
window.__lanternMarket = { state };
