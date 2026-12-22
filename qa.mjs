// qa.mjs — headless QA playthrough of The Clockmaker's Last Room.
// Drives the real game in Chromium with real clicks: the full winning
// chain, a wrong keypad code, the stalled-room hint, and the losing
// timer. Counts console errors and network requests as it goes.
// Usage: serve game/ on :8931, then `node qa.mjs`.

import { createRequire } from 'node:module';
const require = createRequire('/tmp/shottool2/');
const { chromium } = require('playwright-core');

const BASE = 'http://localhost:8931/index.html';
const results = [];
let consoleErrors = 0;
let pageErrors = 0;
let externalRequests = 0;

function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch({
  executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
page.on('console', (msg) => { if (msg.type() === 'error') { consoleErrors += 1; console.log('console error:', msg.text()); } });
page.on('pageerror', (err) => { pageErrors += 1; console.log('page error:', err.message); });
page.on('request', (req) => {
  if (!req.url().startsWith('http://localhost:8931/') && !req.url().startsWith('data:')) {
    externalRequests += 1;
    console.log('external request:', req.url());
  }
});

const state = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__escapeRoom.state)));
const clickSpot = (id) => page.click(`[data-hotspot="${id}"] .hit`, { force: true });
const message = () => page.textContent('#message');

// --- title -> begin ---
await page.goto(BASE, { waitUntil: 'load' });
check('title screen shows', await page.isVisible('#overlay-title'));
await page.click('#btn-begin');
let s = await state();
check('game starts at 10:00', s.phase === 'playing' && s.secondsLeft >= 599, `secondsLeft=${s.secondsLeft}`);
check('inventory starts empty', s.inventory.length === 0);

// --- timer runs ---
await page.waitForTimeout(2200);
s = await state();
check('timer counts down', s.secondsLeft <= 598, `secondsLeft=${s.secondsLeft}`);

// --- hint only after a stall ---
check('hint disabled before stall', await page.isDisabled('#btn-hint'));
await page.evaluate(() => {
  const st = window.__escapeRoom.state;
  st.elapsed = st.lastProgressAt + 41;
});
await page.waitForTimeout(1200);
check('hint enabled after 40s stall', await page.isEnabled('#btn-hint'));
await page.click('#btn-hint');
check('hint points at first step', (await message()).includes('desk'), await message());

// --- chain 1: drawer -> screwdriver -> floorboard -> brass key -> padlock ---
await clickSpot('drawer');
s = await state();
check('drawer gives screwdriver', s.inventory.includes('screwdriver'));
await clickSpot('floorboard');
s = await state();
check('floorboard opens with screwdriver held in inventory', s.flags.boardOpen === true);
await clickSpot('floorboard');
s = await state();
check('brass key taken', s.inventory.includes('brassKey'));
await clickSpot('chain');
s = await state();
check('chain padlock opens, key consumed', s.flags.chainOpen === true && !s.inventory.includes('brassKey'));

// --- chain 2: clocks -> keypad, wrong code first ---
await clickSpot('clock-ticking');
check('ticking clock shows 4:17', (await message()).includes('4:17'));
await clickSpot('keypad');
check('keypad panel opens', await page.isVisible('#overlay-keypad'));
const before = (await state()).secondsLeft;
for (const k of ['1', '2', '3', '4']) await page.click(`#keypad-keys [data-key="${k}"]`);
s = await state();
check('wrong code costs 15s', before - s.secondsLeft >= 15 && s.flags.wrongCodes === 1,
  `lost ${before - s.secondsLeft}s`);
for (const k of ['0', '4', '1', '7']) await page.click(`#keypad-keys [data-key="${k}"]`);
s = await state();
check('code 0417 opens keypad bolt', s.flags.keypadOpen === true);

// --- chain 3: book, coat, lantern, dark shelf, page ---
await clickSpot('bookshelf');
check('book gives MOON, GEAR', (await message()).includes('MOON'));
await clickSpot('dark-shelf');
s = await state();
check('dark shelf refuses without light', s.flags.pageTaken === false);
await clickSpot('coat');
s = await state();
check('coat gives matches', s.inventory.includes('matches'));
await clickSpot('lantern');
s = await state();
check('matches light the lantern', s.flags.lanternLit === true);
await clickSpot('lantern');
s = await state();
check('lit lantern carried', s.inventory.includes('lantern'));
await clickSpot('dark-shelf');
s = await state();
check('torn page taken by lantern light', s.inventory.includes('tornPage'));

// --- bonus: teapot -> winding key -> music box -> golden gear ---
await clickSpot('teapot');
s = await state();
check('teapot hides winding key', s.inventory.includes('windingKey'));
await clickSpot('musicbox');
s = await state();
check('music box opens', s.flags.musicBoxOpen === true);
await clickSpot('musicbox');
s = await state();
check('golden gear taken', s.inventory.includes('goldenGear'));

// --- dials: moon, gear, bell (from sun/star/key) ---
await clickSpot('dials');
check('dials panel opens', await page.isVisible('#overlay-dials'));
// sun->moon:1, star->sun->moon->gear:3, key->star->sun->moon->gear->bell:5
for (let i = 0; i < 1; i += 1) await page.click('[data-dial="0"]');
for (let i = 0; i < 3; i += 1) await page.click('[data-dial="1"]');
for (let i = 0; i < 5; i += 1) await page.click('[data-dial="2"]');
s = await state();
check('dials moon/gear/bell open third lock', s.flags.dialsOpen === true,
  `dials=${s.dials.join('/')}`);

// --- door -> win ending with gear (click the door's top panel,
// clear of the dials and chain hotspots, as a player would) ---
await page.click('[data-hotspot="door"] .hit', { force: true, position: { x: 90, y: 34 } });
s = await state();
check('door opens: WIN', s.phase === 'won');
await page.waitForTimeout(1200);
check('win panel shows golden-gear ending',
  (await page.textContent('#end-title')).includes('golden gear'));

// --- restart, then lose on time ---
await page.click('#btn-again');
s = await state();
check('play again resets room', s.phase === 'playing' && s.inventory.length === 0 && !s.flags.chainOpen);
await page.evaluate(() => { window.__escapeRoom.state.secondsLeft = 2; });
await page.waitForTimeout(2600);
s = await state();
check('timer expiry: LOSE', s.phase === 'lost');
check('lose panel shows', (await page.textContent('#end-title')).includes('keeps you'));

// --- soft-lock sweep: every hotspot answers, none throws ---
await page.click('#btn-again');
const spots = await page.$$eval('[data-hotspot]', (els) => els.map((e) => e.dataset.hotspot));
let answered = 0;
for (const id of spots) {
  await clickSpot(id);
  await page.keyboard.press('Escape');
  const text = await message();
  if (text && text.trim().length > 3) answered += 1;
}
check(`all ${spots.length} hotspots answer`, answered === spots.length, `${answered}/${spots.length}`);

check('zero console errors', consoleErrors === 0, `${consoleErrors}`);
check('zero page errors', pageErrors === 0, `${pageErrors}`);
check('zero external requests', externalRequests === 0, `${externalRequests}`);

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\nQA: ${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
