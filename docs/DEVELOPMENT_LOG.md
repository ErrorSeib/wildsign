# Development log

Newest first. One entry per working session. Keep it factual: what changed, what
was verified, what was not.

---

## 2026-11-29 (2) \u2014 the first objective is a walk again (M2, v0.70.0)

**BL-088, in the game.** Leaving Rook's workshop, the millrace bridge lands the
player at `(8,6)` and the doorstep is `(6,6)`. `rook_bench` at `(7,6)` and
`town_sign` at `(7,7)` sat across that approach, so the only legal route ran up
the lane between the houses, west along the top of town, down the west edge and
back east under the buildings \u2014 about twenty steps, with nothing in the town
mentioning them. The bench was authored there before props became solid in
v0.66.

The bench now sits at `(9,5)`. The route is `L L U`: two steps and the doorway.
The correction is applied in `campaign.ts`, which is already the last pass over
the assembled map; `BASE_ZONES`, `NORTH_ZONES` and `TOWN_DECOR` are merged before
it runs. That was chosen over a full-file rewrite of the 72 KB map from a cloud
session, where one changed tile would be invisible in the diff. `LAYOUT_FIXES`
carries the reason next to the coordinates.

**Gated twice.** `test:content` imports `ZONES` and walks it with the game's own
rule \u2014 `WALKABLE`, `blockedAt`, and standing objects, the same triple
`scripts/playthrough.ts` had to learn. It fails when the bridgehead is more than
three steps from the doorstep, when the spawn cannot reach it, or when any door
in any zone has no walkable approach. The browser spec asserts the route length
before walking it, so a re-blocked doorway fails in seconds and names the reason.

**BL-006, batch one.** `LineDef` takes `stages`, one note per evolutionary stage.
Seven families authored: Spriglet, Emberling, Finlet, Kitewing (which shipped
empty), Monolith (which duplicated Cobbleknight), Zaplet and Shadeling \u2014
18 species. Nothing renamed; no stat, type, learnset, evolution or id moved. The
audit pins those seven families and prints how many of the 151 still share a
family note, so the next batch has a number to move.

**Pacing.** `wildBand` narrowed from boss-5..boss-2 to boss-3..boss-2. The bottom
of the old band was a creature you could neither lose to nor learn from, which is
the definition of an XP tax. The top is unchanged, so no area outranks its
authored peak. Both full playthroughs and the trainer pass remain the check.

**A self-inflicted wound, recorded.** The BL-006 commit landed `PLACEHOLDER` as
the content of `creatures.ts` \u2014 a broken tree, live on `development` for two
minutes. It was caught by the next commit's own read and repaired in `39e11ca`.
The lesson is concrete: a full-file upsert is the only write path here, so the
payload has to be assembled before the call, not during it.

**Verified.** Browser smoke green on `9cda0c8` (run `46239579400`, job
"Title to journal", 56 s) and on `39e11ca` (run `46239637402`, same job, 49 s).
Release gates and the asset check are recorded below once the release run
reports.

**Found, not fixed.** `release.yml` skips its `Gates` job whenever `package.json`
keeps its version, so a push that changes `src/` but not the version gets a
*browser-smoke* run and nothing else. That is why the new audit's first real
execution was inside the release run itself. Filed as BL-090.

**Not verified.** No human playtest, audio mix, frame budget or visual review:
no audio device, no GPU, no tester. Binaries unsigned (BL-083).

---

## 2026-11-29 \u2014 Content honesty and the browser suite (M2, v0.69.0)

**Roster.** Two species (`Kitewing`, `Stormcrow`) had `flavor: ''` and seven
single-stage species reused another family's line verbatim: `Monolith` /
`Cobbleknight`, `Voltmane` / `Zaplet`, `Arcwyrm` / `Coilit`, `Glacierine` /
`Snowlet`, `Rimecolossus` / `Icikle`, `Umbrawraith` / `Shadeling`,
`Nightwarden` / `Hollowling`. All eight lines rewritten. No stat, type, move,
learnset, id or evolution changed.

**ACT.** `actReaction()` returned a type-keyed sentence and ignored `actionId`,
so every pair of body-plan acts answered identically \u2014 Pet and Fetch produced
the same line. Ten per-action replies added; the type reaction stays as the
fallback. This is flavour only: no battle number moved.

**New gate.** `scripts/content-audit.ts`, wired into `npm test` as
`test:content`. Checks roster shape (151 + 4, dense ids), field notes (present,
>= 24 chars, punctuated, no cross-family duplicates), learnsets (ordered,
inside the level cap, no unknown moves), evolution links (same family, next
stage) and ACT coverage (three options, unique labels, two *different* replies).

### Browser smoke: red for two releases, diagnosed and green

Red since before v0.68.0 and never investigated. Four defects, every one of them
in the harness, none in the game:

1. The failure reason was only in an uploaded artifact, so a red run said
   "exit code 1". The workflow now tees Playwright's output and republishes the
   failing assertion plus a slice of the page snapshot as check annotations.
2. The spec asked the walker to stand *on* `6,5`, the doorway of Rook's
   workshop. `WALKABLE` in `zones.ts` is `. , g F f s ~ P v` and never includes
   `D`: a door is a wall you step into, and the warp fires on the step toward
   it. The test was demanding a move the engine forbids.
3. The walker pressed one direction per axis, fifty times, and treated a press
   swallowed by the ~190 ms movement cadence as a permanent wall.
4. The route itself was wrong. A distance-ordered greedy walker was tried twice
   and failed twice, stopping at `8,4` and then at `8,6`. Both failures were
   correct behaviour: the town has no short route to Rook's doorstep.
   `scripts/playthrough.ts` is explicit about why \u2014 its planner treats zone
   objects as solid (`blockers() = objectAt() || blockedAt()`) \u2014 and two props
   sat across the approach. That defect is fixed in v0.70.0 (BL-088).

What fixed the harness: the spec now imports the same `ZONES`, `WALKABLE` and
`blockedAt` the game uses, runs BFS, and recomputes the route from the tile the
player is actually standing on after every keypress. It still drives the real
keyboard at the real cadence, and every assertion is unchanged. Coordinates are
no longer something a human has to keep true.

**Published.**
[`v0.69.0`](https://github.com/kidseib/wildsign/releases/tag/v0.69.0) \u2014
prerelease, not draft, 7 assets, `target_commitish`
`bf6f19685a05aca40bdae48e61e2e8d6c9ae97e3`. Run `46238139559`: Gates, Package
Linux, Package Windows and Publish-and-verify all succeeded. Asset sizes: Linux
`tar.gz` 120,141,357 B, `AppImage` 125,871,849 B, `win.zip` 153,743,445 B,
`Windows-Portable.exe` 110,846,183 B, `Windows-Setup.exe` 120,932,007 B,
`source.zip` 43,927,645 B, `SHA256SUMS.txt` 640 B.

**Not verified.** No human playtest, audio mix, frame budget or visual review.
Binaries unsigned (BL-083).
