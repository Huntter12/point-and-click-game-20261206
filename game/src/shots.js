// The Last Light of Gull Rock — screenshot staging (v3).
// Each stage drives the SAME click handlers a player would trigger, from a
// fresh state, then freezes the scene clock at a fixed time so the render
// is deterministic. Sets window.__shotReady when the staged frame has drawn.
//
// The four shots: the cover (the gallery, lamp lit, prisms aligned, the
// beam cutting the storm to the Meridian below), the cliff path in
// lightning, the prism puzzle mid-alignment, and Maren's riddle with
// Wren's journal open.

import { createState, clickHotspot, selectItem, combineItems, HOTSPOTS_KEEPER, HOTSPOTS_GALLERY, HOTSPOTS_CLIFF } from './game.js';
import { MAREN_LINES } from './dialogue.js';

// Fixed clock per shot: every shot freezes mid lightning flash
// (t % 6 = 1.2), so the storm reads in every frame.
export const SHOT_TIMES = { cover: 1.2, cliff: 1.2, prism: 1.2, maren: 1.2 };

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

// The v2 story, played straight: oil, the hissing wet wick, the
// logbook, Maren's clue, the stove, the strike, the stairs, the cover.
// Ends in the gallery with the lamp lit and the lens bare.
function lightAndUncover(state) {
  fillLamp(state);
  selectItem(state, 'matches');
  clickHotspot(state, 'lamp'); // the wet wick hisses and dies
  state.selected = null; // put the matches away (Escape) before reading
  clickHotspot(state, 'journal'); // the logbook tells the truth
  clickHotspot(state, 'journal'); // close the journal again
  clickHotspot(state, 'maren'); // Maren gives the drying clue
  clickHotspot(state, 'stove'); // steam curls off the wick
  selectItem(state, 'matches');
  clickHotspot(state, 'lamp'); // she burns — but the lens is covered
  clickHotspot(state, 'stairs');
  clickHotspot(state, 'cover'); // the beam is loose and wild
}

// Out to the cliff walk and back: the sailcloth rag and all three
// prism shards, pocketed. Ends back in the gallery.
function gatherCliff(state) {
  clickHotspot(state, 'galleryDoor');
  clickHotspot(state, 'rag');
  clickHotspot(state, 'shardA');
  clickHotspot(state, 'shardB');
  clickHotspot(state, 'shardC');
  clickHotspot(state, 'doorIn');
}

// Oil the rag, polish the lens, set the shards into the cracked prisms.
// Starting angles are red 1 (wants 2), green 2 (wants 0), gold 0
// (wants 3), so no prism starts true.
function polishLens(state) {
  combineItems(state, 'oil', 'rag');
  selectItem(state, 'oiledrag');
  clickHotspot(state, 'lens'); // the prisms gleam beneath the grime
  clickHotspot(state, 'prismRed'); // the shards mend the cracks
}

function alignAll(state) {
  clickHotspot(state, 'prismRed');
  clickHotspot(state, 'prismGreen');
  clickHotspot(state, 'prismGreen');
  clickHotspot(state, 'prismGold');
  clickHotspot(state, 'prismGold');
  clickHotspot(state, 'prismGold');
}

// Mid-alignment: red and green true, gold one turn short of home.
function alignTwo(state) {
  clickHotspot(state, 'prismRed');
  clickHotspot(state, 'prismGreen');
  clickHotspot(state, 'prismGreen');
  clickHotspot(state, 'prismGold');
  clickHotspot(state, 'prismGold');
}

function stageCover(state) {
  // The whole story, played straight to the storm bargain: oil, the
  // hissing wet wick, the logbook, Maren's clue, the stove, the strike,
  // the stairs, the cover — then the cliff, the polish, the shards, and
  // all three prisms true. The beam holds on the reef buoy, the
  // Meridian answers, and the choice glows.
  lightAndUncover(state);
  gatherCliff(state);
  polishLens(state);
  alignAll(state);
  // Wren steps aside so the lens, the beam and the ship stay in view.
  // No cursor label on the cover: the ship must show, not hide behind
  // a tooltip, and the pulsing outlines already say what is usable.
  state.wrenTargetX = 300;
  state.hoverHotspot = null;
}

function stageCliff(state) {
  // Out onto the cliff walk in the lightning: the wreck below, the
  // gulls overhead, Wren's red cloak the warm note against the cold.
  lightAndUncover(state);
  clickHotspot(state, 'galleryDoor');
  state.wrenTargetX = 700;
  state.hoverHotspot = findHotspot(HOTSPOTS_CLIFF, 'wreck');
  state.hoverX = 250;
  state.hoverY = 430;
}

function stagePrism(state) {
  // The prism puzzle mid-alignment: red and green true, gold one turn
  // short — the beam half-gathered, the gold prism glowing under the
  // cursor.
  lightAndUncover(state);
  gatherCliff(state);
  polishLens(state);
  alignTwo(state);
  state.wrenTargetX = 300;
  state.hoverHotspot = findHotspot(HOTSPOTS_GALLERY, 'prismGold');
  state.hoverX = 788;
  state.hoverY = 332;
}

function stageMaren(state) {
  // Maren's riddle, kept in the journal: polish the lens, come back
  // down, hear the riddle from Maren herself, and open the journal
  // where her words are written down.
  lightAndUncover(state);
  gatherCliff(state);
  polishLens(state);
  clickHotspot(state, 'stairsDown');
  clickHotspot(state, 'maren'); // the riddle
  clickHotspot(state, 'journal'); // the journal opens
  // The dialogue bar keeps Maren's riddle, not the logbook line, so
  // the frame reads as her voice with her words written in the journal.
  state.dialogue = MAREN_LINES.riddle;
  state.speaker = 'MAREN';
  state.wrenTargetX = 600;
  state.hoverHotspot = findHotspot(HOTSPOTS_KEEPER, 'maren');
  state.hoverX = 830;
  state.hoverY = 400;
}

const STAGES = { cover: stageCover, cliff: stageCliff, prism: stagePrism, maren: stageMaren };

// Stage the named shot on a fresh state and return { state, time }.
export function stageShot(seed, shot) {
  const stage = STAGES[shot];
  if (!stage) throw new Error(`unknown shot: ${shot}`);
  const state = createState(seed);
  stage(state);
  return { state, time: SHOT_TIMES[shot] };
}
