# ROADMAP

Milestones are ordered, but work is expected to jump back when testing exposes something.
Status legend: ✅ done · 🟡 in progress · ⬜ not started · ⛔ blocked

## M1 — Recover context and assess (✅)
Documentation set created, project audited, goals consolidated into `GOAL.md`.

## M2 — Stable technical foundation (✅)
- Vite + React + TypeScript, no runtime dependencies beyond React.
- Store-driven game loop (`src/game/store.ts`) with a subscription snapshot.
- Deterministic pixel art generation; tile cache keyed by zone/tile/variant/edges.
- Save/load with versioned key, autosave on zone change and major events.
- `npm run build` = `tsc --noEmit && vite build`.

## M3 — Core gameplay (✅)
Battles, catching, XP, levels, evolution, items, shop, mender, party, bag, journal, roaming wild
creatures, trainers, dialog with choices.

## M4 — Requested features (✅)
- 151-creature guide with the agreed 30/50/19 evolution split.
- 8 types, 8 devices, 3 healing tiers, type-tuned catch devices.
- One-way ledges, grass gauntlets, switchback routes, authored tile vocabulary.
- Seamless outdoor world with a shared grid and a panning camera.
- Journal aims as data with per-chapter evaluation.
- Keeper fusion wired at the Cairn.
- Interiors beyond Rook's Workshop (Brann's House, Quarry Office).
- All eight sigils, one per town (Hollow, Foundry, Bell, Salt, Copper, Fen, Thorn, Keep).
- Save export/import, battle speed, guide habitats/evolution, rematch ladder.

## M5 — Content and depth (✅)
- 17 areas: 8 towns, 5 routes, 4 interiors.
- 36 authored trainers across five routes, with at least four new faces per route, level bands and
  five-tier rematches. Static Keeper encounters, NPCs, signs, hidden items.
- The foundry beyond the Ashgate, the Counting Room choice, and the northern reach: five Warden towns,
  Vesper Keep, the Provost, and a chapter-two credits screen.
- Box overflow, sorting and release; survey bounties and guide milestones fund the late game.

## M6 — Visual and audio quality (🟡)
- ✅ Animated tiles, creature idle breathing, hit shake/flash, vignette, wipes, title art.
- ✅ Synthesised SFX with an explicit battle cue queue and per-place music.
- ✅ Weather (rain, ash, motes) in the world and in battle, with HUD, opening line, move markers.
- ⬜ Title-screen art pass beyond the current critter line-up; credits are in.
- ⬜ Trainer-class battle intro variations (currently one generic trainer intro).

## M7 — Usability and accessibility (🟡)
- ✅ On-screen D-pad and A/B buttons, keyboard bindings, mute toggle.
- ✅ First-time hints (grass, battle controls).
- ✅ Settings: window scale, pixel smoothing, fullscreen, frame-sync readout, music/effects, text
  speed, reduced motion, battle speed.
- ✅ Field guide: all 151, habitat, evolution, All/Caught/Missing filters.
- ✅ Save file export/import; box sort/release; ending credits.
- ✅ Remappable movement, confirm, cancel, menu and run keys, with conflict handling and reset
  defaults (v0.18.0).
- ✅ Autosave plus three manual save slots with a title-screen picker (v0.17.0).
- ⬜ In-game full type chart and run formula (Help lists what each type beats, not the matrix).

## M8 — Testing and bug fixing (🟡)
- ✅ Reachability passes over the world graph.
- ✅ `npm test` — 438 headless data/logic checks.
- ✅ `npm run play` — full campaign, 8/8 sigils, credits seen.
- ✅ `npm run play:trainers` — campaign plus every one of 36 trainers.
- ✅ `npm run play:full` — every trainer and every wild species, box overflow and release.
- ✅ Browser checks of battle, weather, evolutions, box management, save export/import, credits.
- ⬜ Automated browser UI tests; current browser checks are scripted manual sessions.
- ⬜ Independent balance pass by a human player.

## M9 — Performance (⬜)
- ⬜ Profile two-zone rendering; memoise the tile layer so a camera pan does not rebuild every tile.
- ⬜ Measure `WorldView` under a 96-card box and a weather overlay; record numbers in `TESTING.md`.
- ⬜ Verify hint/sparkle timers do not leak across zone changes.

## M10 — Release polish (🟡)
- ✅ Ending credits with run statistics.
- ✅ Title copy updated to the eight-sigil build; no chapter-one-only wording.
- ⬜ Save slots and a title-screen Continue/slot picker.
- ✅ Replayable credits (journal entry after completion).
- ⬜ README screenshots refreshed from the current build.
- ⛔ Native packaging (Tauri 2) — blocked on toolchain, see `NEEDS_USER.md`.
- ⬜ Merge the development branch into `main` (user action; see `NEEDS_USER.md`).
