// The Last Light of Gull Rock — the tide-bell puzzle (v4).
// A second puzzle chain, and a genuinely different mechanic from the
// fetch-and-use chain downstairs and the prism turning upstairs: an
// audio-memory puzzle. Old Maren hums a four-note song — low, high,
// mid, high — and the player repeats it on the tide-bell's three chime
// bars. Ring it true and the iron door at the spiral stair-top swings
// open, to the lamp room. Ring a note wrong and the sea answers with a
// surge: the storm jumps, the waves rise, and the bell forgets the notes
// so far — a retry, never a soft-lock. The song is written in Wren's
// journal once Maren hums it, so the player can always re-read it.

import { LINES } from './dialogue.js';

// Notes: 0 = low, 1 = mid, 2 = high. The song is fixed — it is a song,
// not a combination — and Maren hums it in words the journal keeps.
export const BELL_NOTES = [
  { id: 'bellLow', note: 0, name: 'Low', word: 'low', freq: 164.81 },
  { id: 'bellMid', note: 1, name: 'Mid', word: 'mid', freq: 196.0 },
  { id: 'bellHigh', note: 2, name: 'High', word: 'high', freq: 246.94 },
];

export const BELL_SEQUENCE = [0, 2, 1, 2];
export const BELL_SONG_WORDS = 'low, high, mid, high';

// Chime-bar geometry in the gallery: three brass bars under the bell.
export const BELL_BAR_RECTS = {
  bellLow: { x: 280, y: 230, w: 36, h: 90 },
  bellMid: { x: 322, y: 230, w: 36, h: 90 },
  bellHigh: { x: 364, y: 230, w: 36, h: 90 },
};

export function bellNoteById(id) {
  return BELL_NOTES.find((n) => n.id === id) || null;
}

export function bellNoteWord(note) {
  const found = BELL_NOTES.find((n) => n.note === note);
  return found ? found.word : '?';
}

// Ring one bar. Returns { sound, note } — the sound name tells main.js
// which chime to play. A wrong note surges the storm and forgets the
// progress; a right note advances it; the fourth right note opens the
// iron door to the lamp room.
export function ringBellBar(state, barId) {
  if (state.bellDoorOpen) {
    state.dialogue = LINES.bellOpened;
    state.speaker = 'WREN';
    return { sound: 'bell', note: null, line: LINES.bellOpened };
  }
  if (!state.marenGaveBellSong) {
    state.dialogue = LINES.bellLocked;
    state.speaker = 'WREN';
    return { sound: 'tick', note: null, line: LINES.bellLocked };
  }
  const bar = bellNoteById(barId);
  if (!bar) return { sound: 'tick', note: null, line: LINES.genericWrong };
  const expected = BELL_SEQUENCE[state.bellProgress];
  if (bar.note !== expected) {
    // The sea answers a wrong note with a surge: the storm jumps and
    // the bell forgets. The player can listen again and retry at once.
    state.bellProgress = 0;
    state.storm = Math.min(100, state.storm + 12);
    state.dialogue = LINES.bellWrong;
    state.speaker = 'WREN';
    return { sound: 'surge', note: bar.note, line: LINES.bellWrong };
  }
  state.bellProgress += 1;
  if (state.bellProgress >= BELL_SEQUENCE.length) {
    state.bellDoorOpen = true;
    state.storm = Math.max(0, state.storm - 10);
    state.dialogue = LINES.bellOpened;
    state.speaker = 'WREN';
    return { sound: 'bellopen', note: bar.note, line: LINES.bellOpened };
  }
  state.dialogue = state.bellProgress === 1
    ? LINES['bellNote' + bar.name]
    : LINES.bellProgress;
  state.speaker = 'WREN';
  return { sound: 'bell', note: bar.note, line: state.dialogue };
}

// ---------------------------------------------------------------- drawing

// The tide-bell: a brass bell on an iron bracket, three chime bars
// beneath it, and four song dots above showing how many notes of the
// song the player has rung true. The bars are colour-coded low to high
// (deep bronze, brass, bright gold) so the song is readable at a glance.
export function drawTideBell(ctx, state, t) {
  const bx = 340;
  const by = 150;
  // Iron bracket.
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(bx - 70, by - 66, 140, 10);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(bx - 4, by - 66, 8, 18);
  // The bell itself: brass, with a clapper.
  const brass = ctx.createLinearGradient(bx - 46, 0, bx + 46, 0);
  brass.addColorStop(0, '#7a5a22');
  brass.addColorStop(0.35, '#e8c268');
  brass.addColorStop(0.6, '#a87f2e');
  brass.addColorStop(1, '#6b4d1c');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(bx - 34, by - 48);
  ctx.quadraticCurveTo(bx - 46, by + 6, bx - 40, by + 22);
  ctx.lineTo(bx + 40, by + 22);
  ctx.quadraticCurveTo(bx + 46, by + 6, bx + 34, by - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.ellipse(bx, by + 22, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath();
  ctx.arc(bx, by + 32, 6, 0, Math.PI * 2);
  ctx.fill();
  // A faint glow once the door is open: the bell's work is done.
  if (state.bellDoorOpen) {
    const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 90);
    glow.addColorStop(0, 'rgba(255,214,130,0.35)');
    glow.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, 90, 0, Math.PI * 2);
    ctx.fill();
  }

  // Song dots: four small lamps above the bell, lit as the song is rung.
  for (let i = 0; i < BELL_SEQUENCE.length; i += 1) {
    const dx = bx - 45 + i * 30;
    const dy = by - 84;
    const lit = i < state.bellProgress || state.bellDoorOpen;
    ctx.fillStyle = lit ? '#ffd76a' : 'rgba(120,100,60,0.5)';
    ctx.beginPath();
    ctx.arc(dx, dy, lit ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dx, dy, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  // The three chime bars: low, mid, high — tall to short, dark to bright.
  const bars = [
    { r: BELL_BAR_RECTS.bellLow, color: '#8a5a2a', label: 'LOW' },
    { r: BELL_BAR_RECTS.bellMid, color: '#c9a24a', label: 'MID' },
    { r: BELL_BAR_RECTS.bellHigh, color: '#ffd76a', label: 'HIGH' },
  ];
  bars.forEach((bar, i) => {
    const pulse = 0.85 + 0.15 * Math.sin(t * 2 + i * 1.7);
    ctx.fillStyle = bar.color;
    ctx.globalAlpha = pulse;
    ctx.fillRect(bar.r.x, bar.r.y, bar.r.w, bar.r.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3a2a10';
    ctx.lineWidth = 2;
    ctx.strokeRect(bar.r.x, bar.r.y, bar.r.w, bar.r.h);
    ctx.fillStyle = '#3a2a10';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(bar.label, bar.r.x + bar.r.w / 2, bar.r.y + bar.r.h - 8);
    ctx.textAlign = 'left';
  });

  // A small plaque under the bars.
  ctx.fillStyle = '#d9b45c';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE TIDE-BELL', bx, 344);
  ctx.textAlign = 'left';
}

// The spiral stair-top door in the gallery's top-left corner: a small
// arched doorway with an iron door, shut until the bell sings it open.
export function drawTowerStair(ctx, state, t) {
  const x = 60;
  const y = 60;
  const w = 110;
  const h = 120;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  if (state.bellDoorOpen) {
    // Open: warm light spills down the spiral stair.
    const glow = ctx.createLinearGradient(0, y, 0, y + h);
    glow.addColorStop(0, 'rgba(255,196,110,0.95)');
    glow.addColorStop(0.5, 'rgba(120,80,40,0.9)');
    glow.addColorStop(1, '#1a120a');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 3; i += 1) {
      const sy = y + h - 18 - i * 30;
      const sw = w - 20 - i * 14;
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(x + (w - sw) / 2, sy, sw, 9);
    }
  } else {
    // Shut: iron door, cold and barred.
    ctx.fillStyle = '#1c140c';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a2f22';
    ctx.fillRect(x + 14, y + 20, w - 28, h - 20);
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y + 20, w - 28, h - 20);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(x + 20, y + h / 2, w - 40, 8);
    ctx.beginPath();
    ctx.arc(x + w - 26, y + h / 2 + 22, 7, 0, Math.PI * 2);
    ctx.stroke();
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
  ctx.fillText(state.bellDoorOpen ? 'LAMP ROOM — OPEN' : 'LAMP ROOM — SHUT', x + w / 2, y + h + 16);
  ctx.textAlign = 'left';
}
