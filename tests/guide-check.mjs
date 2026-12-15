import { chromium } from 'playwright';
const url = process.argv[2];
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload();
await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
const out = { guide0: await p.textContent('.guide-bar') };
await p.screenshot({ path: 'tests/screens/answers/guide-home.png' });
await p.mouse.click(200, 300); await p.waitForTimeout(500);
out.music = await p.evaluate(() => ({ setting: window.__app.app.settings.music }));
await p.click('.guide-bar'); await p.waitForTimeout(1500);
out.open = await p.evaluate(() => window.__app.app.open);
out.do = await p.textContent('.do-box');
await p.screenshot({ path: 'tests/screens/answers/math-do.png' });
// walk the whole flow with the green Next button only
const seen = [];
for (let i = 0; i < 25; i++) {
  const btn = p.locator('.next-step'); if (!(await btn.count())) break;
  await btn.scrollIntoViewIfNeeded(); seen.push((await btn.textContent()).replace(/\s+/g, ' ').trim());
  await btn.click(); await p.waitForTimeout(1300);
  if (await p.evaluate(() => document.body.classList.contains('presenting'))) break;
}
out.flow = seen;
out.presenting = await p.evaluate(() => document.body.classList.contains('presenting'));
await p.click('.present .nav-btn:has-text("Next")').catch(() => {});
await p.keyboard.press('Escape'); await p.waitForTimeout(500);
await p.locator('.present button[aria-label="Close"]').click().catch(() => {}); await p.waitForTimeout(800);
out.guideEnd = await p.textContent('.guide-bar');
await p.click('.dock-btn[data-id="english"]'); await p.waitForTimeout(1200); await p.click('.tab[data-id="end"]'); await p.waitForTimeout(800);
await p.screenshot({ path: 'tests/screens/answers/english-do.png' });
out.errors = errors;
console.log(JSON.stringify(out, null, 1));
await b.close();
