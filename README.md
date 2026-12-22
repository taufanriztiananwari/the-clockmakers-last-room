# The Clockmaker's Last Room

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/taufanriztiananwari/the-clockmakers-last-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/taufanriztiananwari/the-clockmakers-last-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room in a single frame, built for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

You wake on the floor of clockmaker Elias Vane's workshop. The door is held by
his three locks — a chain and padlock, a four-digit keypad, and three symbol
dials — and a note on the desk gives you ten minutes before the room keeps you.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

The game is fully offline: no network requests, no storage, no build step.
Click to examine and search; click an inventory item to hold it, then click
where to use it. Keys `1`–`7` hold items, `H` asks for a hint once the room
has stalled for 40 seconds, `Esc` puts things down and closes panels.

## The three locks

- **The chain** — a desk drawer, a creaking floorboard, and the brass key
  hidden where things creak.
- **The keypad** — three clocks on the wall, but only one still ticks. The
  honest clock keeps the code. A wrong code costs 15 seconds.
- **The dials** — a book about the door, torn at the crucial word; matches, a
  lit lantern, and the dark bottom shelf hold the missing page.

A bonus chain (teapot → winding key → music box) hides a golden gear and a
second, richer escape ending. Let the timer run out and the room keeps you.

## Layout

- `game/` — the playable game: `index.html` plus ES modules in `game/src/`
  (`scene.js` the hand-drawn SVG room, `puzzles.js` the clue chains,
  `state.js`, `audio.js` synthesized WebAudio sound, `main.js` the wiring,
  `shots.js` screenshot poses). All art and sound are original and generated
  in code; there are no asset files.
- `screenshots/` — four real renders of the game.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`
  (the kit's library, unchanged).
- `qa.mjs` — headless QA playthrough (35 checks: both endings, wrong-code
  penalty, stalled-room hint, every hotspot, zero console errors, zero
  external requests). `take-shots.mjs` recaptures the screenshots.

## License

MIT — see [LICENSE](LICENSE).
