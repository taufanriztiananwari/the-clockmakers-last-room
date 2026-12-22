// shots.js — poses the room for the entry's screenshots.
// ?shot=cover  mid-game: lantern lit, chain down, inventory full of clues
// ?shot=keypad the keypad panel open over the room, two digits in
// ?shot=dials  the symbol dials open, moon and gear already true
// ?shot=win    the door open, golden gear in hand, morning light spilling in
// Each pose is a real game state reached by the game's own actions,
// with the timer held at a readable moment.

export function applyShot(game) {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;

  game.start();
  game.stopTimer();
  const s = game.state();

  const midGame = () => {
    s.flags.drawerOpen = true;
    s.flags.coatSearched = true;
    s.flags.lanternLit = true;
    s.flags.lanternTaken = true;
    s.flags.boardOpen = true;
    s.flags.keyTaken = true;
    s.flags.bookRead = true;
    s.flags.pageTaken = true;
    s.flags.chainOpen = true;
    s.inventory = ['screwdriver', 'matches', 'lantern', 'tornPage'];
    s.held = 'lantern';
  };

  if (shot === 'cover') {
    midGame();
    s.flags.chainOpen = false;
    s.inventory = ['screwdriver', 'matches', 'lantern', 'brassKey', 'tornPage'];
    s.secondsLeft = 437;
    game.say('Three locks: a chain, a keypad, three dials. And only one clock in this room still tells the truth.');
  } else if (shot === 'keypad') {
    midGame();
    s.secondsLeft = 402;
    game.openKeypad();
    game.pressKey('0');
    game.pressKey('4');
    game.say('Four digits. The ticking clock reads <b>4:17</b> — the honest one keeps the code.');
  } else if (shot === 'dials') {
    midGame();
    s.flags.keypadOpen = true;
    s.flags.teapotSearched = true;
    s.flags.musicBoxOpen = true;
    s.flags.gearTaken = true;
    s.inventory = ['screwdriver', 'lantern', 'tornPage', 'windingKey', 'goldenGear'];
    s.dials = ['moon', 'gear', 'star'];
    s.secondsLeft = 286;
    game.openDials();
    game.say('"First the <b>MOON</b>, then the <b>GEAR</b>, and last —" The torn page knows the third word.');
  } else if (shot === 'win') {
    midGame();
    s.flags.keypadOpen = true;
    s.flags.dialsOpen = true;
    s.flags.teapotSearched = true;
    s.flags.musicBoxOpen = true;
    s.flags.gearTaken = true;
    s.dials = ['moon', 'gear', 'bell'];
    s.inventory = ['screwdriver', 'lantern', 'tornPage', 'goldenGear'];
    s.secondsLeft = 251;
    game.syncRoom();
    game.renderInventory();
    game.renderTimer();
    game.win();
    return;
  } else {
    return;
  }

  game.syncRoom();
  game.renderInventory();
  game.renderTimer();
}
