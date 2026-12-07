// The Last Light of Gull Rock — screenshot staging (v4).
// Each stage drives the SAME click handlers a player would trigger, from a
// fresh state, then freezes the scene clock at a fixed time so the render
// is deterministic. Sets window.__shotReady when the staged frame has drawn.
//
// The four shots: the cover (the lamp room, the great lens igniting, the
// beam cutting the storm to the Meridian below), the tide-bell puzzle
// mid-sequence, Elias's rescue on the cliff in lightning, and Maren's
// reunion with Wren's journal open on the Elias note.

import { createState, clickHotspot, selectItem, combineItems, tickClimb, tickIgnition, HOTSPOTS_KEEPER, HOTSPOTS_GALLERY, HOTSPOTS_CLIFF } from './game.js';
import { MAREN_LINES } from './dialogue.js';
import { maybeSpotElias } from './survivor.js';

// Fixed clock per shot: every shot freezes mid lightning flash
// (t % 6 = 1.2), so the storm reads in every frame.
export const SHOT_TIMES = { cover: 1.2, bell: 1.2, rescue: 1.2, maren: 1.2 };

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

// Maren hums the bell-song, then the player rings it true — low, high,
// mid, high — and the iron door at the stair-top swings open.
function ringBellSong(state) {
  clickHotspot(state, 'stairsDown');
  clickHotspot(state, 'maren'); // Maren hums the bell-song
  clickHotspot(state, 'stairs');
  clickHotspot(state, 'bellLow');
  clickHotspot(state, 'bellHigh');
  clickHotspot(state, 'bellMid');
  clickHotspot(state, 'bellHigh'); // the door swings open
}

// Up the spiral stair and into the lamp room, then turn the igniter
// wheel and watch the great lens catch.
function climbAndIgnite(state) {
  clickHotspot(state, 'towerStair');
  tickClimb(state, 3); // the ascent, played out
  clickHotspot(state, 'ignite');
  tickIgnition(state, 3); // the lens catches and burns
}

function stageCover(state) {
  // The whole story, played straight to the storm bargain — then the
  // bell, the climb, and the ignition: the lamp room, the great lens
  // burning, the beam cutting the storm to the Meridian below.
  lightAndUncover(state);
  gatherCliff(state);
  polishLens(state);
  alignAll(state);
  ringBellSong(state);
  climbAndIgnite(state);
  // Wren steps aside so the lens, the beam and the ship stay in view.
  state.wrenTargetX = 500;
  state.hoverHotspot = null;
}

function stageBell(state) {
  // The tide-bell puzzle mid-sequence: Maren's song heard, two notes
  // rung true, the third bar glowing under the cursor — and the iron
  // door still shut above.
  lightAndUncover(state);
  gatherCliff(state);
  polishLens(state);
  alignAll(state);
  clickHotspot(state, 'stairsDown');
  clickHotspot(state, 'maren'); // Maren hums the bell-song
  clickHotspot(state, 'stairs');
  clickHotspot(state, 'bellLow');
  clickHotspot(state, 'bellHigh'); // two of four notes rung true
  // Wren steps aside to the stairs, so all three chime bars stay in view.
  state.wrenTargetX = 120;
  state.hoverHotspot = findHotspot(HOTSPOTS_GALLERY, 'bellHigh');
  state.hoverX = 382;
  state.hoverY = 275;
}

function stageRescue(state) {
  // Elias's rescue on the cliff in lightning: the lamp is lit, the
  // storm is high and the waves are climbing the rocks — and a voice
  // calls from the wreck. The countdown is running.
  lightAndUncover(state);
  clickHotspot(state, 'galleryDoor');
  state.storm = 70; // the storm is high: the waves climb the rocks
  maybeSpotElias(state); // a voice from the wreck — someone is alive
  state.rescueWindow = 18; // eighteen seconds on the bar
  // Wren stands down the path, so Elias is fully in view — not hidden
  // behind her cloak.
  state.wrenTargetX = 880;
  state.hoverHotspot = findHotspot(HOTSPOTS_CLIFF, 'elias');
  state.hoverX = 715;
  state.hoverY = 510;
}

function stageMaren(state) {
  // Maren's reunion, kept in the journal: the bell rung, Elias hauled
  // up from the wreck, and back downstairs to tell the woman who lost
  // him twenty winters ago. The journal opens on the Elias note.
  lightAndUncover(state);
  gatherCliff(state);
  polishLens(state);
  alignAll(state);
  ringBellSong(state);
  // Out to the cliff and haul Elias up while the storm is low.
  clickHotspot(state, 'galleryDoor');
  maybeSpotElias(state);
  clickHotspot(state, 'elias'); // Elias, saved
  clickHotspot(state, 'doorIn');
  clickHotspot(state, 'stairsDown');
  clickHotspot(state, 'maren'); // the reunion
  clickHotspot(state, 'journal'); // the journal opens
  // The dialogue bar keeps Maren's reunion, not the logbook line, so
  // the frame reads as her voice with her words written in the journal.
  state.dialogue = MAREN_LINES.reunion;
  state.speaker = 'MAREN';
  state.wrenTargetX = 600;
  state.hoverHotspot = findHotspot(HOTSPOTS_KEEPER, 'maren');
  state.hoverX = 830;
  state.hoverY = 400;
}

const STAGES = { cover: stageCover, bell: stageBell, rescue: stageRescue, maren: stageMaren };

// Stage the named shot on a fresh state and return { state, time }.
export function stageShot(seed, shot) {
  const stage = STAGES[shot];
  if (!stage) throw new Error(`unknown shot: ${shot}`);
  const state = createState(seed);
  stage(state);
  return { state, time: SHOT_TIMES[shot] };
}
