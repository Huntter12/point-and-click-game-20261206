// The Last Light of Gull Rock — the storm countdown (v3).
// The storm is a visible clock: it rises while the lamp is dark, and
// faster while the beam is still unfocused. Lighting the lamp pushes it
// back a little; focusing the beam pushes it back a lot. If the storm
// peaks before the lamp is lit, the bad ending plays — but retry keeps
// every bit of progress, so the storm is urgency, never a soft-lock.

import { LINES } from './dialogue.js';
import { roundRect } from './art.js';

export const STORM_MAX = 100;
export const STORM_RETRY_LEVEL = 45;

// Rise per second: slower once the lamp burns, because the light holds
// the weather back.
export function stormRate(state) {
  return state.lampLit ? 0.35 : 0.55;
}

// Advance the storm by dt seconds of play. Called from the frame loop
// only (never in ?shot= mode, where the clock is frozen).
export function tickStorm(state, dt) {
  if (state.ending || state.stormEnded) return;
  state.storm = Math.min(STORM_MAX, state.storm + stormRate(state) * dt);
  if (state.storm >= STORM_MAX) {
    state.stormEnded = true;
    state.ending = 'storm';
    state.dialogue = LINES.stormPeak;
    state.speaker = 'WREN';
  }
}

// The lamp dims as the storm rises: the flame is still there, but the
// weather eats its light. Returns 1 when the sky is calm, 0.55 at peak.
export function stormDim(state) {
  return 1 - 0.45 * (state.storm / STORM_MAX);
}

// A solved puzzle pushes the storm back. The light is winning.
export function pushStormBack(state, amount) {
  state.storm = Math.max(0, state.storm - amount);
}

// ---------------------------------------------------------------- the meter

// The storm meter sits top-centre, between the title plaque and the
// objectives panel: a labelled bar that fills gold, then red, as the
// storm rises. It is drawn every frame, so the player always sees the
// clock they are racing.
export function drawStormMeter(ctx, state) {
  const x = 440;
  const y = 12;
  const w = 240;
  const h = 30;
  const frac = state.storm / STORM_MAX;

  ctx.fillStyle = 'rgba(12,10,6,0.72)';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();

  // Fill: pale gold while the storm gathers, deep red as it peaks.
  const fill = frac < 0.6
    ? `rgba(217,180,92,${0.35 + 0.45 * frac})`
    : `rgba(200,70,40,${0.5 + 0.4 * (frac - 0.6) / 0.4})`;
  ctx.fillStyle = fill;
  roundRect(ctx, x + 4, y + 4, Math.max(8, (w - 8) * frac), h - 8, 4);
  ctx.fill();

  ctx.strokeStyle = 'rgba(217,180,92,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 6);
  ctx.stroke();

  ctx.fillStyle = frac >= 0.75 ? '#ffb0a0' : '#d9b45c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  const label = frac >= 0.75 ? 'STORM — PEAKING!' : 'STORM';
  ctx.fillText(label, x + 10, y + 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f0e2c0';
  ctx.fillText(`${Math.round(state.storm)}`, x + w - 10, y + 20);
  ctx.textAlign = 'left';
}
