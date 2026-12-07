// The Last Light of Gull Rock — Elias, the survivor (v4).
// The second NPC, and the game's timed choice. Once the lamp is lit,
// a voice calls from the wreck on the cliff: Elias, a sailor of the
// Merryweather, clinging to a spar on the rocks. The rescue is a real
// timed choice with a visible window — 30 seconds on the cliff, shown
// as a countdown bar — and the waves gate it: at storm 85 or higher the
// sea is too high to reach him, and the player must push the storm back
// first. If the window runs out he is swept off the rock but clings to
// a spar below; the sea gives him back once, when the storm drops under
// 50. A second lost window and the sea keeps him. He is never a
// soft-lock: the ship and village endings stay open either way. If he
// is saved, Maren gains her fourth memory — and the lamp room gains its
// third choice, the reunion ending.

import { LINES } from './dialogue.js';

export const RESCUE_WINDOW_SECONDS = 30;
export const RESCUE_STORM_MAX = 85;
export const RESCUE_SECOND_CHANCE_STORM = 50;

// Elias is on the cliff when the lamp burns and he has not been saved
// or lost for good. Called from the frame loop when the player is on
// the cliff; the window only ticks while the player is there to see it.
export function maybeSpotElias(state) {
  if (state.scene !== 'cliff') return false;
  if (!state.lampLit || state.eliasSaved || state.eliasGone || state.eliasVisible) return false;
  if (state.eliasLost && state.eliasSecondChance) return false;
  if (state.eliasLost && state.storm >= RESCUE_SECOND_CHANCE_STORM) return false;
  state.eliasVisible = true;
  state.rescueWindow = RESCUE_WINDOW_SECONDS;
  if (state.eliasLost && !state.eliasSecondChance) {
    state.eliasSecondChance = true;
    state.dialogue = LINES.eliasSecond;
  } else {
    state.dialogue = LINES.eliasSeen;
  }
  state.speaker = 'WREN';
  return true;
}

// Tick the rescue window down, one frame at a time. Only runs while the
// player is on the cliff with Elias in sight — leaving the cliff pauses
// it, so the window is a fair clock, not a trap.
export function tickRescueWindow(state, dt) {
  if (!state.eliasVisible || state.scene !== 'cliff' || state.ending) return;
  state.rescueWindow -= dt;
  if (state.rescueWindow > 0) return;
  state.rescueWindow = 0;
  state.eliasVisible = false;
  if (state.eliasSecondChance) {
    // The second chance is spent: the sea keeps him.
    state.eliasGone = true;
    state.dialogue = LINES.eliasGone;
  } else {
    state.eliasLost = true;
    state.dialogue = LINES.eliasLost;
  }
  state.speaker = 'WREN';
}

// Haul Elias up. Returns the sound to play. The waves gate it: at
// storm 85+ the sea is too high, and the player must push the storm
// back first (lighting the lamp, focusing the beam, ringing the bell).
export function rescueElias(state) {
  if (!state.eliasVisible) return { sound: 'tick', rescued: false };
  if (state.storm >= RESCUE_STORM_MAX) {
    state.dialogue = LINES.eliasTooHigh;
    state.speaker = 'WREN';
    return { sound: 'tick', rescued: false };
  }
  state.eliasSaved = true;
  state.eliasVisible = false;
  state.rescueWindow = 0;
  state.storm = Math.max(0, state.storm - 5);
  state.dialogue = LINES.eliasSaved;
  state.speaker = 'WREN';
  return { sound: 'win', rescued: true };
}

// ---------------------------------------------------------------- drawing

// Elias on the rocks: a sailor in a sea-blue coat, clinging to a spar,
// one arm raised, waves breaking around him. His coat is the only blue
// on the cold cliff — the eye finds him at once.
export function drawElias(ctx, state, t) {
  if (!state.eliasVisible) return;
  const x = 715;
  const y = 500;
  const wave = Math.sin(t * 2.2) * 4;
  const reach = Math.sin(t * 3) * 6;

  // White water breaking on his rock.
  ctx.strokeStyle = 'rgba(210,230,245,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const fx = x - 50 + i * 30 + Math.sin(t * 2 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(fx, y + 18);
    ctx.quadraticCurveTo(fx + 12, y + 4, fx + 26, y + 16);
    ctx.stroke();
  }

  // His rock.
  ctx.fillStyle = '#0a121c';
  ctx.beginPath();
  ctx.moveTo(x - 56, y + 30);
  ctx.lineTo(x - 30, y - 6);
  ctx.lineTo(x + 10, y - 14);
  ctx.lineTo(x + 52, y + 30);
  ctx.closePath();
  ctx.fill();

  // The spar he clings to.
  ctx.strokeStyle = '#5d3a1c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 40, y + 6);
  ctx.lineTo(x + 34, y - 18);
  ctx.stroke();

  // Elias: sea-blue coat, dark hair, one arm raised to the light.
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 8);
  ctx.quadraticCurveTo(x - 22, y - 44, x - 8, y - 62);
  ctx.lineTo(x + 10, y - 62);
  ctx.quadraticCurveTo(x + 22, y - 44, x + 16, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a2c44';
  ctx.beginPath();
  ctx.arc(x, y - 70, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(x + 2, y - 68, 8, 0, Math.PI * 2);
  ctx.fill();
  // Raised arm, waving.
  ctx.strokeStyle = '#2c4a6e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 54);
  ctx.quadraticCurveTo(x + 26, y - 84, x + 30 + reach, y - 104);
  ctx.stroke();
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(x + 30 + reach, y - 106, 5, 0, Math.PI * 2);
  ctx.fill();
  // His shout, in the storm.
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('“HELP — ELIAS!”', x, y - 122 + wave);
  ctx.textAlign = 'left';
}

// The rescue countdown: a bar over the cliff scene, gold while time
// remains, red in the last ten seconds. It is the timed choice, made
// visible — the player always knows how long Elias has.
export function drawRescueBar(ctx, state) {
  if (!state.eliasVisible || state.scene !== 'cliff') return;
  const x = 440;
  const y = 48;
  const w = 400;
  const h = 30;
  const frac = Math.max(0, state.rescueWindow / RESCUE_WINDOW_SECONDS);
  ctx.fillStyle = 'rgba(12,10,6,0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  const fill = frac < 0.34
    ? `rgba(200,70,40,${0.6 + 0.3 * (1 - frac)})`
    : 'rgba(217,180,92,0.85)';
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, Math.max(8, (w - 8) * frac), h - 8, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,180,92,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.stroke();
  ctx.fillStyle = frac < 0.34 ? '#ffb0a0' : '#ffd98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('ELIAS — HOLD ON!', x + 10, y + 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f0e2c0';
  ctx.fillText(`${Math.ceil(state.rescueWindow)}s`, x + w - 10, y + 20);
  ctx.textAlign = 'left';
}
