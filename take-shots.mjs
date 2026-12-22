// take-shots.mjs — captures the four entry screenshots from the running
// game (real renders, unedited). Usage: serve game/ on :8931, then
// `node take-shots.mjs`. Poses come from src/shots.js (?shot=...).

import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('/tmp/shottool2/');
const { chromium } = require('playwright-core');

const SHOTS = [
  ['1-cover.jpg', 'cover'],
  ['2-keypad.jpg', 'keypad'],
  ['3-dials.jpg', 'dials'],
  ['4-escape.jpg', 'win'],
];

const browser = await chromium.launch({
  executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1100, height: 720 } });

for (const [name, shot] of SHOTS) {
  await page.goto(`http://localhost:8931/index.html?shot=${shot}`, { waitUntil: 'load' });
  await page.waitForTimeout(shot === 'win' ? 1600 : 900);
  const buf = await page.screenshot({ type: 'jpeg', quality: 86 });
  writeFileSync(new URL(`./screenshots/${name}`, import.meta.url), buf);
  console.log(name, buf.length, 'bytes');
}
await browser.close();
console.log('done');
