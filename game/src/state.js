// Lantern Market — game state, scoring and scene flow.
import { SCENES } from './scenes.js';
import { HINTS_PER_SCENE } from './config.js';

export function createState() {
  return {
    screen: 'map', // map | play | sceneWin | gameWin
    paused: false,
    failed: false,
    sceneIndex: 0,
    found: [], // diff ids in find order
    foundAt: {}, // diff id -> timestamp ms (ring pop animation)
    misclicks: 0,
    missStreak: 0,
    lockUntil: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    hint: null, // { diffId, startedAt }
    timeLeft: 0,
    elapsed: 0,
    lastTickSecond: -1,
    magnifier: false,
    lens: { x: 300, y: 260, panel: 'B' },
    pointer: { x: -100, y: -100 },
    reticle: { x: 300, y: 260, visible: false },
    flash: null, // { x, y, panel, startedAt, ok }
    toast: null, // { text, startedAt }
    stars: {}, // scene id -> 0..3
    bestTimes: {}, // scene id -> seconds used
    unlocked: 1, // number of scenes unlocked
    retried: false,
    lastStars: 0,
    lastScore: 0,
    muted: false,
    shotMode: false,
    frozenT: 0,
  };
}

export function currentScene(state) {
  return SCENES[state.sceneIndex];
}

export function startScene(state, index, now) {
  state.sceneIndex = index;
  state.screen = 'play';
  state.paused = false;
  state.failed = false;
  state.found = [];
  state.foundAt = {};
  state.misclicks = 0;
  state.missStreak = 0;
  state.lockUntil = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintsUsed = 0;
  state.hint = null;
  state.timeLeft = currentScene(state).timeLimit;
  state.elapsed = 0;
  state.lastTickSecond = -1;
  state.magnifier = false;
  state.flash = null;
  state.reticle = { x: 300, y: 260, visible: false };
  state.toast = { text: currentScene(state).name + ' — find ' + currentScene(state).diffs.length + ' differences', startedAt: now };
}

export function remainingCount(state) {
  return currentScene(state).diffs.length - state.found.length;
}

export function isFound(state, diffId) {
  return state.found.includes(diffId);
}

export function awardStars(state) {
  const scene = currentScene(state);
  let stars = 1;
  if (state.hintsUsed === 0 && state.misclicks <= 2 && state.timeLeft >= 0.3 * scene.timeLimit) stars = 3;
  else if (state.hintsUsed <= 1 && state.misclicks <= 5) stars = 2;
  if (state.retried) stars = Math.min(stars, 1);
  return stars;
}

export function sceneScore(state) {
  const raw = state.found.length * 100 + Math.floor(state.timeLeft) * 5 - state.misclicks * 25 - state.hintsUsed * 40;
  return Math.max(0, raw);
}

export function completeScene(state) {
  const scene = currentScene(state);
  const stars = awardStars(state);
  state.lastStars = stars;
  state.lastScore = sceneScore(state);
  if (!state.stars[scene.id] || stars > state.stars[scene.id]) state.stars[scene.id] = stars;
  const used = Math.round(scene.timeLimit - state.timeLeft);
  if (!state.bestTimes[scene.id] || used < state.bestTimes[scene.id]) state.bestTimes[scene.id] = used;
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  state.screen = state.sceneIndex === SCENES.length - 1 ? 'gameWin' : 'sceneWin';
}

export function totalStars(state) {
  return SCENES.reduce((sum, s) => sum + (state.stars[s.id] || 0), 0);
}

export function totalBestTime(state) {
  return SCENES.reduce((sum, s) => sum + (state.bestTimes[s.id] || 0), 0);
}

export function showToast(state, text, now) {
  state.toast = { text, startedAt: now };
}
