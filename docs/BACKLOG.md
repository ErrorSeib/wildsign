# Backlog

Stable IDs. Never renumber; close and add. Priority: P0 blocks a release, P1 is
the current milestone, P2 next, P3 later.

## M2 \u2014 content honesty (P1)

- ~~**BL-001** `Kitewing`/`Stormcrow` ship with empty flavour text.~~ Closed
  v0.69.0 \u2014 the family now has a line, and the gate fails on empty text.
- ~~**BL-002** Seven species reuse another species' flavour verbatim.~~ Closed
  v0.69.0 \u2014 all eight lines rewritten.
- ~~**BL-003** Add a test that fails on any duplicate or empty flavour string.~~
  Closed v0.69.0 \u2014 `scripts/content-audit.ts`, run by `npm test`.
- ~~**BL-004** Give every species exactly one behaviour line used in the wild.~~
  Closed v0.76.0 — `wildFieldNote(sp)` feeds every wild battle intro from the
  same `flavor` field the Guide and CHECK read. No second table.
- **BL-005** Renumber `KNOWN_ISSUES.md` to `KI-###` and cross-reference here.
- ~~**BL-006** Author a distinct field note for every evolutionary stage.~~
  Closed v0.76.0 — **all 53 multi-stage families are fully staged**, 0 of 151
  guide species share a family note, and there are 155 distinct field notes. A
  single-stage family (`Monolith`) had been counted in the old tally; it is
  excluded, and `STAGED_FAMILY_FLOOR` is the true 53. The audit still fails on
  byte-identical stages and on pairs that share 60% of their content words
  after stage vocabulary is stripped; keep those checks for any future family.
- ~~**BL-007** One rule, two implementations.~~ Closed v0.72.0 — `objectAt()`
  folds objects into `blockedAt()`, the store, planner and audit share it, and
  `collision:pass` walks every door and object approach with the real `move()`.
- ~~**BL-088** The first objective is behind a wall of scenery.~~ Closed v0.70.0
  \u2014 `rook_bench` moved from `(7,6)` to `(9,5)` in `LAYOUT_FIXES`, so the
  workshop doorstep is two steps from the bridge. Gated by the audit's route
  check and by the smoke spec's route assertion.
- ~~**BL-089** `CHANGELOG.md` ordering and history.~~ Closed v0.73.0 — 93
  version headings sorted strictly descending, 0.69.0 restored from
  `docs/releases/0.69.0.md`, every older body preserved, and
  `npm run changelog:check` wired into `npm test` so it cannot drift back out of
  order. Long-form notes stay in `docs/releases/<version>.md`.

## M3 \u2014 combat decisions (P1)

- **BL-010** Data model: one ACT per species with an effect id. Blocked on file
  reachability, not design: the effect is applied in `store.ts` (84 KB). Extract
  the ACT handler into its own module first.
- **BL-011** Implement effect vocabulary (guard down, reveal, delay, calm).
- **BL-012** Battle UI: show the ACT and its effect before confirming.
- **BL-013** Mercy conditions on named trainers.
- ~~**BL-014** Log line for every ACT so the player can learn the system.~~
  Closed v0.69.0 \u2014 every act has its own reply; the gate fails if two acts
  answer identically.
- **BL-015** Balance pass: wild battles 3\u20136 turns. The v0.70.0 wild-band change
  removes the low end of the grind; turn counts themselves are still unmeasured.

## M4 \u2014 world density (P2)

- ~~**BL-020** Three optional areas with a reason to visit.~~ Closed v0.76.0 —
  the Hum Cellar under Rook's Workshop (v0.74.0), the Bell Vault under
  Bellwether (v0.75.0), and the Drowned Shift under Slagmoor (v0.76.0: Nell,
  three-wheel flood puzzle, once-only Grand Elixir, static Frostjaw L26). All
  three are optional, signposted only by their doors, and in the collision
  sweep.
- ~~**BL-025** Every visible facade door must be a real place.~~ Closed
  v0.76.2 — `src/game/interiors.ts` builds all thirteen remaining doors from
  one shared shell, each with a want, a flag-dependent line/notice and a hidden
  reward. `SEALED_DOOR_LINES` is removed; content audit fails any `D` without a
  warp into an enterable, exitable room. Collision sweep now walks **36 zones,
  7,303 steps, 190 objects, 0 sealed approaches, 0 unreachable doors**.
- **BL-021** Journal-backed side quest system (6 quests).
- **BL-022** Interactive objects with persisted state.
- **BL-023** Two approaches into each of the first three holds.
- **BL-024** Earned fast travel between discovered holds.

## M5 \u2014 art pass 1 (P2)

- **BL-030** Lock the master palette and document it.
- **BL-031** Author 20 flagship species end to end (sprite, motion, cry, lines).
- **BL-032** Silhouette test for all 155 species.
- **BL-033** Authoring guide update in `creature-art.md`.

## M6 \u2014 boss scenes (P2)

- **BL-040** Phase framework for Warden fights.
- **BL-041** Rewrite 8 Warden encounters as scenes with dialogue beats.
- **BL-042** Unique arena framing per hold.

## M7 \u2014 story pass (P3)

- **BL-050** Want/fear sheet for all 36 trainers.
- **BL-051** Rival encounters as character beats.
- **BL-052** Record choices; reference them two chapters later.
- **BL-053** Legendaries as characters with a position.

## M8 \u2014 audio (P3)

- **BL-060** Cry generator over existing synth primitives.
- **BL-061** Per-species cry table for 155.
- **BL-062** Reactive battle music (low HP, Mercy path).
- **BL-063** Ambient bed per biome.
- **BL-064** Mix options persisted in prefs.

## M9 \u2014 replay (P3)

- **BL-070** Route divergence at the midpoint.
- **BL-071** Rematch tiers with new lines.
- **BL-072** Post-game collection goals.

## Engineering (mixed)

- **BL-080** Keep the release pipeline green; fix red within one session.
- **BL-081** Save fixture test across releases.
- **BL-082** Measure the frame budget on real hardware.
- **BL-083** Investigate code signing (owner/cost decision).
- **BL-084** Docs: keep the map in `docs/README.md` accurate.
- **BL-090** `release.yml` skips `Gates` whenever the version in `package.json` is
  unchanged, so a push that changes `src/` but not the version runs only the
  browser smoke suite \u2014 no typecheck, unit, content or playthrough gate. A v0.70.0
  audit defect would have reached `development` unnoticed. Add a push-triggered
  gates workflow.
