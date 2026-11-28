# Poketales: Undermon

A creature-capture RPG for desktop and the browser, built as an authentic GBA-era pixel game: 16px
tiles at 4x, 151 Undermon, eight types, and a valley where the Wardens cut eight sigils out of
something that used to be whole.

![Poketales: Undermon title screen](docs/screenshots/title-stage.png)

## Download

New GitHub releases carry that version's `CHANGELOG.md` section as their patch notes; the 0.39.0
through 0.42.0 bodies were backfilled. The latest private build is on the
[GitHub Releases page](https://github.com/kidseib/wildsign/releases):

- **Windows** — installer, a single portable `.exe`, or a zip for itch.io.
- **Linux** — AppImage or `.tar.gz`.

Download the zip from the release page if you are uploading the game to itch.io; use the installer
for a normal desktop install. The desktop build bundles its own fonts and saves in its own app-data
folder, separate from the browser version. `INSTALL.md` has the exact steps.

## Play

```bash
npm ci
npm run dev      # http://localhost:3000
```

```bash
npm test          # 562 headless data/logic checks
npm run test:browser # Playwright: title -> starter -> first battle -> journal
npm run test:text  # text-size x window matrix over 108 screens (needs npm run dev)
npm run browser:install # one-time Chromium download for test:browser
npm run play      # a bot plays the campaign to the credits
npm run play:trainers # ...and beats every one of the 36 trainers
npm run play:full # ...and catches every wild species
npm run battle:pass # 3,992 checks over every Lv. 100 set and all 172 moves
npm run build     # typecheck + production build into dist/
npm run preview   # serve the production build
npm run package:win   # Windows installer, portable exe and itch-ready zip
npm run package:linux # Linux AppImage and tar.gz
```

In the fiction the creatures are **Undermon**; in code and filenames they are still
`creature`/`Species`; the old save key still loads. There is no backend. Saves live in
`localStorage`: one autosave and three manual snapshot slots (`wildsign-save-v2:*`), with a `.wsave`
export in Settings.

## Controls

These are the defaults:

| action | keys |
| --- | --- |
| Move | arrows / WASD |
| Run | hold Shift |
| Talk, confirm, advance text | Space or Enter |
| Back, cancel, close menu | X, Backspace, Escape |
| Battle moves | 1-4 (fixed) |
| Journal / menu | M, I, or Escape |

Every action except the fixed shortcuts can be remapped in **Settings → Controls**. A key already
owned by another action is refused, and digits 1–9 stay reserved for dialog and battle choices.
**Reset defaults** restores this table, and bindings are remembered on the machine and survive a
reload. On-screen D-pad, A and B buttons work with a mouse or touch.

## Settings

`M` → **Settings**, or the Settings button on the title screen:

- **Window scale** — fit the window, whole-pixel scaling, or 1x/2x.
- **Pixel smoothing** — nearest-neighbour blocks, or a soft upscale.
- **Fullscreen** — the browser's own, with Esc to leave.
- **Auto performance** — on by default. If the frame rate stays below 48 FPS, ambient decoration is
  parked and the counter says `LITE`; battle feedback keeps running. Off keeps every effect.
- **FPS counter** — starts on, because a performance number should not be a scavenger hunt.
- **Music** and **Effects** — separate switches, remembered per machine.
- **Text speed** and **Animation** — saved with the playthrough.
- **Battle speed** — Normal, Fast or Instant, remembered per machine.
- **Controls** — remap every movement direction, confirm, cancel, menu and run. Conflicts are
  rejected, and **Reset defaults** restores the original aliases.
- **Save file** — download the run as a `.wsave` file and load it back.

Text speed and motion ride in the save; display, audio, box-sort and key-binding preferences live in
`wildsign-prefs-v1`, so they also work on the title screen.

## What is in the game

- **151 species** in the field guide across 83 evolution lines (15 three-stage, 38 two-stage, 30
  single-stage), plus four legendaries: Sunder, Hush, Wander and the fused **Wildsign**. Every line's
  base form lives in the wild, so one save can finish the guide.
- **Eight towns** — Alder Hollow, Slagmoor, Bellwether, Saltmarch, Coppervale, Highfen, Thornhollow
  and Vesper Keep — each with a shop, a mender, people to talk to and a Warden. Routes, shrines and
  interiors connect them: 18 areas in all.
- **Eight sigils**: beat each town's Warden, then the Provost at Vesper Keep. The Hollow sigil opens
  the moor, the Wildsign opens the Ashgate, and the ledger choice opens the north road.
- **36 authored trainers** with level-appropriate teams, short intro/defeat/after lines, and a
  five-tier rematch ladder after every win. First battles open with a class-specific entrance card
  before the trainer's own lines; rematches get straight to the fight.
- **Weather that matters**: rain boosts Tide/Frost, ashfall boosts Ember/Stone, and motes boost
  Verdant/Gloom at 1.5x for both sides. The battle HUD names the sky and its types, boosted moves are
  marked, and the log carries the number.
- **Readable battle maths**: Help shows the full 8×8 type matrix (rendered from the engine's own
  multiplier, with `2×`/`½×`/`·` text) and the exact wild-run chance.
- **Six carried, the rest in the box.** Sort by Dex, Level or A–Z; release spares with a confirmation.
  Keepers and the Wildsign cannot be released, so the fusion cannot be stranded.
- Turn-based battles with PP, STAB, stages, statuses, switching, catching, trainer teams and XP share.
  The four-move set is stored per creature; a fifth move opens a forget/replace or keep-unlearned
  choice, unresolved choices survive a reload, and evolution preserves the build. Status chips carry
  glyphs as well as names, and move buttons show their 1–4 shortcuts.
- **Timing strikes**: damaging moves open a sweeping bar. Stop it in the centre for a perfect 1.75×
  hit, near it for 1.25×, or anywhere else for a glancing 0.65×. Status and support moves skip the
  bar and resolve at once. Keyboard 1–4 opens the same bar; Space/Enter strikes, Esc backs out.
- **ACT and CHECK**: Check reads a foe's level, HP, types and nature without spending your turn. Pet,
  Bow, Hiss, Whistle, Poke, Admire or Joke based on its body plan; a wild Undermon gains calm from the
  attention, while a trainer's team takes the opening. Wild fights also open with a type-specific
  line of banter.
- **Wild Mercy**: Soothe a wild Undermon for three turns, then Spare it instead of fainting or
  catching it. Each type has its own calming response; the first peaceful observation of a species
  pays a small survey note.
- **Field guide** with all 151 entries, habitat and evolution, and All/Caught/Missing filters; survey
  bounties and 25/50/100/151 milestones pay.
- **Ending credits** with the run's trainer name, playtime, sigils, guide count, lead creature and
  Wildsign state.
- **The long road**: after the credits, wild Undermon follow your party's **median level** up to
  **Lv. 100**, so one high-level partner does not pin the road while you train a new catch. Early
  routes ease down a few levels; the last route keeps the cap, so a solo or fully capped party still
  reaches Lv. 100 and the field guide remains finishable without a second region. The journal adds
  level-100 and ten-post-game-win aims; story encounters keep their authored bands.

## Project structure

```
src/
  game/        simulation: store, zones, creatures, moves, engine, items, journal, sfx
  ui/          rendering: world, battle, menus, dialog, sprites, tiles, credits
  App.tsx      screen routing and keyboard
```

`GOAL.md` is the source of truth for scope. `PROGRESS.md` says where the work stands, `TODO.md` what
is next, and `TESTING.md` what has actually been verified.

## Status

The two-chapter campaign is complete and playable from the title screen to the credits: eight
sigils, 36 trainers, 151 guide species, weather, wild Mercy, timing strikes, ACT/CHECK, battle
banter, box management, remappable controls,
four save slots and save export/import, stored movesets with a forget/replace choice, distinct
creature silhouettes, staged evolution anatomy, 96-pixel animated sprites, a calibrated low-poly
overworld with fixed three-quarter camera and row-sorted scenery, faceted battle sets, a level-100
cap with a post-credits long road, and a desktop release for
Windows and Linux. Automated browser smoke covers the first-session path; a final human balance
pass, a phone-width battle layout, and a refresh of the title art/screenshots remain.
`KNOWN_ISSUES.md` has the honest gaps; `TESTING.md` says what was actually verified.
