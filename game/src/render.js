// Lantern Market — frame rendering: panels, HUD, markers and screens.
import {
  VIEW_W, VIEW_H, SCENE_W, SCENE_H, PANEL_A, PANEL_B, LENS_R, LENS_ZOOM,
  LOW_TIME_S, FONT, PALETTE as P, clamp, formatClock,
} from './config.js';
import { SCENES, TOTAL_DIFFS } from './scenes.js';
import { drawScene, drawFoundRing } from './draw.js';
import { currentScene, remainingCount, totalStars, totalBestTime } from './state.js';

const sceneCanvasA = document.createElement('canvas');
const sceneCanvasB = document.createElement('canvas');
for (const c of [sceneCanvasA, sceneCanvasB]) {
  c.width = SCENE_W;
  c.height = SCENE_H;
}

export function buttonRects(state) {
  const buttons = [];
  if (state.screen === 'play' && !state.paused && !state.failed) {
    buttons.push({ id: 'hint', x: 862, y: 14, w: 104, h: 38, label: 'HINT ×' + state.hintsLeft });
    buttons.push({ id: 'lens', x: 974, y: 14, w: 104, h: 38, label: state.magnifier ? 'LENS ON' : 'LENS' });
    buttons.push({ id: 'pause', x: 1086, y: 14, w: 84, h: 38, label: 'PAUSE' });
    buttons.push({ id: 'sound', x: 1178, y: 14, w: 84, h: 38, label: state.muted ? 'MUTED' : 'SOUND' });
    buttons.push({ id: 'map', x: 24, y: 640, w: 110, h: 44, label: '← MAP' });
    buttons.push({ id: 'restart', x: 146, y: 640, w: 130, h: 44, label: 'RESTART' });
  }
  if (state.paused) {
    buttons.push({ id: 'resume', x: 520, y: 330, w: 240, h: 54, label: 'RESUME' });
    buttons.push({ id: 'restart', x: 520, y: 398, w: 240, h: 54, label: 'RESTART SCENE' });
    buttons.push({ id: 'map', x: 520, y: 466, w: 240, h: 54, label: 'BACK TO MAP' });
  }
  if (state.failed) {
    buttons.push({ id: 'retry', x: 520, y: 360, w: 240, h: 54, label: 'TRY AGAIN' });
    buttons.push({ id: 'map', x: 520, y: 428, w: 240, h: 54, label: 'BACK TO MAP' });
  }
  if (state.screen === 'sceneWin') {
    buttons.push({ id: 'next', x: 470, y: 470, w: 170, h: 54, label: 'NEXT →' });
    buttons.push({ id: 'replay', x: 656, y: 470, w: 170, h: 54, label: 'REPLAY' });
    buttons.push({ id: 'map', x: 554, y: 538, w: 170, h: 48, label: 'MAP' });
  }
  if (state.screen === 'gameWin') {
    buttons.push({ id: 'again', x: 470, y: 520, w: 170, h: 54, label: 'PLAY AGAIN' });
    buttons.push({ id: 'map', x: 656, y: 520, w: 170, h: 54, label: 'MAP' });
  }
  if (state.screen === 'map') {
    SCENES.forEach((scene, i) => {
      const card = mapCardRect(i);
      buttons.push({ id: 'scene:' + i, x: card.x, y: card.y, w: card.w, h: card.h, label: scene.name });
    });
  }
  return buttons;
}

export function mapCardRect(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 120 + col * 368, y: 210 + row * 216, w: 320, h: 184 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.font = weight + ' ' + size + 'px ' + FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Like text(), but shrinks the font until the string fits maxW, so long
// labels (the counter chip, map card titles) never spill past their box.
function fitText(ctx, str, x, y, size, color, align, weight, maxW) {
  let s = size;
  ctx.font = weight + ' ' + s + 'px ' + FONT;
  while (s > 9 && ctx.measureText(str).width > maxW) {
    s -= 1;
    ctx.font = weight + ' ' + s + 'px ' + FONT;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawButton(ctx, b, state, primary) {
  const hover = state.pointer.x >= b.x && state.pointer.x <= b.x + b.w && state.pointer.y >= b.y && state.pointer.y <= b.y + b.h;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = primary ? (hover ? '#f06a3d' : P.vermilion) : hover ? '#3a4670' : '#2b3560';
  ctx.fill();
  ctx.strokeStyle = primary ? '#ffb59a' : '#5a6aa8';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.h > 50 ? 20 : 16, '#fff7e6', 'center', '800');
}

function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawStars(ctx, x, y, count, r) {
  for (let i = 0; i < 3; i++) {
    starPath(ctx, x + i * (r * 2 + 8), y, r);
    ctx.fillStyle = i < count ? P.gold : 'rgba(246,234,210,0.22)';
    ctx.fill();
    ctx.strokeStyle = i < count ? '#a97b12' : 'rgba(246,234,210,0.4)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function drawDifficultyDots(ctx, x, y, level) {
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x + i * 16, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < level ? P.amber : 'rgba(246,234,210,0.25)';
    ctx.fill();
  }
}

function paintScenePanels(state, t) {
  const scene = currentScene(state);
  drawScene(sceneCanvasA.getContext('2d'), scene, false, t);
  drawScene(sceneCanvasB.getContext('2d'), scene, true, t);
}

function drawPanelMarkers(ctx, state, panel, now) {
  const scene = currentScene(state);
  state.found.forEach((id, i) => {
    const d = scene.diffs.find((x) => x.id === id);
    if (!d) return;
    const age = state.shotMode ? 1000 : now - (state.foundAt[id] || now);
    const pop = age < 180 ? 1.3 - 0.3 * (age / 180) : 1;
    drawFoundRing(ctx, panel.x + d.x, panel.y + d.y, d.r, i + 1, pop);
  });
  if (state.hint) {
    const d = scene.diffs.find((x) => x.id === state.hint.diffId);
    if (d) {
      const age = state.shotMode ? 600 : now - state.hint.startedAt;
      const k = clamp(age / 1200, 0, 1);
      const r = 90 + (d.r - 90) * k;
      ctx.save();
      ctx.globalAlpha = 0.95 - 0.35 * k;
      ctx.beginPath();
      ctx.arc(panel.x + d.x, panel.y + d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#7ce8ff';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(panel.x + d.x, panel.y + d.y, r * 0.7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(124,232,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
  if (state.flash && (state.shotMode || now - state.flash.startedAt < 320)) {
    const f = state.flash;
    if (f.panel === panel.label) {
      const x = panel.x + f.x;
      const y = panel.y + f.y;
      ctx.strokeStyle = f.ok ? P.good : P.bad;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 12);
      ctx.lineTo(x + 12, y + 12);
      ctx.moveTo(x + 12, y - 12);
      ctx.lineTo(x - 12, y + 12);
      ctx.stroke();
    }
  }
}

function drawLens(ctx, state) {
  if (!state.magnifier) return;
  const panel = state.lens.panel === 'A' ? PANEL_A : PANEL_B;
  const src = state.lens.panel === 'A' ? sceneCanvasA : sceneCanvasB;
  const cx = panel.x + state.lens.x;
  const cy = panel.y + state.lens.y;
  const half = LENS_R / LENS_ZOOM;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(src, state.lens.x - half, state.lens.y - half, half * 2, half * 2, cx - LENS_R, cy - LENS_R, LENS_R * 2, LENS_R * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_R, 0, Math.PI * 2);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_R + 3, 0, Math.PI * 2);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + LENS_R * 0.7, cy + LENS_R * 0.7);
  ctx.lineTo(cx + LENS_R * 1.15, cy + LENS_R * 1.15);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();
  text(ctx, '2×', cx, cy - LENS_R - 14, 16, P.amberSoft, 'center', '800');
}

function drawReticle(ctx, state) {
  if (!state.reticle.visible || state.screen !== 'play') return;
  for (const panel of [PANEL_A, PANEL_B]) {
    const x = panel.x + state.reticle.x;
    const y = panel.y + state.reticle.y;
    ctx.strokeStyle = '#7ce8ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, y); ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y); ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22); ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 22);
    ctx.stroke();
  }
}

function drawHud(ctx, state, now) {
  const scene = currentScene(state);
  rr(ctx, 12, 8, VIEW_W - 24, 72, 14);
  ctx.fillStyle = 'rgba(19,26,48,0.92)';
  ctx.fill();
  ctx.strokeStyle = '#3a4670';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, scene.name, 28, 30, 22, P.cream, 'left', '800');
  text(ctx, 'Lantern Market · Scene ' + (state.sceneIndex + 1) + ' of 6', 28, 59, 13.5, P.amberSoft, 'left', '700');
  drawDifficultyDots(ctx, 262, 60, scene.difficulty);
  // FOUND / STILL HIDING chip — the counter the whole game turns on.
  const chipX = 372;
  const chipY = 16;
  const chipW = 348;
  const chipH = 56;
  rr(ctx, chipX, chipY, chipW, chipH, 28);
  ctx.fillStyle = '#0f1730';
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  rr(ctx, chipX, chipY, chipW, chipH, 28);
  ctx.clip();
  ctx.fillStyle = P.good;
  ctx.fillRect(chipX, chipY, chipW / 2, chipH);
  ctx.fillStyle = '#d98a1f';
  ctx.fillRect(chipX + chipW / 2, chipY, chipW / 2, chipH);
  ctx.restore();
  fitText(ctx, 'FOUND ' + state.found.length, chipX + chipW / 4, chipY + chipH / 2 + 1, 25, '#ffffff', 'center', '900', chipW / 2 - 14);
  fitText(ctx, 'STILL HIDING ' + remainingCount(state), chipX + (chipW * 3) / 4, chipY + chipH / 2 + 1, 25, '#ffffff', 'center', '900', chipW / 2 - 14);
  // timer
  const frac = clamp(state.timeLeft / scene.timeLimit, 0, 1);
  const low = state.timeLeft <= LOW_TIME_S;
  const pulse = low && !state.shotMode ? 0.6 + 0.4 * Math.sin(now / 140) : 1;
  text(ctx, formatClock(state.timeLeft), 850, 30, 24, low ? P.bad : P.cream, 'right', '800');
  rr(ctx, 738, 48, 112, 10, 5);
  ctx.fillStyle = '#2b3560';
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = pulse;
  rr(ctx, 738, 48, 112 * frac, 10, 5);
  ctx.fillStyle = low ? P.bad : P.amber;
  ctx.fill();
  ctx.restore();
  for (const b of buttonRects(state)) {
    if (['hint', 'lens', 'pause', 'sound'].includes(b.id)) drawButton(ctx, b, state, false);
  }
  // bottom strip: pips + misclicks + scene buttons
  rr(ctx, 12, 626, VIEW_W - 24, 82, 14);
  ctx.fillStyle = 'rgba(19,26,48,0.92)';
  ctx.fill();
  ctx.strokeStyle = '#3a4670';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const b of buttonRects(state)) {
    if (['map', 'restart'].includes(b.id)) drawButton(ctx, b, state, false);
  }
  const pipY = 660;
  const pipX0 = 640 - scene.diffs.length * 17;
  scene.diffs.forEach((d, i) => {
    const x = pipX0 + i * 34;
    const found = state.found.includes(d.id);
    ctx.beginPath();
    ctx.arc(x, pipY, 13, 0, Math.PI * 2);
    ctx.fillStyle = found ? P.good : 'rgba(246,234,210,0.14)';
    ctx.fill();
    ctx.strokeStyle = found ? '#b8ffd2' : '#5a6aa8';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (found) text(ctx, String(state.found.indexOf(d.id) + 1), x, pipY + 1, 13, '#ffffff', 'center', '800');
  });
  const liveScore = Math.max(0, state.found.length * 100 - state.misclicks * 25 - state.hintsUsed * 40);
  text(ctx, 'SCORE ' + liveScore, 296, 667, 19, P.gold, 'left', '900');
  const missLabel = state.misclicks === 1 ? '1 misclick' : state.misclicks + ' misclicks';
  text(ctx, '✕ ' + missLabel, 900, 652, 17, state.misclicks > 0 ? '#ffb3b3' : '#aeb9dd', 'left', '700');
  text(ctx, 'Click either picture · H hint · M lens · arrows + Enter', 900, 680, 14, '#8d9ac4', 'left', '600');
  if (state.lockUntil > now && !state.shotMode) {
    text(ctx, 'Steady now…', 640, 640, 16, P.amberSoft, 'center', '800');
  }
  if (state.toast && (state.shotMode || now - state.toast.startedAt < 2600)) {
    const alpha = state.shotMode ? 1 : clamp(1 - (now - state.toast.startedAt - 1800) / 800, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 19px ' + FONT;
    const w = ctx.measureText(state.toast.text).width + 44;
    rr(ctx, 640 - w / 2, 592, w, 40, 20);
    ctx.fillStyle = 'rgba(15,23,48,0.94)';
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, state.toast.text, 640, 613, 19, P.cream, 'center', '700');
    ctx.restore();
  }
}

function drawPlay(ctx, state, now, t) {
  paintScenePanels(state, t);
  for (const [panel, src] of [[PANEL_A, sceneCanvasA], [PANEL_B, sceneCanvasB]]) {
    ctx.save();
    rr(ctx, panel.x - 3, panel.y - 3, panel.w + 6, panel.h + 6, 10);
    ctx.strokeStyle = '#5a6aa8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    ctx.drawImage(src, panel.x, panel.y);
    rr(ctx, panel.x + 10, panel.y + 10, 34, 28, 8);
    ctx.fillStyle = 'rgba(15,23,48,0.8)';
    ctx.fill();
    text(ctx, panel.label, panel.x + 27, panel.y + 25, 17, P.cream, 'center', '800');
    drawPanelMarkers(ctx, state, panel, now);
  }
  drawLens(ctx, state);
  drawReticle(ctx, state);
  drawHud(ctx, state, now);
}

function drawMap(ctx, state, now, t) {
  text(ctx, 'Lantern Market', 640, 78, 58, P.cream, 'center', '900');
  text(ctx, 'Spot the difference · six stalls, ' + TOTAL_DIFFS + ' secrets', 640, 124, 21, P.amberSoft, 'center', '700');
  text(ctx, '★ ' + totalStars(state) + ' / 18', 640, 160, 20, P.gold, 'center', '800');
  SCENES.forEach((scene, i) => {
    const card = mapCardRect(i);
    const locked = i >= state.unlocked;
    const stars = state.stars[scene.id] || 0;
    rr(ctx, card.x, card.y, card.w, card.h, 16);
    ctx.fillStyle = locked ? '#232c4d' : '#2b3560';
    ctx.fill();
    ctx.strokeStyle = i === state.sceneIndex && !locked ? P.gold : '#5a6aa8';
    ctx.lineWidth = i === state.sceneIndex && !locked ? 3 : 2;
    ctx.stroke();
    // mini preview of the scene itself
    ctx.save();
    rr(ctx, card.x + 14, card.y + 14, 120, 104, 8);
    ctx.clip();
    const mini = document.createElement('canvas');
    mini.width = SCENE_W;
    mini.height = SCENE_H;
    drawScene(mini.getContext('2d'), scene, false, t);
    ctx.drawImage(mini, card.x + 14, card.y + 14, 120, 104);
    ctx.restore();
    fitText(ctx, scene.name, card.x + 148, card.y + 34, 20, locked ? '#8d9ac4' : P.cream, 'left', '800', card.w - 160);
    drawDifficultyDots(ctx, card.x + 152, card.y + 60, scene.difficulty);
    text(ctx, scene.diffs.length + ' differences · ' + formatClock(scene.timeLimit), card.x + 148, card.y + 86, 14, '#aeb9dd', 'left', '600');
    if (locked) {
      text(ctx, '🔒 LOCKED', card.x + 148, card.y + 122, 16, '#8d9ac4', 'left', '800');
      text(ctx, 'Finish the stall before', card.x + 148, card.y + 146, 13, '#7787b5', 'left', '600');
    } else {
      drawStars(ctx, card.x + 160, card.y + 124, stars, 11);
      const best = state.bestTimes[scene.id];
      text(ctx, best ? 'Best ' + formatClock(best) : 'Not cleared yet', card.x + 148, card.y + 152, 14, P.amberSoft, 'left', '700');
    }
  });
  text(ctx, 'Click a stall to start hunting. Wrong clicks cost 3 seconds; hints cost 5. · v2', 640, 678, 16, '#aeb9dd', 'center', '600');
}

function drawOverlayCard(ctx, title, lines) {
  ctx.fillStyle = 'rgba(10,14,30,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, 390, 170, 500, 380, 20);
  ctx.fillStyle = '#1d2748';
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, title, 640, 232, 38, P.cream, 'center', '900');
  lines.forEach((ln, i) => text(ctx, ln, 640, 288 + i * 32, 19, '#cdd7f5', 'center', '600'));
}

function drawSceneWin(ctx, state, now, t) {
  drawPlay(ctx, state, now, t);
  drawOverlayCard(ctx, 'Stall cleared!', []);
  drawStars(ctx, 600, 300, state.lastStars, 26);
  const scene = currentScene(state);
  text(ctx, scene.name + ' — every difference found', 640, 352, 20, '#cdd7f5', 'center', '700');
  text(ctx, 'Time left ' + formatClock(state.timeLeft) + ' · Score ' + state.lastScore, 640, 386, 19, P.amberSoft, 'center', '700');
  text(ctx, state.misclicks === 1 ? '1 misclick' : state.misclicks + ' misclicks', 640, 418, 17, '#aeb9dd', 'center', '600');
  for (const b of buttonRects(state)) drawButton(ctx, b, state, b.id === 'next');
}

function drawGameWin(ctx, state, now, t) {
  drawPlay(ctx, state, now, t);
  ctx.fillStyle = 'rgba(10,14,30,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // confetti lanterns
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + 60) % VIEW_W;
    const y = (i * 97 + (state.shotMode ? 0 : now / 30)) % 300;
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = [P.amber, P.rose, P.teal, P.gold][i % 4];
    ctx.fill();
  }
  rr(ctx, 340, 150, 600, 430, 20);
  ctx.fillStyle = '#1d2748';
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'The whole market, solved!', 640, 218, 36, P.cream, 'center', '900');
  drawStars(ctx, 596, 282, Math.min(3, Math.ceil(totalStars(state) / 6)), 26);
  text(ctx, '★ ' + totalStars(state) + ' / 18 stars', 640, 340, 28, P.gold, 'center', '900');
  text(ctx, 'All ' + TOTAL_DIFFS + ' differences found across six stalls', 640, 386, 20, '#cdd7f5', 'center', '700');
  text(ctx, 'Best total time ' + formatClock(totalBestTime(state)), 640, 422, 19, P.amberSoft, 'center', '700');
  SCENES.forEach((scene, i) => {
    text(ctx, scene.name, 460, 458 + i * 0, 1, 'rgba(0,0,0,0)', 'left');
  });
  for (const b of buttonRects(state)) drawButton(ctx, b, state, b.id === 'again');
}

export function renderFrame(ctx, state, now) {
  const t = state.shotMode ? state.frozenT : now / 1000;
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#141b33');
  bg.addColorStop(1, '#0e1428');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'map') {
    drawMap(ctx, state, now, t);
  } else if (state.screen === 'sceneWin') {
    drawSceneWin(ctx, state, now, t);
  } else if (state.screen === 'gameWin') {
    drawGameWin(ctx, state, now, t);
  } else {
    drawPlay(ctx, state, now, t);
    if (state.paused) {
      drawOverlayCard(ctx, 'Paused', ['The lanterns wait for you.', 'Esc or RESUME to keep hunting.']);
      for (const b of buttonRects(state)) drawButton(ctx, b, state, b.id === 'resume');
    }
    if (state.failed) {
      drawOverlayCard(ctx, 'Time ran out', ['The stall keeper is closing up.', 'A retry can still earn one star.']);
      for (const b of buttonRects(state)) drawButton(ctx, b, state, b.id === 'retry');
    }
  }
}
