# My Futuristic Playground

An interactive 3D model for a Grade 3 Project-Based Learning task (Saudi Vision 2030).
Four learning stations: **Math** (hopscotch arrays), **Science** (butterfly life cycle + team game),
**Technology** (START / CLUE / RESET play panel), **English** (5-sentence story builder).
Plus **My Choices**, **Present** mode (6 stops) and **Words** (16 picture cards).

## Open it

| Way | How |
|---|---|
| **Single file** | `dist-single/index.html` — double-click it. Works offline. Send it by WhatsApp / AirDrop / USB. |
| **Web link** | See the Cloudflare Pages link in the hand-over message. Best on iPad (Safari). |
| **Local server** | `npm install` then `npm run dev` → http://localhost:5173 |

> iPhone/iPad note: a received HTML file opens in a *preview* that may not run 3D.
> On iPad, use the web link in Safari (Share → *Add to Home Screen* makes it feel like an app).
> On a laptop, the single file works by double-click in Chrome, Edge or Safari.

## Build

```bash
npm install
npm run build        # dist/ (web) and dist-single/index.html (one file)
npm run test:math    # arithmetic + story checker unit tests
npm run preview      # serve dist/ on http://localhost:4173
node tests/e2e.mjs http://localhost:4173/   # Playwright: screenshots in tests/screens/
```

This PC blocks native build tools (Windows Application Control), so `package.json`
uses the WebAssembly builds of Rollup and esbuild (`overrides`), and the Playwright test
drives the installed Google Chrome (`channel: 'chrome'`).

## Files for grown-ups

- `PRESENTATION_SCRIPT.md` — about 60 seconds per subject, A1 English.
- `SCRATCH_GUIDE.md` — build the same play panel in Scratch (optional).
- `HELPER_SAMPLE.md` — a model paragraph. **Example, not to copy.**
- `BUILD_PLAN.md` — the 10-line build plan.

## Privacy and safety

No accounts, ads, tracking, analytics or external links. No network requests at all
(a Content-Security-Policy blocks them). Fonts (Baloo Bhaijaan 2, OFL) and Three.js are bundled.
Everything Rakan types is saved only on the device (`localStorage`).
All art is made in code: no copied characters, no Scratch cat, no official Vision 2030 logo.
