// The Last Light of Gull Rock — Old Maren, the NPC who remembers.
// Maren rowed ashore from the Meridian and waits out the storm in the
// keeper's room. What she says depends on what the player has already
// done: she is a different conversation before the chest is opened than
// after it, and she withholds the wick-drying clue until the player has
// read the keeper's logbook (or already dried the wick and proved it).
//
// v3: her memory deepens with every puzzle solved — three memory states,
// one per puzzle. After the lens is polished she gives the prism riddle;
// after the shards are gathered she urges the repair; after the beam is
// focused she weighs the final choice with the player.
// v4: a fourth state — after Elias is rescued she remembers her son.

import { MAREN_LINES } from './dialogue.js';

// Maren's memory level: 0 = unmet, 1 = the chest and the oil,
// 2 = the wick and the flame, 3 = the prisms and the choice,
// 4 = Elias, found — the reunion.
export function marenMemoryLevel(state) {
  if (!state.marenMet) return 0;
  if (state.eliasSaved || state.ending === 'reunion') return 4;
  if (state.beamFocused || state.ending) return 3;
  if (state.lampLit || state.wickDry) return 2;
  return 1;
}

// Pick Maren's line for the current game memory. Also records that the
// meeting happened, and whether she saw the chest already open.
export function talkToMaren(state) {
  if (state.ending === 'ship') return MAREN_LINES.endingShip;
  if (state.ending === 'village') return MAREN_LINES.endingVillage;
  if (state.ending === 'reunion') return MAREN_LINES.endingReunion;
  if (state.ending === 'storm') return MAREN_LINES.stormLost;
  if (state.won) return MAREN_LINES.won;
  // v4: the bell-song comes first when it has not been given yet — it is
  // the gate to the lamp room, so Maren hums it before anything else,
  // even the reunion. The reunion follows on the very next talk.
  if (state.beamFocused && !state.marenGaveBellSong) {
    state.marenGaveBellSong = true;
    return MAREN_LINES.bellSong;
  }
  // v4: Elias, found — the reunion. She tells it once, then urges the
  // player to finish it: aim the beam at the wreck.
  if (state.eliasSaved) {
    if (!state.marenGaveReunion) {
      state.marenGaveReunion = true;
      return MAREN_LINES.reunion;
    }
    return MAREN_LINES.reunionAgain;
  }
  if (state.beamFocused) return MAREN_LINES.beamFocused;
  if (state.shardsGathered && !state.prismsRepaired) return MAREN_LINES.shardsDone;
  if (state.lensPolished && !state.marenGaveRiddle) {
    state.marenGaveRiddle = true;
    return MAREN_LINES.riddle;
  }
  if (state.lensPolished) return MAREN_LINES.cliffClue;
  if (state.lampLit) return MAREN_LINES.lampLitCovered;
  if (!state.marenMet) {
    state.marenMet = true;
    if (state.chestOpen) {
      state.marenSawChest = true;
      return MAREN_LINES.firstOpen;
    }
    return MAREN_LINES.firstClosed;
  }
  if (state.wickWetKnown && !state.wickDry) {
    if (state.journalRead) {
      state.marenGaveClue = true;
      return MAREN_LINES.wetWithJournal;
    }
    return MAREN_LINES.wetNoJournal;
  }
  if (state.wickDry) return MAREN_LINES.wickDry;
  if (!state.chestOpen) return MAREN_LINES.againClosed;
  return MAREN_LINES.againOpen;
}

// Maren's short memory, for the objectives panel and debugging.
export function marenMemorySummary(state) {
  if (!state.marenMet) return 'unmet';
  const level = marenMemoryLevel(state);
  if (level === 4) return 'remembers Elias — her son, found';
  if (level === 3) return 'remembers the prisms and the choice';
  if (state.marenGaveRiddle) return 'gave the prism riddle';
  if (state.marenGaveClue) return 'gave the wick clue';
  if (state.marenSawChest) return 'saw the open chest';
  return 'met';
}
