# Build plan (10 lines)

1. Vite + Three.js app, all fonts/libraries bundled locally; second build mode makes one self-contained `index.html` (vite-plugin-singlefile).
2. Scene: rounded cardboard tray on a wooden table, window light, ACES + sRGB, RoomEnvironment light, soft shadows, light bloom on glowing parts.
3. Layout (from the project pages): sign + Vision 2030 board + skyline + palms + solar shades at the back, 4x6 hopscotch in the middle, butterfly garden on the right, yellow panel by tile 1, ramp + wide path + wheelchair area at the front.
4. Procedural canvas textures only (cardboard, felt, foam, wood, moss); instancing for tiles, flowers, fence, moss, lights, windows.
5. Animation: butterflies on curved paths, swaying flowers, twinkling lights, hopping kids (Sara, Omar, Adam), cycle arrows, smooth camera flights.
6. Four stations open as a side panel (bottom sheet on phones) while the 3D view keeps focus: Math, Science, Technology, English.
7. Math moves the real 3D tiles (4x6, 3x8, turn 90°, split 16 + 8, build game); all arithmetic is asserted in code and in `node --test`.
8. Game logic: START / CLUE / RESET panel game across pads 1-24 into the garden; cooperative life-cycle team game with need-cards; nobody loses.
9. Child-made decisions: "My Choices" onboarding, Present mode (6 stops), editable test fields left empty, story builder with friendly live checks.
10. Test with Playwright (desktop, iPad, phone; console errors, FPS), two critic rounds, then single-file build + Cloudflare Pages deploy.
