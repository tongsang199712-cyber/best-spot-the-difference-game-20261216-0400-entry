// Lantern Market — deterministic ?shot= staging for screenshots.
import { startScene, completeScene } from './state.js';

function preFind(state, ids, now) {
  ids.forEach((id, i) => {
    state.found.push(id);
    state.foundAt[id] = now - 5000 - i * 100;
  });
}

export function applyShot(state, name, now) {
  state.shotMode = true;
  state.frozenT = 2.4;
  if (name === 'cover') {
    startScene(state, 2, now);
    preFind(state, ['s3-1', 's3-2', 's3-3', 's3-4', 's3-9'], now);
    state.timeLeft = 96;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.misclicks = 1;
    state.magnifier = true;
    state.lens = { x: 225, y: 405, panel: 'B' };
    state.hint = { diffId: 's3-6', startedAt: now };
    state.toast = { text: 'Found: the price tag fell off', startedAt: now };
  } else if (name === 'map') {
    state.screen = 'map';
    state.stars = { s1: 3, s2: 2 };
    state.bestTimes = { s1: 74, s2: 98 };
    state.unlocked = 3;
    state.sceneIndex = 2;
  } else if (name === 'hard') {
    startScene(state, 5, now);
    preFind(state, ['s6-1', 's6-2', 's6-3', 's6-4', 's6-6', 's6-7', 's6-8', 's6-9'], now);
    state.timeLeft = 14;
    state.hintsLeft = 1;
    state.hintsUsed = 2;
    state.misclicks = 4;
    state.hint = { diffId: 's6-5', startedAt: now };
    state.toast = { text: 'Found: a bridge lamp turned rose', startedAt: now };
  } else if (name === 'win') {
    startScene(state, 5, now);
    preFind(state, ['s6-1', 's6-2', 's6-3', 's6-4', 's6-5', 's6-6', 's6-7', 's6-8', 's6-9', 's6-10'], now);
    state.timeLeft = 61;
    state.hintsUsed = 0;
    state.misclicks = 1;
    state.stars = { s1: 3, s2: 3, s3: 3, s4: 2, s5: 2 };
    state.bestTimes = { s1: 74, s2: 88, s3: 96, s4: 112, s5: 124, s6: 119 };
    completeScene(state);
    state.toast = null;
  }
}
