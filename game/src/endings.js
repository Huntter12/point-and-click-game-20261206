// The Last Light of Gull Rock — the endings (v4).
// The storm bargain is a real choice, offered once the beam is focused:
// light the lamp for the ship out on the reef, or turn the beam inland
// to warn Gull Rock village of the surge. Both endings are reachable
// from the same choice, both have their own screen — and the storm
// itself has a fourth ending, if it peaks before the lamp is lit. That
// one keeps every bit of progress: retry, and the storm drops back to
// a growl. v4 adds the third choice ending: the reunion. If Elias was
// rescued from the wreck and the great lens burns in the lamp room, the
// beam can fall on the wreck — and the man it finds is Maren's
// long-lost son, home after twenty winters.

import { CANVAS_W, SCENE_H, UI } from './game.js';
import { roundRect } from './art.js';

export const ENDINGS = {
  ship: {
    title: 'THE MERIDIAN COMES HOME',
    accent: '#ffd98a',
    lines: [
      'You swing the beam out to sea — and the Meridian answers with her own lamp,',
      'a small warm star in the dark. She turns for the harbour, and the reef lets her pass.',
      'Wren did it. The light burns again, and the ship comes home.',
    ],
  },
  village: {
    title: 'THE VILLAGE WAKES',
    accent: '#a8c8e8',
    lines: [
      'You turn the beam inland — and cottage windows flare awake, one by one,',
      'all down the shore. Gull Rock will be ready for the surge when it comes.',
      'A hard choice, and a kind one. The Meridian must find her own way home tonight.',
    ],
  },
  reunion: {
    title: 'THE TIDE GIVES HIM BACK',
    accent: '#a8e88a',
    lines: [
      'You swing the beam down to the wreck — and there is Elias, waving from the rocks.',
      'Below, in the keeper’s room, Old Maren is crying into her shawl. Twenty winters,',
      'and the tide gives her son back. The light burns again — and this time, it brings them home.',
    ],
  },
  storm: {
    title: 'THE STORM TAKES THE LIGHT',
    accent: '#e08a7a',
    lines: [
      'The storm peaks — rain drowns the wick, the lamp gutters and dies,',
      'and the dark takes the rock. But the rock still stands. And so do you.',
      'Shake the rain off. Nothing you have done is lost — weather it again.',
    ],
  },
};

// One panel for every ending: same frame, different light. The storm
// ending offers a retry; the other two offer a fresh start.
export function drawEndingPanel(ctx, state, t) {
  const ending = ENDINGS[state.ending];
  if (!ending) return;
  ctx.fillStyle = 'rgba(6,8,14,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  const pw = 700;
  const ph = 240;
  const px = (CANVAS_W - pw) / 2;
  const py = 130;
  const glow = 0.6 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = 'rgba(20,14,6,0.94)';
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = ending.accent;
  ctx.globalAlpha = glow;
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = ending.accent;
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ending.title, CANVAS_W / 2, py + 52);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '17px Georgia, serif';
  ending.lines.forEach((line, i) => {
    ctx.fillText(line, CANVAS_W / 2, py + 92 + i * 26);
  });
  const b = UI.winButton;
  ctx.fillStyle = '#a87f2e';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = ending.accent;
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff4d6';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(state.ending === 'storm' ? 'Weather it again  (R)' : 'Play again  (R)', b.x + b.w / 2, b.y + 35);
  ctx.textAlign = 'left';
}

// The choice itself is drawn on the gallery glass: two glowing marks,
// one on the reef buoy (the ship) and one on the village headland. The
// hotspots live in game.js; this only paints them.
export function drawChoiceMarks(ctx, state, t) {
  if (!state.endingChoice || state.ending) return;
  const pulse = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  // The ship: the reef buoy, right of the glass.
  ctx.fillStyle = `rgba(255,214,110,${pulse})`;
  ctx.beginPath();
  ctx.arc(1050, 340, 14 + 4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('THE SHIP', 1050, 310);
  // The village: the headland cottages, left of the glass.
  ctx.fillStyle = `rgba(168,200,232,${pulse})`;
  ctx.beginPath();
  ctx.arc(90, 335, 14 + 4 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8c8e8';
  ctx.fillText('THE VILLAGE', 90, 305);
  ctx.restore();
}
