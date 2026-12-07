// The Last Light of Gull Rock — shared painting helpers and the HUD.
// This file holds only what both scenes share: the seeded brush, the
// storm windows, the item icons, the hotspot glow that makes every usable
// thing look usable, and the title, objectives, dialogue, inventory and
// win panels. The rooms themselves live in scene-keeper.js and
// scene-gallery.js; the people in character.js.

import { CANVAS_W, CANVAS_H, SCENE_H, ITEMS, UI, objectives, labelForHotspot, visibleHotspots } from './game.js';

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

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function archPath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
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

// ---------------------------------------------------------------- storm windows

export function lightningFlash(t) {
  const cycle = t % 6;
  if (cycle >= 1.0 && cycle < 1.45) return (1.45 - cycle) / 0.45;
  return 0;
}

export function drawStormWindow(ctx, state, t, drops, x, y, w, h, withShip) {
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

// ---------------------------------------------------------------- hotspot glow

// Every usable thing in the scene pulses gold, gently, all the time —
// hotspots must LOOK usable before the cursor ever finds them. The one
// under the cursor glows brighter and names itself in a label that follows
// the cursor, so the game answers at once.
export function drawHotspotGlow(ctx, state, t) {
  const list = visibleHotspots(state);
  list.forEach((h, i) => {
    const r = h.rect;
    const idle = 0.14 + 0.10 * Math.sin(t * 2.2 + i * 1.3);
    ctx.save();
    ctx.strokeStyle = `rgba(255,214,110,${idle})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  });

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
  // Label near the cursor.
  ctx.font = 'bold 15px Georgia, serif';
  const label = labelForHotspot(state, h);
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(CANVAS_W - tw - 28, state.hoverX + 16));
  const ly = Math.max(8, Math.min(SCENE_H - 34, state.hoverY - 32));
  ctx.fillStyle = 'rgba(12,10,6,0.88)';
  roundRect(ctx, lx, ly, tw + 20, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 10, ly + 18);
  ctx.restore();
}

// ---------------------------------------------------------------- HUD

export function drawTitlePlaque(ctx, state) {
  const p = UI.titlePlaque;
  ctx.fillStyle = 'rgba(12,10,6,0.72)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', p.x + 10, p.y + 20);
}

export function drawMuteButton(ctx, state) {
  const b = UI.muteButton;
  ctx.fillStyle = state.muted ? 'rgba(120,40,30,0.85)' : 'rgba(12,10,6,0.72)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.fillStyle = '#f0e2c0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'MUTED' : 'SOUND', b.x + b.w / 2, b.y + 20);
}

export function drawObjectivesPanel(ctx, state) {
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
  // v4: twelve tasks now, so the rows sit tighter (19px) at 13px.
  ctx.font = '13px Georgia, serif';
  list.forEach((task, i) => {
    const ty = p.y + 46 + i * 19;
    ctx.fillStyle = task.done ? '#8fd07a' : '#f0e2c0';
    ctx.fillText(task.done ? '☑' : '☐', p.x + 14, ty);
    ctx.fillStyle = task.done ? 'rgba(240,226,192,0.55)' : '#f0e2c0';
    ctx.fillText(task.label, p.x + 38, ty);
  });
}

export function drawDialogueBar(ctx, state) {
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
  } else if (itemId === 'rag') {
    // Torn sailcloth: a pale scrap with a frayed edge.
    ctx.fillStyle = '#d2c8b4';
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(38, 10);
    ctx.lineTo(42, 34);
    ctx.lineTo(10, 38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7a5c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 20);
    ctx.lineTo(38, 18);
    ctx.moveTo(12, 28);
    ctx.lineTo(38, 26);
    ctx.stroke();
    ctx.strokeStyle = '#b8a888';
    ctx.beginPath();
    ctx.moveTo(38, 10);
    ctx.lineTo(44, 16);
    ctx.moveTo(38, 18);
    ctx.lineTo(44, 24);
    ctx.stroke();
  } else if (itemId === 'oiledrag') {
    // The same scrap, slick with oil: darker, with a golden sheen.
    ctx.fillStyle = '#a8894a';
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(38, 10);
    ctx.lineTo(42, 34);
    ctx.lineTo(10, 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,130,0.55)';
    ctx.beginPath();
    ctx.moveTo(12, 14);
    ctx.lineTo(34, 12);
    ctx.lineTo(30, 22);
    ctx.lineTo(12, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b5636';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 28);
    ctx.lineTo(38, 26);
    ctx.stroke();
  } else if (itemId === 'shard') {
    // A prism shard: a glass tooth, glinting three colours at once.
    ctx.fillStyle = '#e05a4e';
    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.lineTo(34, 22);
    ctx.lineTo(24, 42);
    ctx.lineTo(14, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7ac74f';
    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.lineTo(34, 22);
    ctx.lineTo(24, 24);
    ctx.lineTo(14, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(24, 22);
    ctx.lineTo(34, 22);
    ctx.lineTo(24, 42);
    ctx.lineTo(14, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.lineTo(34, 22);
    ctx.lineTo(24, 42);
    ctx.lineTo(14, 22);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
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
    const shownName = itemId === 'shard'
      ? `Prism shard ×${state.shardCount}`
      : ITEMS[itemId].name;
    ctx.fillText(shownName, sx + 52, sy + 22);
    ctx.fillStyle = 'rgba(240,226,192,0.6)';
    ctx.font = '10px Georgia, serif';
    const blurb = wrapText(ctx, ITEMS[itemId].blurb, slot.w - 56);
    blurb.slice(0, 2).forEach((line, j) => {
      ctx.fillText(line, sx + 52, sy + 36 + j * 12);
    });
  });
}

export function drawWinPanel(ctx, state, t) {
  ctx.fillStyle = 'rgba(6,8,14,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  const pw = 640;
  const ph = 210;
  const px = (CANVAS_W - pw) / 2;
  const py = 150;
  const glow = 0.6 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = 'rgba(20,14,6,0.94)';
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
