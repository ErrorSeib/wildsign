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
Battles, catching, XP, levels, evolution, items, shop, mender, party, bag, journal, roaming
wild creatures, trainers, dialog with choices.

## M4 — Requested features (🟡)
- ✅ 151-creature guide with the agreed 30/50/19 evolution split.
- ✅ 8 types, 8 devices, 3 healing tiers.
- ✅ One-way ledges, grass gauntlets, switchback routes, authored tile vocabulary
  (fence, scree, flower bed, steps, ledge).
- ✅ Seamless outdoor world with a shared grid and a panning camera.
- ✅ Journal aims as data with per-chapter evaluation.
- ✅ Keeper fusion wired at the Cairn.
- ✅ Interiors beyond Rook's Workshop (Brann's House, Quarry Office).
- ✅ All eight sigils, one per town (Hollow, Foundry, Bell, Salt, Copper, Fen, Thorn, Keep).

## M5 — Content and depth (🟡)
- ✅ 17 areas: 8 towns, 5 routes, 4 interiors, one shrine.
- ✅ 3 static Keeper encounters, 4 trainers, ~20 NPCs, signs, hidden items.
- ✅ The foundry beyond the Ashgate, and an end-of-chapter beat in the Counting Room.
- ✅ Post-fusion arc: the north road, five Warden towns and the Provost.

## M6 — Visual and audio quality (🟡)
- ✅ Animated tiles, creature idle breathing, hit shake/flash, vignette, wipes.
- ✅ Synthesised SFX with an explicit battle cue queue.
- ⬜ Weather, day/night tint, water reflections.

## M7 — Usability and accessibility (🟡)
- ✅ On-screen D-pad and A/B buttons, keyboard bindings, mute toggle.
- ✅ First-time hints (grass, battle controls).
- ✅ Settings screen: window scale, pixel smoothing, fullscreen, frame-sync readout, music and
  effects split, text speed, reduced motion, **battle speed**.
- ✅ Field guide lists all 151 with habitat, evolution and All/Caught/Missing filters.
- ⬜ Remappable keys.
- ⬜ Save slots and export/import.

## M8 — Testing and bug fixing (🟡)
- ✅ Reachability passes over the world graph.
- ✅ Manual scripted browser checks of warps, seams, dialogs, battles.
- ⬜ Automated smoke test in CI.
- ✅ Full playthrough test from a fresh save (`npm run play`, v0.7.0).

## M9 — Performance (⬜)
- ⬜ Profile two-zone rendering; memoise the tile layer.
- ⬜ Reduce per-render object churn in `WorldView`.

## M10 — Release polish (⬜)
- ⬜ Title screen art pass, save slots, credits.
- ⬜ Native packaging (Tauri) — blocked on toolchain, see `NEEDS_USER.md`.
