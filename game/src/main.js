// main.js — wiring: the timer, the cursor, the inventory, the three locks.
// Clicking examines; holding an item and clicking uses it. Every action
// answers at once with a sound, a changed room, and a line of text.

import { buildRoom, symbolSvg, itemIcon, lockIcon } from './scene.js';
import { ITEMS, freshState, locksOpen, allLocksOpen } from './state.js';
import {
  KEYPAD_CODE, WRONG_CODE_PENALTY, HINT_STALL_SECONDS,
  nextHint, dialsSolved, nextSymbol,
} from './puzzles.js';
import { initAudio, setMuted, sounds } from './audio.js';
import { applyShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const roomEl = $('room');
roomEl.innerHTML = buildRoom();

let state = freshState();
let timerId = null;
let soundOn = true;

function say(html) { $('message').innerHTML = html; }

function progress() { state.lastProgressAt = state.elapsed; }

function give(item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  renderInventory();
  sounds.pickup();
}

function take(item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.held === item) state.held = null;
  renderInventory();
}

function has(item) { return state.inventory.includes(item); }

function renderInventory() {
  const box = $('inventory');
  if (!state.inventory.length) {
    box.innerHTML = '<span class="inv-empty">EMPTY HANDS</span>';
    return;
  }
  box.innerHTML = state.inventory.map((item, i) =>
    `<button type="button" class="inv-slot${state.held === item ? ' held' : ''}" data-item="${item}"
       title="${ITEMS[item].name} — click to hold, key ${i + 1}">${itemIcon(item)}<span>${ITEMS[item].name}</span></button>`,
  ).join('');
  box.querySelectorAll('.inv-slot').forEach((el) => {
    el.addEventListener('click', () => holdItem(el.dataset.item));
  });
}

function holdItem(item) {
  initAudio();
  if (state.phase !== 'playing') return;
  if (state.held === item) {
    state.held = null;
    say(`You put the <b>${ITEMS[item].name.toLowerCase()}</b> away.`);
  } else {
    state.held = item;
    sounds.click();
    say(`<b>${ITEMS[item].name}</b> in hand. ${ITEMS[item].examine}`);
  }
  renderInventory();
}

function renderLocks() {
  const f = state.flags;
  const chips = [
    ['lock-chain', f.chainOpen, 'Chain'],
    ['lock-keypad', f.keypadOpen, 'Keypad'],
    ['lock-dials', f.dialsOpen, 'Dials'],
  ];
  for (const [id, open, label] of chips) {
    const el = $(id);
    el.className = `lock-chip${open ? ' open' : ''}`;
    el.innerHTML = `${lockIcon(open)} ${label}${open ? ' open' : ''}`;
  }
}

function fmt(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function renderTimer() {
  const el = $('hud-timer');
  el.textContent = fmt(state.secondsLeft);
  el.classList.toggle('low', state.secondsLeft <= 60 && state.phase === 'playing');
}

function setOpacity(id, value) {
  const el = document.getElementById(id);
  if (el) el.setAttribute('opacity', String(value));
}

function syncRoom() {
  const f = state.flags;
  setOpacity('chain', f.chainOpen ? 0 : 1);
  setOpacity('lantern-flame', f.lanternLit ? 1 : 0);
  setOpacity('lantern-halo', f.lanternLit ? 1 : 0);
  setOpacity('lantern', f.lanternTaken ? 0 : 1);
  setOpacity('dark-shelf-shadow', f.lanternTaken ? 0.18 : 0.82);
  setOpacity('torn-page-glint', f.lanternTaken && !f.pageTaken ? 1 : 0);
  setOpacity('key-under-board', f.boardOpen && !f.keyTaken ? 1 : 0);
  setOpacity('musicbox-gear', f.musicBoxOpen && !f.gearTaken ? 1 : 0);
  setOpacity('drawer-contents', f.drawerOpen ? 1 : 0);
  const drawer = document.getElementById('drawer');
  if (drawer) drawer.setAttribute('transform', f.drawerOpen ? 'translate(0 14)' : '');
  const board = document.getElementById('floorboard');
  if (board) {
    board.setAttribute('transform', f.boardOpen ? 'rotate(-24 806 622) translate(-6 -10)' : '');
  }
  const lid = document.getElementById('musicbox-lid');
  if (lid) lid.setAttribute('transform', f.musicBoxOpen ? 'rotate(-38 636 286)' : '');
  const light = document.getElementById('keypad-light');
  if (light) light.setAttribute('fill', f.keypadOpen ? '#57e389' : '#e0574a');
  state.dials.forEach((symbol, i) => {
    const el = document.getElementById(`door-dial-${i}`);
    if (el) {
      el.innerHTML = symbolSvg(symbol).replace(/<\/?svg[^>]*>/g, '');
    }
  });
  renderLocks();
}

function unlock(which, message) {
  state.flags[which] = true;
  progress();
  syncRoom();
  sounds.unlock();
  const left = 3 - locksOpen(state);
  say(left === 0
    ? `${message} <b>Every lock is open.</b> The door is yours — pull!`
    : `${message} <b>${left} lock${left === 1 ? '' : 's'} to go.</b>`);
}

// ---------- the room answers ----------

const ACTIONS = {
  window() {
    say('Rain on the glass, rooftops below, a moon cut in half. '
      + 'The latch is painted shut — Vane never meant this way out.');
  },
  coat() {
    if (state.flags.coatSearched) { say('The coat pockets are empty now. It still smells of pipe smoke and machine oil.'); return; }
    state.flags.coatSearched = true;
    progress();
    give('matches');
    say('In the coat pocket: a <b>box of matches</b>. Taken.');
  },
  bookshelf() {
    if (!state.flags.bookRead) {
      state.flags.bookRead = true;
      progress();
      sounds.click();
      say('One book is newer than the rest: <i>"The Door That Remembers."</i> Inside, in Vane\'s hand: '
        + '"First the <b>MOON</b>, then the <b>GEAR</b>, and last —" The page is torn out.');
    } else {
      say('"First the <b>MOON</b>, then the <b>GEAR</b>, and last —" The torn page holds the third word.');
    }
  },
  'dark-shelf'() {
    if (state.flags.pageTaken) { say('Dust, cobwebs, and the shape of where the page lay.'); return; }
    if (!state.flags.lanternTaken) {
      say('The bottom shelf is a pool of darkness. Your fingers find dust and something papery — '
        + 'but you cannot read in the dark. <b>Bring light.</b>');
      return;
    }
    state.flags.pageTaken = true;
    progress();
    give('tornPage');
    say('By lantern light: the <b>torn page</b>. "…and last, the <b>BELL</b>, for the hour he comes home."');
    syncRoom();
  },
  'clock-ticking'() {
    sounds.tick();
    say('The big clock still ticks — pendulum swinging, second hand marching. '
      + 'It reads <b>4:17</b>. In a room of stopped time, the honest clock stands out.');
  },
  'clock-stopped'() {
    say('Two clocks, stopped at 11:58 and 2:03. Vane let them die. '
      + 'Only one clock in this room still tells the truth.');
  },
  gears() {
    say('Gears turn slowly on the wall, driving nothing but habit. '
      + 'One is engraved with a moon, one with a bell. Decoration — or a reminder.');
  },
  painting() {
    say('Elias Vane, monocle and all, watching you work. Behind the frame: only wall. '
      + 'He was never one for the obvious hiding place.');
  },
  lantern() {
    if (state.flags.lanternTaken) return;
    if (!state.flags.lanternLit) {
      if (state.held === 'matches' || has('matches')) {
        state.flags.lanternLit = true;
        progress();
        sounds.matchStrike();
        syncRoom();
        say('The match flares; the wick catches. The <b>lantern is lit</b>. Click it again to carry it.');
      } else {
        say('A cold oil lantern, full and ready. It wants a flame.');
      }
      return;
    }
    state.flags.lanternTaken = true;
    progress();
    give('lantern');
    say('You take the <b>lit lantern</b>. Its light pushes the corners back.');
    syncRoom();
  },
  papers() {
    say('Vane\'s note, in a careful hand: <i>"Three locks, three lessons. '
      + 'What creaks, what ticks, what is read by lamplight. Ten minutes."</i>');
  },
  drawer() {
    if (!state.flags.drawerOpen) {
      state.flags.drawerOpen = true;
      progress();
      sounds.drawer();
      syncRoom();
      give('screwdriver');
      say('The drawer slides open: a <b>screwdriver</b>, and nothing else. Taken.');
    } else {
      say('The drawer is empty. Vane kept exactly one tool here, on purpose.');
    }
  },
  musicbox() {
    if (state.flags.musicBoxOpen) {
      if (!state.flags.gearTaken) {
        state.flags.gearTaken = true;
        progress();
        give('goldenGear');
        say('Inside the music box, on velvet: a <b>golden gear</b>. Taken — carefully.');
        syncRoom();
      } else {
        say('The music box plays its waltz to the empty velvet.');
        sounds.musicBox();
      }
      return;
    }
    if (state.held === 'windingKey' || has('windingKey')) {
      state.flags.musicBoxOpen = true;
      progress();
      sounds.musicBox();
      syncRoom();
      say('The winding key turns; the lid sighs open and a waltz spills out. '
        + 'Something <b>golden</b> glints inside. Click the box again.');
    } else {
      say('A music box, locked by its own spring. The winding socket on its side is empty. '
        + 'Its key is somewhere warm, perhaps.');
    }
  },
  teapot() {
    if (state.flags.teapotSearched) { say('The teapot steams on, empty of secrets. The tea, sadly, is real.'); return; }
    state.flags.teapotSearched = true;
    progress();
    give('windingKey');
    say('Under the teapot lid, where no tea should be: a <b>winding key</b>. Taken.');
  },
  stove() {
    say('The iron stove ticks as it cools. Behind its grate, embers breathe. '
      + 'Nothing here but warmth — which, in this room, is its own clue.');
  },
  cat() {
    state.flags.catPetted += 1;
    sounds.purr();
    const lines = [
      'The cat purrs without waking. A professional.',
      'One ear rotates toward you. Approval, of a kind.',
      'The cat opens one eye, judges your progress, and sleeps on.',
    ];
    say(lines[Math.min(state.flags.catPetted - 1, lines.length - 1)]);
  },
  floorboard() {
    if (state.flags.boardOpen) {
      if (!state.flags.keyTaken) {
        state.flags.keyTaken = true;
        progress();
        give('brassKey');
        say('You lift out the <b>brass key</b>. Heavy, honest, and exactly padlock-shaped.');
        syncRoom();
      } else {
        say('The hollow under the board is empty now.');
      }
      return;
    }
    if (state.held === 'screwdriver' || has('screwdriver')) {
      state.flags.boardOpen = true;
      progress();
      sounds.creak();
      syncRoom();
      say('Four screws, one creak — the board lifts. In the hollow beneath: a <b>brass key</b>. Click it.');
    } else {
      say('One floorboard sits proud of the rest and creaks under your weight. '
        + 'Screwed down tight. Fingers will not do; a <b>tool</b> might.');
    }
  },
  armchair() {
    say('A deep armchair, a cushion embroidered with a gear. '
      + 'Vane read here, facing the door he built. No key under the cushion — he was subtler than that.');
  },
  chain() {
    if (state.flags.chainOpen) { say('The chain lies in a heap, its lesson learned.'); return; }
    if (state.held === 'brassKey' || has('brassKey')) {
      sounds.chainFall();
      take('brassKey');
      unlock('chainOpen', 'The brass key turns with a deep, satisfied clunk. The chain crashes down.');
    } else {
      say('A heavy chain and a brass padlock. The keyhole is large and old-fashioned. '
        + 'Somewhere, a <b>brass key</b> is hiding where things creak.');
    }
  },
  keypad() {
    if (state.flags.keypadOpen) { say('The keypad light glows green. The bolt is drawn.'); return; }
    openKeypad();
  },
  dials() {
    if (state.flags.dialsOpen) { say('Moon, gear, bell. The dials sit quiet and correct.'); return; }
    openDials();
  },
  door() {
    if (allLocksOpen(state)) { win(); return; }
    const left = 3 - locksOpen(state);
    sounds.creak();
    say(`The door does not move. <b>${left} lock${left === 1 ? '' : 's'}</b> still hold${left === 1 ? 's' : ''} it: `
      + `${[!state.flags.chainOpen && 'the chain', !state.flags.keypadOpen && 'the keypad', !state.flags.dialsOpen && 'the dials']
        .filter(Boolean).join(', ')}.`);
  },
};

function onHotspot(id) {
  initAudio();
  if (state.phase !== 'playing') return;
  const action = ACTIONS[id];
  if (action) action();
}

// ---------- keypad & dials ----------

function renderKeypad() {
  const shown = state.keypadEntry.padEnd(4, '_').split('').join(' ');
  $('keypad-display').textContent = shown;
}

function openKeypad() {
  state.keypadEntry = '';
  renderKeypad();
  $('overlay-keypad').hidden = false;
  sounds.click();
}

function pressKey(digit) {
  initAudio();
  if (digit === 'C') {
    state.keypadEntry = '';
    sounds.click();
  } else if (digit === '⌫') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    sounds.click();
  } else if (state.keypadEntry.length < 4) {
    state.keypadEntry += digit;
    sounds.keyBeep();
  }
  renderKeypad();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      $('overlay-keypad').hidden = true;
      unlock('keypadOpen', 'Four digits, one green light — the bolt slides back.');
    } else {
      state.flags.wrongCodes += 1;
      state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_CODE_PENALTY);
      state.keypadEntry = '';
      sounds.buzz();
      const panel = document.querySelector('.keypad-panel');
      panel.classList.remove('shake');
      void panel.offsetWidth;
      panel.classList.add('shake');
      renderKeypad();
      renderTimer();
      say(`Wrong code. The keypad buzzes and the clock steals <b>${WRONG_CODE_PENALTY} seconds</b>. `
        + 'The honest clock knows the digits.');
      if (state.secondsLeft <= 0) lose();
    }
  }
}

function buildKeypad() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  $('keypad-keys').innerHTML = keys
    .map((k) => `<button type="button" data-key="${k}">${k}</button>`).join('');
  $('keypad-keys').querySelectorAll('button').forEach((el) => {
    el.addEventListener('click', () => pressKey(el.dataset.key));
  });
}

function renderDials() {
  $('dial-row').innerHTML = state.dials.map((symbol, i) =>
    `<div><button type="button" class="dial" data-dial="${i}" aria-label="Dial ${i + 1}, showing ${symbol}. Click to turn.">`
    + `${symbolSvg(symbol)}</button><div class="dial-label">${symbol.toUpperCase()}</div></div>`,
  ).join('');
  $('dial-row').querySelectorAll('.dial').forEach((el) => {
    el.addEventListener('click', () => turnDial(Number(el.dataset.dial)));
  });
}

function openDials() {
  renderDials();
  $('overlay-dials').hidden = false;
  sounds.click();
}

function turnDial(i) {
  initAudio();
  state.dials[i] = nextSymbol(state.dials[i]);
  sounds.dialTurn();
  renderDials();
  syncRoom();
  if (dialsSolved(state.dials)) {
    $('overlay-dials').hidden = true;
    unlock('dialsOpen', 'Moon, gear, bell — deep inside the door, tumblers fall like dominoes.');
  }
}

// ---------- endings ----------

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

function win() {
  state.phase = 'won';
  stopTimer();
  sounds.doorOpen();
  setTimeout(() => sounds.win(), 500);
  setOpacity('door-light', 1);
  const door = document.getElementById('door');
  if (door) door.setAttribute('transform', 'translate(-118 0) skewY(2.4)');
  const gear = has('goldenGear');
  const left = fmt(state.secondsLeft);
  $('end-kicker').textContent = 'THE DOOR OPENS';
  $('end-title').textContent = gear ? 'Out — with the golden gear' : 'You escape';
  $('end-text').innerHTML = gear
    ? 'Morning air, wet rooftops, and a gear of solid gold in your pocket. '
      + 'Behind you, the cat stretches, unimpressed. Vane\'s note had a postscript after all: '
      + '<i>"For whoever listens."</i>'
    : 'Morning air and wet rooftops. Behind you, the room settles back into ticking. '
      + 'Somewhere in it, a music box still holds its secret — another night, perhaps.';
  $('end-stats').textContent =
    `Escaped with ${left} to spare · hints used ${state.hintsUsed} · wrong codes ${state.flags.wrongCodes}`;
  setTimeout(() => { $('overlay-end').hidden = false; }, 900);
  say('<b>The door swings open.</b>');
}

function lose() {
  if (state.phase !== 'playing') return;
  state.phase = 'lost';
  state.secondsLeft = 0;
  stopTimer();
  renderTimer();
  sounds.lose();
  $('overlay-keypad').hidden = true;
  $('overlay-dials').hidden = true;
  $('end-kicker').textContent = 'TEN MINUTES, GONE';
  $('end-title').textContent = 'The room keeps you';
  $('end-text').innerHTML = 'The bulb dims. The ticking slows, then stops — every clock in the room '
    + 'now agrees with the others. The cat opens both eyes, and makes room for you on the rug.';
  $('end-stats').textContent =
    `Locks opened ${locksOpen(state)} of 3 · hints used ${state.hintsUsed} · wrong codes ${state.flags.wrongCodes}`;
  $('overlay-end').hidden = false;
  say('<b>Time.</b> The room keeps you.');
}

// ---------- flow ----------

function tick() {
  if (state.phase !== 'playing') return;
  state.elapsed += 1;
  state.secondsLeft -= 1;
  renderTimer();
  const stalled = state.elapsed - state.lastProgressAt >= HINT_STALL_SECONDS;
  $('btn-hint').disabled = !stalled;
  if (state.secondsLeft <= 30 && state.secondsLeft > 0) sounds.tick();
  if (state.secondsLeft <= 0) lose();
}

function start() {
  state = freshState();
  state.phase = 'playing';
  $('overlay-title').hidden = true;
  $('overlay-end').hidden = true;
  $('overlay-keypad').hidden = true;
  $('overlay-dials').hidden = true;
  const door = document.getElementById('door');
  if (door) door.removeAttribute('transform');
  setOpacity('door-light', 0);
  renderInventory();
  renderTimer();
  syncRoom();
  $('btn-hint').disabled = true;
  say('Ten minutes. Three locks. <b>Click to search the room</b> — the desk, perhaps, to begin.');
  stopTimer();
  timerId = setInterval(tick, 1000);
}

function askHint() {
  if (state.phase !== 'playing' || $('btn-hint').disabled) return;
  state.hintsUsed += 1;
  state.lastProgressAt = state.elapsed;
  $('btn-hint').disabled = true;
  sounds.click();
  say(`<b>A thought, unbidden:</b> ${nextHint(state)}`);
}

// ---------- wiring ----------

roomEl.addEventListener('click', (event) => {
  const spot = event.target.closest('[data-hotspot]');
  if (spot) onHotspot(spot.dataset.hotspot);
});
roomEl.addEventListener('keydown', (event) => {
  const spot = event.target.closest('[data-hotspot]');
  if (spot && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    onHotspot(spot.dataset.hotspot);
  }
});

const tooltip = $('tooltip');
roomEl.addEventListener('pointermove', (event) => {
  const spot = event.target.closest('[data-hotspot]');
  if (!spot || state.phase !== 'playing') { tooltip.hidden = true; return; }
  const wrap = $('room-wrap').getBoundingClientRect();
  tooltip.textContent = spot.getAttribute('aria-label');
  tooltip.style.left = `${event.clientX - wrap.left}px`;
  tooltip.style.top = `${event.clientY - wrap.top}px`;
  tooltip.hidden = false;
});
roomEl.addEventListener('pointerleave', () => { tooltip.hidden = true; });

$('btn-begin').addEventListener('click', () => { initAudio(); sounds.click(); start(); });
$('btn-again').addEventListener('click', () => { initAudio(); start(); });
$('btn-restart').addEventListener('click', () => { initAudio(); start(); });
$('btn-hint').addEventListener('click', askHint);
$('btn-keypad-close').addEventListener('click', () => { $('overlay-keypad').hidden = true; });
$('btn-dials-close').addEventListener('click', () => { $('overlay-dials').hidden = true; });
$('btn-sound').addEventListener('click', () => {
  soundOn = !soundOn;
  setMuted(!soundOn);
  $('btn-sound').textContent = soundOn ? 'Sound: on' : 'Sound: off';
});

document.addEventListener('keydown', (event) => {
  if (state.phase !== 'playing') return;
  if (!$('overlay-keypad').hidden && /^[0-9]$/.test(event.key)) { pressKey(event.key); return; }
  if (event.key === 'Escape') {
    $('overlay-keypad').hidden = true;
    $('overlay-dials').hidden = true;
    state.held = null;
    renderInventory();
  } else if (event.key.toLowerCase() === 'h') {
    askHint();
  } else if (/^[1-7]$/.test(event.key)) {
    const item = state.inventory[Number(event.key) - 1];
    if (item) holdItem(item);
  }
});

buildKeypad();
renderInventory();
renderTimer();
syncRoom();

// Screenshot states (?shot=cover|keypad|dials|win) pose the room for the
// entry's screenshots; normal play never passes through here.
applyShot({
  state: () => state,
  setState: (next) => { state = next; },
  start, syncRoom, renderInventory, renderTimer, say, openKeypad, openDials, win,
  pressKey, turnDial, stopTimer,
});

// A small handle for the headless QA playthrough (?test=win|lose).
window.__escapeRoom = {
  get state() { return state; },
  start, onHotspot, pressKey, turnDial, holdItem,
};
