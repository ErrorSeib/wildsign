# WILDSIGN

A creature-capture RPG for the browser, built as an authentic GBA-era pixel game: 16px tiles
at 4x, 151 creatures, eight types, and a valley where the Wardens cut eight sigils out of
something that used to be whole.

![Alder Hollow](shots/seam-boundary.png)

## Play

```bash
npm ci
npm run dev      # http://localhost:3000
npm test         # 181 headless data/logic checks
npm run play     # a bot plays the game start to finish; non-zero exit if it cannot
```

```bash
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
npm test         # headless smoke suite (data, zones, gate, fusion, save)
```

There is no backend. Saves live in `localStorage` under `wildsign-save-v1`.

## Controls

| action | keys |
| --- | --- |
| Move | arrows / WASD |
| Run | hold Shift |
| Talk, confirm, advance text | Space or Enter |
| Back, cancel, close menu | X, Backspace, Escape |
| Battle moves | 1-4 |
| Journal / menu | M or Escape |

On-screen D-pad, A and B buttons work with a mouse or touch.

## What is in the game

- **151 creatures** in the field guide across 83 evolution lines (15 three-stage, 38
  two-stage, 30 single-stage), plus four legendaries: Sunder, Hush, Wander and the fused
  **Wildsign**.
- **8 types** with an effectiveness chart, statuses, and a capture device tuned to each type.
- **7 areas** on one seamless outdoor grid: Alder Hollow, Rook's Workshop, Millrace Path,
  Slagmoor Road, Slagmoor, Cairn Hollow and The Ashgate.
- **Story**: pick a starter, beat your rival, earn the Hollow sigil, cross the moor, find the
  Cairn, and put the three Keepers back together.
- Turn-based battles with PP, STAB, stages, switching, catching, trainer teams and XP share.
- Journal with chaptered aims, a Guide tab for the field guide, a shop, menders, hidden items.

## Project structure

```
src/
  game/        simulation: store, zones, creatures, moves, engine, items, journal, sfx
  ui/          rendering: world, battle, menus, dialog, sprites, tiles
  App.tsx      screen routing and keyboard
```

`GOAL.md` is the source of truth for scope. `PROGRESS.md` says where the work stands,
`TODO.md` what is next, and `TESTING.md` what has actually been verified.

## Status

Content-complete through stage two of the planned arc. Not yet released; see `KNOWN_ISSUES.md`
for the honest gaps (Slagmoor has no interiors, only one of eight sigils exists, no native
builds).
