// The Last Light of Gull Rock — painted scene drawing.
// All art is drawn procedurally on canvas: layered gradients, seeded
// brush strokes, warm lamp glow against cold storm blue. No external assets.

import { CANVAS_W, CANVAS_H, SCENE_H, HOTSPOTS, ITEMS, UI, objectives } from './game.js';

// Deterministic seeded RNG (mulberry32).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rain drops are precomputed from the seed so every frame is deterministic.
export function makeRainDrops(seed) {
  const rng = mulberry32(seed * 7919 + 13);
  const drops = [];
  for (let i = 0; i < 160; i += 1) {
    drops.push({
      x: rng(), y: rng(), len: 14 + rng() * 22, speed: 0.55 + rng() * 0.6,
      drift: (rng() - 0.5) * 0.06, alpha: 0.18 + rng() * 0.3,
    });
  }
  return drops;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function archPath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- wall & floor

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

// ---------------------------------------------------------------- storm windows

function lightningFlash(t) {
  const cycle = t % 6;
  if (cycle >= 1.0 && cycle < 1.45) return (1.45 - cycle) / 0.45;
  return 0;
}

function drawStormWindow(ctx, state, t, drops, x, y, w, h, withShip) {
  const flash = lightningFlash(t);
  ctx.save();
  archPath(ctx, x, y, w, h);
  ctx.clip();

  // Storm sky and sea.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1c2f4a');
  sky.addColorStop(0.5, '#24384f');
  sky.addColorStop(0.55, '#0e2233');
  sky.addColorStop(1, '#081826');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Clouds: seeded dark brush blobs.
  const rng = mulberry32(state.seed * 101 + (withShip ? 5 : 3));
  for (let i = 0; i < 26; i += 1) {
    const cx = x + rng() * w;
    const cy = y + rng() * h * 0.45;
    const r = 26 + rng() * 60;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, `rgba(8,14,24,${0.35 + rng() * 0.3})`);
    g.addColorStop(1, 'rgba(8,14,24,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lightning bolt.
  if (flash > 0.02) {
    const bx = x + w * (withShip ? 0.72 : 0.3);
    ctx.strokeStyle = `rgba(220,235,255,${0.85 * flash})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, y + 6);
    ctx.lineTo(bx - 18, y + h * 0.28);
    ctx.lineTo(bx + 8, y + h * 0.42);
    ctx.lineTo(bx - 14, y + h * 0.62);
    ctx.stroke();
    ctx.fillStyle = `rgba(200,220,255,${0.22 * flash})`;
    ctx.fillRect(x, y, w, h);
  }

  // Sea with wave strokes.
  const seaTop = y + h * 0.55;
  const sea = ctx.createLinearGradient(0, seaTop, 0, y + h);
  sea.addColorStop(0, '#16324a');
  sea.addColorStop(1, '#0a1a28');
  ctx.fillStyle = sea;
  ctx.fillRect(x, seaTop, w, y + h - seaTop);
  for (let i = 0; i < 34; i += 1) {
    const wy = seaTop + 8 + rng() * (y + h - seaTop - 16);
    const wx = x + rng() * w;
    const wl = 24 + rng() * 60;
    ctx.strokeStyle = `rgba(150,200,230,${0.10 + rng() * 0.16})`;
    ctx.lineWidth = 2 + rng() * 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 5 - rng() * 6, wx + wl, wy);
    ctx.stroke();
  }

  // Distant rocks and the Meridian, her tiny lamp burning.
  if (withShip) {
    ctx.fillStyle = '#050d16';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.52, seaTop + 26);
    ctx.lineTo(x + w * 0.6, seaTop - 6);
    ctx.lineTo(x + w * 0.68, seaTop + 26);
    ctx.closePath();
    ctx.fill();
    // Ship hull and masts.
    const sx = x + w * 0.34;
    const sy = seaTop + 34;
    ctx.fillStyle = '#030a12';
    ctx.beginPath();
    ctx.moveTo(sx - 42, sy);
    ctx.lineTo(sx + 42, sy);
    ctx.lineTo(sx + 30, sy + 12);
    ctx.lineTo(sx - 30, sy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 3, sy - 42, 5, 44);
    ctx.fillRect(sx + 16, sy - 30, 4, 32);
    // Her lamp: a small warm star in the dark.
    const glow = ctx.createRadialGradient(sx, sy - 44, 1, sx, sy - 44, 16);
    glow.addColorStop(0, 'rgba(255,214,130,0.95)');
    glow.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy - 44, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe6a8';
    ctx.beginPath();
    ctx.arc(sx, sy - 44, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rain, clipped to the window.
  for (const d of drops) {
    const dx = x + ((d.x + t * d.drift) % 1) * w;
    const dy = y + ((d.y + t * d.speed) % 1) * h;
    ctx.strokeStyle = `rgba(190,215,240,${d.alpha})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 3, dy + d.len);
    ctx.stroke();
  }
  ctx.restore();

  // Window frame: stone arch, mullions, sill.
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 10;
  archPath(ctx, x, y, w, h);
  ctx.stroke();
  ctx.strokeStyle = '#4a3a24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.55);
  ctx.lineTo(x + w, y + h * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#5d4a2e';
  ctx.fillRect(x - 8, y + h - 4, w + 16, 14);
  // Cold glass sheen.
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(180,210,240,0.10)');
  sheen.addColorStop(0.5, 'rgba(180,210,240,0.02)');
  sheen.addColorStop(1, 'rgba(180,210,240,0.08)');
  ctx.fillStyle = sheen;
  archPath(ctx, x, y, w, h);
  ctx.fill();
}

// ---------------------------------------------------------------- the great lamp

export function lampGlow(state, t) {
  if (!state.lampLit) return 0;
  return 0.85 + 0.15 * Math.sin(t * 7 + state.seed);
}

function drawGreatLamp(ctx, state, t) {
  const cx = 640;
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
    fire.addColorStop(0, `rgba(255,240,190,${0.98})`);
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

// ---------------------------------------------------------------- Wren

function drawWren(ctx, state, t) {
  const sway = Math.sin(t * 1.4) * 1.5;
  const x = 470 + sway;
  const feetY = 548;

  // Lantern light spilling from her hand.
  const lg = ctx.createRadialGradient(x + 62, feetY - 150, 4, x + 62, feetY - 150, 130);
  lg.addColorStop(0, 'rgba(255,196,110,0.30)');
  lg.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x - 80, feetY - 300, 300, 320);

  // Cloak: a deep-red hooded figure, readable by silhouette.
  ctx.fillStyle = '#6e2620';
  ctx.beginPath();
  ctx.moveTo(x - 46, feetY);
  ctx.quadraticCurveTo(x - 58, feetY - 120, x - 30, feetY - 190);
  ctx.lineTo(x + 30, feetY - 190);
  ctx.quadraticCurveTo(x + 58, feetY - 120, x + 46, feetY);
  ctx.closePath();
  ctx.fill();
  // Cloak folds.
  ctx.strokeStyle = 'rgba(30,8,6,0.55)';
  ctx.lineWidth = 3;
  for (const fx of [-28, -8, 12, 30]) {
    ctx.beginPath();
    ctx.moveTo(x + fx, feetY - 180);
    ctx.quadraticCurveTo(x + fx + 6, feetY - 90, x + fx - 2, feetY - 6);
    ctx.stroke();
  }
  // Hood and face in warm shadow.
  ctx.fillStyle = '#7a2c24';
  ctx.beginPath();
  ctx.arc(x, feetY - 208, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 4, feetY - 204, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,10,8,0.85)';
  ctx.beginPath();
  ctx.arc(x + 11, feetY - 207, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Hair strand.
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 226);
  ctx.quadraticCurveTo(x - 30, feetY - 200, x - 24, feetY - 178);
  ctx.stroke();
  // Arm reaching to the lantern.
  ctx.strokeStyle = '#6e2620';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 24, feetY - 168);
  ctx.quadraticCurveTo(x + 52, feetY - 150, x + 60, feetY - 128);
  ctx.stroke();
  // The hand lantern.
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(x + 50, feetY - 158, 22, 30);
  ctx.fillStyle = `rgba(255,214,130,${0.9})`;
  ctx.fillRect(x + 53, feetY - 152, 16, 18);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(x + 48, feetY - 162, 26, 5);

  // Soft shadow under her boots.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- furniture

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
  const x = 950;
  const y = 452;
  const w = 250;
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
    ctx.rotate(-0.9);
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
  ctx.arc(836, 176, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a5a4e';
  ctx.beginPath();
  ctx.moveTo(820, 186);
  ctx.quadraticCurveTo(806, 250, 818, 306);
  ctx.lineTo(856, 306);
  ctx.quadraticCurveTo(866, 250, 852, 186);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,215,200,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(826, 200);
  ctx.lineTo(822, 300);
  ctx.moveTo(848, 200);
  ctx.lineTo(852, 300);
  ctx.stroke();
}

function drawMatchShelf(ctx, state) {
  // Small shelf with the spare matchbox.
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(322, 226, 152, 10);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(330, 236, 10, 16);
  ctx.fillRect(456, 236, 10, 16);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(360, 196, 52, 30);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(364, 202, 44, 18);
  ctx.fillStyle = '#33302a';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 386, 214);
  // A couple of loose matches.
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(424, 220);
  ctx.lineTo(448, 214);
  ctx.moveTo(424, 226);
  ctx.lineTo(450, 224);
  ctx.stroke();
}

// ---------------------------------------------------------------- hotspot glow

function drawHotspotGlow(ctx, state, t) {
  const h = state.hoverHotspot;
  if (!h) return;
  const pulse = 0.55 + 0.35 * Math.sin(t * 5);
  const r = h.rect;
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,110,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  // Floating label.
  ctx.font = 'bold 15px Georgia, serif';
  const label = h.label;
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(CANVAS_W - tw - 28, r.x + r.w / 2 - tw / 2 - 10));
  const ly = Math.max(8, r.y - 34);
  ctx.fillStyle = 'rgba(12,10,6,0.88)';
  roundRect(ctx, lx, ly, tw + 20, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 10, ly + 18);
  ctx.restore();
}

// ---------------------------------------------------------------- HUD

function drawTitlePlaque(ctx, state) {
  const p = UI.titlePlaque;
  ctx.fillStyle = 'rgba(12,10,6,0.72)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', p.x + 10, p.y + 20);
}

function drawMuteButton(ctx, state) {
  const b = UI.muteButton;
  ctx.fillStyle = state.muted ? 'rgba(120,40,30,0.85)' : 'rgba(12,10,6,0.72)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.fillStyle = '#f0e2c0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'MUTED' : 'SOUND', b.x + b.w / 2, b.y + 20);
}

function drawObjectivesPanel(ctx, state) {
  const p = UI.objectives;
  ctx.fillStyle = 'rgba(12,10,6,0.78)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,180,92,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.stroke();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("KEEPER'S TASKS", p.x + 14, p.y + 22);
  const list = objectives(state);
  ctx.font = '14px Georgia, serif';
  list.forEach((task, i) => {
    const ty = p.y + 48 + i * 22;
    ctx.fillStyle = task.done ? '#8fd07a' : '#f0e2c0';
    ctx.fillText(task.done ? '☑' : '☐', p.x + 14, ty);
    ctx.fillStyle = task.done ? 'rgba(240,226,192,0.55)' : '#f0e2c0';
    ctx.fillText(task.label, p.x + 38, ty);
  });
}

function drawDialogueBar(ctx, state) {
  const d = UI.dialogue;
  ctx.fillStyle = 'rgba(14,11,7,0.92)';
  roundRect(ctx, d.x, d.y, d.w, d.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,180,92,0.45)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, d.x, d.y, d.w, d.h, 8);
  ctx.stroke();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.speaker, d.x + 16, d.y + 22);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, d.w - 32);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, d.x + 16, d.y + 44 + i * 20);
  });
}

export function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 48;
  ctx.scale(s, s);
  if (itemId === 'key') {
    ctx.strokeStyle = '#e8c268';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(14, 16, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 24);
    ctx.lineTo(38, 40);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 34);
    ctx.lineTo(38, 28);
    ctx.moveTo(36, 38);
    ctx.lineTo(42, 32);
    ctx.stroke();
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(8, 10, 32, 26);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(12, 15, 24, 14);
    ctx.fillStyle = '#33302a';
    ctx.font = 'bold 7px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 24, 25);
    ctx.strokeStyle = '#d9c08a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, 40);
    ctx.lineTo(30, 38);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.lineTo(30, 12);
    ctx.lineTo(34, 20);
    ctx.lineTo(34, 38);
    ctx.lineTo(10, 38);
    ctx.lineTo(10, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(18, 6, 10, 8);
    ctx.strokeStyle = '#e8c268';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, 22);
    ctx.quadraticCurveTo(44, 26, 42, 34);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventoryStrip(ctx, state) {
  const inv = UI.inventory;
  const slot = UI.inventorySlot;
  ctx.fillStyle = 'rgba(14,11,7,0.92)';
  roundRect(ctx, inv.x, inv.y, inv.w, inv.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,180,92,0.45)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, inv.x, inv.y, inv.w, inv.h, 8);
  ctx.stroke();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', inv.x + 16, inv.y + 26);
  ctx.fillStyle = 'rgba(240,226,192,0.65)';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('click an item, then a hotspot', inv.x + 16, inv.y + 46);

  state.inventory.forEach((itemId, i) => {
    const sx = inv.x + 200 + i * (slot.w + slot.gap);
    const sy = inv.y + 6;
    const selected = state.selected === itemId;
    const hovered = state.hoverItem === itemId;
    ctx.fillStyle = selected ? 'rgba(217,180,92,0.35)' : 'rgba(40,32,20,0.85)';
    roundRect(ctx, sx, sy, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : hovered ? '#d9b45c' : 'rgba(217,180,92,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, sx, sy, slot.w, slot.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, itemId, sx + 8, sy + 4, 44);
    ctx.fillStyle = selected ? '#ffd98a' : '#f0e2c0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[itemId].name, sx + 52, sy + 22);
    ctx.fillStyle = 'rgba(240,226,192,0.6)';
    ctx.font = '10px Georgia, serif';
    const blurb = wrapText(ctx, ITEMS[itemId].blurb, slot.w - 56);
    blurb.slice(0, 2).forEach((line, j) => {
      ctx.fillText(line, sx + 52, sy + 36 + j * 12);
    });
  });
}

function drawWinPanel(ctx, state, t) {
  ctx.fillStyle = 'rgba(6,8,14,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  const pw = 640;
  const ph = 210;
  const px = (CANVAS_W - pw) / 2;
  const py = 150;
  const glow = 0.6 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(20,14,6,${0.94})`;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,214,110,${glow})`;
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT BURNS AGAIN', CANVAS_W / 2, py + 52);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The beam sweeps the storm — the Meridian will see us home.', CANVAS_W / 2, py + 92);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(240,226,192,0.8)';
  ctx.fillText('Wren did it. The lamp is lit, the ship is safe, the rock holds.', CANVAS_W / 2, py + 122);
  const b = UI.winButton;
  ctx.fillStyle = '#a87f2e';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff4d6';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Play again  (R)', b.x + b.w / 2, b.y + 35);
}

// ---------------------------------------------------------------- master draw

export function drawGame(ctx, state, t, drops) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawWallAndFloor(ctx, state);
  drawStormWindow(ctx, state, t, drops, 70, 45, 330, 355, false);
  drawStormWindow(ctx, state, t, drops, 880, 45, 330, 355, true);
  drawDeskAndJournal(ctx, state);
  drawMatchShelf(ctx, state);
  drawCoatHook(ctx, state);
  drawSeaChest(ctx, state);
  drawGreatLamp(ctx, state, t);
  drawWren(ctx, state, t);
  drawHotspotGlow(ctx, state, t);
  drawTitlePlaque(ctx, state);
  drawMuteButton(ctx, state);
  drawObjectivesPanel(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.won) drawWinPanel(ctx, state, t);
}
