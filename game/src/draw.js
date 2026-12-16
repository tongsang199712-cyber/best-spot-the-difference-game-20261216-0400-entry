// Lantern Market — one shared painter for both panels.
// drawScene(ctx, scene, variant, t): variant=false paints panel A,
// variant=true paints panel B. Each difference is a small conditional
// branch inside the object that owns it, keyed by diff id, so the two
// panels are identical everywhere else by construction.
import { SCENE_W, SCENE_H, PALETTE as P, makeRng } from './config.js';

const OUTLINE = 'rgba(16,21,39,0.55)';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRectPath(ctx, x, y, w, h, r) {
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

function fillRound(ctx, x, y, w, h, r, fill) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, seed, topColor, bottomColor) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, topColor);
  g.addColorStop(1, bottomColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const rng = makeRng(seed);
  ctx.fillStyle = 'rgba(246,234,210,0.8)';
  for (let i = 0; i < 46; i++) {
    const x = rng() * SCENE_W;
    const y = rng() * 190;
    const r = 0.8 + rng() * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRooftops(ctx, y) {
  ctx.fillStyle = '#232c4d';
  const rng = makeRng(77);
  let x = -10;
  while (x < SCENE_W + 10) {
    const w = 60 + rng() * 70;
    const h = 34 + rng() * 30;
    ctx.fillRect(x, y - h, w, h);
    poly(ctx, [[x - 4, y - h], [x + w / 2, y - h - 16], [x + w + 4, y - h]], '#1a2140');
    ctx.fillStyle = 'rgba(255,179,71,0.55)';
    for (let i = 0; i < 3; i++) {
      if (rng() > 0.45) ctx.fillRect(x + 8 + rng() * (w - 18), y - h + 8 + rng() * (h - 18), 6, 8);
    }
    ctx.fillStyle = '#232c4d';
    x += w + 6;
  }
}

function drawGround(ctx, y, color) {
  rect(ctx, 0, y, SCENE_W, SCENE_H - y, color);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let x = 14; x < SCENE_W; x += 52) ctx.fillRect(x, y + 16 + ((x * 7) % 23), 26, 3);
  ctx.fillStyle = 'rgba(255,210,138,0.10)';
  ctx.fillRect(0, y, SCENE_W, 4);
}

function drawLantern(ctx, x, y, r, body, t, phase) {
  const flicker = 0.9 + 0.1 * Math.sin(t * 3 + phase);
  glow(ctx, x, y, r * 2.6 * flicker, 'rgba(255,179,71,0.55)', 0.5);
  line(ctx, x, y - r - 14, x, y - r + 2, OUTLINE, 2);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16,21,39,0.35)';
  ctx.lineWidth = 1.4;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * k) + 2, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.4, y - r * 0.9, r * 0.8, 5, P.gold);
  rect(ctx, x - r * 0.4, y + r * 0.82, r * 0.8, 5, P.gold);
  line(ctx, x, y + r * 0.9, x, y + r * 1.25, P.vermilion, 3);
  circle(ctx, x, y, r * 0.34, 'rgba(255,247,230,0.55)');
}

function drawStringLights(ctx, bulbs, missingIndex, t) {
  ctx.beginPath();
  ctx.moveTo(bulbs[0].x - 30, bulbs[0].y - 16);
  for (const b of bulbs) ctx.quadraticCurveTo(b.x - 22, b.y - 20, b.x, b.y - 8);
  ctx.strokeStyle = 'rgba(16,21,39,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  bulbs.forEach((b, i) => {
    if (i === missingIndex) return;
    const tw = 0.85 + 0.15 * Math.sin(t * 4 + i * 1.7);
    glow(ctx, b.x, b.y, 20 * tw, 'rgba(255,210,138,0.7)', 0.55);
    circle(ctx, b.x, b.y, 6, i % 3 === 0 ? P.amberSoft : i % 3 === 1 ? '#ffd9a0' : '#ffb3c1');
    circle(ctx, b.x - 2, b.y - 2, 2, 'rgba(255,255,255,0.8)');
  });
}

function drawMoon(ctx, x, y, r, withCrater) {
  glow(ctx, x, y, r * 2.4, 'rgba(246,234,210,0.5)', 0.45);
  circle(ctx, x, y, r, '#f3e9c8');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  if (withCrater) {
    circle(ctx, x - r * 0.3, y + r * 0.15, r * 0.18, '#ddd0a4');
    circle(ctx, x + r * 0.25, y - r * 0.3, r * 0.12, '#ddd0a4');
  }
}

function drawCrate(ctx, x, y, w, h, tone) {
  fillRound(ctx, x, y, w, h, 3, tone);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 3);
  ctx.stroke();
  line(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, 'rgba(16,21,39,0.4)', 2);
  line(ctx, x + w / 2, y + 3, x + w / 2, y + h - 3, 'rgba(16,21,39,0.3)', 2);
}

function drawAwningStripes(ctx, x, y, w, h, c1, c2) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    rect(ctx, x + (w / n) * i, y, w / n + 1, h, i % 2 === 0 ? c1 : c2);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawGlyphColumn(ctx, x, y, marks, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  marks.forEach((m, i) => {
    const cy = y + i * 26;
    if (m === 'lantern') {
      ctx.beginPath();
      ctx.ellipse(x, cy, 7, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, x - 4, cy - 12, x + 4, cy - 12, color, 3);
    } else if (m === 'star') {
      poly(ctx, [[x, cy - 10], [x + 3, cy - 2], [x + 10, cy - 2], [x + 4, cy + 3], [x + 6, cy + 10], [x, cy + 5], [x - 6, cy + 10], [x - 4, cy + 3], [x - 10, cy - 2], [x - 3, cy - 2]], color);
    } else if (m === 'wave') {
      ctx.beginPath();
      ctx.moveTo(x - 9, cy);
      ctx.quadraticCurveTo(x - 4, cy - 7, x, cy);
      ctx.quadraticCurveTo(x + 4, cy + 7, x + 9, cy);
      ctx.stroke();
    } else if (m === 'bar') {
      line(ctx, x - 8, cy, x + 8, cy, color, 4);
      line(ctx, x, cy - 7, x, cy + 7, color, 3);
    } else {
      circle(ctx, x, cy, 4, color);
    }
  });
}

function drawBunting(ctx, x1, y1, x2, y2, sag) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(16,21,39,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const colors = [P.vermilion, P.gold, P.teal, P.rose, P.amber];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(ctx, [[x - 9, y], [x + 9, y], [x, y + 16]], colors[i % colors.length]);
  }
}

function drawJar(ctx, x, y, w, h, contents, knobR) {
  fillRound(ctx, x - w / 2, y - h / 2, w, h, 8, 'rgba(210,230,240,0.85)');
  ctx.save();
  roundRectPath(ctx, x - w / 2 + 3, y - h / 2 + 12, w - 6, h - 16, 6);
  ctx.clip();
  rect(ctx, x - w / 2, y - h / 2 + 14, w, h, contents);
  const rng = makeRng(x * 10 + y);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(x - w / 2 + 8 + rng() * (w - 16), y - h / 2 + 20 + rng() * (h - 26), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x - w / 2, y - h / 2, w, h, 8);
  ctx.stroke();
  rect(ctx, x - w / 2 - 2, y - h / 2 - 8, w + 4, 10, P.vermilionDeep);
  circle(ctx, x, y - h / 2 - 13, knobR, P.gold);
}

function drawTeapot(ctx, x, y, spoutDown) {
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 34, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4f7fa8';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, x, y - 18, 5, P.gold);
  ctx.beginPath();
  ctx.arc(x + 34, y + 4, 13, -0.9, 1.1);
  ctx.strokeStyle = '#4f7fa8';
  ctx.lineWidth = 6;
  ctx.stroke();
  if (spoutDown) {
    poly(ctx, [[x - 30, y - 2], [x - 52, y + 16], [x - 44, y + 24], [x - 26, y + 8]], '#4f7fa8');
  } else {
    poly(ctx, [[x - 30, y - 6], [x - 54, y - 18], [x - 48, y - 8], [x - 26, y + 4]], '#4f7fa8');
  }
  ctx.beginPath();
  ctx.ellipse(x - 8, y + 2, 10, 6, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 26, 7, 0, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, x - 12, y + 10, 2.6, P.cream);
  circle(ctx, x, y + 13, 2.6, P.cream);
  circle(ctx, x + 12, y + 10, 2.6, P.cream);
}

function drawCup(ctx, x, y, color) {
  poly(ctx, [[x - 11, y - 8], [x + 11, y - 8], [x + 8, y + 10], [x - 8, y + 10]], color);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 8);
  ctx.lineTo(x + 11, y - 8);
  ctx.lineTo(x + 8, y + 10);
  ctx.lineTo(x - 8, y + 10);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 13, y, 5, -1.2, 1.2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawFish(ctx, x, y, dir, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  poly(ctx, [[-11, 0], [-20, -7], [-20, 7]], color);
  circle(ctx, 7, -1, 1.8, P.ink);
  ctx.restore();
}

function drawPinwheel(ctx, x, y, r, bladeCount, bladeColors, t) {
  line(ctx, x, y, x, y + r + 46, P.woodDark, 4);
  const spin = t * 0.8;
  for (let i = 0; i < bladeCount; i++) {
    const a = spin + (i / bladeCount) * Math.PI * 2;
    const bx = x + Math.cos(a) * r;
    const by = y + Math.sin(a) * r;
    const px = x + Math.cos(a + 0.7) * r * 0.45;
    const py = y + Math.sin(a + 0.7) * r * 0.45;
    poly(ctx, [[x, y], [bx, by], [px, py]], bladeColors[i % bladeColors.length]);
  }
  circle(ctx, x, y, 5, P.cream);
  ring(ctx, x, y, 5, OUTLINE, 1.5);
}

function drawFlower(ctx, x, y, petal, center, r) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, r * 0.38, a, 0, Math.PI * 2);
    ctx.fillStyle = petal;
    ctx.fill();
  }
  circle(ctx, x, y, r * 0.36, center);
}

function drawTulip(ctx, x, y, color) {
  line(ctx, x, y + 30, x, y + 4, '#3f8f4f', 3);
  poly(ctx, [[x - 8, y - 12], [x - 8, y + 6], [x, y + 11], [x + 8, y + 6], [x + 8, y - 12], [x + 3, y - 6], [x, y - 13], [x - 3, y - 6]], color);
}

function drawFan(ctx, x, y, r, dotRows, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, r, Math.PI * 1.12, Math.PI * 1.88);
  ctx.closePath();
  ctx.fillStyle = fill || '#f3d9a4';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16,21,39,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 1.12 + (i / 6) * Math.PI * 0.76;
    line(ctx, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 'rgba(16,21,39,0.4)', 1.6);
  }
  for (let row = 0; row < dotRows; row++) {
    const rr = r * (0.42 + row * 0.2);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 1.22 + (i / 4) * Math.PI * 0.56;
      circle(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr, 3.4, P.vermilion);
    }
  }
}

function drawPerson(ctx, x, y, coat, skin, hatColor) {
  circle(ctx, x, y - 34, 11, skin);
  if (hatColor) {
    poly(ctx, [[x - 16, y - 40], [x + 16, y - 40], [x, y - 56]], hatColor);
    rect(ctx, x - 17, y - 42, 34, 4, hatColor);
  }
  fillRound(ctx, x - 15, y - 24, 30, 46, 8, coat);
  line(ctx, x - 15, y - 10, x - 24, y + 12, coat, 7);
  line(ctx, x + 15, y - 10, x + 24, y + 12, coat, 7);
  line(ctx, x - 8, y + 22, x - 9, y + 40, '#2c3557', 7);
  line(ctx, x + 8, y + 22, x + 9, y + 40, '#2c3557', 7);
}

// ---------- Scene 1: Lantern Stall ----------
function paintLanternStall(ctx, v, t) {
  drawSky(ctx, 11, P.night, '#2a3358');
  drawMoon(ctx, 540, 70, v ? 17 : 26, !v); // s1-7 moon shrinks, crater gone
  drawRooftops(ctx, 300);
  drawGround(ctx, 430, '#3a3350');
  const bulbs = [
    { x: 44, y: 66 }, { x: 134, y: 52 }, { x: 224, y: 48 }, { x: 314, y: 50 },
    { x: 404, y: 58 }, { x: 494, y: 70 }, { x: 574, y: 84 },
  ];
  drawStringLights(ctx, bulbs, v ? 4 : -1, t); // s1-4 bulb 5 dark
  // stall frame
  rect(ctx, 120, 150, 10, 290, P.woodDark);
  rect(ctx, 470, 150, 10, 290, P.woodDark);
  drawAwningStripes(ctx, 104, 126, 392, 34, P.vermilion, P.cream);
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc(124 + i * 39, 160, 19, 0, Math.PI);
    ctx.fillStyle = i % 2 ? P.cream : P.vermilion;
    ctx.fill();
  }
  rect(ctx, 104, 372, 392, 16, P.wood);
  rect(ctx, 116, 388, 368, 52, P.woodDark);
  drawLantern(ctx, 300, 92, 26, v ? P.teal : P.vermilion, t, 0); // s1-1 top lantern
  drawLantern(ctx, 168, 216, 22, v ? P.green : P.amber, t, 1.3); // s1-8 side lantern
  drawLantern(ctx, 238, 236, 19, '#f2789f', t, 2.6);
  drawLantern(ctx, 368, 236, 19, '#ffd28a', t, 3.9);
  drawLantern(ctx, 436, 216, 22, P.vermilion, t, 5.2);
  // vendor behind counter; hat is s1-3
  drawPerson(ctx, 238, 300, P.tealDeep, '#e8b98a', v ? null : P.gold);
  // counter goods
  drawJar(ctx, 330, 352, 34, 40, '#e88ca0', 5);
  drawJar(ctx, 380, 356, 28, 34, '#8fd0c5', 4);
  drawCup(ctx, 150, 362, v ? P.teal : P.cream); // s1-9 counter cup
  drawCup(ctx, 182, 362, '#a8c8ec');
  drawCrate(ctx, 414, 330, 44, 34, '#9a6a3f');
  // crate stack left; top crate is s1-2
  drawCrate(ctx, 58, 430, 56, 40, '#8a5c33');
  drawCrate(ctx, 58, 392, 56, 40, '#9a6a3f');
  if (!v) drawCrate(ctx, 58, 354, 56, 40, '#a97647');
  drawCrate(ctx, 490, 432, 52, 36, '#8a5c33');
  // banner right; glyph is s1-5
  line(ctx, 512, 128, 512, 140, OUTLINE, 3);
  fillRound(ctx, 488, 140, 48, 92, 4, '#f3e3bd');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 488, 140, 48, 92, 4);
  ctx.stroke();
  drawGlyphColumn(ctx, 512, 168, [v ? 'star' : 'lantern', 'wave', 'bar'], P.vermilionDeep);
  // stools and ground clutter
  fillRound(ctx, 300, 452, 40, 10, 4, P.vermilionDeep);
  line(ctx, 308, 462, 306, 486, P.woodDark, 5);
  line(ctx, 332, 462, 334, 486, P.woodDark, 5);
  if (v) poly(ctx, [[476, 446], [508, 440], [514, 458], [486, 464]], P.paper); // s1-6 paper scrap
  glow(ctx, 300, 470, 190, 'rgba(255,179,71,0.35)', 0.35);
}

// ---------- Scene 2: Dumpling Cart ----------
function paintDumplingCart(ctx, v, t) {
  drawSky(ctx, 23, P.night, '#2c3257');
  drawMoon(ctx, 70, 66, 20, true);
  drawRooftops(ctx, 290);
  drawGround(ctx, 428, '#39324e');
  // canopy
  rect(ctx, 92, 96, 8, 250, P.woodDark);
  rect(ctx, 486, 96, 8, 250, P.woodDark);
  drawAwningStripes(ctx, 76, 76, 436, 28, P.teal, P.cream);
  drawStringLights(ctx, [{ x: 130, y: 122 }, { x: 230, y: 114 }, { x: 330, y: 112 }, { x: 430, y: 118 }], -1, t);
  // cart body
  fillRound(ctx, 110, 318, 380, 92, 8, '#6e4525');
  rect(ctx, 100, 306, 400, 16, P.wood);
  circle(ctx, 160, 428, 22, '#2c3557');
  circle(ctx, 160, 428, 9, P.wood);
  circle(ctx, 440, 428, 22, '#2c3557');
  circle(ctx, 440, 428, 9, P.wood);
  line(ctx, 110, 380, 62, 398, P.woodDark, 6);
  // steamer stack; tier count is s2-1, steam is s2-6
  const tiers = v ? 3 : 4;
  for (let i = 0; i < tiers; i++) {
    const y = 292 - i * 27;
    fillRound(ctx, 150, y, 92, 24, 7, i % 2 ? '#d9b77c' : '#c9a45e');
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, 150, y, 92, 24, 7);
    ctx.stroke();
    line(ctx, 156, y + 12, 236, y + 12, 'rgba(16,21,39,0.35)', 2);
  }
  const steamTop = 292 - tiers * 27;
  ctx.strokeStyle = 'rgba(246,234,210,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const curl = (cx, cy, flip) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + 12 * flip, cy - 18, cx, cy - 34);
    ctx.quadraticCurveTo(cx - 12 * flip, cy - 48, cx + 2 * flip, cy - 62);
    ctx.stroke();
  };
  curl(178, steamTop + 6, 1);
  if (!v) curl(216, steamTop + 6, -1);
  circle(ctx, 196, 120, 2, 'rgba(0,0,0,0)');
  // hanging ladle; s2-4
  if (!v) {
    line(ctx, 330, 116, 330, 146, OUTLINE, 3);
    line(ctx, 330, 146, 322, 168, '#9aa5b1', 5);
    ctx.beginPath();
    ctx.ellipse(320, 174, 10, 7, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#c3ccd6';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // counter bowl; s2-5
  ctx.beginPath();
  ctx.arc(300, 322, 24, 0, Math.PI);
  ctx.fillStyle = v ? P.green : '#4f7fa8';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(300, 322, 24, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f3e3bd';
  ctx.fill();
  circle(ctx, 292, 320, 5, P.cream);
  circle(ctx, 304, 319, 5, P.cream);
  // dumpling tray + jars
  fillRound(ctx, 352, 296, 74, 12, 5, '#d9b77c');
  const trayDumplings = v ? 3 : 4; // s2-8 tray count
  for (let i = 0; i < trayDumplings; i++) {
    ctx.beginPath();
    ctx.ellipse(364 + i * 17, 294, 8, 6, 0, Math.PI, 0);
    ctx.fillStyle = '#f7ecd2';
    ctx.fill();
  }
  drawJar(ctx, 452, 292, 30, 36, '#e88ca0', 4);
  // menu board; dots are s2-3
  fillRound(ctx, 478, 120, 70, 104, 5, '#f3e3bd');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 478, 120, 70, 104, 5);
  ctx.stroke();
  drawGlyphColumn(ctx, 513, 142, ['bar', 'wave'], P.tealDeep);
  const dots = v ? 3 : 4;
  for (let i = 0; i < dots; i++) circle(ctx, 492 + i * 14, 168, 4, P.vermilionDeep);
  line(ctx, 492, 190, 534, 190, P.tealDeep, 3);
  line(ctx, 492, 204, 526, 204, P.tealDeep, 3);
  // cat on stool; tail is s2-2, stool stripe is s2-7
  fillRound(ctx, 414, 402, 66, 12, 5, P.vermilionDeep);
  line(ctx, 426, 414, 424, 452, P.woodDark, 6);
  line(ctx, 468, 414, 470, 452, P.woodDark, 6);
  line(ctx, 422, 428, 428, 428, P.gold, 4);
  if (v) line(ctx, 424, 440, 430, 440, P.gold, 4);
  ctx.beginPath();
  ctx.ellipse(448, 388, 30, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8a34c';
  ctx.fill();
  circle(ctx, 476, 374, 13, '#e8a34c');
  poly(ctx, [[468, 366], [466, 354], [476, 362]], '#e8a34c');
  poly(ctx, [[480, 362], [488, 352], [490, 366]], '#e8a34c');
  circle(ctx, 480, 373, 2, P.ink);
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (v) {
    ctx.moveTo(424, 392);
    ctx.quadraticCurveTo(438, 352, 462, 356);
  } else {
    ctx.moveTo(472, 392);
    ctx.quadraticCurveTo(458, 352, 434, 356);
  }
  ctx.stroke();
  line(ctx, 452, 356, 452, 356, '#e8a34c', 1);
  // vendor + extras
  drawPerson(ctx, 150, 268, P.vermilionDeep, '#e8b98a', '#f3e3bd');
  drawLantern(ctx, 120, 160, 16, P.amber, t, 0.7);
  drawLantern(ctx, 540, 262, 15, v ? P.teal : '#f2789f', t, 2.1); // s2-9 side lantern
  drawCrate(ctx, 40, 452, 46, 34, '#8a5c33');
  glow(ctx, 290, 470, 200, 'rgba(255,179,71,0.3)', 0.3);
}

// ---------- Scene 3: Tea & Sweets Stand ----------
function paintTeaSweets(ctx, v, t) {
  drawSky(ctx, 37, '#1e2747', '#33355c');
  drawRooftops(ctx, 250);
  // background window; s3-7
  fillRound(ctx, 58, 122, 52, 56, 4, v ? '#7fb2d9' : P.amberSoft);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 58, 122, 52, 56, 4);
  ctx.stroke();
  line(ctx, 84, 122, 84, 178, OUTLINE, 2);
  line(ctx, 58, 150, 110, 150, OUTLINE, 2);
  fillRound(ctx, 492, 118, 44, 48, 4, P.amberSoft);
  roundRectPath(ctx, 492, 118, 44, 48, 4);
  ctx.stroke();
  drawGround(ctx, 438, '#3b3352');
  glow(ctx, 300, 466, 230, 'rgba(255,179,71,0.4)', 0.4);
  // awning with scallops; s3-1 (variant: 6, flattened, gold trim)
  rect(ctx, 48, 44, 504, 26, P.vermilion);
  rect(ctx, 48, 44, 504, 8, P.vermilionDeep);
  const scallops = v ? 6 : 7;
  const sw = 504 / scallops;
  for (let i = 0; i < scallops; i++) {
    ctx.beginPath();
    ctx.arc(48 + sw * (i + 0.5), 70, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? P.cream : P.vermilion;
    ctx.fill();
    if (v) {
      ctx.beginPath();
      ctx.arc(48 + sw * (i + 0.5), 70, sw / 2 - 3, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  rect(ctx, 60, 96, 9, 320, P.woodDark);
  rect(ctx, 530, 96, 9, 320, P.woodDark);
  drawBunting(ctx, 70, 118, 530, 118, 34);
  // counter with a decorated front cloth (rich detail under the lens)
  rect(ctx, 60, 352, 480, 14, P.wood);
  rect(ctx, 72, 366, 456, 58, P.woodDark);
  rect(ctx, 84, 374, 432, 42, '#8a3b2e');
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(84, 374, 432, 42);
  drawGlyphColumn(ctx, 120, 388, ['dot'], P.gold);
  drawGlyphColumn(ctx, 170, 388, ['wave'], P.gold);
  drawGlyphColumn(ctx, 220, 388, ['bar'], P.gold);
  drawGlyphColumn(ctx, 270, 388, ['lantern'], P.gold);
  drawGlyphColumn(ctx, 470, 388, ['wave'], P.gold);
  for (let i = 0; i < 6; i++) circle(ctx, 110 + i * 72, 408, 3, P.amberSoft);
  // hanging spoons on the cloth
  for (const sx of [196, 246, 296]) {
    line(ctx, sx, 378, sx, 398, '#c3ccd6', 3);
    ctx.beginPath();
    ctx.ellipse(sx, 404, 5, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#c3ccd6';
    ctx.fill();
  }
  // candy jars; s3-3 contents, s3-8 knob
  drawJar(ctx, 130, 308, 52, 76, v ? '#f08c3c' : '#f2a7c3', 6);
  drawJar(ctx, 196, 316, 44, 62, '#8fd0c5', v ? 11 : 5);
  drawJar(ctx, 252, 322, 34, 48, '#f6d365', 4);
  // teapot; s3-2 spout
  drawTeapot(ctx, 300, 292, v);
  ctx.strokeStyle = 'rgba(246,234,210,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 268);
  ctx.quadraticCurveTo(310, 252, 300, 238);
  ctx.stroke();
  // price tag; s3-4
  if (!v) {
    line(ctx, 470, 158, 470, 196, OUTLINE, 2);
    fillRound(ctx, 452, 196, 36, 26, 3, P.paper);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, 452, 196, 36, 26, 3);
    ctx.stroke();
    circle(ctx, 470, 203, 3, P.vermilion);
    line(ctx, 459, 212, 481, 212, P.vermilionDeep, 3);
  }
  // scale; s3-5 weight
  line(ctx, 452, 352, 452, 306, '#9aa5b1', 5);
  line(ctx, 420, 312, 484, 312, '#9aa5b1', 4);
  ctx.beginPath();
  ctx.arc(432, 326, 16, 0, Math.PI);
  ctx.fillStyle = '#c3ccd6';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(472, 326, 16, 0, Math.PI);
  ctx.fill();
  circle(ctx, 432, 320, 6, '#f2a7c3');
  if (v) fillRound(ctx, 464, 306, 16, 14, 2, '#5b6b7a');
  fillRound(ctx, 438, 344, 28, 9, 3, '#5b6b7a');
  // cup row; s3-6
  const cups = v ? 5 : 4;
  const cupColors = [P.cream, '#a8c8ec', '#f2a7c3', '#8fd0c5', '#f6d365'];
  for (let i = 0; i < cups; i++) drawCup(ctx, 316 + i * 30, 392, cupColors[i]);
  // sweets plates + deco
  fillRound(ctx, 120, 392, 90, 10, 5, '#d9b77c');
  for (let i = 0; i < 5; i++) circle(ctx, 134 + i * 16, 388, 7, i % 2 ? '#f2a7c3' : '#f6d365');
  drawLantern(ctx, 96, 210, 15, P.amber, t, 1.1);
  drawLantern(ctx, 512, 268, 14, v ? P.amber : '#f2789f', t, 2.9); // s3-10 pink lantern
  drawCrate(ctx, 70, 452, 48, 34, '#8a5c33');
  drawCrate(ctx, 486, 456, 44, 30, '#9a6a3f');
  // potted plant
  poly(ctx, [[410, 470], [446, 470], [440, 496], [416, 496]], P.vermilionDeep);
  line(ctx, 428, 470, 428, 444, '#3f8f4f', 4);
  drawFlower(ctx, 418, 440, '#f2a7c3', P.gold, 9);
  drawFlower(ctx, 438, 436, v ? '#ffffff' : '#f6d365', P.vermilion, 8); // s3-9 potted flower
  drawPerson(ctx, 380, 300, P.plum, '#e8b98a', '#f3e3bd');
}

// ---------- Scene 4: Goldfish & Toys Booth ----------
function paintGoldfishToys(ctx, v, t) {
  drawSky(ctx, 41, P.night, '#2b3358');
  drawMoon(ctx, 540, 64, 19, true);
  drawRooftops(ctx, 260);
  drawGround(ctx, 440, '#39324e');
  drawBunting(ctx, 30, 60, 570, 60, 30);
  // balloons; s4-3 green balloon
  const balloon = (x, y, c) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 25, 0, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 8, 6, 9, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y + 25);
    ctx.quadraticCurveTo(x + 6, y + 44, x - 4, y + 62);
    ctx.strokeStyle = 'rgba(16,21,39,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };
  balloon(70, 150, P.vermilion);
  if (!v) balloon(96, 128, P.green);
  balloon(122, 152, P.gold);
  // left pinwheel; s4-7 blade count
  drawPinwheel(ctx, 120, 250, 30, v ? 5 : 6, [P.vermilion, P.cream, P.teal, P.gold], t);
  // top-right pinwheel; s4-2 one blade recolored
  drawPinwheel(ctx, 500, 120, 28, 6, v ? [P.gold, P.cream, P.teal, P.gold, P.vermilion, P.cream] : [P.vermilion, P.cream, P.teal, P.gold, P.vermilion, P.cream], t + 1);
  // booth shelf
  rect(ctx, 170, 380, 300, 12, P.wood);
  rect(ctx, 182, 392, 276, 40, P.woodDark);
  rect(ctx, 170, 210, 300, 10, P.wood);
  // center bowl; s4-1 fish count, s4-5 water line
  const waterY = v ? 340 : 322;
  ctx.beginPath();
  ctx.arc(290, 300, 62, 0, Math.PI);
  ctx.fillStyle = 'rgba(160,210,235,0.5)';
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(290, 300, 62, 0, Math.PI);
  ctx.clip();
  rect(ctx, 228, waterY, 124, 362 - waterY, 'rgba(90,160,210,0.55)');
  drawFish(ctx, 262, 306, 1, '#f08c3c');
  drawFish(ctx, 318, 322, -1, '#f2789f');
  if (!v) drawFish(ctx, 290, 336, 1, '#f6d365');
  ctx.restore();
  ctx.beginPath();
  ctx.arc(290, 300, 62, 0, Math.PI);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(290, 300, 62, 10, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#bcd9ea';
  ctx.lineWidth = 3;
  ctx.stroke();
  fillRound(ctx, 262, 360, 56, 10, 4, P.woodDark);
  // side bowls
  const smallBowl = (x, y, fishColor) => {
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI);
    ctx.fillStyle = 'rgba(160,210,235,0.5)';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawFish(ctx, x, y + 12, 1, fishColor);
    ctx.beginPath();
    ctx.ellipse(x, y, 30, 5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#bcd9ea';
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  smallBowl(196, 180, '#f08c3c');
  smallBowl(392, 180, v ? '#f6d365' : '#8fd0c5'); // s4-9 side fish
  // plush bear; s4-4 ear bow
  circle(ctx, 436, 258, 13, '#b07a4a');
  circle(ctx, 484, 258, 13, '#b07a4a');
  circle(ctx, 460, 272, 24, '#c08a54');
  ctx.beginPath();
  ctx.ellipse(460, 314, 26, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c08a54';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(460, 318, 14, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8cba0';
  ctx.fill();
  circle(ctx, 452, 268, 2.6, P.ink);
  circle(ctx, 468, 268, 2.6, P.ink);
  ctx.beginPath();
  ctx.ellipse(460, 278, 6, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8cba0';
  ctx.fill();
  if (!v) {
    poly(ctx, [[460, 252], [448, 244], [450, 258]], P.rose);
    poly(ctx, [[460, 252], [472, 244], [470, 258]], P.rose);
    circle(ctx, 460, 252, 3.4, P.vermilionDeep);
  }
  // star sticker; s4-6
  if (v) {
    poly(ctx, [[150, 384], [155, 395], [167, 395], [158, 403], [161, 415], [150, 408], [139, 415], [142, 403], [133, 395], [145, 395]], P.gold);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(150, 384);
    ctx.lineTo(155, 395); ctx.lineTo(167, 395); ctx.lineTo(158, 403); ctx.lineTo(161, 415);
    ctx.lineTo(150, 408); ctx.lineTo(139, 415); ctx.lineTo(142, 403); ctx.lineTo(133, 395); ctx.lineTo(145, 395);
    ctx.closePath();
    ctx.stroke();
  }
  // toys on shelf + ground
  circle(ctx, 210, 356, 16, v ? P.teal : P.vermilion); // s4-8 toy ball
  ctx.beginPath();
  ctx.arc(210, 356, 16, 0.4, 2.4);
  ctx.strokeStyle = P.cream;
  ctx.lineWidth = 4;
  ctx.stroke();
  fillRound(ctx, 386, 344, 30, 30, 4, P.teal);
  fillRound(ctx, 420, 350, 24, 24, 4, P.gold);
  drawPerson(ctx, 90, 380, P.tealDeep, '#e8b98a', P.vermilion);
  drawLantern(ctx, 540, 240, 15, P.amber, t, 0.4);
  drawLantern(ctx, 60, 300, 13, '#f2789f', t, 1.9);
  glow(ctx, 300, 470, 210, 'rgba(255,179,71,0.3)', 0.3);
}

// ---------- Scene 5: Flower & Fan Shop ----------
function paintFlowerFan(ctx, v, t) {
  drawSky(ctx, 53, '#1e2747', '#34365e');
  drawRooftops(ctx, 230);
  drawGround(ctx, 446, '#3a3350');
  // shop back wall
  fillRound(ctx, 44, 96, 512, 300, 8, '#2f3a63');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 44, 96, 512, 300, 8);
  ctx.stroke();
  drawAwningStripes(ctx, 44, 84, 512, 24, P.rose, P.cream);
  // shelf with small vase; s5-7 moved one slot left
  rect(ctx, 120, 206, 170, 8, P.wood);
  const vaseX = v ? 196 : 228;
  poly(ctx, [[vaseX - 10, 206], [vaseX - 6, 182], [vaseX + 6, 182], [vaseX + 10, 206]], '#7fb2d9');
  circle(ctx, vaseX, 176, 7, '#f2a7c3');
  fillRound(ctx, 140, 182, 22, 24, 3, '#8fd0c5');
  fillRound(ctx, 252, 186, 20, 20, 3, P.gold);
  // hanging scroll; s5-4 glyph
  line(ctx, 520, 104, 520, 118, OUTLINE, 2);
  fillRound(ctx, 496, 118, 48, 92, 4, '#f3e3bd');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 496, 118, 48, 92, 4);
  ctx.stroke();
  drawGlyphColumn(ctx, 520, 140, ['wave', v ? 'star' : 'bar', 'dot'], P.tealDeep);
  // wall fans
  drawFan(ctx, 110, 180, 40, 2, v ? '#f2a7c3' : undefined); // s5-9 wall fan
  drawFan(ctx, 420, 168, 34, 2);
  // center fan; s5-2 dot rows, s5-6 tassel
  drawFan(ctx, 300, 292, 78, v ? 2 : 3);
  circle(ctx, 300, 292, 6, P.woodDark);
  if (!v) {
    line(ctx, 300, 298, 300, 316, P.vermilion, 3);
    poly(ctx, [[294, 316], [306, 316], [303, 334], [297, 334]], P.vermilion);
  }
  // left bucket tulips; s5-1 count
  poly(ctx, [[78, 330], [142, 330], [134, 396], [86, 396]], '#7a8aa0');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(78, 330); ctx.lineTo(142, 330); ctx.lineTo(134, 396); ctx.lineTo(86, 396); ctx.closePath();
  ctx.stroke();
  const tulips = v ? 4 : 5;
  const tulipColors = ['#f2789f', '#f6d365', '#e4572e', '#f2a7c3', '#f2789f'];
  for (let i = 0; i < tulips; i++) drawTulip(ctx, 88 + i * 13, 300 + (i % 2) * 8, tulipColors[i]);
  // right bucket; s5-5 white flower added
  poly(ctx, [[466, 322], [544, 322], [536, 396], [474, 396]], '#7a8aa0');
  ctx.beginPath();
  ctx.moveTo(466, 322); ctx.lineTo(544, 322); ctx.lineTo(536, 396); ctx.lineTo(474, 396); ctx.closePath();
  ctx.stroke();
  drawFlower(ctx, 486, 296, '#f2789f', P.gold, 12);
  drawFlower(ctx, 520, 290, '#f6d365', P.vermilion, 11);
  if (v) drawFlower(ctx, 505, 272, '#ffffff', P.gold, 12);
  line(ctx, 486, 306, 490, 324, '#3f8f4f', 3);
  line(ctx, 520, 300, 518, 324, '#3f8f4f', 3);
  // big vase; s5-3 stripe recolor
  poly(ctx, [[414, 396], [420, 330], [432, 314], [448, 314], [460, 330], [466, 396]], '#5b7fa6');
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(414, 396); ctx.lineTo(420, 330); ctx.lineTo(432, 314); ctx.lineTo(448, 314); ctx.lineTo(460, 330); ctx.lineTo(466, 396); ctx.closePath();
  ctx.stroke();
  rect(ctx, 418, 352, 44, 12, v ? P.silver : P.gold);
  drawFlower(ctx, 440, 300, '#f2789f', P.gold, 11);
  line(ctx, 440, 310, 440, 322, '#3f8f4f', 3);
  // counter, ground petal s5-8, extras
  rect(ctx, 150, 396, 300, 12, P.wood);
  drawCup(ctx, 190, 386, v ? '#f2a7c3' : P.cream); // s5-10 counter cup
  drawJar(ctx, 380, 380, 30, 34, '#f2a7c3', 4);
  if (!v) {
    ctx.beginPath();
    ctx.ellipse(300, 450, 12, 6, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#f2a7c3';
    ctx.fill();
  }
  drawFlower(ctx, 180, 452, '#f6d365', P.vermilion, 9);
  drawFlower(ctx, 420, 458, '#f2789f', P.gold, 9);
  drawLantern(ctx, 70, 150, 14, P.amber, t, 0.9);
  drawLantern(ctx, 470, 140, 13, '#f2789f', t, 2.4);
  drawPerson(ctx, 352, 352, P.tealDeep, '#e8b98a', null);
  glow(ctx, 300, 476, 210, 'rgba(255,179,71,0.3)', 0.3);
}

// ---------- Scene 6: River Bridge Festival ----------
function paintRiverBridge(ctx, v, t) {
  drawSky(ctx, 67, '#171f3d', '#2c3358');
  // star cluster top-right; s6-8 count
  const cluster = [[508, 66], [532, 54], [548, 78], [522, 92], [556, 100]];
  cluster.forEach(([x, y], i) => {
    if (v && i === 4) return;
    poly(ctx, [[x, y - 7], [x + 2, y - 2], [x + 7, y - 2], [x + 3, y + 2], [x + 4, y + 7], [x, y + 3], [x - 4, y + 7], [x - 3, y + 2], [x - 7, y - 2], [x - 2, y - 2]], '#ffe9a8');
  });
  drawMoon(ctx, 520, 150, 17, true);
  // firework top-left; s6-1 burst points
  const burst = (cx, cy, r, points, color) => {
    for (let i = 0; i < points; i++) {
      const a = (i / points) * Math.PI * 2;
      const x2 = cx + Math.cos(a) * r;
      const y2 = cy + Math.sin(a) * r;
      line(ctx, cx + Math.cos(a) * r * 0.35, cy + Math.sin(a) * r * 0.35, x2, y2, color, 3);
      circle(ctx, x2, y2, 3, color);
    }
    circle(ctx, cx, cy, 3.4, '#fff3c9');
  };
  burst(110, 100, 34, v ? 6 : 8, '#f2789f');
  burst(250, 70, 20, v ? 5 : 7, '#8fd0c5'); // s6-10 teal firework
  burst(430, 96, 16, 6, '#f6d365');
  drawRooftops(ctx, 270);
  // river
  rect(ctx, 0, 360, SCENE_W, 160, '#22355e');
  ctx.fillStyle = 'rgba(140,190,230,0.25)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 67) % SCENE_W;
    const y = 376 + ((i * 31) % 120);
    ctx.fillRect(x, y, 22, 3);
  }
  // moon reflection streak; s6-5 shorter
  ctx.fillStyle = 'rgba(243,233,200,0.5)';
  const streaks = v ? 3 : 6;
  for (let i = 0; i < streaks; i++) ctx.fillRect(506 + (i % 2) * 10, 392 + i * 13, 26 - i * 2, 4);
  // bridge
  ctx.beginPath();
  ctx.moveTo(-10, 340);
  ctx.quadraticCurveTo(300, 236, 610, 340);
  ctx.lineTo(610, 368);
  ctx.quadraticCurveTo(300, 268, -10, 368);
  ctx.closePath();
  ctx.fillStyle = '#5d4a63';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  // railing: posts along the arc; s6-3 one missing at x~292
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 322);
  ctx.quadraticCurveTo(300, 222, 606, 322);
  ctx.stroke();
  for (let i = 0; i <= 14; i++) {
    const tt = i / 14;
    const x = -6 + tt * 612;
    const y = (1 - tt) * (1 - tt) * 322 + 2 * (1 - tt) * tt * 222 + tt * tt * 322;
    if (v && Math.abs(x - 292) < 14) continue;
    line(ctx, x, y, x, y + 22, '#e8dcc0', 4);
  }
  // bridge lamps; lamp 3 is s6-7
  const lamps = [{ x: 110, y: 282 }, { x: 260, y: 252 }, { x: 410, y: 240 }, { x: 520, y: 276 }];
  lamps.forEach((lamp, i) => {
    line(ctx, lamp.x, lamp.y + 30, lamp.x, lamp.y + 6, '#3a2f42', 4);
    const color = v && i === 2 ? P.rose : P.amber;
    glow(ctx, lamp.x, lamp.y, 26, 'rgba(255,179,71,0.5)', 0.5);
    circle(ctx, lamp.x, lamp.y, 9, color);
    ring(ctx, lamp.x, lamp.y, 9, OUTLINE, 1.6);
  });
  // crowd on the bridge; center coat is s6-4
  const crowd = [
    { x: 170, y: 318, coat: '#4f7fa8' }, { x: 232, y: 300, coat: '#c05a3c' },
    { x: 322, y: 338, coat: null }, { x: 380, y: 300, coat: '#58b368' },
    { x: 452, y: 314, coat: '#8e6cc8' },
  ];
  crowd.forEach((p) => {
    const coat = p.coat === null ? (v ? P.plum : P.teal) : p.coat;
    drawPerson(ctx, p.x, p.y, coat, '#e8b98a', null);
  });
  // boats
  const boat = (x, y, sailColor, patched) => {
    poly(ctx, [[x - 44, y], [x + 44, y], [x + 32, y + 16], [x - 32, y + 16]], '#6e4525');
    line(ctx, x, y, x, y - 52, P.woodDark, 4);
    poly(ctx, [[x + 3, y - 50], [x + 3, y - 4], [x + 34, y - 4]], sailColor);
    if (patched) rect(ctx, x + 12, y - 30, 13, 13, P.vermilion);
    drawLantern(ctx, x - 30, y - 12, 8, P.amber, t, x * 0.01);
  };
  boat(150, 398, v ? '#f2a7c3' : '#f3e3bd', false); // s6-9 left sail
  boat(440, 388, '#f6d365', v); // s6-6 sail patch
  // boat lantern reflection; s6-2
  if (!v) {
    ctx.fillStyle = 'rgba(255,179,71,0.55)';
    ctx.fillRect(188, 424, 26, 4);
    ctx.fillRect(194, 434, 18, 4);
    ctx.fillRect(190, 444, 22, 4);
  }
  drawLantern(ctx, 60, 210, 13, '#f2789f', t, 1.4);
  drawLantern(ctx, 560, 220, 12, P.amber, t, 2.8);
}

const PAINTERS = {
  s1: paintLanternStall,
  s2: paintDumplingCart,
  s3: paintTeaSweets,
  s4: paintGoldfishToys,
  s5: paintFlowerFan,
  s6: paintRiverBridge,
};

export function drawScene(ctx, scene, variant, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  PAINTERS[scene.id](ctx, variant, t);
  // paper grain: identical seeded speckle on both panels
  const rng = makeRng(9001);
  ctx.fillStyle = 'rgba(255,247,230,0.05)';
  for (let i = 0; i < 260; i++) ctx.fillRect(rng() * SCENE_W, rng() * SCENE_H, 2, 2);
  ctx.restore();
}

export function drawFoundRing(ctx, x, y, r, number, pop) {
  const radius = Math.min(r, 36) * pop;
  ctx.save();
  ctx.shadowColor = 'rgba(255,210,138,0.9)';
  ctx.shadowBlur = 12;
  ring(ctx, x, y, radius, '#fff3d6', 5);
  ctx.restore();
  ring(ctx, x, y, radius, P.gold, 2);
  const bx = x + radius * 0.72;
  const by = y - radius * 0.72;
  circle(ctx, bx, by, 11, P.vermilion);
  ring(ctx, bx, by, 11, '#fff3d6', 2);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), bx, by + 1);
}
