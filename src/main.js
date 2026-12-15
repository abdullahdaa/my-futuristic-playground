import '@fontsource/baloo-bhaijaan-2/latin-500.css';
import '@fontsource/baloo-bhaijaan-2/latin-700.css';
import '@fontsource/baloo-bhaijaan-2/latin-800.css';
import '@fontsource/baloo-bhaijaan-2/arabic-500.css';
import '@fontsource/baloo-bhaijaan-2/arabic-700.css';
import './styles.css';
import { verifyAllArithmetic } from './logic/math.js';
import { store } from './ui/util.js';
import { seedAnswers } from './answers.js';

// Older iPhones (iOS 15) and old Android browsers lack canvas roundRect.
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rr = Math.max(0, Math.min(typeof r === 'number' ? r : (Array.isArray(r) ? r[0] : 0), Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + rr, y); this.arcTo(x + w, y, x + w, y + h, rr); this.arcTo(x + w, y + h, x, y + h, rr);
    this.arcTo(x, y + h, x, y, rr); this.arcTo(x, y, x + w, y, rr); this.closePath();
  };
}

const loader = document.getElementById('loader');
const bar = loader && loader.querySelector('.ld-bar span');
const setProgress = (p) => { if (bar) bar.style.width = `${Math.round(p * 100)}%`; };

async function boot() {
  // 1. Math must be right before anything is shown.
  const mathLines = verifyAllArithmetic();
  setProgress(0.15);

  // 2. Fonts (bundled) are ready before we draw text on 3D signs.
  try {
    await Promise.race([
      Promise.all(['500', '700', '800'].map((w) => document.fonts.load(`${w} 32px "Baloo Bhaijaan 2"`, 'Aa1'))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch { /* fonts are optional */ }
  setProgress(0.35);
  await new Promise((r) => requestAnimationFrame(r));

  // 3. WebGL check.
  const test = document.createElement('canvas');
  const gl = test.getContext('webgl2') || test.getContext('webgl');
  if (!gl) {
    loader.querySelector('.ld-text').textContent = 'This device cannot show 3D. Please try another browser.';
    return;
  }

  const [{ World }, { App }, { openChoices }] = await Promise.all([
    import('./scene/world.js'), import('./app.js'), import('./stations/choices.js'),
  ]);
  setProgress(0.6);
  await new Promise((r) => requestAnimationFrame(r));
  seedAnswers();
  const world = new World(document.getElementById('stage'));
  setProgress(0.9);
  const app = new App(world, document.getElementById('ui'));
  window.__app = { world, app, mathLines };
  setProgress(1);
  // let the first frames render, then reveal
  await new Promise((r) => setTimeout(r, 350));
  loader.classList.add('out');
  setTimeout(() => loader.remove(), 700);
  world.camera.position.set(6, 26, 30);
  world.flyTo('home', 2.4);
  if (!store.get('choices', null)) setTimeout(() => openChoices(app.ctx(), { first: true }), 900);
}

boot().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  const t = loader && loader.querySelector('.ld-text');
  if (t) t.textContent = 'Oops! Something went wrong. Please reload.';
});
