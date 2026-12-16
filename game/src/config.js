// Lantern Market — shared geometry, palette and timing constants.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_W = 600;
export const SCENE_H = 520;
export const PANEL_A = { x: 24, y: 92, w: SCENE_W, h: SCENE_H, label: 'A' };
export const PANEL_B = { x: 656, y: 92, w: SCENE_W, h: SCENE_H, label: 'B' };
export const HUD_H = 84;
export const LENS_R = 80;
export const LENS_ZOOM = 2;
export const MISCLICK_PENALTY_S = 3;
export const HINT_PENALTY_S = 5;
export const HINTS_PER_SCENE = 3;
export const LOCK_AFTER_MISSES = 3;
export const LOCK_SECONDS = 2;
export const LOW_TIME_S = 20;
export const FONT = 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const PALETTE = {
  night: '#1b2340',
  nightDeep: '#131a30',
  ink: '#101527',
  cream: '#f6ead2',
  paper: '#fff7e6',
  amber: '#ffb347',
  amberSoft: '#ffd28a',
  vermilion: '#e4572e',
  vermilionDeep: '#c03d1d',
  teal: '#2a9d8f',
  tealDeep: '#1d7268',
  plum: '#8e4585',
  rose: '#f2789f',
  gold: '#f2c14e',
  silver: '#cfd6dd',
  wood: '#7a4a2b',
  woodDark: '#5b3620',
  green: '#58b368',
  good: '#37c978',
  bad: '#ff5a5a',
};

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Deterministic pseudo-random generator so both panels share identical grain and stars.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// Map a canvas point to scene-local coordinates, or null when outside both panels.
export function canvasToScene(px, py) {
  for (const panel of [PANEL_A, PANEL_B]) {
    if (pointInRect(px, py, panel)) {
      return { x: px - panel.x, y: py - panel.y, panel };
    }
  }
  return null;
}
