// The Last Light of Gull Rock — Wren's journal (v3).
// The journal is the game's memory on paper: it opens as a panel over
// the scene (click the journal on the desk, or press J), and it gains a
// new sketch line after every puzzle solved — so the player can always
// re-read where they are and what Maren told them. Maren's riddle lives
// here too, once she has given it.

import { UI } from './game.js';
import { roundRect, wrapText } from './art.js';

// Sketch lines, in the order the player earns them. Each entry is gated
// on the game state that proves it, so the journal never spoils a puzzle
// the player has not solved yet.
export function journalEntries(state) {
  const entries = [
    {
      title: 'The storm',
      text: 'Storm coming in fast. The great lamp is dark and the Meridian is out there. Light her.',
    },
  ];
  if (state.chestOpen) {
    entries.push({
      title: 'Oil, found',
      text: 'Oil can in the sea-chest, wrapped in sailcloth. The lamp drinks first — then the wick, then the flame.',
    });
  }
  if (state.wickDry) {
    entries.push({
      title: 'The wet wick',
      text: 'A soaked wick will not catch. Dry her by the stove before you strike — the logbook was right.',
    });
  }
  if (state.lampLit) {
    entries.push({
      title: 'She burns',
      text: 'The lamp is lit. Her light is warm — but the storm is still rising, and the beam is loose without the lens.',
    });
  }
  if (state.lensUncovered) {
    entries.push({
      title: 'The lens, bare',
      text: 'Cover off. The lens stands bare to the storm — and under the grime, three prisms wait to be set true.',
    });
  }
  if (state.lensPolished) {
    entries.push({
      title: "Maren's riddle",
      text: 'Red for the wreck, green for the gulls, gold for home. Turn each prism till its colour finds its mark.',
    });
  }
  if (state.shardsGathered) {
    entries.push({
      title: 'Shards, gathered',
      text: 'Three prism shards, found on the cliff path where the storm threw them. The lens can be made whole.',
    });
  }
  if (state.beamFocused) {
    entries.push({
      title: 'The beam, true',
      text: 'All three prisms snap true and the beam gathers into a blade. Now choose where she falls: the ship, or the village.',
    });
  }
  if (state.marenGaveBellSong) {
    entries.push({
      title: "Maren's bell-song",
      text: 'Low, high, mid, high. The tide-bell answers only its own song; a wrong note wakes the surge.',
    });
  }
  if (state.eliasSaved) {
    entries.push({
      title: 'Elias, found',
      text: 'A man clings to the Merryweather’s wreck — Elias, alive. Maren went pale when I told her. She knows that name.',
    });
  }
  if (state.lamproomVisited) {
    entries.push({
      title: 'The lamp room',
      text: 'The spiral stair climbs to the great lens herself. The igniter wheel waits by her brass foot.',
    });
  }
  if (state.lensIgnited) {
    entries.push({
      title: 'The great lens burns',
      text: 'Light floods the tower and the beam is mine to aim. The ship, the village — or Elias, waiting on the wreck.',
    });
  }
  return entries;
}

// The journal panel: parchment over the scene, entries newest-last so
// the latest sketch is always at the bottom where the eye lands. It
// sits to the left, so Old Maren — seated to the right of the keeper's
// room — stays visible beside it.
export function drawJournalPanel(ctx, state) {
  const px = 80;
  const py = 60;
  const pw = 640;
  const ph = 440;
  ctx.fillStyle = 'rgba(6,8,14,0.55)';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, px, py, pw, ph, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,42,0.4)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, px + 10, py + 10, pw - 20, ph - 20, 8);
  ctx.stroke();

  ctx.fillStyle = '#3a2a10';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("WREN'S JOURNAL — GULL ROCK", px + 28, py + 40);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = 'rgba(58,42,16,0.7)';
  ctx.fillText('What the storm has taught me so far.', px + 28, py + 62);

  // The panel holds five entries at most, so it shows the most recent
  // five — the latest sketch is always at the bottom where the eye
  // lands, and the reunion note is never pushed off the page. (Five is
  // what the panel's height fits: a sixth entry's lines would fall
  // outside its parchment.)
  const entries = journalEntries(state).slice(-5);
  let ey = py + 92;
  ctx.font = '15px Georgia, serif';
  for (const entry of entries) {
    ctx.fillStyle = '#8a2f24';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('✦ ' + entry.title, px + 28, ey);
    ey += 22;
    ctx.fillStyle = '#3a2a10';
    ctx.font = '15px Georgia, serif';
    const lines = wrapText(ctx, entry.text, pw - 90);
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, px + 28, ey);
      ey += 20;
    }
    ey += 8;
    if (ey > py + ph - 40) break;
  }

  // Close button, top-right of the panel.
  const b = UI.journalClose;
  ctx.fillStyle = '#8a2f24';
  roundRect(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff4d6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕', b.x + b.w / 2, b.y + 21);
  ctx.textAlign = 'left';
}
