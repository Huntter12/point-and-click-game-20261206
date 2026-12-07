// The Last Light of Gull Rock — the keeper's room, downstairs.
// Warm lamp glow against cold storm blue: two arched windows, the great
// lamp, the sea-chest, the desk with the keeper's journal, Old Maren's
// stool by the iron stove, and the stair door up to the lamp gallery.

import { CANVAS_W, SCENE_H } from './game.js';
import { mulberry32, roundRect, drawStormWindow } from './art.js';
import { stormDim, lampFlicker } from './storm.js';
import { drawWren, drawMaren } from './character.js';

export const LAMP_CX = 700;

function drawWallAndFloor(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#232a36');
  wall.addColorStop(0.55, '#3a3128');
  wall.addColorStop(1, '#241c14');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);

  // Seeded brush strokes across the plaster.
  const rng = mulberry32(state.seed * 31 + 7);
  for (let i = 0; i < 220; i += 1) {
    const x = rng() * CANVAS_W;
    const y = rng() * SCENE_H;
    const len = 20 + rng() * 70;
    ctx.strokeStyle = rng() > 0.5
      ? `rgba(214,178,110,${0.02 + rng() * 0.05})`
      : `rgba(10,14,22,${0.03 + rng() * 0.06})`;
    ctx.lineWidth = 2 + rng() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rng() - 0.5) * 10);
    ctx.stroke();
  }

  // Wainscot band and floorboards.
  ctx.fillStyle = '#1b140e';
  ctx.fillRect(0, 500, CANVAS_W, 60);
  ctx.fillStyle = 'rgba(216,164,90,0.16)';
  ctx.fillRect(0, 498, CANVAS_W, 3);
  const floor = ctx.createLinearGradient(0, 560, 0, SCENE_H);
  floor.addColorStop(0, '#4a3421');
  floor.addColorStop(1, '#2c1f13');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 556, CANVAS_W, 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < CANVAS_W; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x - 18, SCENE_H);
    ctx.stroke();
  }
}

// The stair door: an arched opening with iron steps climbing into warm
// light from the gallery above.
function drawStairDoor(ctx, state, t) {
  const x = 400;
  const y = 140;
  const w = 120;
  const h = 280;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const glow = ctx.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, 'rgba(255,196,110,0.85)');
  glow.addColorStop(0.5, 'rgba(120,80,40,0.9)');
  glow.addColorStop(1, '#1a120a');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  // Iron steps climbing away: wooden treads with a warm lit edge.
  for (let i = 0; i < 5; i += 1) {
    const sy = y + h - 34 - i * 46;
    const sw = w - 16 - i * 10;
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x + (w - sw) / 2, sy, sw, 12);
    ctx.fillStyle = 'rgba(255,220,150,0.5)';
    ctx.fillRect(x + (w - sw) / 2, sy, sw, 3);
  }
  ctx.restore();
  // Stone arch and a small lantern above the door.
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  const lg = ctx.createRadialGradient(x + w / 2, y + 18, 2, x + w / 2, y + 18, 30);
  lg.addColorStop(0, 'rgba(255,214,130,0.9)');
  lg.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 18, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(x + w / 2 - 7, y + 8, 14, 20);
}

export function lampGlow(state, t) {
  if (!state.lampLit) return 0;
  // The flame flickers — and the storm eats its light as it rises, so
  // the lamp visibly dims between puzzles until the beam is focused.
  // v4: the storm also makes the flame shudder, worse as it peaks.
  return (0.85 + 0.15 * Math.sin(t * 7 + state.seed)) * stormDim(state) * lampFlicker(state, t);
}

function drawGreatLamp(ctx, state, t) {
  const cx = LAMP_CX;
  const baseY = 500;
  const glow = lampGlow(state, t);

  // Warm halo when lit, spilling over the room.
  if (state.lampLit) {
    const halo = ctx.createRadialGradient(cx, 300, 10, cx, 300, 340);
    halo.addColorStop(0, `rgba(255,190,90,${0.34 * glow})`);
    halo.addColorStop(0.5, `rgba(255,170,70,${0.12 * glow})`);
    halo.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 340, -40, 680, 640);
  }

  // Pedestal and brass column.
  ctx.fillStyle = '#3d2f1c';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 92, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  const brass = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
  brass.addColorStop(0, '#7a5a22');
  brass.addColorStop(0.35, '#e8c268');
  brass.addColorStop(0.6, '#a87f2e');
  brass.addColorStop(1, '#6b4d1c');
  ctx.fillStyle = brass;
  ctx.fillRect(cx - 20, 330, 40, 160);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(cx - 34, 322, 68, 14);
  ctx.fillRect(cx - 30, 470, 60, 12);
  // Decorative rings on the column.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(cx - 24, 380, 48, 6);
  ctx.fillRect(cx - 24, 420, 48, 6);

  // Glass globe.
  const gy = 258;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, gy, 62, 78, 0, 0, Math.PI * 2);
  ctx.clip();
  if (state.lampLit) {
    const fire = ctx.createRadialGradient(cx, gy + 10, 4, cx, gy, 90);
    fire.addColorStop(0, 'rgba(255,240,190,0.98)');
    fire.addColorStop(0.4, `rgba(255,196,90,${0.9 * glow})`);
    fire.addColorStop(1, 'rgba(255,150,40,0.25)');
    ctx.fillStyle = fire;
    ctx.fillRect(cx - 70, gy - 90, 140, 180);
    // Flame tongue.
    ctx.fillStyle = `rgba(255,244,200,${0.95 * glow})`;
    ctx.beginPath();
    ctx.moveTo(cx, gy - 52 - 6 * Math.sin(t * 9));
    ctx.quadraticCurveTo(cx + 16, gy - 10, cx, gy + 22);
    ctx.quadraticCurveTo(cx - 16, gy - 10, cx, gy - 52 - 6 * Math.sin(t * 9));
    ctx.fill();
  } else if (state.lampFilled) {
    const oil = ctx.createLinearGradient(0, gy + 78, 0, gy - 78);
    oil.addColorStop(0, 'rgba(214,138,32,0.95)');
    oil.addColorStop(1, 'rgba(240,190,80,0.55)');
    ctx.fillStyle = oil;
    ctx.fillRect(cx - 62, gy + 6, 124, 72);
    ctx.fillStyle = 'rgba(255,220,140,0.35)';
    ctx.fillRect(cx - 62, gy + 6, 124, 8);
    // The wick, dark and wet, drooping from the burner.
    ctx.strokeStyle = '#2a1c10';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, gy + 6);
    ctx.quadraticCurveTo(cx + 6, gy - 14, cx - 2, gy - 26);
    ctx.stroke();
    ctx.fillStyle = 'rgba(140,170,200,0.5)';
    ctx.beginPath();
    ctx.arc(cx - 2, gy - 28, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(120,150,180,0.20)';
    ctx.fillRect(cx - 62, gy - 78, 124, 156);
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(cx, gy, 62, 78, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Brass cap and vent.
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath();
  ctx.moveTo(cx - 34, gy - 76);
  ctx.lineTo(cx + 34, gy - 76);
  ctx.lineTo(cx + 18, gy - 104);
  ctx.lineTo(cx - 18, gy - 104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4d1c';
  ctx.fillRect(cx - 8, gy - 122, 16, 20);

  // The beam, sweeping the storm sea when lit.
  if (state.lampLit) {
    const angle = -0.55 + 0.9 * (0.5 + 0.5 * Math.sin(t * 0.55));
    ctx.save();
    ctx.translate(cx, gy - 60);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, `rgba(255,220,130,${0.5 * glow})`);
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(620, -86);
    ctx.lineTo(620, 86);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawDeskAndJournal(ctx, state) {
  // Desk.
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(56, 468, 280, 18);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(70, 486, 16, 62);
  ctx.fillRect(306, 486, 16, 62);
  ctx.fillStyle = 'rgba(216,164,90,0.25)';
  ctx.fillRect(56, 468, 280, 3);
  // Inkwell and quill.
  ctx.fillStyle = '#101018';
  ctx.beginPath();
  ctx.arc(300, 460, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(306, 458);
  ctx.quadraticCurveTo(322, 440, 336, 428);
  ctx.stroke();
  // The keeper's journal, open.
  ctx.save();
  ctx.translate(196, 452);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#8a6f3f';
  ctx.fillRect(-76, -22, 152, 46);
  ctx.fillStyle = '#efe3c2';
  ctx.fillRect(-70, -18, 70, 38);
  ctx.fillRect(2, -18, 70, 38);
  ctx.strokeStyle = 'rgba(40,30,16,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-64, -10 + i * 7);
    ctx.lineTo(-8, -10 + i * 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -10 + i * 7);
    ctx.lineTo(64, -10 + i * 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeaChest(ctx, state) {
  const x = 1040;
  const y = 452;
  const w = 200;
  const h = 96;
  // Chest body.
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, '#7a4a22');
  wood.addColorStop(1, '#4a2a10');
  ctx.fillStyle = wood;
  ctx.fillRect(x, y + 26, w, h - 26);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * (w / 5), y + 26);
    ctx.lineTo(x + i * (w / 5), y + h);
    ctx.stroke();
  }
  // Lid: closed or thrown open.
  if (state.chestOpen) {
    ctx.save();
    ctx.translate(x + 8, y + 28);
    ctx.rotate(-0.65);
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(0, -26, w - 16, 28);
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(0, -26, w - 16, 5);
    ctx.restore();
    // Glow of discovery inside.
    const g = ctx.createRadialGradient(x + w / 2, y + 30, 4, x + w / 2, y + 30, 90);
    g.addColorStop(0, 'rgba(255,210,120,0.35)');
    g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y - 10, w, 90);
  } else {
    ctx.fillStyle = '#6b3d16';
    ctx.beginPath();
    ctx.moveTo(x, y + 28);
    ctx.lineTo(x, y + 8);
    ctx.quadraticCurveTo(x + w / 2, y - 16, x + w, y + 8);
    ctx.lineTo(x + w, y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(x + 14, y + 4, 18, 26);
    ctx.fillRect(x + w - 32, y + 4, 18, 26);
    // Brass lock.
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(x + w / 2 - 14, y + 8, 28, 26);
    ctx.fillStyle = '#3a2a10';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 22, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass bands.
  ctx.fillStyle = '#a87f2e';
  ctx.fillRect(x + 40, y + 26, 14, h - 26);
  ctx.fillRect(x + w - 54, y + 26, 14, h - 26);
}

function drawCoatHook(ctx, state) {
  // Wall peg and hanging oilskin coat.
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(950, 176, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a5a4e';
  ctx.beginPath();
  ctx.moveTo(934, 186);
  ctx.quadraticCurveTo(920, 250, 932, 306);
  ctx.lineTo(970, 306);
  ctx.quadraticCurveTo(980, 250, 966, 186);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,215,200,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(940, 200);
  ctx.lineTo(936, 300);
  ctx.moveTo(962, 200);
  ctx.lineTo(966, 300);
  ctx.stroke();
}

function drawMatchShelf(ctx, state) {
  // Small shelf with the spare matchbox.
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(525, 226, 95, 10);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(533, 236, 10, 16);
  ctx.fillRect(602, 236, 10, 16);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(540, 196, 52, 30);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(544, 202, 44, 18);
  ctx.fillStyle = '#33302a';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 566, 214);
  // A couple of loose matches.
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(596, 220);
  ctx.lineTo(616, 214);
  ctx.moveTo(596, 226);
  ctx.lineTo(618, 224);
  ctx.stroke();
}

// The iron stove: where the soaked wick is dried. Its fire glows warm
// against the storm blue, and steam curls from it once the wick is dry.
function drawIronStove(ctx, state, t) {
  const x = 895;
  const y = 415;
  const w = 120;
  const h = 133;
  const flicker = 0.7 + 0.3 * Math.sin(t * 6 + 1);
  // Stovepipe up the wall.
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(x + w / 2 - 9, y - 130, 18, 132);
  // Body.
  const body = ctx.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, '#3a2a1c');
  body.addColorStop(0.5, '#5d4630');
  body.addColorStop(1, '#2c2016');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  // Fire door with a glowing heart.
  ctx.fillStyle = '#1a120a';
  roundRect(ctx, x + 22, y + 44, 76, 56, 6);
  ctx.fill();
  const fire = ctx.createRadialGradient(x + w / 2, y + 72, 2, x + w / 2, y + 72, 40);
  fire.addColorStop(0, `rgba(255,190,80,${0.95 * flicker})`);
  fire.addColorStop(0.5, `rgba(230,110,30,${0.7 * flicker})`);
  fire.addColorStop(1, 'rgba(120,40,10,0)');
  ctx.fillStyle = fire;
  ctx.fillRect(x + 22, y + 44, 76, 56);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 22, y + 44, 76, 56, 6);
  ctx.stroke();
  // Warm light spilling on the floor.
  const spill = ctx.createRadialGradient(x + w / 2, y + 100, 4, x + w / 2, y + 100, 120);
  spill.addColorStop(0, `rgba(255,170,70,${0.20 * flicker})`);
  spill.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(x - 80, y - 20, 280, 180);
  // Steam once the wick has been dried here.
  if (state.wickDry) {
    ctx.strokeStyle = 'rgba(220,230,240,0.45)';
    ctx.lineWidth = 3;
    const sw = Math.sin(t * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + sw, y - 6);
    ctx.quadraticCurveTo(x + w / 2 + sw + 10, y - 34, x + w / 2 + sw - 4, y - 58);
    ctx.stroke();
  }
  // Feet.
  ctx.fillStyle = '#1a120a';
  ctx.fillRect(x + 8, y + h - 4, 12, 8);
  ctx.fillRect(x + w - 20, y + h - 4, 12, 8);
}

// ---------------------------------------------------------------- the room

export function drawKeeperRoom(ctx, state, t, drops) {
  drawWallAndFloor(ctx, state);
  drawStormWindow(ctx, state, t, drops, 60, 45, 300, 335, false);
  drawStormWindow(ctx, state, t, drops, 1050, 45, 190, 340, true);
  drawStairDoor(ctx, state, t);
  drawDeskAndJournal(ctx, state);
  drawMatchShelf(ctx, state);
  drawCoatHook(ctx, state);
  drawIronStove(ctx, state, t);
  drawSeaChest(ctx, state);
  drawGreatLamp(ctx, state, t);
  drawMaren(ctx, state, t);
  drawWren(ctx, state, t);
}
