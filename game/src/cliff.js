// The Last Light of Gull Rock — the cliff path, outside in the storm (v3).
// The third scene, and the cold one: blue-grey against the warm lamp
// room, rain like needles, lightning, the wreck of the Merryweather
// broken on the rocks below, gulls riding the gale — and, snagged on the
// rocks and scattered down the path, the things the storm tore loose:
// a strip of sailcloth, and three prism shards glinting in the rain.

import { CANVAS_W, SCENE_H } from './game.js';
import { mulberry32, roundRect, lightningFlash } from './art.js';
import { drawWren } from './character.js';
import { drawElias, drawRescueBar } from './survivor.js';
import { stormSurge, rainWeight } from './storm.js';

function drawCliffSky(ctx, state, t, drops) {
  const flash = lightningFlash(t);
  const rain = rainWeight(state);
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#0e1a28');
  sky.addColorStop(0.5, '#1a2c40');
  sky.addColorStop(1, '#24384a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, 380);

  // Ragged cloud banks, seeded.
  const rng = mulberry32(state.seed * 211 + 5);
  for (let i = 0; i < 30; i += 1) {
    const cx = rng() * CANVAS_W;
    const cy = rng() * 200;
    const r = 40 + rng() * 90;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, `rgba(6,12,20,${0.4 + rng() * 0.35})`);
    g.addColorStop(1, 'rgba(6,12,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lightning: a forked bolt and a wash of cold light.
  if (flash > 0.02) {
    const bx = 300 + 120 * Math.sin(state.seed);
    ctx.strokeStyle = `rgba(225,238,255,${0.9 * flash})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx - 40, 110);
    ctx.lineTo(bx + 20, 180);
    ctx.lineTo(bx - 30, 290);
    ctx.lineTo(bx + 10, 370);
    ctx.stroke();
    ctx.strokeStyle = `rgba(225,238,255,${0.5 * flash})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 20, 180);
    ctx.lineTo(bx - 70, 250);
    ctx.stroke();
    ctx.fillStyle = `rgba(200,220,255,${0.14 * flash})`;
    ctx.fillRect(0, 0, CANVAS_W, 380);
  }

  // Heavy rain over the whole sky — heavier as the storm rises (v4:
  // the storm has consequences: the rain falls faster and thicker).
  for (const d of drops) {
    const dx = ((d.x + t * d.drift) % 1) * CANVAS_W;
    const dy = ((d.y + t * d.speed * 1.6 * rain) % 1) * 380;
    ctx.strokeStyle = `rgba(190,215,240,${Math.min(0.9, d.alpha + 0.15 + 0.15 * (rain - 1))})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 4, dy + d.len + 8);
    ctx.stroke();
  }
}

function drawSeaAndWreck(ctx, state, t) {
  // The sea, heaving under the cliff — and rising with the storm (v4:
  // the waves climb the rocks as the storm meter climbs, up to 36px).
  const surge = stormSurge(state);
  const seaTop = 380 - surge * 36;
  const sea = ctx.createLinearGradient(0, seaTop, 0, SCENE_H);
  sea.addColorStop(0, '#12283a');
  sea.addColorStop(1, '#071420');
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaTop, CANVAS_W, SCENE_H - seaTop);
  const rng = mulberry32(state.seed * 211 + 9);
  for (let i = 0; i < 46; i += 1) {
    const wy = seaTop + 12 + rng() * (SCENE_H - seaTop - 16);
    const wx = rng() * CANVAS_W;
    const wl = 30 + rng() * 80;
    ctx.strokeStyle = `rgba(150,200,230,${0.12 + rng() * 0.18})`;
    ctx.lineWidth = 2 + rng() * 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 6 - rng() * 8, wx + wl, wy);
    ctx.stroke();
  }

  // The rocks the Merryweather died on.
  ctx.fillStyle = '#0a121c';
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.lineTo(140, 430);
  ctx.lineTo(210, 470);
  ctx.lineTo(280, 420);
  ctx.lineTo(360, 500);
  ctx.lineTo(430, 560);
  ctx.closePath();
  ctx.fill();

  // The wreck: a broken hull, tilted on the rocks, one mast snapped —
  // and heaving harder as the storm rises.
  const bob = Math.sin(t * 1.1) * (3 + surge * 5);
  ctx.save();
  ctx.translate(220, 470 + bob);
  ctx.rotate(-0.22);
  ctx.fillStyle = '#1a120a';
  ctx.beginPath();
  ctx.moveTo(-110, 0);
  ctx.lineTo(110, 0);
  ctx.lineTo(88, 26);
  ctx.lineTo(-88, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(-14, -90, 8, 92);
  ctx.fillStyle = '#1a120a';
  ctx.beginPath();
  ctx.moveTo(14, -90);
  ctx.lineTo(52, -30);
  ctx.lineTo(14, -30);
  ctx.closePath();
  ctx.fill();
  // Torn sail still clinging to the mast.
  ctx.fillStyle = 'rgba(210,200,180,0.85)';
  ctx.beginPath();
  ctx.moveTo(-10, -88);
  ctx.lineTo(-58, -40);
  ctx.lineTo(-10, -52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // White water breaking on the rocks — climbing higher with the surge.
  ctx.strokeStyle = 'rgba(210,230,245,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const fx = 90 + i * 38 + Math.sin(t * 2 + i) * 6;
    const fy = 545 - surge * 30;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + 12, fy - 17, fx + 26, fy - 1);
    ctx.stroke();
  }
}

function drawGulls(ctx, state, t) {
  // Three gulls riding the gale, white against the grey.
  const gulls = [
    { bx: 220, by: 100, r: 90, speed: 0.5, phase: 0 },
    { bx: 300, by: 80, r: 120, speed: 0.4, phase: 2 },
    { bx: 180, by: 140, r: 70, speed: 0.6, phase: 4 },
  ];
  ctx.strokeStyle = '#e8eef4';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const g of gulls) {
    const a = t * g.speed + g.phase;
    const x = g.bx + Math.cos(a) * g.r;
    const y = g.by + Math.sin(a * 1.7) * 22;
    const flap = Math.sin(t * 6 + g.phase) * 7;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - flap);
    ctx.quadraticCurveTo(x, y + 4, x + 14, y - flap);
    ctx.stroke();
  }
}

function drawCliffPath(ctx, state, t) {
  // The path: a diagonal shelf of wet rock from the gallery door down
  // to the sea, with Wren's red cloak the warm note against the cold.
  ctx.fillStyle = '#2a3138';
  ctx.beginPath();
  ctx.moveTo(1080, 60);
  ctx.lineTo(1240, 60);
  ctx.lineTo(1240, 560);
  ctx.lineTo(700, 560);
  ctx.lineTo(980, 300);
  ctx.lineTo(1040, 180);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#39424c';
  ctx.beginPath();
  ctx.moveTo(1080, 60);
  ctx.lineTo(1240, 60);
  ctx.lineTo(1240, 200);
  ctx.lineTo(1120, 200);
  ctx.closePath();
  ctx.fill();
  // Wet sheen and cracks.
  const rng = mulberry32(state.seed * 211 + 17);
  ctx.strokeStyle = 'rgba(180,200,220,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const x = 760 + rng() * 460;
    const y = 220 + rng() * 320;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30 + rng() * 40, y + 8);
    ctx.stroke();
  }
  // The gallery door, set into the rock where the path meets the tower
  // — low enough to clear the objectives panel overhead.
  ctx.fillStyle = '#1c140c';
  roundRect(ctx, 1120, 280, 110, 180, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 4;
  roundRect(ctx, 1120, 280, 110, 180, 8);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,196,110,0.85)';
  ctx.fillRect(1162, 330, 16, 10);
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GALLERY', 1175, 446);
}

// A prism shard: a small glass tooth glinting in the rain, colour-coded
// to the prism it belongs to.
function drawShard(ctx, x, y, t, hex, phase) {
  const glint = 0.6 + 0.4 * Math.sin(t * 4 + phase);
  const g = ctx.createRadialGradient(x, y, 1, x, y, 26);
  g.addColorStop(0, hex);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.5 * glint;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = hex;
  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x + 10, y);
  ctx.lineTo(x, y + 16);
  ctx.lineTo(x - 10, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x + 10, y);
  ctx.lineTo(x, y + 16);
  ctx.lineTo(x - 10, y);
  ctx.closePath();
  ctx.stroke();
}

// ---------------------------------------------------------------- the scene

export function drawCliffScene(ctx, state, t, drops) {
  drawCliffSky(ctx, state, t, drops);
  drawSeaAndWreck(ctx, state, t);
  drawGulls(ctx, state, t);
  drawCliffPath(ctx, state, t);

  // The torn sailcloth, snagged on a rock by the wreck.
  if (!state.ragFound) {
    const flap = Math.sin(t * 3) * 4;
    ctx.fillStyle = 'rgba(210,200,180,0.9)';
    ctx.beginPath();
    ctx.moveTo(430, 470);
    ctx.quadraticCurveTo(460 + flap, 480, 500, 472);
    ctx.lineTo(496, 500);
    ctx.quadraticCurveTo(460 + flap, 510, 436, 500);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,70,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(445, 478);
    ctx.lineTo(490, 484);
    ctx.stroke();
  }

  // The three shards, scattered down the path.
  if (!state.shards.a) drawShard(ctx, 588, 448, t, '#e05a4e', 0);
  if (!state.shards.b) drawShard(ctx, 788, 378, t, '#7ac74f', 2);
  if (!state.shards.c) drawShard(ctx, 978, 488, t, '#ffd76a', 4);

  // v4: Elias, the survivor, clinging to his spar on the rocks.
  drawElias(ctx, state, t);

  // A cold wash over everything, and the flash spill.
  const flash = lightningFlash(t);
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(200,220,255,${0.06 * flash})`;
    ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  }

  // Wren, in her red cloak, on the path.
  drawWren(ctx, state, t);

  // v4: the rescue countdown, over the scene while Elias is in sight.
  drawRescueBar(ctx, state);
}
