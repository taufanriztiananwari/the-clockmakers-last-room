# The Clockmaker's Last Room — dossier

## What it is

A complete escape room game in one frame, played with mouse and keyboard in a
desktop browser, fully offline. You wake in clockmaker Elias Vane's workshop.
The door is held by three locks; a note gives you ten minutes. Escape before
the timer ends, or the room keeps you. All art is hand-drawn SVG generated in
code, all sound is synthesized with WebAudio; the game ships no asset files,
makes no network requests, and stores nothing.

## How to play

Click objects to examine and search them (21 hotspots). Found items collect in
the inventory bar; click an item to hold it, then click where to use it —
though the room is forgiving and uses the right held-or-carried item when you
click its target. Keys 1–7 hold items, Esc puts things down and closes
panels. A Hint button stays disabled until you have made no progress for 40
seconds, then points at the first unfinished step. The HUD always shows the
three locks and the countdown; under 60 seconds the timer pulses red, and
the last 30 seconds tick aloud.

## The puzzle chain

1. **Chain and padlock.** The desk drawer holds a screwdriver. One floorboard
   by the rug sits proud and creaks; unscrew it to find a brass key in the
   hollow beneath, then unlock the padlock. The chain falls with a clatter.
2. **Keypad bolt.** Three clocks hang on the wall; two are stopped (11:58,
   2:03) and one still ticks, pendulum swinging, reading 4:17 — the clue
   hidden in plain sight. The code is 0417. A wrong code buzzes, shakes the
   panel, and steals 15 seconds.
3. **Symbol dials.** A book, "The Door That Remembers," reads: "First the
   MOON, then the GEAR, and last —" and the page is torn out. Matches from
   the coat pocket light the desk lantern; carrying it into the dark bottom
   bookshelf reveals the torn page: "…and last, the BELL." Turn the three
   door dials to moon, gear, bell.

A bonus chain rewards curiosity: a winding key hides in the teapot on the
stove; winding the music box on the mantel plays an original synthesized
waltz and reveals a golden gear.

## Endings

- **Escape:** open all three locks and pull the door. Morning light and
  rooftops spill in; the ending card reports time to spare, hints used, and
  wrong codes.
- **Escape with the golden gear:** the richer variant, if you found it.
- **The room keeps you:** the timer reaches zero (wrong codes can hasten it).
  The bulb dims, every clock stops, and the cat makes room for you on the rug.

## Feel and polish

The room is alive: pendulum and ticking second hand, rain on the arched
window, a swaying bulb, drifting dust, stove flames, teapot steam, and a
sleeping cat you can pet (it purrs). Every action answers at once — a sound,
a changed room (drawer slides, board lifts, chain falls, keypad light turns
green, dial symbols update on the door itself), and a line of writing.
Hotspots glow with a name tooltip on hover.

## Structure

`game/src/scene.js` draws the room; `puzzles.js` holds the clue chains, code,
dial order, and hints; `state.js` the room's memory; `audio.js` the synth;
`main.js` the wiring; `shots.js` poses real game states for the screenshots.
Verified headlessly with real clicks: 35/35 QA checks pass, including both
endings, the wrong-code penalty, the stalled-room hint, and zero console
errors or external requests.
