# Scratch Guide — Build Your Play Panel

Scratch is **optional**. This guide is for Rakan.
Short steps. Do one step. Then test. 🧩

You make: a hopscotch, a player and three buttons:
**START** (green), **CLUE** (yellow), **RESET** (red).

---

## Step 1. Get ready

1. Open Scratch. Make a new project.
2. Delete the cat sprite. *(Right-click → delete.)*
3. You will draw your own sprites. That is your design!

## Step 2. Draw the backdrop

1. Click **Backdrop** → **Paint**.
2. Draw 4 rows of tiles. Put 6 tiles in each row. *(24 tiles!)*
3. Write the numbers 1 to 24 on the tiles.
4. Draw a garden with flowers at the end.
5. Make tile 1 at the bottom right. Go in a snake: row 1 goes left, row 2 goes right.

## Step 3. Draw the sprites

Paint 4 new sprites:

| Sprite name | What to draw |
|---|---|
| **Player** | A small kid or a star |
| **Start** | A big green circle with ▶ |
| **Clue** | A big yellow circle with a light bulb |
| **Reset** | A big red circle with ↻ |

Put the 3 buttons next to the hopscotch. Make them big!

## Step 4. Make a variable

1. Click **Variables** → **Make a Variable**.
2. Name it **tile**. Click **For all sprites**.

## Step 5. The buttons (one script each)

**Start sprite:**
```
when this sprite clicked
broadcast [start]
```

**Clue sprite:**
```
when this sprite clicked
broadcast [clue]
```

**Reset sprite:**
```
when this sprite clicked
broadcast [reset]
```

## Step 6. The player

**Start the game:**
```
when I receive [start]
set [tile] to (1)
go to x: (150) y: (-120)      ← tile 1 (move it to your tile 1)
say [I am on tile 1. Press CLUE!] for (2) seconds
```

**Give a clue:**
```
when I receive [clue]
start sound [Pop]
say (join [Hop to number ] ((tile) + (1))) for (2) seconds
```

**Hop with the space key:**
```
when [space] key pressed
if <(tile) > (0)> then
  change [tile] by (1)
  ... move to the next tile (see Step 7) ...
  start sound [Boing]
end
if <(tile) = (24)> then
  glide (1) secs to x: (200) y: (150)     ← your garden
  say [I did it! Hello, butterflies!] for (3) seconds
end
```

**Reset:**
```
when I receive [reset]
set [tile] to (0)
go to x: (200) y: (-160)      ← the start mat
say [Press START!] for (2) seconds
```

## Step 7. Move to the next tile

**Easy way:** use `glide (0.5) secs to x: () y: ()`.
Put one glide for each tile. Use the x and y of each tile.

**Smart way (for a grown-up to help):**
Tiles are 60 steps apart. Use these blocks:
```
set [row] to (floor of ((tile) - (1)) / (6))
set [col] to (((tile) - (1)) mod (6))
if <((row) mod (2)) = (1)> then
  set [col] to ((5) - (col))
end
glide (0.5) secs to x: ((150) - ((col) * (60))) y: ((-120) + ((row) * (60)))
```

## Step 8. Test and improve

1. Click the green flag. Click **START**.
2. Ask a friend to play. Watch them.
3. Ask: "What was hard?"
4. Change one thing. Ideas:
   - Make the buttons bigger.
   - Add a sound to each button.
   - Make the clue words bigger.
5. Write it down in the app: **Tech → Test & Improve**.

## Checklist ✅

- [ ] I designed and labelled my play panel.
- [ ] I used big buttons and clear pictures.
- [ ] I have buttons to start and reset.
- [ ] My panel gives clues to the garden.
- [ ] A friend tested it. I improved it.
