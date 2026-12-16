// Lantern Market — pointer and keyboard input, click testing and buttons.
import { canvasToScene, MISCLICK_PENALTY_S, HINT_PENALTY_S, LOCK_AFTER_MISSES, LOCK_SECONDS, clamp, SCENE_W, SCENE_H } from './config.js';
import { SCENES } from './scenes.js';
import { currentScene, startScene, completeScene, showToast, isFound } from './state.js';
import { buttonRects } from './render.js';
import { playFind, playMiss, playHint, playWin, playClick, setMuted } from './audio.js';

export function testClickAgainstDiffs(state, sx, sy) {
  const scene = currentScene(state);
  let best = null;
  let bestDist = Infinity;
  for (const d of scene.diffs) {
    const dist = Math.hypot(sx - d.x, sy - d.y);
    if (dist <= d.r && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

function registerFind(state, diff, now) {
  state.found.push(diff.id);
  state.foundAt[diff.id] = now;
  state.missStreak = 0;
  if (state.hint && state.hint.diffId === diff.id) state.hint = null;
  playFind();
  showToast(state, 'Found: ' + diff.foundText, now);
  if (state.found.length === currentScene(state).diffs.length) {
    completeScene(state);
    playWin();
  }
}

function registerMiss(state, sx, sy, panelLabel, now) {
  state.misclicks++;
  state.missStreak++;
  state.timeLeft = Math.max(0, state.timeLeft - MISCLICK_PENALTY_S);
  state.flash = { x: sx, y: sy, panel: panelLabel, startedAt: now, ok: false };
  playMiss();
  if (state.missStreak >= LOCK_AFTER_MISSES) {
    state.lockUntil = now + LOCK_SECONDS * 1000;
    state.missStreak = 0;
    showToast(state, 'Three misses in a row — steady now…', now);
  } else {
    showToast(state, 'Not there. −3s', now);
  }
}

export function guessAt(state, sx, sy, panelLabel, now) {
  if (state.screen !== 'play' || state.paused || state.failed) return;
  if (now < state.lockUntil) return;
  const hit = testClickAgainstDiffs(state, sx, sy);
  if (hit && isFound(state, hit.id)) {
    showToast(state, 'Already found that one.', now);
    return;
  }
  if (hit) registerFind(state, hit, now);
  else registerMiss(state, sx, sy, panelLabel, now);
}

export function useHint(state, now) {
  if (state.screen !== 'play' || state.paused || state.failed) return;
  if (state.hintsLeft <= 0) {
    showToast(state, 'No hints left in this stall.', now);
    return;
  }
  const unfound = currentScene(state).diffs.filter((d) => !isFound(state, d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hint = { diffId: pick.id, startedAt: now };
  state.hintsLeft--;
  state.hintsUsed++;
  state.timeLeft = Math.max(0, state.timeLeft - HINT_PENALTY_S);
  playHint();
  showToast(state, 'Hint: watch the blue ring. −5s', now);
}

function handleButton(state, id, now) {
  playClick();
  if (id.startsWith('scene:')) {
    const idx = Number(id.slice(6));
    if (idx < state.unlocked) {
      state.retried = false;
      startScene(state, idx, now);
    }
    return;
  }
  switch (id) {
    case 'hint':
      useHint(state, now);
      break;
    case 'lens':
      state.magnifier = !state.magnifier;
      break;
    case 'pause':
      state.paused = true;
      break;
    case 'resume':
      state.paused = false;
      break;
    case 'sound':
      state.muted = !state.muted;
      setMuted(state.muted);
      break;
    case 'map':
      state.screen = 'map';
      state.paused = false;
      state.failed = false;
      break;
    case 'restart':
      state.retried = false;
      startScene(state, state.sceneIndex, now);
      break;
    case 'retry':
      state.retried = true;
      startScene(state, state.sceneIndex, now);
      break;
    case 'next':
      state.retried = false;
      startScene(state, Math.min(SCENES.length - 1, state.sceneIndex + 1), now);
      break;
    case 'replay':
      state.retried = false;
      startScene(state, state.sceneIndex, now);
      break;
    case 'again':
      state.retried = false;
      startScene(state, 0, now);
      break;
  }
}

export function attachInput(canvas, state) {
  const toCanvas = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width / (canvas.width / 1280),
      y: ((ev.clientY - rect.top) / rect.height) * 720,
      rawX: ((ev.clientX - rect.left) / rect.width) * 1280,
      rawY: ((ev.clientY - rect.top) / rect.height) * 720,
    };
  };
  const pos = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 1280,
      y: ((ev.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('pointermove', (ev) => {
    const p = pos(ev);
    state.pointer = p;
    const s = canvasToScene(p.x, p.y);
    if (s) {
      state.lens = { x: s.x, y: s.y, panel: s.panel.label };
      if (state.reticle.visible) state.reticle = { x: s.x, y: s.y, visible: true };
    }
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const p = pos(ev);
    const now = performance.now();
    if (ev.button === 2) {
      state.magnifier = true;
      const s = canvasToScene(p.x, p.y);
      if (s) state.lens = { x: s.x, y: s.y, panel: s.panel.label };
      return;
    }
    for (const b of buttonRects(state)) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handleButton(state, b.id, now);
        return;
      }
    }
    const s = canvasToScene(p.x, p.y);
    if (s) guessAt(state, s.x, s.y, s.panel.label, now);
  });

  canvas.addEventListener('pointerup', (ev) => {
    if (ev.button === 2 && !state.lensToggled) state.magnifier = false;
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    const now = performance.now();
    const key = ev.key;
    if (key === 'Escape') {
      if (state.screen === 'play' && !state.failed) state.paused = !state.paused;
      return;
    }
    if (state.screen !== 'play' || state.paused || state.failed) return;
    if (key === 'h' || key === 'H') {
      useHint(state, now);
    } else if (key === 'm' || key === 'M') {
      state.magnifier = !state.magnifier;
      state.lensToggled = state.magnifier;
      state.lens = { x: state.reticle.x, y: state.reticle.y, panel: state.lens.panel };
    } else if (key.startsWith('Arrow')) {
      ev.preventDefault();
      const step = ev.shiftKey ? 2 : 12;
      state.reticle.visible = true;
      if (key === 'ArrowLeft') state.reticle.x -= step;
      if (key === 'ArrowRight') state.reticle.x += step;
      if (key === 'ArrowUp') state.reticle.y -= step;
      if (key === 'ArrowDown') state.reticle.y += step;
      state.reticle.x = clamp(state.reticle.x, 0, SCENE_W);
      state.reticle.y = clamp(state.reticle.y, 0, SCENE_H);
      state.lens = { x: state.reticle.x, y: state.reticle.y, panel: state.lens.panel };
    } else if (key === 'Enter') {
      state.reticle.visible = true;
      guessAt(state, state.reticle.x, state.reticle.y, 'A', now);
    }
  });
}
