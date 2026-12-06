// The Last Light of Gull Rock — screenshot staging.
// Each stage drives the SAME click handlers a player would trigger, from a
// fresh state, then freezes the scene clock at a fixed time so the render is
// deterministic. Sets window.__shotReady when the staged frame has drawn.

import { createState, clickHotspot, selectItem } from './game.js';

// Fixed clock per shot: the end shot freezes mid lightning flash (t % 6 = 1.2).
export const SHOT_TIMES = { start: 1.2, play: 1.2, puzzle: 1.6, end: 7.2 };

function stageStart(state) {
  // Fresh scene, intro dialogue already set by createState.
}

function stagePlay(state) {
  selectItem(state, 'key');
  clickHotspot(state, 'chest');
}

function stagePuzzle(state) {
  stagePlay(state);
  selectItem(state, 'oil');
  clickHotspot(state, 'lamp');
}

function stageEnd(state) {
  stagePuzzle(state);
  selectItem(state, 'matches');
  clickHotspot(state, 'lamp');
}

const STAGES = { start: stageStart, play: stagePlay, puzzle: stagePuzzle, end: stageEnd };

// Stage the named shot on a fresh state and return { state, time }.
export function stageShot(seed, shot) {
  const stage = STAGES[shot];
  if (!stage) throw new Error(`unknown shot: ${shot}`);
  const state = createState(seed);
  stage(state);
  return { state, time: SHOT_TIMES[shot] };
}
