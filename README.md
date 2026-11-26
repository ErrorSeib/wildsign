# WILDSIGN

A creature-capture RPG for the browser, built as an authentic GBA-era pixel game: 16px tiles
at 4x, 151 creatures, eight types, and a valley where the Wardens cut eight sigils out of
something that used to be whole.

## Play

```bash
npm ci
npm run dev      # http://localhost:3000
npm test         # 258 headless data/logic checks
npm run play     # a bot plays the game start to finish; non-zero exit if it cannot
```

```bash
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
npm run play:full # ...and also loses, shops, boxes, beats every trainer, catches every species
```

There is no backend. Saves live in `localStorage` under `wildsign-save-v1`, and a run can be
downloaded to a `.wsave` file from Settings.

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

## Settings

`M` → **Settings**, or the Settings button on the title screen.

- **Window scale** — fit the window, whole-pixel scaling, or 1×/2×.
- **Pixel smoothing**, **Fullscreen**, and a frame-sync readout that explains why there is no
  V-sync switch (the game has no frame loop of its own).
- **Music** and **Effects** — separate switches, remembered per machine.
- **Text speed** and **Animation** — saved with the playthrough.
- **Battle speed** — Normal, Fast or Instant. Battle lines take 620 ms, 310 ms or 155 ms.
- **Save file** — download the run as a small `.wsave` file and load it back.

Display and audio preferences live in `localStorage` under `wildsign-prefs-v1`. Text speed and
motion ride in the save, so they travel with the playthrough.

## What is in the game

- **151 creatures** in the field guide across 83 evolution lines (15 three-stage, 38 two-stage,
  30 single-stage), plus four legendaries: Sunder, Hush, Wander and the fused **Wildsign**.
  Every line's base form lives in the wild, so one save can finish the guide.
- **A field guide that helps**: all 151 slots are always listed, unseen ones as numbered `???`,
  and caught entries show habitat and evolution, with All/Caught/Missing filters.
- **Six carried, the rest in the box.** The Party tab lists boxed creatures and swaps either way;
  a catch with a full party goes straight to the box.
- **8 types** with an effectiveness chart, statuses, and a capture device tuned to each type.
- **11 areas** on one seamless outdoor grid: Alder Hollow, Rook's Workshop, Millrace Path,
  Slagmoor Road, Slagmoor, Cairn Hollow, The Ashgate and the Foundry Yard, plus interiors.
- **Story**: pick a starter, beat your rival, earn the Hollow sigil, cross the moor, find the
  Cairn, and put the three Keepers back together.
- Turn-based battles with PP, STAB, stages, switching, catching, trainer teams and XP share.
- Journal with chaptered aims, a Guide tab, a shop, menders, hidden items.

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

Playable from the title screen to an ending, with 151 creatures, a box, trainers, two sigils
and a fusion payoff. Not yet released: two of the eight named sigils exist, chapter two is
unwritten, and there are no native builds.

See `SYNC.md` for the state of this repository: the source history lives in the development
checkpoint and needs one credentialed push to appear here.
