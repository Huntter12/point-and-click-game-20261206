// The Last Light of Gull Rock — dialogue and story text.
// Every line the player can read, Wren's and Old Maren's, in one place so
// the story can be checked without hunting through logic.

export const LINES = {
  intro: "The storm's coming in fast — and the great lamp is dark. The Meridian is out there.",
  lampDark: 'The great lamp. Brass, cold, and dark. She needs oil first — then a spark.',
  lampFilledWet: "Oil in her — but the wick is storm-soaked. A match will only hiss and die.",
  lampFilledDry: 'Oil in, wick dry. One spark and the dark loses.',
  lampLitCovered: 'She burns! But upstairs the canvas cover still smothers the lens — the beam dies in cloth.',
  lampLit: 'She burns! Steady and bright — the Meridian will see us home.',
  chestLocked: 'Locked tight. Good thing I carry the brass key.',
  chestOpened: 'The oil can! Wrapped in sailcloth, safe from the damp. Now the lamp can drink.',
  chestEmpty: 'Open and empty now — the oil can is in my hand.',
  journal: "The keeper's last entry: 'Oil in the chest. Matches dry. The wick's soaked through the vent — dry her by the stove before you strike, or the dark keeps the rock.'",
  journalAgain: "Dry the wick by the stove before you strike. His ink remembers what the storm washed away.",
  coat: "My oilskin coat, still dripping from the cliff path. The storm came on faster than I thought.",
  shelf: 'A spare box of matches — dry, thank the light. Best leave them be.',
  windowA: 'Rain hammers the glass. Somewhere out there, the Meridian is fighting the swell.',
  windowB: 'Through the rain — the Meridian, fighting the swell. Her lamp is out. Ours must burn.',
  win: 'The light burns again — the Meridian will see us home.',
  matchesOnChest: 'No — the chest needs the key, not a flame.',
  matchesOnLampDry: 'No spark yet — the lamp is dry. Oil first.',
  wetWickFail: 'The match hisses and dies — the wick is soaked through. It must be dried first.',
  keyOnLamp: 'The lamp has no keyhole. She wants oil, then fire.',
  oilOnChest: 'Oil will not open a lock. The brass key will.',
  keyOnJournal: 'The journal needs reading, not unlocking.',
  matchesOnWindow: "I cannot light the sea. The lamp, Wren. The lamp.",
  keyOnWindow: 'Nothing to unlock out there — only the storm.',
  oilOnWindow: 'No use pouring oil on the glass.',
  coatItem: 'The coat will not help with that.',
  genericWrong: 'That will not work here.',
  stoveCold: "The stove ticks warmly. First the lamp needs oil, though — warmth alone lights nothing.",
  stoveWarm: "You hold the wick near the stove's warmth — steam curls off it. Dry at last.",
  stoveDone: 'The stove ticks warmly. The wick is dry — now strike.',
  stairsUp: 'Up the iron stairs — the lamp gallery, brass and glass above the storm.',
  stairsDown: "Down to the keeper's room — the lamp waits below.",
  lensCovered: 'The great lens, smothered under a canvas cover. No beam gets through that.',
  lensOpen: 'The great lens — prisms of glass, waiting for the flame below.',
  lensLit: 'The lens catches the flame and throws it — a blade of light across the storm.',
  stormGlass: 'The storm glass is cloudy as milk — the worst of it is still to come.',
  plaque: "'Gull Rock — lit 1847. Keep her burning.' Forty years of keepers, one flame.",
  coverRemoved: 'The cover comes away — the lens stands bare to the storm, hungry for light.',
  coverRemovedLit: 'The cover comes away — and the flame below finds the lens! The beam sweeps the storm!',
};

// Old Maren's lines. She remembers what the player has already done, so
// the line she gives depends on the game's memory, not on a fixed script.
export const MAREN_LINES = {
  firstClosed: "You're the new keeper? Then listen — the oil's in the sea-chest, and my old key's on your ring. The storm won't wait for manners.",
  firstOpen: 'Ah — you found the oil already. Good hands. I kept this rock forty years; it likes a keeper who looks before they leap.',
  againClosed: "The chest, child. Brass key. Don't make me row back out there to fetch it.",
  againOpen: "Oil's no good in a can, child. The lamp drinks it — then the wick, then the flame.",
  wetNoJournal: "A hiss and no flame? Read the keeper's logbook on the desk — my memory's not what it was, but his ink remembers.",
  wetWithJournal: "Aye, the logbook's right — dry the wick by the stove's warmth, then strike. I did it a hundred nights.",
  lampLitCovered: 'She burns! Now up the stairs — the canvas cover still smothers the lens!',
  wickDry: "The wick's dry — I can smell the stove on you. Strike, child. Strike.",
  won: 'There she is. The Meridian will see us home. You did it, keeper.',
};
