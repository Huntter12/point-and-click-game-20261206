// The Last Light of Gull Rock — the lamp gallery, upstairs.
// Brass, glass and storm sky: a curved glass wall open to the weather,
// the great Fresnel lens on its brass pedestal, the canvas cover that
// smothers it until the player frees it, the storm glass, the keeper's
// mark, and the stairs back down.

import { CANVAS_W, SCENE_H } from './game.js';
import { mulberry32, roundRect, archPath, drawStormWindow, lightningFlash } from './art.js';
import { drawWren } from './character.js';

function drawGalleryWallAndFloor(ctx, state) {
  // Brass-toned wall above, dark wood below.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#2c2620');
  wall.addColorStop(0.5, '#4a3a22');
  wall.addColorStop(1, '#241a10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  const rng = mulberry32(state.seed * 57 + 11);
  for (let i = 0; i < 160; i += 1) {
    const x = rng() * CANVAS_W;
    const y = rng() * SCENE_H;
    const len = 20 + rng() * 60;
    ctx.strokeStyle = rng() > 0.5
      ? `rgba(220,180,100,${0.02 + rng() * 0.05})`
      : `rgba(10,12,18,${0.03 + rng() * 0.06})`;
    ctx.lineWidth = 2 + rng() * 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rng() - 0.5) * 8);
    ctx.stroke();
  }
  // Brass floor with plank seams.
  const floor = ctx.createLinearGradient(0, 480, 0, SCENE_H);
  floor.addColorStop(0, '#5d4423');
  floor.addColorStop(1, '#332412');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 480, CANVAS_W, 80);
  ctx.fillStyle = 'rgba(216,164,90,0.18)';
  ctx.fillRect(0, 478, CANVAS_W, 3);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 60; x < CANVAS_W; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x - 20, SCENE_H);
    ctx.stroke();
  }
}

// The stairs back down: a dark arch with warm light rising from below.
function drawStairsDown(ctx, state, t) {
  const x = 60;
  const y = 380;
  const w = 150;
  const h = 168;
  ctx.save();
  archPath(ctx, x, y, w, h);
  ctx.clip();
  const glow = ctx.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, '#1a120a');
  glow.addColorStop(0.6, 'rgba(120,80,40,0.9)');
  glow.addColorStop(1, 'rgba(255,196,110,0.85)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  // Wooden treads descending, warmly lit from below.
  for (let i = 0; i < 4; i += 1) {
    const sy = y + 22 + i * 36;
    const sw = w - 16 - i * 12;
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x + (w - sw) / 2, sy, sw, 11);
    ctx.fillStyle = 'rgba(255,220,150,0.5)';
    ctx.fillRect(x + (w - sw) / 2, sy, sw, 3);
  }
  ctx.restore();
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 9;
  archPath(ctx, x, y, w, h);
  ctx.stroke();
}

// The storm glass: a brass instrument whose cloudy liquid reads the
// weather coming.
function drawStormGlass(ctx, state, t) {
  const x = 140;
  const y = 180;
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(x + 52, y + 96, 26, 44);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(x + 44, y + 88, 42, 10);
  ctx.fillStyle = 'rgba(190,215,235,0.25)';
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 88);
  ctx.lineTo(x + 58, y + 8);
  ctx.lineTo(x + 72, y + 8);
  ctx.lineTo(x + 78, y + 88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 88);
  ctx.lineTo(x + 58, y + 8);
  ctx.lineTo(x + 72, y + 8);
  ctx.lineTo(x + 78, y + 88);
  ctx.closePath();
  ctx.stroke();
  // Cloudy liquid, rising and falling with the storm.
  const level = 34 + 8 * Math.sin(t * 0.7);
  const liquid = ctx.createLinearGradient(0, y + 88 - level, 0, y + 88);
  liquid.addColorStop(0, 'rgba(210,225,240,0.75)');
  liquid.addColorStop(1, 'rgba(150,175,200,0.55)');
  ctx.fillStyle = liquid;
  ctx.beginPath();
  ctx.moveTo(x + 54, y + 88);
  ctx.lineTo(x + 58 + 2, y + 88 - level);
  ctx.lineTo(x + 72 - 2, y + 88 - level);
  ctx.lineTo(x + 76, y + 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORM GLASS', x + 65, y + 116);
}

// The keeper's mark: a brass plaque on the wall.
function drawPlaque(ctx, state) {
  const x = 1000;
  const y = 200;
  const w = 150;
  const h = 90;
  ctx.fillStyle = '#8a6a2a';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d9b45c';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 6);
  ctx.stroke();
  ctx.fillStyle = '#3a2a10';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', x + w / 2, y + 30);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('LIT 1847', x + w / 2, y + 52);
  ctx.fillText('KEEP HER BURNING', x + w / 2, y + 72);
}

// The great Fresnel lens: brass rings and prisms of glass. When the lamp
// below is lit and the cover is off, it throws a sweeping beam.
function drawGreatLens(ctx, state, t) {
  const cx = 640;
  const cy = 300;
  const glow = state.lampLit ? 0.85 + 0.15 * Math.sin(t * 7 + state.seed) : 0;

  if (state.won) {
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 420);
    halo.addColorStop(0, `rgba(255,200,100,${0.30 * glow})`);
    halo.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 420, cy - 320, 840, 640);
  }

  // Pedestal.
  ctx.fillStyle = '#3d2f1c';
  ctx.beginPath();
  ctx.ellipse(cx, 500, 110, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  const brass = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
  brass.addColorStop(0, '#7a5a22');
  brass.addColorStop(0.35, '#e8c268');
  brass.addColorStop(0.6, '#a87f2e');
  brass.addColorStop(1, '#6b4d1c');
  ctx.fillStyle = brass;
  ctx.fillRect(cx - 24, 420, 48, 74);

  // Brass rings of the lens.
  ctx.fillStyle = '#a87f2e';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 112, 158, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4d1c';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 100, 146, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glass: concentric Fresnel prisms.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 96, 142, 0, 0, Math.PI * 2);
  ctx.clip();
  if (state.lampLit && state.lensUncovered) {
    const fire = ctx.createRadialGradient(cx, cy, 6, cx, cy, 150);
    fire.addColorStop(0, 'rgba(255,244,205,0.98)');
    fire.addColorStop(0.5, `rgba(255,200,95,${0.9 * glow})`);
    fire.addColorStop(1, 'rgba(255,150,40,0.3)');
    ctx.fillStyle = fire;
    ctx.fillRect(cx - 100, cy - 150, 200, 300);
  } else {
    const glass = ctx.createLinearGradient(cx - 96, cy - 142, cx + 96, cy + 142);
    glass.addColorStop(0, 'rgba(150,180,210,0.35)');
    glass.addColorStop(0.5, 'rgba(110,140,175,0.18)');
    glass.addColorStop(1, 'rgba(150,180,210,0.30)');
    ctx.fillStyle = glass;
    ctx.fillRect(cx - 100, cy - 150, 200, 300);
  }
  ctx.strokeStyle = state.lampLit && state.lensUncovered
    ? 'rgba(255,230,160,0.8)'
    : 'rgba(220,230,245,0.35)';
  ctx.lineWidth = 2;
  for (const r of [24, 48, 72, 92]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.68, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 100, 146, 0, 0, Math.PI * 2);
  ctx.stroke();

  // The beam, sweeping the storm when the lens is lit and uncovered.
  if (state.lampLit && state.lensUncovered) {
    const angle = -0.5 + 0.8 * (0.5 + 0.5 * Math.sin(t * 0.55));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, `rgba(255,222,135,${0.65 * glow})`);
    beam.addColorStop(1, 'rgba(255,222,135,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(640, -110);
    ctx.lineTo(640, 110);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// The canvas cover, draped over the lens while it is still on.
function drawLensCover(ctx, state, t) {
  if (state.lensUncovered) return;
  const cx = 640;
  const cy = 300;
  ctx.fillStyle = '#8a7a5c';
  ctx.beginPath();
  ctx.moveTo(cx - 108, cy - 150);
  ctx.quadraticCurveTo(cx - 130, cy, cx - 104, cy + 148);
  ctx.lineTo(cx + 104, cy + 148);
  ctx.quadraticCurveTo(cx + 130, cy, cx + 108, cy - 150);
  ctx.quadraticCurveTo(cx, cy - 172, cx - 108, cy - 150);
  ctx.closePath();
  ctx.fill();
  // Folds and a rope tie.
  ctx.strokeStyle = 'rgba(60,48,30,0.6)';
  ctx.lineWidth = 3;
  for (const fx of [-60, -20, 20, 60]) {
    ctx.beginPath();
    ctx.moveTo(cx + fx, cy - 140);
    ctx.quadraticCurveTo(cx + fx + 8, cy, cx + fx - 4, cy + 140);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d4a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 100, cy + 60);
  ctx.quadraticCurveTo(cx, cy + 78, cx + 100, cy + 60);
  ctx.stroke();
  // A stencilled mark on the cloth.
  ctx.fillStyle = 'rgba(50,40,22,0.8)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', cx, cy - 40);
}

// ---------------------------------------------------------------- the room

export function drawGalleryRoom(ctx, state, t, drops) {
  drawGalleryWallAndFloor(ctx, state);
  // The glass wall: the whole back of the gallery is open to the storm.
  drawStormWindow(ctx, state, t, drops, 40, 40, 1200, 440, false);
  drawStairsDown(ctx, state, t);
  drawStormGlass(ctx, state, t);
  drawPlaque(ctx, state);
  drawGreatLens(ctx, state, t);
  drawLensCover(ctx, state, t);
  // Wren stands on the gallery floor.
  drawWren(ctx, state, t);
  // Lightning flash spill over the glass.
  const flash = lightningFlash(t);
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(200,220,255,${0.05 * flash})`;
    ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  }
}
