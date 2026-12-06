// The Last Light of Gull Rock — game state, hotspots, inventory, dialogue.
// Pure logic: no drawing, no audio. The click handlers here are the same ones
// the player triggers and the ?shot= staging uses, so screenshots are real
// renders of the game's own code.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const SCENE_H = 560;

// Shared UI geometry (art.js draws it, main.js hit-tests it).
export const UI = {
  dialogue: { x: 24, y: 568, w: 1232, h: 64 },
  inventory: { x: 24, y: 644, w: 1232, h: 64 },
  inventorySlot: { w: 150, h: 52, gap: 12 },
  objectives: { x: 982, y: 12, w: 284, h: 112 },
  muteButton: { x: 14, y: 12, w: 58, h: 30 },
  titlePlaque: { x: 82, y: 12, w: 330, h: 30 },
  winButton: { x: 540, y: 446, w: 200, h: 54 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Opens the sea-chest.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Dry, in a waxed box.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, safe and sound.' },
};

export const LINES = {
  intro: "The storm's coming in fast — and the great lamp is dark. The Meridian is out there.",
  lampDark: 'The great lamp. Brass, cold, and dark. She needs oil first — then a spark.',
  lampFilled: 'Oil in the lamp. One spark and the dark loses.',
  lampLit: 'She burns! Steady and bright — the Meridian will see us home.',
  chestLocked: 'Locked tight. Good thing I carry the brass key.',
  chestOpened: 'The oil can! Wrapped in sailcloth, safe from the damp. Now the lamp can drink.',
  chestEmpty: 'Open and empty now — the oil can is in my hand.',
  journal: "The keeper's last entry: 'Oil in the chest. Matches dry. Light her before the Meridian rounds the point.'",
  coat: "My oilskin coat, still dripping from the cliff path. The storm came on faster than I thought.",
  shelf: 'A spare box of matches — dry, thank the light. Best leave them be.',
  window: 'Through the rain — the Meridian, fighting the swell. Her lamp is out. Ours must burn.',
  win: 'The light burns again — the Meridian will see us home.',
  matchesOnChest: 'No — the chest needs the key, not a flame.',
  matchesOnLampDry: 'No spark yet — the lamp is dry. Oil first.',
  keyOnLamp: 'The lamp has no keyhole. She wants oil, then fire.',
  oilOnChest: 'Oil will not open a lock. The brass key will.',
  keyOnJournal: 'The journal needs reading, not unlocking.',
  matchesOnWindow: "I cannot light the sea. The lamp, Wren. The lamp.",
  keyOnWindow: 'Nothing to unlock out there — only the storm.',
  oilOnWindow: 'No use pouring oil on the glass.',
  coatItem: 'The coat will not help with that.',
  genericWrong: 'That will not work here.',
};

export const HOTSPOTS = [
  { id: 'lamp', label: 'The great lamp', rect: { x: 556, y: 148, w: 168, h: 336 } },
  { id: 'chest', label: 'Sea-chest', rect: { x: 945, y: 448, w: 262, h: 102 } },
  { id: 'journal', label: "Keeper's journal", rect: { x: 138, y: 424, w: 152, h: 56 } },
  { id: 'coat', label: 'Oilskin coat', rect: { x: 788, y: 158, w: 96, h: 148 } },
  { id: 'shelf', label: 'Matchbox shelf', rect: { x: 322, y: 178, w: 152, h: 56 } },
  { id: 'window', label: 'Storm window', rect: { x: 880, y: 45, w: 330, h: 352 } },
];

export function createState(seed) {
  return {
    seed,
    time: 0,
    chestOpen: false,
    hasOil: false,
    lampFilled: false,
    lampLit: false,
    won: false,
    inventory: ['key', 'matches'],
    selected: null,
    dialogue: LINES.intro,
    speaker: 'WREN',
    hoverHotspot: null,
    hoverItem: null,
    muted: false,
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
    { label: 'Light the lamp', done: state.lampLit },
  ];
}

export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
  return state.selected;
}

function wrongLine(state, hotspotId) {
  const item = state.selected;
  if (hotspotId === 'chest' && item === 'matches') return LINES.matchesOnChest;
  if (hotspotId === 'chest' && item === 'oil') return LINES.oilOnChest;
  if (hotspotId === 'lamp' && item === 'key') return LINES.keyOnLamp;
  if (hotspotId === 'journal' && item === 'key') return LINES.keyOnJournal;
  if (hotspotId === 'window' && item === 'matches') return LINES.matchesOnWindow;
  if (hotspotId === 'window' && item === 'key') return LINES.keyOnWindow;
  if (hotspotId === 'window' && item === 'oil') return LINES.oilOnWindow;
  if (hotspotId === 'coat') return LINES.coatItem;
  return LINES.genericWrong;
}

// Apply a click on a hotspot. Returns { sound } naming the sound to play.
export function clickHotspot(state, hotspotId) {
  const item = state.selected;
  let sound = 'tick';

  if (hotspotId === 'lamp') {
    if (state.lampLit) {
      state.dialogue = LINES.lampLit;
    } else if (item === 'oil' && state.hasOil && !state.lampFilled) {
      state.lampFilled = true;
      state.inventory = state.inventory.filter((i) => i !== 'oil');
      state.selected = null;
      state.dialogue = LINES.lampFilled;
      sound = 'pour';
    } else if (item === 'matches' && state.lampFilled) {
      state.lampLit = true;
      state.won = true;
      state.selected = null;
      state.dialogue = LINES.win;
      sound = 'win';
    } else if (item === 'matches') {
      state.dialogue = LINES.matchesOnLampDry;
    } else if (item) {
      state.dialogue = wrongLine(state, 'lamp');
    } else {
      state.dialogue = state.lampFilled ? LINES.lampFilled : LINES.lampDark;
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
    state.dialogue = item ? wrongLine(state, 'journal') : LINES.journal;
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
  if (hotspotId === 'window') {
    state.dialogue = item ? wrongLine(state, 'window') : LINES.window;
    return { sound };
  }
  return { sound };
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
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
