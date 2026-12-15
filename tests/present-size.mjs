import { chromium } from 'playwright';
const url = process.argv[2];
const b = await chromium.launch({ channel: 'chrome' });
const out = {};
for (const [name, w, hh, mob] of [['short-wide', 950, 541, false], ['phone', 390, 844, true], ['phone-landscape', 844, 390, true], ['ipad', 820, 1180, true]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: hh }, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob })).newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.click('.dock-btn[data-id="present"]'); await p.waitForTimeout(1800);
  const r = await p.evaluate(() => { const n = document.querySelector('.present .nav-row').getBoundingClientRect(); const c = document.querySelector('.present-card').getBoundingClientRect(); return { navBottom: Math.round(n.bottom), cardTop: Math.round(c.top), cardH: Math.round(c.height), vh: innerHeight }; });
  r.nextVisible = r.navBottom <= r.vh; r.errors = errors; out[name] = r;
  await p.screenshot({ path: `tests/screens/answers/present-${name}.png` });
  await p.context().close();
}
console.log(JSON.stringify(out));
await b.close();
