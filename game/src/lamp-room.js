// The Last Light of Gull Rock — the lamp room (v4).
// The fourth scene, and the playable climax. Up the spiral stair from
// the gallery — an animated ascent, round and round the tower — the
// player reaches the lamp room itself: the great lens in a ring of
// storm glass, the brass igniter wheel at her foot, and the sea and the
// village and the wreck all visible through the windows. The win moment
// is played here, not read off an ending screen: turn the igniter wheel
// and the great lens catches, floods the tower, and throws the beam —
// and only then does the player choose where it falls. Three choices
// live here when Elias has been saved: the ship, the village, or the
// wreck — the reunion ending.

import { CANVAS_W, SCENE_H } from './game.js';
import { mulberry32, roundRect, lightningFlash } from './art.js';
import { drawWren } from './character.js';
import { stormDim } from './storm.js';

export const IGNITE_SECONDS = 2;

// The spiral climb: an animated ascent, ~2.5 seconds, drawn as an
// overlay while state.climbing is true. Wren climbs a spiral of warm
// steps; the tower turns around her. Called from main.js while the
// climb runs, then the scene switches to the lamp room.
export function drawClimb(ctx, state, t) {
  const progress = Math.min(1, state.climbT);
  ctx.fillStyle = '#0e0a06';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // Spiral steps: concentric arcs turning as she climbs.
  const cx = CANVAS_W / 2;
  const cy = SCENE_H / 2 + 40;
  for (let i = 0; i < 9; i += 1) {
    const r = 60 + i * 34;
    const a0 = progress * Math.PI * 2 + i * 0.55;
    const a1 = a0 + 1.1;
    ctx.strokeStyle = i % 2 ? '#5d4423' : '#7a5230';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,150,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
  }
  // Warm light from the lamp room above, growing as she climbs.
  const glow = ctx.createRadialGradient(cx, 120, 4, cx, 120, 260);
  glow.addColorStop(0, `rgba(255,214,130,${0.25 + 0.55 * progress})`);
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 260, -40, 520, 340);
  // Wren, small, climbing the spiral.
  const wx = cx + Math.cos(progress * Math.PI * 2) * (60 + progress * 220);
  const wy = cy + Math.sin(progress * Math.PI * 2) * (60 + progress * 220) - 40;
  ctx.fillStyle = '#6e2620';
  ctx.beginPath();
  ctx.moveTo(wx - 14, wy + 26);
  ctx.quadraticCurveTo(wx - 20, wy - 20, wx - 8, wy - 46);
  ctx.lineTo(wx + 8, wy - 46);
  ctx.quadraticCurveTo(wx + 20, wy - 20, wx + 14, wy + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(wx + 2, wy - 52, 9, 0, Math.PI * 2);
  ctx.fill();
  // The caption: where she is going.
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Up the spiral stair — the lamp room waits above', cx, 90);
  ctx.fillStyle = 'rgba(240,226,192,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Round and round the tower, the storm at your back.', cx, 118);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------- the room

function drawLampRoomSky(ctx, state, t) {
  // A ring of storm glass: the whole top of the tower is windows.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#0e1a28');
  sky.addColorStop(0.5, '#1a2c40');
  sky.addColorStop(1, '#24384a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, 420);
  const rng = mulberry32(state.seed * 331 + 7);
  for (let i = 0; i < 26; i += 1) {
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
  const flash = lightningFlash(t);
  if (flash > 0.02) {
    const bx = 900;
    ctx.strokeStyle = `rgba(225,238,255,${0.9 * flash})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx - 40, 110);
    ctx.lineTo(bx + 20, 180);
    ctx.lineTo(bx - 30, 290);
    ctx.stroke();
    ctx.fillStyle = `rgba(200,220,255,${0.12 * flash})`;
    ctx.fillRect(0, 0, CANVAS_W, 420);
  }
  // Window mullions: the glass is divided into tall panes.
  ctx.strokeStyle = '#4a3a24';
  ctx.lineWidth = 8;
  for (const mx of [320, 640, 960]) {
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, 420);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(CANVAS_W, 420);
  ctx.stroke();
}

function drawLampRoomSea(ctx, state, t) {
  // The sea far below, seen through the lower glass: the Meridian rides
  // the reef, and the wreck lies on the rocks with Elias waving.
  const sea = ctx.createLinearGradient(0, 420, 0, SCENE_H);
  sea.addColorStop(0, '#12283a');
  sea.addColorStop(1, '#071420');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, CANVAS_W, SCENE_H - 420);
  const rng = mulberry32(state.seed * 331 + 21);
  for (let i = 0; i < 20; i += 1) {
    const wy = 430 + rng() * 110;
    const wx = rng() * CANVAS_W;
    const wl = 30 + rng() * 70;
    ctx.strokeStyle = `rgba(150,200,230,${0.12 + rng() * 0.16})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 5, wx + wl, wy);
    ctx.stroke();
  }
  // The Meridian, small and brave below — drawn large enough to read
  // from the lamp room, her lamp answering ours.
  const sx = 1050;
  const sy = 478 + Math.sin(t * 1.1) * 2;
  ctx.fillStyle = '#050d16';
  ctx.beginPath();
  ctx.moveTo(sx - 56, sy);
  ctx.lineTo(sx + 56, sy);
  ctx.lineTo(sx + 40, sy + 15);
  ctx.lineTo(sx - 40, sy + 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(sx - 4, sy - 56, 7, 58);
  ctx.fillRect(sx + 22, sy - 42, 5, 44);
  const glow = ctx.createRadialGradient(sx, sy - 58, 1, sx, sy - 58, 22);
  glow.addColorStop(0, 'rgba(255,214,130,0.95)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy - 58, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe6a8';
  ctx.beginPath();
  ctx.arc(sx, sy - 58, 4, 0, Math.PI * 2);
  ctx.fill();
  // The wreck on the rocks, left of the ship — and Elias, if he is saved,
  // standing on the rock waving at the light.
  ctx.fillStyle = '#0a121c';
  ctx.beginPath();
  ctx.moveTo(420, 560);
  ctx.lineTo(460, 470);
  ctx.lineTo(520, 500);
  ctx.lineTo(560, 560);
  ctx.closePath();
  ctx.fill();
  if (state.eliasSaved) {
    const ex = 490;
    const ey = 486;
    ctx.fillStyle = '#2c4a6e';
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey + 16);
    ctx.lineTo(ex - 12, ey - 14);
    ctx.lineTo(ex + 12, ey - 14);
    ctx.lineTo(ex + 10, ey + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9a986';
    ctx.beginPath();
    ctx.arc(ex, ey - 20, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c4a6e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ex + 8, ey - 10);
    ctx.lineTo(ex + 18, ey - 30 + Math.sin(t * 3) * 4);
    ctx.stroke();
  }
}

// The great lens herself, at the top of the tower: bigger than the
// gallery's, ringed in brass, and — once the igniter wheel turns — a
// heart of light. The ignition glows in proportion to state.ignition,
// so the player watches the lens catch.
function drawLampRoomLens(ctx, state, t) {
  const cx = 640;
  const cy = 300;
  const ign = state.lensIgnited ? 1 : state.ignition;
  const glow = (0.85 + 0.15 * Math.sin(t * 7 + state.seed)) * stormDim(state);
  const lit = state.lensIgnited || state.igniting;

  if (lit) {
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 460);
    halo.addColorStop(0, `rgba(255,200,100,${0.34 * glow * ign})`);
    halo.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 460, cy - 360, 920, 720);
  }

  // Pedestal and brass column.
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

  // Glass: concentric Fresnel prisms, burning once lit.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 96, 142, 0, 0, Math.PI * 2);
  ctx.clip();
  if (lit) {
    const fire = ctx.createRadialGradient(cx, cy, 6, cx, cy, 150);
    fire.addColorStop(0, 'rgba(255,244,205,0.98)');
    fire.addColorStop(0.5, `rgba(255,200,95,${0.9 * glow * ign})`);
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
  ctx.strokeStyle = lit ? 'rgba(255,230,160,0.8)' : 'rgba(220,230,245,0.35)';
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

  // The beam: once the lens burns, a blade of light sweeps the storm
  // sea to the Meridian below — the win moment, played, not read.
  if (lit && ign > 0.05) {
    const angle = state.beamFocused
      ? Math.atan2(478 - cy, 1050 - cx)
      : -0.5 + 0.8 * (0.5 + 0.5 * Math.sin(t * 0.55));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, `rgba(255,222,135,${0.8 * glow * ign})`);
    beam.addColorStop(1, 'rgba(255,222,135,0)');
    ctx.fillStyle = beam;
    const spread = state.beamFocused ? 24 : 100;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(700, -spread);
    ctx.lineTo(700, spread);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (state.beamFocused) {
      const pool = ctx.createRadialGradient(1050, 478, 2, 1050, 478, 60);
      pool.addColorStop(0, `rgba(255,230,160,${0.5 * glow * ign})`);
      pool.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(1050, 478, 60, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The brass igniter wheel at the lens's foot: the player's hand on the
// win. It turns as the ignition climbs.
function drawIgniterWheel(ctx, state, t) {
  const cx = 805;
  const cy = 465;
  const spin = state.ignition * Math.PI * 4;
  ctx.fillStyle = '#3d2f1c';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 26, 56, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4d1c';
  ctx.fillRect(cx - 8, cy - 6, 16, 30);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('IGNITER', cx, cy + 52);
  ctx.textAlign = 'left';
  if (state.lensIgnited) {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 70);
    g.addColorStop(0, 'rgba(255,214,130,0.4)');
    g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The spiral stair back down: a dark arch with warm light rising from
// the gallery below.
function drawLampRoomStairsDown(ctx, state, t) {
  const x = 60;
  const y = 400;
  const w = 130;
  const h = 150;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const glow = ctx.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, '#1a120a');
  glow.addColorStop(0.6, 'rgba(120,80,40,0.9)');
  glow.addColorStop(1, 'rgba(255,196,110,0.85)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 4; i += 1) {
    const sy = y + 22 + i * 32;
    const sw = w - 16 - i * 12;
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x + (w - sw) / 2, sy, sw, 10);
  }
  ctx.restore();
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', x + w / 2, y + h - 8);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------- the scene

export function drawLampRoom(ctx, state, t, drops) {
  drawLampRoomSky(ctx, state, t);
  drawLampRoomSea(ctx, state, t);
  drawLampRoomStairsDown(ctx, state, t);
  drawLampRoomLens(ctx, state, t);
  drawIgniterWheel(ctx, state, t);
  // Wren stands by the lens, her red cloak the warm note at the top.
  drawWren(ctx, state, t);
  // The choice marks, glowing once the lens burns: the ship, the
  // village, and — if Elias was saved — the wreck, for the reunion.
  if (state.lensIgnited && !state.ending) drawLampRoomChoiceMarks(ctx, state, t);
  const flash = lightningFlash(t);
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(200,220,255,${0.05 * flash})`;
    ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  }
}

// The lamp-room choice marks: three glowing marks in the windows — the
// ship right, the village left, the wreck below-left when Elias waits.
export function drawLampRoomChoiceMarks(ctx, state, t) {
  if (!state.endingChoice || state.ending) return;
  const pulse = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255,214,110,${pulse})`;
  ctx.beginPath();
  ctx.arc(915, 240, 14 + 4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('THE SHIP', 915, 210);
  ctx.fillStyle = `rgba(168,200,232,${pulse})`;
  ctx.beginPath();
  ctx.arc(135, 240, 14 + 4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8c8e8';
  ctx.fillText('THE VILLAGE', 135, 210);
  if (state.eliasSaved) {
    ctx.fillStyle = `rgba(124,199,79,${pulse})`;
    ctx.beginPath();
    ctx.arc(490, 475, 14 + 4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8e88a';
    ctx.fillText('ELIAS — THE WRECK', 490, 445);
  }
  ctx.restore();
}
