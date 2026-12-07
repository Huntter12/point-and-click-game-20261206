// The Last Light of Gull Rock — Old Maren, the NPC who remembers.
// Maren rowed ashore from the Meridian and waits out the storm in the
// keeper's room. What she says depends on what the player has already
// done: she is a different conversation before the chest is opened than
// after it, and she withholds the wick-drying clue until the player has
// read the keeper's logbook (or already dried the wick and proved it).

import { MAREN_LINES } from './dialogue.js';

// Pick Maren's line for the current game memory. Also records that the
// meeting happened, and whether she saw the chest already open.
export function talkToMaren(state) {
  if (state.won) return MAREN_LINES.won;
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
  if (state.marenGaveClue) return 'gave the wick clue';
  if (state.marenSawChest) return 'saw the open chest';
  return 'met';
}
