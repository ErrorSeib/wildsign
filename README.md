# Poketales: Undermon

A creature-capture RPG for the browser, built as an authentic GBA-era pixel game: 16px tiles
at 4x, 151 Undermon, eight types, and a valley where the Wardens cut eight sigils out of
something that used to be whole.

In the fiction the creatures are **Undermon**; in code and filenames they are still
`creature`/`Species`, and the save key is unchanged so old runs keep loading.

**Pre-release v0.12.0-pre.1** is published with a zip of the source and the built game:
see [Releases](https://github.com/kidseib/wildsign/releases/tag/v0.12.0-pre.1). Install
instructions are in `INSTALL.md` inside the zip or on the source branch.

## Play

```bash
npm ci
npm run dev      # http://localhost:3000
npm test         # 368 headless data/logic checks
npm run play     # a bot plays the game start to finish; non-zero exit if it cannot
```

```bash
npm run build     # typecheck + production build into dist/
npm run preview   # serve the production build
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

## What is in the game

- **Eight towns**, each with a shop (18 kinds), a mender, people to talk to and a Warden:
  Alder Hollow, Slagmoor, Bellwether, Saltmarch, Coppervale, Highfen, Thornhollow and
  **Vesper Keep**, where the Provost holds the eighth sigil.
- **Eight sigils**: each town's north gate refuses until its Warden is beaten; the last is held
  by the final boss, a six-creature team at level 24-27.
- **151 Undermon** across 83 evolution lines, plus Sunder, Hush, Wander and the fused Wildsign.
  The guide lists all 151, shows habitat and evolution, and catching pays a survey bounty with
  milestones at 25/50/100/151.
- **10 trainers** with post-fusion rematches, plus five Wardens and the Provost.
- **Six carried, the rest in the box**; a seventh catch goes straight to the box.
- **8 types**, statuses, eight capture devices, turn-based battles with PP, STAB, stages and XP
  share.
- **17 areas** on one shared outdoor grid, with one-way ledges, tall-grass routes and interiors.
- Battle speed (Normal/Fast/Instant), save download/load, window scaling and motion settings.

## Status

Playable from the title screen through all eight towns to the end of chapter two, proven in one
bot run (`npm run play`). Published as pre-release **v0.12.0-pre.1**; the new northern towns
still need a visual landmark pass, and the post-game is thin.

See `SYNC.md` for where the source branch, the release and the build workflow live.
