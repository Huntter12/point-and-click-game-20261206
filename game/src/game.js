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
import { PRISMS, rotatePrism } from './prism.js';
import { pushStormBack } from './storm.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const SCENE_H = 560;

// Shared UI geometry (art.js draws it, main.js hit-tests it).
export const UI = {
  dialogue: { x: 24, y: 568, w: 1232, h: 64 },
  inventory: { x: 24, y: 644, w: 1232, h: 64 },
  inventorySlot: { w: 150, h: 52, gap: 12 },
  objectives: { x: 982, y: 12, w: 284, h: 228 },
  stormMeter: { x: 440, y: 12, w: 240, h: 30 },
  journalClose: { x: 648, y: 74, w: 44, h: 30 },
  muteButton: { x: 14, y: 12, w: 58, h: 30 },
  titlePlaque: { x: 82, y: 12, w: 330, h: 30 },
  winButton: { x: 540, y: 446, w: 200, h: 54 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Opens the sea-chest.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Dry, in a waxed box.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, safe and sound.' },
  rag: { id: 'rag', name: 'Sailcloth rag', blurb: 'Torn from the Merryweather sail.' },
  oiledrag: { id: 'oiledrag', name: 'Oiled rag', blurb: 'Slick — polishes brass bright.' },
  shard: { id: 'shard', name: 'Prism shard', blurb: 'Glints red, green, gold.' },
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
// so it is checked first and hides the lens beneath it. The gallery door
// opens onto the cliff walk; the prisms appear once the lens is polished.
export const HOTSPOTS_GALLERY = [
  { id: 'stairsDown', label: 'Stairs down', rect: { x: 60, y: 380, w: 150, h: 168 } },
  { id: 'stormGlass', label: 'Storm glass', rect: { x: 140, y: 180, w: 130, h: 140 } },
  { id: 'prismRed', label: 'Red prism', rect: { x: 460, y: 300, w: 64, h: 64 } },
  { id: 'prismGreen', label: 'Green prism', rect: { x: 608, y: 96, w: 64, h: 64 } },
  { id: 'prismGold', label: 'Gold prism', rect: { x: 756, y: 300, w: 64, h: 64 } },
  { id: 'cover', label: 'Canvas lens cover', rect: { x: 555, y: 170, w: 170, h: 240 } },
  { id: 'lens', label: 'The great lens', rect: { x: 560, y: 140, w: 160, h: 340 } },
  { id: 'plaque', label: "Keeper's mark", rect: { x: 860, y: 250, w: 140, h: 80 } },
  { id: 'aimShip', label: 'Aim the beam at the Meridian', rect: { x: 1000, y: 300, w: 100, h: 80 } },
  { id: 'aimVillage', label: 'Aim the beam at Gull Rock village', rect: { x: 40, y: 300, w: 100, h: 70 } },
  { id: 'galleryDoor', label: 'Door to the cliff walk', rect: { x: 1140, y: 200, w: 100, h: 280 } },
];

// Cliff path hotspots: the wreck, the gulls, the sailcloth rag, and the
// three prism shards the storm tore loose and scattered down the path.
export const HOTSPOTS_CLIFF = [
  { id: 'doorIn', label: 'Door back to the gallery', rect: { x: 1120, y: 280, w: 110, h: 180 } },
  { id: 'gulls', label: 'Gulls over the reef', rect: { x: 150, y: 50, w: 300, h: 130 } },
  { id: 'wreck', label: 'Wreck of the Merryweather', rect: { x: 90, y: 360, w: 340, h: 150 } },
  { id: 'rag', label: 'Torn sailcloth', rect: { x: 430, y: 470, w: 90, h: 60 } },
  { id: 'shardA', label: 'Prism shard', rect: { x: 560, y: 420, w: 56, h: 56 } },
  { id: 'shardB', label: 'Prism shard', rect: { x: 760, y: 350, w: 56, h: 56 } },
  { id: 'shardC', label: 'Prism shard', rect: { x: 950, y: 460, w: 56, h: 56 } },
];

export function hotspotsFor(scene) {
  if (scene === 'gallery') return HOTSPOTS_GALLERY;
  if (scene === 'cliff') return HOTSPOTS_CLIFF;
  return HOTSPOTS_KEEPER;
}

// What the player can actually click right now: prisms hide until the
// lens is polished, the choice marks until the beam is focused, and a
// shard or the rag once it has been pocketed.
export function visibleHotspots(state) {
  return hotspotsFor(state.scene).filter((h) => {
    if (h.id === 'lens' && !state.lensUncovered) return false;
    // Once the cover is off it is gone: it must not shadow the lens
    // beneath it, or the lens could never be clicked to polish it.
    if (h.id === 'cover' && state.lensUncovered) return false;
    if (h.id.startsWith('prism') && !state.lensPolished) return false;
    if ((h.id === 'aimShip' || h.id === 'aimVillage') && !state.endingChoice) return false;
    if (h.id === 'rag' && state.ragFound) return false;
    if (h.id.startsWith('shard') && state.shards[h.id.slice(5).toLowerCase()]) return false;
    return true;
  });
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
    ending: null,
    inventory: ['key', 'matches'],
    selected: null,
    journalOpen: false,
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
    marenGaveRiddle: false,
    // v3: the storm, the cliff, the prisms, the choice.
    storm: 0,
    stormEnded: false,
    cliffVisited: false,
    ragFound: false,
    shards: { a: false, b: false, c: false },
    shardCount: 0,
    shardsGathered: false,
    lensPolished: false,
    prismsRepaired: false,
    // Starting angles: none true yet (red wants down, green wants up,
    // gold wants right). The riddle tells the player where each belongs.
    prisms: PRISMS.map((p, i) => ({ ...p, angle: [1, 2, 0][i] })),
    beamFocused: false,
    endingChoice: false,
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
    { label: `Gather the prism shards (${state.shardCount}/3)`, done: state.shardsGathered },
    { label: 'Align the prisms', done: state.beamFocused },
    { label: 'Choose where the beam falls', done: state.ending !== null },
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
  if (hotspot.id === 'lens') return state.lensPolished ? 'The great lens — polished bright' : 'The great lens';
  if (hotspot.id.startsWith('prism')) {
    const p = state.prisms.find((q) => q.id === hotspot.id);
    if (!p) return hotspot.label;
    if (!state.prismsRepaired) return `${p.name} — cracked`;
    return p.angle === p.target ? `${p.name} — true` : `${p.name} — turn to align`;
  }
  if (hotspot.id === 'aimShip') return 'Aim the beam at the Meridian';
  if (hotspot.id === 'aimVillage') return 'Aim the beam at Gull Rock village';
  if (hotspot.id === 'galleryDoor') return 'Door to the cliff walk';
  if (hotspot.id === 'doorIn') return 'Door back to the gallery';
  if (hotspot.id === 'wreck') return 'Wreck of the Merryweather';
  if (hotspot.id === 'gulls') return 'Gulls over the reef';
  if (hotspot.id === 'rag') return 'Torn sailcloth';
  if (hotspot.id.startsWith('shard')) return 'Prism shard';
  if (hotspot.id === 'stairs') return 'Stairs to the lamp gallery';
  if (hotspot.id === 'stairsDown') return 'Stairs down to the keeper’s room';
  return hotspot.label;
}

// Combine two inventory items by clicking one, then the other. The one
// real combination is oil + rag = oiled rag — but the lamp drinks first:
// combining before the lamp is filled would strand the player, so the
// game refuses it with a line instead of a soft-lock.
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'oil+rag') {
    if (!state.lampFilled) {
      state.dialogue = LINES.combineFirst;
      return { sound: 'tick', combined: false };
    }
    state.inventory = state.inventory.filter((i) => i !== 'oil' && i !== 'rag');
    state.inventory.push('oiledrag');
    state.selected = null;
    state.dialogue = LINES.combinedRag;
    return { sound: 'pour', combined: true };
  }
  state.dialogue = LINES.noCombine;
  return { sound: 'tick', combined: false };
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
  pushStormBack(state, 10);
  if (state.lensUncovered && state.beamFocused) {
    // Everything is ready: the beam is Wren's to aim. The choice, not a
    // win screen, is the payoff — the two endings live in the gallery.
    state.endingChoice = true;
    state.dialogue = LINES.choiceOffered;
    return 'focus';
  }
  if (state.lensUncovered) {
    state.dialogue = LINES.lampLitLoose;
    return 'strike';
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
      // The can stays in Wren's pocket, still half full: the rag will
      // need oil too, and taking the can away would strand the player.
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
    } else {
      // The journal opens as a panel over the scene — and it is also
      // read, so Maren's wick clue unlocks the same way it did in v2.
      state.journalRead = true;
      state.journalOpen = !state.journalOpen;
      state.dialogue = state.journalOpen ? LINES.journal : LINES.journalAgain;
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
        if (state.beamFocused) {
          state.endingChoice = true;
          state.dialogue = LINES.choiceOffered;
          sound = 'focus';
        } else {
          state.dialogue = LINES.coverRemovedLoose;
          sound = 'strike';
        }
      } else {
        state.dialogue = LINES.coverRemoved;
      }
    } else {
      state.dialogue = LINES.lensOpen;
    }
    return { sound };
  }

  if (hotspotId === 'lens') {
    if (item === 'oiledrag') {
      if (!state.lensUncovered) {
        state.dialogue = LINES.lensCovered;
      } else if (!state.lensPolished) {
        state.lensPolished = true;
        state.inventory = state.inventory.filter((i) => i !== 'oiledrag');
        state.selected = null;
        state.dialogue = LINES.lensPolished;
        sound = 'dry';
      } else {
        state.dialogue = LINES.lensPolishedAgain;
      }
      return { sound };
    }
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

  // --- v3: the cliff walk ---
  if (hotspotId === 'galleryDoor') {
    state.scene = 'cliff';
    state.wrenX = 1180;
    state.wrenTargetX = 1180;
    state.dialogue = state.cliffVisited ? LINES.galleryDoor : LINES.cliffArrive;
    state.cliffVisited = true;
    return { sound };
  }

  if (hotspotId === 'doorIn') {
    state.scene = 'gallery';
    state.wrenX = 1080;
    state.wrenTargetX = 1080;
    state.dialogue = LINES.doorIn;
    return { sound };
  }

  if (hotspotId === 'wreck') {
    state.dialogue = LINES.wreck;
    return { sound };
  }

  if (hotspotId === 'gulls') {
    state.dialogue = LINES.gulls;
    return { sound };
  }

  if (hotspotId === 'rag') {
    state.ragFound = true;
    state.inventory.push('rag');
    state.dialogue = LINES.ragTaken;
    return { sound };
  }

  if (hotspotId.startsWith('shard')) {
    const key = hotspotId.slice(5).toLowerCase();
    state.shards[key] = true;
    state.shardCount += 1;
    if (!state.inventory.includes('shard')) state.inventory.push('shard');
    if (state.shardCount >= 3) {
      state.shardsGathered = true;
      pushStormBack(state, 5);
      state.dialogue = LINES.shardsAll;
    } else {
      state.dialogue = LINES.shardTaken;
    }
    sound = 'shard';
    return { sound };
  }

  // --- v3: the prisms ---
  if (hotspotId.startsWith('prism')) {
    if (!state.lensPolished) {
      state.dialogue = LINES.prismGrime;
    } else if (!state.prismsRepaired) {
      if (state.shardCount >= 3) {
        state.prismsRepaired = true;
        state.inventory = state.inventory.filter((i) => i !== 'shard');
        state.dialogue = LINES.prismRepaired;
        sound = 'prism';
      } else {
        state.dialogue = LINES.prismCracked;
      }
    } else {
      const wasFocused = state.beamFocused;
      state.dialogue = rotatePrism(state, hotspotId);
      sound = 'prism';
      if (!wasFocused && state.beamFocused) {
        pushStormBack(state, 15);
        if (state.lampLit && state.lensUncovered) {
          state.endingChoice = true;
        }
        sound = 'focus';
      }
    }
    return { sound };
  }

  // --- v3: the storm bargain — the final choice ---
  if (hotspotId === 'aimShip') {
    state.ending = 'ship';
    state.won = true;
    state.dialogue = LINES.aimShip;
    sound = 'win';
    return { sound };
  }

  if (hotspotId === 'aimVillage') {
    state.ending = 'village';
    state.won = true;
    state.dialogue = LINES.aimVillage;
    sound = 'win';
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
  for (const h of visibleHotspots(state)) {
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
