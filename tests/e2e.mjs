// End-to-end check with Playwright.
// Usage: node tests/e2e.mjs [url] [--browser=chromium|webkit] [--only=desktop,ipad,phone]
// Takes screenshots of every station at desktop, iPad and phone sizes,
// plays the panel game and the team game, fills the story, and collects
// console errors and FPS.
import { chromium, webkit } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--')) || 'http://localhost:4173/';
const bName = (args.find((a) => a.startsWith('--browser=')) || '--browser=chromium').split('=')[1];
const only = (args.find((a) => a.startsWith('--only=')) || '').split('=')[1];
const outDir = path.resolve('tests/screens', bName + (url.startsWith('file:') ? '-single' : ''));
fs.mkdirSync(outDir, { recursive: true });

const SIZES = [
  { id: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false },
  { id: 'ipad', viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, hasTouch: true, isMobile: bName !== 'webkit' ? false : undefined,
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
  { id: 'phone', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: bName !== 'webkit' ? true : undefined,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
].filter((s) => !only || only.split(',').includes(s.id));

const launch = bName === 'webkit'
  ? () => webkit.launch()
  : () => chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

const report = { url, browser: bName, sizes: {} };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(size) {
  const browser = await launch();
  const ctxOpts = { viewport: size.viewport, deviceScaleFactor: size.deviceScaleFactor, hasTouch: size.hasTouch };
  if (size.isMobile !== undefined) ctxOpts.isMobile = size.isMobile;
  if (size.userAgent) ctxOpts.userAgent = size.userAgent;
  const context = await browser.newContext(ctxOpts);
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(new URL(url).origin) && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith('file:')) external.push(u); });

  const shot = async (name, delay = 900) => { await wait(delay); await page.screenshot({ path: path.join(outDir, `${size.id}-${name}.png`) }); };
  const js = (fn, arg) => page.evaluate(fn, arg);

  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__app && window.__app.world, null, { timeout: 60000 });
  await wait(2500);
  // Onboarding (My Choices)
  await shot('00-choices-name', 400);
  await page.fill('.modal input.field', 'Rakan');
  await page.click('.nav-btn:not(.ghost)');
  await page.fill('.modal input.field.big', 'Star Park');
  await shot('01-choices-park', 300);
  await page.click('.nav-btn:not(.ghost)');
  await page.click('.swatch-btn >> nth=1');
  await shot('02-choices-color', 500);
  await page.click('.nav-btn:not(.ghost)');
  await page.click('.swatch-btn >> nth=2');
  await page.click('.nav-btn:not(.ghost)');
  await page.click('.swatch-btn >> nth=0');
  await shot('03-choices-tiles', 300);
  await page.click('.nav-btn:not(.ghost)');
  await wait(2600);
  await shot('04-home', 600);

  // FPS after idle
  await wait(3000);
  const fps = await js(() => Math.round(window.__app.world.fps));
  const quality = await js(() => window.__app.world.quality.level);

  // hotspots must be on screen and tappable
  const hot = await js(() => [...document.querySelectorAll('.hotspot')].map((b) => { const r = b.getBoundingClientRect(); return { label: b.getAttribute('aria-label'), x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), w: Math.round(r.width) }; }));

  // Math station
  await page.click('.hotspot[aria-label="Math"]');
  await shot('10-math-d1', 2200);
  for (const t of ['d2', 'turn', 'split', 'build', 'together']) {
    await page.click(`.tab[data-id="${t}"]`);
    await shot(`1${['d2', 'turn', 'split', 'build', 'together'].indexOf(t) + 1}-math-${t}`, t === 'turn' ? 2600 : 1600);
  }
  // build game: reach 3 x 8
  await page.click('.tab[data-id="build"]');
  await wait(500);
  const plus = page.locator('.step-btn[aria-label="More Rows"]');
  await plus.click();
  for (let i = 0; i < 3; i++) await page.click('.step-btn[aria-label="More In each row"]');
  const eqText = await page.textContent('.eq.big');
  await shot('16-math-build-24', 1200);
  await page.click('.sheet-head button[aria-label="Close"]');
  await wait(700);

  // Science
  await page.click('.dock-btn[data-id="science"]');
  await shot('20-science-cycle', 2200);
  await page.click('.tab[data-id="needs"]');
  await shot('21-science-needs', 1200);
  await page.click('.tab[data-id="game"]');
  await shot('22-science-game', 1500);
  // play 4 turns -> grow
  const turns = [];
  for (let k = 0; k < 4; k++) {
    await page.click('.big-action:has-text("Spin the wheel")');
    await page.waitForSelector('.big-action:has-text("I said it!")', { timeout: 10000 });
    if (k === 0) await shot('23-science-said', 200);
    turns.push(await page.textContent('.turn-text'));
    await page.click('.big-action:has-text("I said it!")');
    await page.click('.need-card:not(.has) >> nth=0');
  }
  await shot('24-science-grow', 500);
  const growText = await page.textContent('.grow-text');
  await page.click('.sheet-head button[aria-label="Close"]');
  await wait(700);

  // Technology: play the panel game to the garden
  await page.click('.dock-btn[data-id="tech"]');
  await shot('30-tech-play', 2000);
  await page.click('.panel-btn.green');
  await wait(1200);
  await page.click('.panel-btn.yellow');
  await wait(400);
  const clue1 = await page.textContent('.clue-text');
  await shot('31-tech-clue', 300);
  // tap the wrong tile in 3D is hard to target; use the game API for wrong + right taps
  const wrong = await js(async () => { await window.__app.app.game.tapTile(9); return window.__app.app.game.msg.text; });
  for (let i = 0; i < 23; i++) await js(() => window.__app.app.game.hop());
  await wait(4200);
  const won = await js(() => ({ state: window.__app.app.game.state, current: window.__app.app.game.current }));
  await shot('32-tech-win', 600);
  await page.click('.panel-btn.red');
  await wait(600);
  const afterReset = await js(() => ({ state: window.__app.app.game.state, current: window.__app.app.game.current }));
  await page.click('.tab[data-id="test"]');
  const testEmpty = await js(() => [...document.querySelectorAll('.sheet-body .field')].every((f) => f.value === ''));
  await shot('33-tech-test', 1000);
  await page.click('.tab[data-id="check"]');
  await page.click('.check-item >> nth=0');
  await shot('34-tech-check', 800);
  await page.click('.sheet-head button[aria-label="Close"]');
  await wait(700);

  // English
  await page.click('.dock-btn[data-id="english"]');
  await shot('40-english-plan', 2000);
  await page.click('.plan-card >> nth=0 >> .word >> nth=0');
  await page.click('.tab[data-id="begin"]');
  await page.click('.sentence-box .pill-btn:has-text("Use the frame")');
  await page.click('.word-bank >> nth=1 >> .word >> nth=0');
  await page.click('.word-bank >> nth=2 >> .word >> nth=0');
  await page.click('.word-bank >> nth=3 >> .word >> nth=0');
  await shot('41-english-begin', 900);
  await page.click('.tab[data-id="middle"]');
  const boxes = page.locator('.sentence-box textarea');
  await boxes.nth(0).fill('First, I hopped on 24 tiles.');
  await boxes.nth(1).fill('next, I saw butterflies');
  await boxes.nth(2).fill('Then, I spun the wheel.');
  await shot('42-english-middle', 900);
  await page.click('.tab[data-id="end"]');
  await page.locator('.sentence-box textarea').fill('I felt happy because it was fun, and I want to go back because I want to play again.');
  await page.click('.tab[data-id="check"]');
  await shot('43-english-check-hints', 1000);
  const hints1 = await js(() => [...document.querySelectorAll('.check')].map((c) => (c.classList.contains('ok') ? 'OK ' : 'HINT ') + c.textContent));
  // fix sentence 3 and re-check
  await page.click('.tab[data-id="middle"]');
  await page.locator('.sentence-box textarea').nth(1).fill('Next, I saw butterflies.');
  await page.click('.tab[data-id="check"]');
  await shot('44-english-check-ok', 1000);
  const hints2 = await js(() => [...document.querySelectorAll('.check')].map((c) => (c.classList.contains('ok') ? 'OK ' : 'HINT ') + c.textContent));
  await page.click('.big-action:has-text("Save my story")');
  const saved = await js(() => !!JSON.parse(localStorage.getItem('mfp.v1.story') || '{}').saved);
  await page.click('.sheet-head button[aria-label="Close"]');
  await wait(700);

  // Arabic hints
  await page.click('.topbar .ar-btn');
  await page.click('.dock-btn[data-id="science"]');
  await shot('50-arabic-science', 2000);
  await page.click('.sheet-head button[aria-label="Close"]');
  await page.click('.topbar .ar-btn');
  await wait(600);

  // Words
  await page.click('.dock-btn[data-id="words"]');
  await shot('60-words', 900);
  const vocabCount = await js(() => document.querySelectorAll('.vocab').length);
  await page.click('.modal-head button[aria-label="Close"]');
  await wait(500);

  // Present mode: 6 stops
  await page.click('.dock-btn[data-id="present"]');
  for (let i = 0; i < 6; i++) {
    await shot(`7${i}-present-${i + 1}`, 2000);
    if (i < 5) await page.click('.present .nav-btn:has-text("Next")');
  }
  await page.click('.present .nav-btn:has-text("The end")');
  await wait(800);

  // Settings popover
  await page.click('.tool[aria-label="Settings"]');
  await shot('80-settings', 500);
  await page.mouse.click(5, size.viewport.height / 2);

  // Camera drag (orbit) + reset
  const cx = size.viewport.width / 2, cy = size.viewport.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 160, cy + 20, { steps: 8 }); await page.mouse.up();
  await shot('81-orbit', 800);
  await page.click('.tool[aria-label="Reset camera"]');
  await shot('82-reset-camera', 2000);

  const fpsEnd = await js(() => Math.round(window.__app.world.fps));
  const mathLines = await js(() => window.__app.mathLines);
  report.sizes[size.id] = { errors, external, fps, fpsEnd, quality, hot, eqText, turns, growText, clue1, wrong, won, afterReset, testEmpty, hints1, hints2, saved, vocabCount, mathLines };
  await browser.close();
}

for (const s of SIZES) {
  try { await run(s); } catch (e) { report.sizes[s.id] = { fatal: String(e && e.stack || e) }; console.error(s.id, e); }
}
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
