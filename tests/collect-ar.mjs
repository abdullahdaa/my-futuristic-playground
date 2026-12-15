// Collect every visible English text node / placeholder / aria-label across the app.
import { chromium } from 'playwright';
import fs from 'node:fs';
const url = process.argv[2];
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const set = new Map();
const grab = async (tag) => {
  const items = await p.evaluate(() => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); const pe = n.parentElement; if (t && /[A-Za-z]/.test(t) && !pe.closest('script,style,svg,[data-keep],.word,.past,.story-sheet,.v-w,.v-s,.kw') && pe.offsetParent !== null) out.push(t); }
    document.querySelectorAll('[placeholder]').forEach((e) => { for (const a of ['placeholder']) { const v = e.getAttribute(a); if (v && /[A-Za-z]/.test(v)) out.push(v); } });
    return out;
  });
  for (const t of items) if (!set.has(t)) set.set(t, tag);
};
await p.goto(url); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mfp.v1.defaults.v2','true'); localStorage.setItem('mfp.v1.settings', JSON.stringify({ sound: true, music: false, ar: true })); }); await p.reload();
await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
await grab('home');
await p.click('.topbar .tool:last-child').catch(() => {}); await p.waitForTimeout(400); await grab('settings');
await p.keyboard.press('Escape'); await p.mouse.click(640, 500); await p.waitForTimeout(400);
for (const id of ['math', 'science', 'tech', 'english']) {
  await p.click(`.dock-btn[data-id="${id}"]`); await p.waitForTimeout(1200);
  const tabs = await p.$$eval('.tab', (e) => e.map((x) => x.dataset.id));
  for (const t of tabs) {
    await p.click(`.tab[data-id="${t}"]`); await p.waitForTimeout(700); await grab(`${id}/${t}`);
    // click every non-destructive button in body to reveal dynamic text
    const n = await p.locator('.sheet-body button:not(.next-step)').count();
    for (let i = 0; i < Math.min(n, 30); i++) { await p.locator('.sheet-body button:not(.next-step)').nth(i).click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(350); await grab(`${id}/${t}#${i}`); }
    await p.locator('.sheet-body details').evaluateAll((d) => d.forEach((x) => (x.open = true))).catch(() => {}); await grab(`${id}/${t}*`);
  }
  // english: errors
  if (id === 'english') {
    await p.evaluate(() => { const f = document.querySelectorAll('.sheet-body textarea, .sheet-body input'); f.forEach((x) => { x.value = ''; x.dispatchEvent(new Event('input', { bubbles: true })); }); });
  }
  await p.click('.sheet-head button[aria-label="Close"]'); await p.waitForTimeout(600);
}
// English check with errors
await p.evaluate(() => localStorage.setItem('mfp.v1.story', JSON.stringify({ name: '', s: { begin: 'one day i go to park', first: '', next: '', then: '', end: '' } })));
await p.reload(); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
await p.click('.dock-btn[data-id="english"]'); await p.waitForTimeout(1000);
for (const t of ['begin', 'check']) { await p.click(`.tab[data-id="${t}"]`); await p.waitForTimeout(700); await grab('english-err/' + t); }
await p.click('.sheet-head button[aria-label="Close"]'); await p.waitForTimeout(500);
// panel game
await p.click('.dock-btn[data-id="tech"]'); await p.waitForTimeout(1000);
const g = await p.evaluate(() => !!window.__app.app.game);
for (const lbl of ['START', 'CLUE']) { await p.locator(`.sheet-body button:has-text("${lbl}")`).first().click().catch(() => {}); await p.waitForTimeout(800); await grab('game'); }
for (let i = 0; i < 30; i++) { const h = p.locator('.sheet-body button:has-text("Hop")'); if (!(await h.count())) break; await h.first().click().catch(() => {}); await p.waitForTimeout(500); await grab('game-hop'); }
await p.waitForTimeout(3000); await grab('game-won');
await p.click('.sheet-head button[aria-label="Close"]').catch(() => {}); await p.waitForTimeout(500);
// words, present, choices
await p.click('.dock-btn[data-id="words"]'); await p.waitForTimeout(900); await grab('words');
await p.keyboard.press('Escape'); await p.locator('.modal button[aria-label="Close"]').click().catch(() => {}); await p.waitForTimeout(500);
await p.click('.dock-btn[data-id="present"]'); await p.waitForTimeout(1200);
for (let i = 0; i < 6; i++) { await p.locator('.present details').evaluateAll((d) => d.forEach((x) => (x.open = true))).catch(() => {}); await grab('present' + i); await p.click('.present .nav-btn:has-text("Next")').catch(() => {}); await p.waitForTimeout(900); }
await grab('present-end');
await p.locator('.present .nav-btn').last().click().catch(() => {}); await p.waitForTimeout(800);
await p.evaluate(() => window.__app.app.openChoices ? window.__app.app.openChoices() : null).catch(() => {});
await p.click('.topbar .tool:last-child').catch(() => {}); await p.waitForTimeout(400);
await p.locator('.popover button:has-text("Choices")').click().catch(() => {}); await p.waitForTimeout(800);
for (let i = 0; i < 7; i++) { await grab('choices' + i); await p.locator('.modal .nav-btn').last().click().catch(() => {}); await p.waitForTimeout(600); }
await p.screenshot({path:'tests/screens/answers/ar-last.png'}); fs.writeFileSync('tests/strings-ar-left.json', JSON.stringify([...set.entries()], null, 0));
console.log('strings', set.size);
await b.close();
