# Poketales: Undermon — Project Goal (source of truth)

This file is the authoritative statement of what WILDSIGN is meant to be. If context is
lost, read this first, then `PROGRESS.md`, then `TODO.md`.

## Vision

A creature-capture RPG about a valley where the Wardens cut **eight sigils** out of something
that was whole, and the road north has been shut by the people who hold the foundry.
You are Rook's apprentice. You pick one of three creatures, beat your rival, and then go and
find out what the sigils were for.

In-world the creatures are called **Undermon**, and the product is **Poketales: Undermon**
(previously worked as *WILDSIGN*; the Wildsign itself remains the legendary fusion, not the
title). Internal identifiers, storage keys and file names keep the old spelling on purpose.

It must read as an authentic Game Boy Advance-era pixel game: 16px tiles drawn at 4x, 16x32
walkers, 64x64 creatures, a 20 x 11.25 tile widescreen view, stepped camera movement, chunky
UI. Not a tech demo — a game with authored routes, towns with opinions, and a proper ending.

## Hard requirements carried through the whole project

### Content
- **151 creatures** in the field guide (`DEX_COUNT` = 151), all original names and designs.
- **4 legendaries** outside the guide: the three Keepers — **Sunder, Hush, Wander** — and the
  fused **Wildsign**.
- Evolution structure: **83 lines** = 15 three-stage (45 species, 29.8%), 38 two-stage
  (76 species, 50.3%), 30 single-stage (30 species, 19.9%).
- **8 types**: Verdant, Tide, Ember, Volt, Stone, Gale, Gloom, Frost — with an effectiveness
  chart, status effects, and type-tuned capture devices.
- **8 device types** (one neutral + one per type), **3 healing tiers**, status cures, revives.

### Mechanics
- Turn-based battles: moves with PP, type effectiveness, STAB, stages, statuses, switching,
  running, catching, trainer teams, XP share, level-up move learning, evolution.
- **Battle pacing is adjustable** (Normal 620 ms a line, Fast 310, Instant 155) and remembered
  per machine: a thousand-battle post-game must not be gated behind reading speed.
- **The field guide is a plan, not a trophy case**: all 151 entries are always listed, unseen
  ones as numbered slots, and a caught entry names its habitat and its evolution (into what,
  at what level, or from what).
- **One-way ledges**: a ledge is hopped over, never stood on, so it is genuinely one-way.
- **Seamless outdoor world**: outdoor zones share one tile grid; walking across a boundary is
  an ordinary step, the camera pans, both zones are drawn. Interiors are entered through
  doors and may fade.
- **Journal aims as data**: goals declare a flag or a counter; new chapters are data edits.
- Save/load to `localStorage` under `wildsign-save-v1`.

### World
- **Eight towns**, each with a shop, a mender, people to talk to and a reason to exist:
  Alder Hollow (home), Slagmoor (quarry), Bellwether (market and bell), Saltmarch (tide flats),
  Coppervale (smelter), Highfen (fresh water), Thornhollow (orchard) and Vesper Keep (the
  Ashguild seat, where the Provost holds the eighth sigil).
- Routes and shrines between them: Millrace Path, Slagmoor Road, Cairn Hollow, The Ashgate,
  the Foundry Yard, plus interiors.
- **One sigil per town**, eight in total. Each town's Warden must be beaten before its north
  gate opens; the eighth is held by the final boss.
- Wild zones with authored encounter tables, visible roamers, trainers, NPCs, signs, items.
- The **Cairn** is the only place the three Keepers can be put back together; the fusion is
  wired to `canFuseNow()` and produces the Wildsign.
- Story gate: the moor is closed until the player earns the Hollow sigil.

### Presentation
- Every tile and creature is generated pixel art (`pixel.ts`), no external art assets.
- Animated tiles (grass, water, flowers) pre-baked into 3-frame strips, played by CSS.
- WebAudio synthesised sound effects; no audio files, no external licences.
- Battle and zone transitions are wipes, not cuts.

## Acceptance criteria

A build is "release quality" when all of these are true:

1. A new player can start, choose a starter, win the first rival fight, earn the sigil, cross
   into the moor, reach Slagmoor, find the Cairn and fight a Keeper without a dead end or a
   missing interaction.
2. Every warp and world seam is walkable in both directions and no object, item or NPC is
   unreachable (checked by a reachability pass, not by eye).
3. No runtime console errors during a scripted playthrough.
4. Battle, catch, level-up, evolution, healing, shopping, saving and loading all work from the
   UI, not just the store.
5. The journal shows the current chapter and completes aims as they are achieved.
6. `npm run build` (tsc + vite) is clean.
7. The game holds 60fps while walking with two zones rendered.
8. Documentation (this file, PROGRESS, CHANGELOG, TODO, KNOWN_ISSUES, TESTING, DECISIONS)
   is current and honest.
9. The guide lists all 151 species at every stage of a run, shows habitat and evolution for
   caught species, and its data is derived from the encounter tables rather than hand-written.
10. Battle pacing can be changed to Fast or Instant from Settings and survives a reload.
11. All eight sigils exist, each with its Warden and its town; the last is held by the boss.
12. Money has a repeatable source, so the orb economy cannot dead-end (wild wins pay).
13. A run can be exported to a file and loaded again, so one browser profile is not a single
    point of failure.
14. Every route between towns has at least two trainers, so travel is a series of encounters
    rather than a corridor (ten exist; both early routes carry two).
15. Catching pays: a first entry earns a survey bounty and every 25 entries earns a milestone,
    so completing the guide funds the orbs it consumes.

## Explicitly out of scope (discussed and deferred)

- Native Linux/Windows/Android builds: planned as Tauri 2 + GitHub Actions, not started.
  Requires Rust toolchain and Android SDK locally — noted in `NEEDS_USER.md`.
- A reskin/recompilation of an existing commercial game — rejected; this is an original game.
- Public hosting/deployment — not authorised.

## Non-negotiables

- Never reduce scope to declare completion.
- Never claim untested behaviour as verified.
- Never publish, spend money, or make public anything without permission.
