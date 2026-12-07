// The Last Light of Gull Rock — the lens-prism alignment puzzle (v3).
// A genuinely different mechanic from the fetch-and-use chain downstairs:
// three coloured prisms sit around the great lens, each turned by
// clicking it through four positions. Maren's riddle gives the targets
// away in story terms — "red for the wreck, green for the gulls, gold
// for home" — and the beam itself answers: it brightens with every
// prism that snaps true, and only gathers into a blade when all three
// are right.
//
// Positions: 0 = up, 1 = right, 2 = down, 3 = left. The wreck lies low
// (down), the gulls ride high (up), home lies to the right.

import { LINES } from './dialogue.js';

export const PRISMS = [
  { id: 'prismRed', color: 'red', name: 'Red prism', hex: '#e05a4e', target: 2 },
  { id: 'prismGreen', color: 'green', name: 'Green prism', hex: '#7ac74f', target: 0 },
  { id: 'prismGold', color: 'gold', name: 'Gold prism', hex: '#ffd76a', target: 3 },
];

// Prism geometry on the gallery wall: just clear of the lens cover's
// rect, so the prisms never fight the cover hotspot.
export const PRISM_RECTS = {
  prismRed: { x: 460, y: 300, w: 64, h: 64 },
  prismGreen: { x: 608, y: 96, w: 64, h: 64 },
  prismGold: { x: 756, y: 300, w: 64, h: 64 },
};

export function prismById(state, id) {
  return state.prisms.find((p) => p.id === id);
}

export function prismAligned(state, id) {
  const p = prismById(state, id);
  return p ? p.angle === p.target : false;
}

export function alignedCount(state) {
  return state.prisms.filter((p) => p.angle === p.target).length;
}

// How much of the beam the prisms are gathering: a third per true
// prism, so the player sees the light answer every correct turn.
export function beamBrightness(state) {
  return alignedCount(state) / state.prisms.length;
}

// Turn one prism a quarter-turn. Returns the line Wren says: a glassy
// click, and a snap when the colour finds its mark.
export function rotatePrism(state, id) {
  const p = prismById(state, id);
  if (!p) return LINES.genericWrong;
  p.angle = (p.angle + 1) % 4;
  if (p.angle === p.target) {
    if (alignedCount(state) === state.prisms.length) {
      state.beamFocused = true;
      return LINES.prismsAligned;
    }
    return LINES['prismAligned' + p.color[0].toUpperCase() + p.color.slice(1)];
  }
  return LINES.prismTurn;
}

// ---------------------------------------------------------------- drawing

// One prism: a diamond of coloured glass on a brass mount, a small
// chevron at its target angle (the riddle's answer, drawn, not told),
// and a beam stub that glows only while the prism is true.
export function drawPrism(ctx, state, t, prism) {
  const r = PRISM_RECTS[prism.id];
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const isTrue = prism.angle === prism.target;
  const pulse = 0.75 + 0.25 * Math.sin(t * 3 + prism.angle);

  // Brass mount.
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4d1c';
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();

  // The glass diamond, rotated to its current angle.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((prism.angle * Math.PI) / 2);
  ctx.fillStyle = prism.hex;
  ctx.globalAlpha = isTrue ? 0.95 * pulse : 0.55;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(14, 0);
  ctx.lineTo(0, 20);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(14, 0);
  ctx.lineTo(0, 20);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Pointer: a bright spoke in the prism's current direction, so a
  // quarter-turn is visible at a glance (a bare diamond would look the
  // same at every angle).
  const pa = (prism.angle * Math.PI) / 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(pa) * 24, cy - Math.cos(pa) * 24);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + Math.sin(pa) * 24, cy - Math.cos(pa) * 24, 3, 0, Math.PI * 2);
  ctx.fill();

  // Target chevron: a small coloured tick at the angle the riddle wants.
  const ta = (prism.target * Math.PI) / 2;
  const tx = cx + Math.sin(ta) * 42;
  const ty = cy - Math.cos(ta) * 42;
  ctx.fillStyle = prism.hex;
  ctx.globalAlpha = isTrue ? 1 : 0.45;
  ctx.beginPath();
  ctx.moveTo(tx, ty - 6);
  ctx.lineTo(tx + 5, ty + 4);
  ctx.lineTo(tx - 5, ty + 4);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Beam stub from the prism toward the lens: bright when true.
  const lx = 640;
  const ly = 300;
  ctx.strokeStyle = prism.hex;
  ctx.globalAlpha = isTrue ? 0.85 : 0.18;
  ctx.lineWidth = isTrue ? 5 : 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(lx, ly);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// All three prisms, plus the lens glow they feed. Drawn by the gallery
// scene once the lens has been polished and the prisms revealed.
export function drawPrisms(ctx, state, t) {
  for (const p of state.prisms) drawPrism(ctx, state, t, p);
}
