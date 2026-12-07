// The Last Light of Gull Rock — game state, hotspots, inventory, dialogue.
// Pure logic: no drawing, no audio. The click handlers here are the same
// ones the player triggers and the ?shot= staging uses, so screenshots are
// real renders of the game's own code.
//
// Two scenes: the keeper's room below and the lamp gallery above, joined by
// the stairs. The puzzle is solved from the story, not by combining
// everything with everything: the wick is storm-soaked, and only the
// logbook (or Old Maren, once you have read it) tells you to dry it by
// the stove before you strike — and the lens stays covered until you
// climb up and free it.

import { LINES } from './dialogue.js';
import { talkToMaren } from './npc.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const SCENE_H = 560;

// Shared UI geometry (art.js draws it, main.js hit-tests it).
export const UI = {
  dialogue: { x: 24, y: 568, w: 1232, h: 64 },
  inventory: { x: 24, y: 644, w: 1232, h: 64 },
  inventorySlot: { w: 150, h: 52, gap: 12 },
  objectives: { x: 982, y: 12, w: 284, h: 150 },
  muteButton: { x: 14, y: 12, w: 58, h: 30 },
  titlePlaque: { x: 82, y: 12, w: 330, h: 30 },
  winButton: { x: 540, y: 446, w: 200, h: 54 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Opens the sea-chest.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Dry, in a waxed box.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, safe and sound.' },
};

// Keeper's room hotspots. Wren walks to the one clicked.
export const HOTSPOTS_KEEPER = [
  { id: 'windowA', label: 'Storm window', rect: { x: 60, y: 45, w: 300, h: 335 } },
  { id: 'stairs', label: 'Stairs to the gallery', rect: { x: 400, y: 140, w: 120, h: 280 } },
  { id: 'shelf', label: 'Matchbox shelf', rect: { x: 525, y: 190, w: 95, h: 50 } },
  { id: 'lamp', label: 'The great lamp', rect: { x: 620, y: 150, w: 160, h: 340 } },
  { id: 'journal', label: "Keeper's journal", rect: { x: 138, y: 424, w: 152, h: 56 } },
  { id: 'maren', label: 'Old Maren', rect: { x: 770, y: 320, w: 130, h: 228 } },
  { id: 'coat', label: 'Oilskin coat', rect: { x: 900, y: 160, w: 100, h: 150 } },
  { id: 'stove', label: 'Iron stove', rect: { x: 895, y: 415, w: 120, h: 133 } },
  { id: 'windowB', label: 'Storm window', rect: { x: 1050, y: 45, w: 190, h: 340 } },
  { id: 'chest', label: 'Sea-chest', rect: { x: 1040, y: 448, w: 200, h: 100 } },
];

// Lamp gallery hotspots. The lens cover sits over the lens while covered,
// so it is checked first and hides the lens beneath it.
export const HOTSPOTS_GALLERY = [
  { id: 'stairsDown', label: 'Stairs down', rect: { x: 60, y: 380, w: 150, h: 168 } },
  { id: 'stormGlass', label: 'Storm glass', rect: { x: 140, y: 180, w: 130, h: 140 } },
  { id: 'cover', label: 'Canvas lens cover', rect: { x: 555, y: 170, w: 170, h: 240 } },
  { id: 'lens', label: 'The great lens', rect: { x: 560, y: 140, w: 160, h: 340 } },
  { id: 'plaque', label: "Keeper's mark", rect: { x: 1000, y: 200, w: 150, h: 90 } },
];

export function hotspotsFor(scene) {
  return scene === 'gallery' ? HOTSPOTS_GALLERY : HOTSPOTS_KEEPER;
}

export function createState(seed) {
  return {
    seed,
    time: 0,
    scene: 'keeper',
    chestOpen: false,
    hasOil: false,
    lampFilled: false,
    wickWetKnown: false,
    wickDry: false,
    lampLit: false,
    lensUncovered: false,
    journalRead: false,
    won: false,
    inventory: ['key', 'matches'],
    selected: null,
    dialogue: LINES.intro,
    speaker: 'WREN',
    hoverHotspot: null,
    hoverItem: null,
    hoverX: 0,
    hoverY: 0,
    muted: false,
    // Wren's walk: she moves toward wrenTargetX and the art bobs her while
    // she is moving, so the player sees her cross the room.
    wrenX: 560,
    wrenTargetX: 560,
    walking: false,
    // Old Maren's memory.
    marenMet: false,
    marenSawChest: false,
    marenGaveClue: false,
  };
}

export function resetState(state) {
  const fresh = createState(state.seed);
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
}

export function objectives(state) {
  return [
    { label: 'Unlock the sea-chest', done: state.chestOpen },
    { label: 'Fill the lamp with oil', done: state.lampFilled },
    { label: 'Dry the soaked wick', done: state.wickDry },
    { label: 'Light the lamp', done: state.lampLit },
    { label: 'Uncover the great lens', done: state.lensUncovered },
  ];
}

export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
  return state.selected;
}

// The hover label answers at once: it names the hotspot and its state,
// and names the item to use when the player is holding the right one.
export function labelForHotspot(state, hotspot) {
  if (!hotspot) return '';
  if (hotspot.id === 'chest') {
    if (state.chestOpen) return 'Sea-chest — open';
    if (state.selected === 'key') return 'Sea-chest — locked · Use Brass key';
    return 'Sea-chest — locked';
  }
  if (hotspot.id === 'lamp') {
    if (state.lampLit) return 'The great lamp — burning';
    if (state.lampFilled) return 'The great lamp — filled, wick wet';
    return 'The great lamp';
  }
  if (hotspot.id === 'maren') return 'Old Maren — retired keeper';
  if (hotspot.id === 'cover') return 'Canvas lens cover';
  if (hotspot.id === 'stairs') return 'Stairs to the lamp gallery';
  if (hotspot.id === 'stairsDown') return 'Stairs down to the keeper’s room';
  return hotspot.label;
}

function wrongLine(state, hotspotId) {
  const item = state.selected;
  if (hotspotId === 'chest' && item === 'matches') return LINES.matchesOnChest;
  if (hotspotId === 'chest' && item === 'oil') return LINES.oilOnChest;
  if (hotspotId === 'lamp' && item === 'key') return LINES.keyOnLamp;
  if (hotspotId === 'journal' && item === 'key') return LINES.keyOnJournal;
  if (hotspotId === 'windowA' && item === 'matches') return LINES.matchesOnWindow;
  if (hotspotId === 'windowA' && item === 'key') return LINES.keyOnWindow;
  if (hotspotId === 'windowA' && item === 'oil') return LINES.oilOnWindow;
  if (hotspotId === 'windowB' && item === 'matches') return LINES.matchesOnWindow;
  if (hotspotId === 'windowB' && item === 'key') return LINES.keyOnWindow;
  if (hotspotId === 'windowB' && item === 'oil') return LINES.oilOnWindow;
  if (hotspotId === 'coat') return LINES.coatItem;
  return LINES.genericWrong;
}

// Step Wren toward her target. Called every frame by main.js; in ?shot=
// mode the staging sets wrenX to the target directly instead.
export function stepWalk(state, dt) {
  const diff = state.wrenTargetX - state.wrenX;
  if (Math.abs(diff) < 2) {
    state.wrenX = state.wrenTargetX;
    state.walking = false;
    return;
  }
  const speed = 300;
  state.wrenX += Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
  state.walking = true;
}

function lightTheLamp(state) {
  state.lampLit = true;
  state.selected = null;
  if (state.lensUncovered) {
    state.won = true;
    state.dialogue = LINES.win;
    return 'win';
  }
  state.dialogue = LINES.lampLitCovered;
  return 'strike';
}

// Apply a click on a hotspot. Returns { sound } naming the sound to play.
export function clickHotspot(state, hotspotId) {
  const item = state.selected;
  let sound = 'tick';

  // Wren walks to whatever was clicked.
  const list = hotspotsFor(state.scene);
  const clicked = list.find((h) => h.id === hotspotId);
  if (clicked) {
    state.wrenTargetX = Math.max(70, Math.min(1210, clicked.rect.x + clicked.rect.w / 2));
  }
  // Every line but Maren's is Wren's voice.
  if (hotspotId !== 'maren') state.speaker = 'WREN';

  if (hotspotId === 'lamp') {
    if (state.lampLit) {
      state.dialogue = LINES.lampLit;
    } else if (item === 'oil' && state.hasOil && !state.lampFilled) {
      state.lampFilled = true;
      state.inventory = state.inventory.filter((i) => i !== 'oil');
      state.selected = null;
      state.dialogue = LINES.lampFilledWet;
      sound = 'pour';
    } else if (item === 'matches' && state.lampFilled && !state.wickDry) {
      // The story deduction: a wet wick will not catch, however dry the
      // matches are. The failure itself teaches the puzzle.
      state.wickWetKnown = true;
      state.dialogue = LINES.wetWickFail;
      sound = 'sizzle';
    } else if (item === 'matches' && state.lampFilled && state.wickDry) {
      sound = lightTheLamp(state);
    } else if (item === 'matches') {
      state.dialogue = LINES.matchesOnLampDry;
    } else if (item) {
      state.dialogue = wrongLine(state, 'lamp');
    } else {
      state.dialogue = state.lampFilled
        ? (state.wickDry ? LINES.lampFilledDry : LINES.lampFilledWet)
        : LINES.lampDark;
    }
    return { sound };
  }

  if (hotspotId === 'chest') {
    if (!state.chestOpen && item === 'key') {
      state.chestOpen = true;
      state.hasOil = true;
      state.inventory.push('oil');
      state.selected = null;
      state.dialogue = LINES.chestOpened;
      sound = 'unlock';
    } else if (!state.chestOpen && item) {
      state.dialogue = wrongLine(state, 'chest');
    } else if (!state.chestOpen) {
      state.dialogue = LINES.chestLocked;
    } else {
      state.dialogue = LINES.chestEmpty;
    }
    return { sound };
  }

  if (hotspotId === 'journal') {
    if (item) {
      state.dialogue = wrongLine(state, 'journal');
    } else if (!state.journalRead) {
      state.journalRead = true;
      state.dialogue = LINES.journal;
    } else {
      state.dialogue = LINES.journalAgain;
    }
    return { sound };
  }

  if (hotspotId === 'maren') {
    state.dialogue = talkToMaren(state);
    state.speaker = 'MAREN';
    return { sound };
  }

  if (hotspotId === 'stove') {
    if (!state.lampFilled) {
      state.dialogue = LINES.stoveCold;
    } else if (!state.wickDry) {
      state.wickDry = true;
      state.dialogue = LINES.stoveWarm;
      sound = 'dry';
    } else {
      state.dialogue = LINES.stoveDone;
    }
    return { sound };
  }

  if (hotspotId === 'stairs') {
    state.scene = 'gallery';
    state.wrenX = 200;
    state.wrenTargetX = 200;
    state.dialogue = LINES.stairsUp;
    return { sound };
  }

  if (hotspotId === 'stairsDown') {
    state.scene = 'keeper';
    state.wrenX = 460;
    state.wrenTargetX = 460;
    state.dialogue = LINES.stairsDown;
    return { sound };
  }

  if (hotspotId === 'cover') {
    if (!state.lensUncovered) {
      state.lensUncovered = true;
      if (state.lampLit) {
        state.won = true;
        state.dialogue = LINES.coverRemovedLit;
        sound = 'win';
      } else {
        state.dialogue = LINES.coverRemoved;
      }
    } else {
      state.dialogue = LINES.lensOpen;
    }
    return { sound };
  }

  if (hotspotId === 'lens') {
    state.dialogue = state.lampLit ? LINES.lensLit : LINES.lensOpen;
    return { sound };
  }

  if (hotspotId === 'stormGlass') {
    state.dialogue = LINES.stormGlass;
    return { sound };
  }

  if (hotspotId === 'plaque') {
    state.dialogue = LINES.plaque;
    return { sound };
  }

  if (hotspotId === 'coat') {
    state.dialogue = item ? LINES.coatItem : LINES.coat;
    return { sound };
  }
  if (hotspotId === 'shelf') {
    state.dialogue = item ? LINES.genericWrong : LINES.shelf;
    return { sound };
  }
  if (hotspotId === 'windowA') {
    state.dialogue = item ? wrongLine(state, 'windowA') : LINES.windowA;
    return { sound };
  }
  if (hotspotId === 'windowB') {
    state.dialogue = item ? wrongLine(state, 'windowB') : LINES.windowB;
    return { sound };
  }
  return { sound };
}

export function hotspotAt(state, x, y) {
  for (const h of hotspotsFor(state.scene)) {
    // The lens hides under its cover while the cover is on.
    if (h.id === 'lens' && !state.lensUncovered) continue;
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

export function inventorySlotAt(state, x, y) {
  const inv = UI.inventory;
  const slot = UI.inventorySlot;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = inv.x + 200 + i * (slot.w + slot.gap);
    const sy = inv.y + 6;
    if (x >= sx && x <= sx + slot.w && y >= sy && y <= sy + slot.h) {
      return state.inventory[i];
    }
  }
  return null;
}
