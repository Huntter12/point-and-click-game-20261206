// The Last Light of Gull Rock — screenshot staging.
// Each stage drives the SAME click handlers a player would trigger, from a
// fresh state, then freezes the scene clock at a fixed time so the render
// is deterministic. Sets window.__shotReady when the staged frame has drawn.
//
// The four shots: the cover (keeper's room, Maren, glowing hotspots,
// dialogue and inventory in one frame), the NPC memory moment (Maren
// answering a player who already opened the chest), the lamp gallery,
// and the win.

import { createState, clickHotspot, selectItem, HOTSPOTS_KEEPER, HOTSPOTS_GALLERY } from './game.js';

// Fixed clock per shot: the win shot freezes with the beam level across
// the sea (t = 4.5 gives a near-horizontal sweep); the others freeze mid
// lightning flash (t % 6 = 1.2).
export const SHOT_TIMES = { cover: 1.2, memory: 1.2, gallery: 1.2, win: 4.5 };

function findHotspot(list, id) {
  return list.find((h) => h.id === id);
}

function openChest(state) {
  selectItem(state, 'key');
  clickHotspot(state, 'chest');
}

function fillLamp(state) {
  openChest(state);
  selectItem(state, 'oil');
  clickHotspot(state, 'lamp');
}

function stageCover(state) {
  // Fresh scene: Wren walks to Maren and hears her first line, while the
  // cursor rests on the locked sea-chest with its label showing.
  clickHotspot(state, 'maren');
  // Wren stops beside Maren, not on top of her — and clear of the stove,
  // so the iron stove stays visible in the frame.
  state.wrenTargetX = 600;
  state.hoverHotspot = findHotspot(HOTSPOTS_KEEPER, 'chest');
  state.hoverX = 1120;
  state.hoverY = 490;
}

function stageMemory(state) {
  // Open the chest first, then talk to Maren: she answers a keeper who
  // already found the oil, not the stranger she met a minute ago.
  openChest(state);
  clickHotspot(state, 'maren');
  // Wren stops clear of Maren and of the stove.
  state.wrenTargetX = 600;
  state.hoverHotspot = findHotspot(HOTSPOTS_KEEPER, 'maren');
  state.hoverX = 830;
  state.hoverY = 400;
}

function stageGallery(state) {
  // Climb the stairs, read the keeper's mark, and rest the cursor on the
  // canvas cover that smothers the great lens.
  clickHotspot(state, 'stairs');
  clickHotspot(state, 'plaque');
  state.hoverHotspot = findHotspot(HOTSPOTS_GALLERY, 'cover');
  state.hoverX = 640;
  state.hoverY = 280;
}

function stageWin(state) {
  // The whole story, played straight: oil, the hissing wet wick, the
  // logbook, Maren's clue, the stove, the strike, the stairs, the cover.
  fillLamp(state);
  selectItem(state, 'matches');
  clickHotspot(state, 'lamp'); // the wet wick hisses and dies
  state.selected = null; // put the matches away (Escape) before reading
  clickHotspot(state, 'journal'); // the logbook tells the truth
  clickHotspot(state, 'maren'); // Maren gives the drying clue
  clickHotspot(state, 'stove'); // steam curls off the wick
  selectItem(state, 'matches');
  clickHotspot(state, 'lamp'); // she burns — but the lens is covered
  clickHotspot(state, 'stairs');
  clickHotspot(state, 'cover'); // the beam sweeps the storm
  // Wren steps aside so the lens and the beam stay in view.
  state.wrenTargetX = 300;
}

const STAGES = { cover: stageCover, memory: stageMemory, gallery: stageGallery, win: stageWin };

// Stage the named shot on a fresh state and return { state, time }.
export function stageShot(seed, shot) {
  const stage = STAGES[shot];
  if (!stage) throw new Error(`unknown shot: ${shot}`);
  const state = createState(seed);
  stage(state);
  return { state, time: SHOT_TIMES[shot] };
}
