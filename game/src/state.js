// state.js — everything the room remembers while you play.
// No storage of any kind: a fresh page is a fresh room.

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', examine: 'A flat-head screwdriver, worn smooth. Vane mended clocks with this.' },
  matches: { name: 'Matches', examine: 'A box of matches, half full. The striking strip is rough and ready.' },
  lantern: { name: 'Lit lantern', examine: 'The lantern burns with a steady, kind light. Dark corners stand no chance.' },
  brassKey: { name: 'Brass key', examine: 'A heavy brass key, still dusty from under the floor. It fits a padlock, surely.' },
  tornPage: { name: 'Torn page', examine: 'The missing page: "…and last, the BELL, for the hour he comes home." Below, a sketch of three dials.' },
  windingKey: { name: 'Winding key', examine: 'A small butterfly winding key, warm from the teapot. Something in this room wants winding.' },
  goldenGear: { name: 'Golden gear', examine: 'A gear of solid gold, engraved: "For whoever listens." It is worth more than the workshop.' },
};

export function freshState() {
  return {
    phase: 'title', // title | playing | won | lost
    secondsLeft: 600,
    inventory: [],
    held: null,
    flags: {
      drawerOpen: false,
      coatSearched: false,
      lanternLit: false,
      lanternTaken: false,
      boardOpen: false,
      keyTaken: false,
      bookRead: false,
      pageTaken: false,
      teapotSearched: false,
      musicBoxOpen: false,
      gearTaken: false,
      chainOpen: false,
      keypadOpen: false,
      dialsOpen: false,
      catPetted: 0,
      wrongCodes: 0,
    },
    dials: ['sun', 'star', 'key'],
    keypadEntry: '',
    lastProgressAt: 0,
    elapsed: 0,
    hintsUsed: 0,
  };
}

export function locksOpen(state) {
  const f = state.flags;
  return [f.chainOpen, f.keypadOpen, f.dialsOpen].filter(Boolean).length;
}

export function allLocksOpen(state) {
  return locksOpen(state) === 3;
}
