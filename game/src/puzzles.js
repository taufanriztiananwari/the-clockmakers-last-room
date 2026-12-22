// puzzles.js — the three locks and the chain of clues that opens them.
// Chain 1 (padlock):  desk drawer -> screwdriver -> loose floorboard -> brass key.
// Chain 2 (keypad):   three clocks, only one ticks; its time, 4:17, is the code.
// Chain 3 (dials):    the torn book gives MOON, GEAR; matches -> lit lantern ->
//                     the dark bottom shelf -> the torn page gives BELL.
// Bonus:              teapot -> winding key -> music box -> golden gear.

export const KEYPAD_CODE = '0417';
export const DIAL_ORDER = ['moon', 'gear', 'bell'];
export const DIAL_SYMBOLS = ['sun', 'moon', 'gear', 'bell', 'key', 'star'];
export const WRONG_CODE_PENALTY = 15;
export const HINT_STALL_SECONDS = 40;

// The next useful thing to do, in order. A hint is only offered once the
// room has stalled, and it always points at the first unfinished step.
const STEPS = [
  ['drawerOpen', 'Search the desk. Vane kept his tools close at hand.'],
  ['coatSearched', 'His coat still hangs by the window. Check the pockets.'],
  ['lanternLit', 'The lantern on the desk is cold. What could light it?'],
  ['boardOpen', 'One floorboard by the rug sits proud of the rest. It wants a tool, not fingers.'],
  ['chainOpen', 'A brass key and a brass padlock. Some introductions make themselves.'],
  ['keypadOpen', 'Three clocks, but only one still ticks. The honest one keeps the code.'],
  ['bookRead', 'The bookshelf holds a book about this very door. Read it.'],
  ['pageTaken', 'The bottom shelf is too dark to search — unless you carry light into it.'],
  ['dialsOpen', 'Moon, gear, and the page\'s last word. Turn the dials on the door.'],
];

export function nextHint(state) {
  for (const [flag, text] of STEPS) {
    if (!state.flags[flag]) return text;
  }
  return 'Every lock is open. The door itself, now — pull.';
}

export function dialsSolved(dials) {
  return dials.every((symbol, i) => symbol === DIAL_ORDER[i]);
}

export function nextSymbol(symbol) {
  const i = DIAL_SYMBOLS.indexOf(symbol);
  return DIAL_SYMBOLS[(i + 1) % DIAL_SYMBOLS.length];
}
