# Poketales: Undermon

A creature-capture RPG for the browser, built as an authentic GBA-era pixel game: 16px tiles
at 4x, 151 Undermon, eight types, and a valley where the Wardens cut eight sigils out of
something that used to be whole.

![Alder Hollow](shots/seam-boundary.png)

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
npm test         # headless smoke suite (data, zones, gate, fusion, save)
npm run play     # a bot plays the story start to finish
npm run play:full # ...and also loses, shops, boxes, beats every trainer, catches every species
```

In the fiction the creatures are **Undermon**; in code and filenames they are still
`creature`/`Species`, and the save key is unchanged so old runs keep loading.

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

## Settings

`M` → **Settings**, or the Settings button on the title screen. It covers what the build
actually exposes:

- **Window scale** — fit the window, whole-pixel scaling, or 1×/2×. No size is allowed to
  spill past the window.
- **Pixel smoothing** — nearest-neighbour blocks, or a soft upscale.
- **Fullscreen** — the browser's own, with Esc to leave.
- **Frame sync** — locked to the display. The game has no frame loop of its own, so there is
  no V-sync or frame-cap switch to offer; the screen says so rather than faking one.
- **Music** and **Effects** — separate switches, remembered per machine.
- **Text speed** and **Animation** — saved with the playthrough.
- **Battle speed** — Normal, Fast or Instant. Battle lines take 620 ms, 310 ms or 155 ms,
  remembered per machine.
- **Save file** — download the run as a small `.wsave` file and load it back, so clearing
  browser storage cannot lose it.

Display and audio preferences live in `localStorage` under `wildsign-prefs-v1`. Text speed and
motion ride in the save, so they travel with the playthrough.

Wild battles pay a small purse (₽6 + 2×level) and a Field Orb costs ₽60, which is what makes
catching a full guide affordable.

## What is in the game

- **151 creatures** in the field guide across 83 evolution lines (15 three-stage, 38
  two-stage, 30 single-stage), plus four legendaries: Sunder, Hush, Wander and the fused
  **Wildsign**. Every line's base form lives in the wild, so one save can finish the guide.
- **Six carried, the rest in the box.** The Party tab lists boxed creatures and swaps either way;
  a catch with a full party goes straight to the box.
- **8 types** with an effectiveness chart, statuses, and a capture device tuned to each type.
- **Eight towns** — Alder Hollow, Slagmoor, Bellwether, Saltmarch, Coppervale, Highfen,
  Thornhollow and Vesper Keep — each with a shop, a mender, people to talk to and a Warden.
  Routes, shrines and interiors connect them: 17 areas in all.
- **Story**: pick a starter, beat your rival, earn the Hollow sigil, cross the moor, find the
  Cairn, put the three Keepers back together, then take the north road through five Warden
  towns to Vesper Keep and the Provost who holds the eighth sigil.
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

Playable from the title screen to an ending, with 151 creatures, a box, trainers, two sigils
and a fusion payoff. Not yet released: two of the eight named sigils exist, chapter two is
unwritten, and there are no native builds. `KNOWN_ISSUES.md` has the honest gaps; `TESTING.md`
says what was actually verified.
