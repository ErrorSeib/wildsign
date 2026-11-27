# ROADMAP

Milestones are ordered, but work is expected to jump back when testing exposes something.
Status legend: ✅ done · 🟡 in progress · ⬜ not started · ⛔ blocked

**Standing priority:** gameplay and feel first, art/presentation second, sound third. Polish work
still has to ship, but it must not delay the playable loop.

## M1 — Recover context and assess (✅)
Documentation set created, project audited, goals consolidated into `GOAL.md`. The private GitHub
repository (`kidseib/wildsign`) is the source of record; the playable source history is the
`freebuff/b41d45a065e6e4fc70ab34ee` development branch.

## M2 — Stable technical foundation (✅)
- Vite + React + TypeScript, no runtime dependencies beyond React.
- Store-driven game loop (`src/game/store.ts`) with a subscription snapshot.
- Deterministic pixel art generation; tile cache keyed by zone/tile/variant/edges.
- Save/load with versioned key, autosave on zone change and major events.
- `npm run build` = `tsc --noEmit && vite build`.

## M3 — Core gameplay (✅)
Battles, catching, XP, levels, evolution, items, shop, mender, party, bag, journal, roaming wild
creatures, trainers, dialog with choices. Wild battles now also have the Undertale-shaped **Mercy**
path: Soothe three times, then Spare.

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
- Wild Mercy: type-specific Soothe prose, a calm meter, Spare results, first-spare survey notes.

## M5 — Content and depth (✅)
- 18 areas: 8 towns, 5 routes, 5 interiors, including Tamsin's House behind Slagmoor's third door.
- 36 authored trainers across five routes, with at least four new faces per route, level bands and
  five-tier rematches. Static Keeper encounters, NPCs, signs, hidden items.
- The foundry beyond the Ashgate, the Counting Room choice, and the northern reach: five Warden towns,
  Vesper Keep, the Provost, and a chapter-two credits screen.
- Box overflow, sorting and release; survey bounties and guide milestones fund the late game.
- First-spare observations add a non-violent economic path without replacing catching.

## M6 — Visual and audio quality (🟡)
- ✅ Animated tiles, creature idle breathing, hit shake/flash, vignette, wipes, title art.
- ✅ Synthesised SFX with an explicit battle cue queue and per-place music.
- ✅ Weather (rain, ash, motes) in the world and in battle, with HUD, opening line, move markers.
- ✅ Layered, biome-aware battle arenas (v0.28.0): type-coloured skies, drifting clouds, ridges,
  forest/moor/forge/town silhouettes, static mist, grouped fireflies, entrance beats; 60 FPS in the
  checked forest/moor/forge battles.
- ✅ Generated-art detail pass: species markings and stage-one features; deterministic townsfolk
  skin/hair/hat variation; timber-framed houses, stone footings, framed windows, flower boxes,
  glazed doors, roof rafters, chimneys and dormers; 45 non-blocking street props.
- ✅ Creature silhouette families (v0.29.0): 38 forms across the six body plans, from mushroom and
  flower blobs to krakens, mantises and phoenixes; line-stable halos, ribbons, antlers, lanterns,
  crowns, hats and kite tails keep neighbouring lines distinct.
- ✅ Evolution anatomy (v0.30.0): staged back/front layers grow antlers, mantles, wings, hoods, fins,
  claws and final-form crowns; every evolution edge is tested to change the silhouette by at least
  300 pixels.
- ✅ Low-poly art direction (v0.31.0): 96×96 authored creatures with eight-frame idle/blink, faceted
  low-poly outdoor boards and battle dioramas, while interiors keep their detailed pixel tiles.
- ✅ Long climb (v0.32.0): level cap 100, level-6 starters, boss-relative wild bands, smoothed XP and
  body-plan learnsets with signature and late utility moves.
- ✅ Undertale battle layer (v0.33.0): a timing bar on damaging moves, ACT/CHECK with body-plan
  actions and wild calming, plus type-specific encounter banter.
- ✅ Frame budget (v0.34.0): 60 FPS idle battle/world in the cloud browser after static arena lights,
  removal of persistent sprite filters, paint containment, a default-on FPS counter and Auto
  performance for slower machines.
- ⬜ Title-screen art pass beyond the current critter line-up; credits are in.
- ✅ Trainer-class battle identity (v0.41.0): persistent foe-card class tag and a first-meeting
  title card, with rematches skipping the card. The old generic trainer intro is gone.
- ✅ Mercy/sound feedback pass: dedicated Soothe/Spare/failed-Spare cues and a slower, quieter
  `mercy` battle theme once a wild fight is calmed (v0.26.0).
- ⬜ README screenshots refreshed from the current build.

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
- ✅ In-game full 8×8 type matrix and the wild/trainer run formula in Help (v0.21.0).
- ✅ Colour-independent status cues in battle: burned/poisoned/asleep/paralysed/frostbitten chips
  carry a glyph as well as their written label (v0.23.0).
- ✅ On-screen 1–4 badges on every battle move button (v0.23.0).
- ⬜ Text-size option independent of window scale.

## M8 — Testing and bug fixing (🟡)
- ✅ Reachability passes over the world graph.
- ✅ `npm test` — 540 headless data/logic checks.
- ✅ `npm run play` — full campaign, 8/8 sigils, credits seen.
- ✅ `npm run play:trainers` — campaign plus every one of 36 trainers.
- ✅ `npm run play:full` — every trainer and every wild species, box overflow and release.
- ✅ Browser checks of battle, weather, evolutions, box management, save export/import, credits,
  the Mercy panel, the three-step calm meter, Spared results and a failed Spare.
- ✅ Automated browser UI smoke: Playwright runs title → creator → starter → first battle → journal
  in a real Chromium context (v0.43.1).
- ✅ Browser checks of the stored moveset, the four-forget/keep dialog, a replacement, a skip, and a
  pending choice surviving reload.
- ✅ Browser check of Help's full type matrix, readable headers and legend at 1440×900 (v0.21.0).
- ✅ Browser check of Warden class framing and the trainer foe label following a switch (v0.22.0).
- ✅ Browser check of the burn status glyph and the four move-key badges (v0.23.0).
- ✅ Browser check of the trainer Mercy refusal panel and Run refusal (v0.23.1).
- ✅ Browser check of the post-game journal with a loaded late-game save: chapter title, rematch
  goals, guide count, and Warden count separate from route Aces (v0.24.0).
- ✅ Browser check of the collapsed and expanded route ledger: 8/36 summary, tier values, beaten
  marks, and menu scrolling at 1440×900 (v0.25.0).
- ✅ Browser check of a calmed wild battle: Soothe raised calm, `music.theme` switched to `mercy`,
  and no console errors were raised (v0.26.0).
- ✅ Browser check of Slagmoor's third door entering Tamsin's House, its interior scene and return
  warp (v0.27.0).
- ✅ Trainer-battle Mercy refusal and repeat-spare suppression in smoke and browser checks;
  first-spare flag setting covered in smoke (v0.23.1).
- ⬜ First-spare flag surviving a manual reload through the UI.
- ⬜ Hand-test the move dialog arriving from a natural battle level-up and the post-evolution prompt.
- ⬜ Independent balance pass by a human player.

## M9 — Performance (🟡)
- ✅ Baked zone maps removed per-step tile rebuilds; measured 60 FPS idle / 55 walking in the cloud
  browser after v0.16.1.
- ✅ Two-zone profiling recorded in `TESTING.md`; extra React memo boundaries were measured and
  reverted because they did not help.
- ⬜ Profile a 96-card box, a weather overlay and a fresh-tab two-zone pan; record numbers.
- ⬜ Verify creature sprite data-URL cache hit rate across battles.
- ⬜ Verify hint/sparkle timers do not leak across zone changes.

## M10 — Release polish (🟡)
- ✅ Ending credits with run statistics.
- ✅ Title copy updated to the eight-sigil build; no chapter-one-only wording.
- ✅ Save slots and a title-screen Continue/slot picker.
- ✅ Replayable credits (journal entry after completion).
- ✅ Move replacement choice when a fifth move arrives, backed by a stored moveset.
- ✅ Post-game journal chapter, visible chapter titles, rematch-peak sidebar and accurate Warden /
  trainer / guide counts (v0.24.0).
- ✅ Post-game route ledger: all 36 trainers, class, zone, beaten state, rematch tier and accessible
  row labels (v0.25.0).
- ⬜ Merge the development branch into `main` so the default branch is playable.
- ⬜ Final human playtest, balance pass and README media refresh.
- ✅ Native desktop packaging (Electron v0.35.0): Windows installer/portable/zip, Linux AppImage/tar,
  and a tag-triggered GitHub release workflow. Code signing and macOS remain open.

## M11 — Continuous gameplay-depth queue (next)
Ordered by player impact, not by implementation convenience:

1. ✅ **Automated browser smoke (v0.43.1):** Playwright runs title → creator → starter → first
   battle → journal in Chromium, with a CI workflow and failure traces/screenshots.
2. **More route texture:** authored micro-scenes, signs and optional encounters where routes currently
   repeat their trainer/grass pattern.
3. ✅ **Post-game rematch framing (v0.24.0–v0.25.0):** the journal opens a fifth chapter after the
   eighth sigil, tracks rematch wins and a tier-5 ladder, counts all 36 trainers and the 151-species
   guide, shows rematch peak in the sidebar, and carries a route ledger with every trainer's class,
   zone, beaten state and rematch tier.
4. **Optional battle presentation pass:** class-specific trainer intro poses and calmer battle
   variation remain; the Mercy sound cue and calm music state landed in v0.26.0.
5. **Field-guide windowing:** mount only the guide shelves near the scroll viewport. The menu shell
   is the remaining sub-60 cost after the creature clock was gated (v0.39.0).
6. **Title-screen art pass** and refreshed README screenshots.
7. ✅ **Post-game long road (v0.36.0; median anchor and route ramp v0.43.1):** after the credits,
   grass and roamer encounters follow the party's median level up to Lv. 100, with early routes
   easing down a few levels and the last route keeping the cap; a single carry does not pin a new
   catch's training band. The journal adds level-100 and 10-post-game-win aims, shows the highest
   level and long-road wins, and the Cairn acknowledges the changed valley.
8. ✅ **Overworld presentation (v0.37.0):** cosmetic terraces, a fixed south-east camera, faceted
   cliffs, contact shadows and row-sorted tall scenery; actor scale corrected. Collision and controls
   unchanged.
9. ✅ **Town-house massing (v0.38.0):** 112 px two-storey walls, pitched and timbered front gables,
   separate roof slopes and a visible east wall, all on the original collision footprint.
10. ✅ **Visible-only idle clock (v0.39.0):** the shared eight-frame creature clock subscribes only
   to sprites in view, with off-screen guide/box layout skipped; the long guide menu shell still
   needs windowing.
11. ✅ **Town silhouette and ground calibration (v0.40.0):** 84 px walls under 42 px roofs, the front
   gable drawn over the roof plane, entrance thresholds, broad ground tone and worn paths. The close
   camera still lets broad footprints dominate; a projection-consistency spike is next.
12. ✅ **Trainer-class battle identity (v0.41.0):** Warden, pilgrim and ace fights carry a persistent
   class tag and a first-meeting title card. Rematches keep the tag but skip the card.
13. ✅ **Campaign level curve (v0.42.0):** route trainers and Wardens scale from Millrace Lv. 10 to
   the Provost Lv. 100, wilds stay boss−2…−5, and the XP curve plus party sharing takes a normal run
   to the cap during the story instead of only in the post-game.

## Release gate
A checkpoint is only called stable when `npx tsc --noEmit`, `npm test`, `npm run test:browser`,
`npm run build` and `npm run play` pass, docs/changelog are current, and the working tree is committed
and pushed. The
game must never end a session broken, mid-edit or with an untested claim in place of a result.
