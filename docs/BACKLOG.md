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
- **BL-004** Give every species exactly one behaviour line used in the wild.
- **BL-005** Renumber `KNOWN_ISSUES.md` to `KI-###` and cross-reference here.
- **BL-006** Author a distinct field note for every evolutionary stage. Two
  stages of one family sharing a note is now the only duplicate the gate allows.
  147 species affected; do it a family at a time so each batch can be read.
- **BL-007** One rule, two implementations. `blockedAt()` covers tile artwork and
  `SOLID_DECOR`; zone `objects` are made solid by the store's move path, which
  `scripts/playthrough.ts` has to mirror by hand
  (`blockers() = objectAt() || blockedAt()`) or its planner walks into a barrel
  forever. Nothing pins the two together, and the browser suite failed for two
  releases on the seam. Extract a single `solidAt(zone, x, y)` used by the store,
  the planner and the test, and add a case that fails if a prop becomes walk-through.
- **BL-088** The first objective is behind a wall of scenery. A new player leaves
  Rook's workshop, crosses the bridge and walks at the door from the east; two
  objects sit across that approach \u2014 `rook_bench` `(7,6)` and `town_sign`
  `(7,7)` \u2014 so the only legal way in is up the lane between the houses, west
  along the top of town, down the west edge and back east under the buildings.
  Nothing hints at that route; the browser suite had to run a BFS to find it and
  cost this project three failed CI cycles. Patch: move `rook_bench` to `(9,5)`,
  still a bench in the lane and no longer in the doorway, and leave the signpost
  where it is. Proof is the harness itself: the route from `(8,6)` to `(6,6)`
  drops from about twenty steps to three.

## M3 \u2014 combat decisions (P1)

- **BL-010** Data model: one ACT per species with an effect id.
- **BL-011** Implement effect vocabulary (guard down, reveal, delay, calm).
- **BL-012** Battle UI: show the ACT and its effect before confirming.
- **BL-013** Mercy conditions on named trainers.
- ~~**BL-014** Log line for every ACT so the player can learn the system.~~
  Closed v0.69.0 \u2014 every act has its own reply; the gate fails if two acts
  answer identically.
- **BL-015** Balance pass: wild battles 3\u20136 turns.

## M4 \u2014 world density (P2)

- **BL-020** Three optional areas with a reason to visit.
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
