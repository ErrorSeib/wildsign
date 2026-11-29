# Development log

Newest first. One entry per working session. Keep it factual: what changed, what
was verified, what was not.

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
   correct behaviour: **the town has no short route to Rook's doorstep.**
   `scripts/playthrough.ts` is explicit about why \u2014 its planner treats zone
   objects as solid (`blockers() = objectAt() || blockedAt()`), and two props
   sit across the approach: `rook_bench` at `(7,6)` and `town_sign` at `(7,7)`.
   The reachable way in goes up the lane between the houses, west along the top
   of town, down the west edge and back east under the buildings. Every step of
   that detour is *further* from the goal, so no distance heuristic will ever
   take it.

What fixed it: the spec now imports the same `ZONES`, `WALKABLE` and
`blockedAt` the game uses, runs BFS, and recomputes the route from the tile the
player is actually standing on after every keypress. It still drives the real
keyboard at the real cadence, and every assertion is unchanged. Coordinates are
no longer something a human has to keep true.

Verified green on `3df0f4d` (run `46238512476`, job "Title to journal",
conclusion `success`, 75 s).

### Published

[`v0.69.0`](https://github.com/kidseib/wildsign/releases/tag/v0.69.0) \u2014
prerelease, not draft, 7 assets, `target_commitish`
`bf6f19685a05aca40bdae48e61e2e8d6c9ae97e3` (the release commit on
`development`). Run `46238139559`:

| Job | Result |
| --- | --- |
| Resolve version | success |
| Gates (typecheck, unit, `test:content`, battle, both playthroughs, text QA, build) | success |
| Package Linux | success |
| Package Windows | success |
| Publish and verify (downloads every asset back, checks `SHA256SUMS.txt`) | success |

Assets, from the release record: Linux `tar.gz` 120 141 357 B, Linux
`AppImage` 125 871 849 B, `win.zip` 153 743 445 B, `Windows-Portable.exe`
110 846 183 B, `Windows-Setup.exe` 120 932 007 B, `source.zip` 43 927 645 B,
`SHA256SUMS.txt` 640 B. The tag was not moved, no asset was replaced.

The harness fix landed *after* `bf6f196`, so it is not inside the v0.69.0 source
archive; it ships with the next release. Nothing in the shipped binaries
differs either way.

### Found, not fixed

- **BL-088, onboarding.** The direct route from the bridge to Rook's workshop is
  sealed by `rook_bench` `(7,6)` and `town_sign` `(7,7)`. The first objective of
  the game therefore requires a detour a new player has no way to guess. Patch:
  move `rook_bench` from `(7,6)` to `(9,5)` in the `alder_hollow` objects \u2014
  still a bench by the lane, no longer standing in the doorway. The smoke suite
  will prove it: the BFS route drops from roughly twenty steps to three.
- **BL-007 restated.** `blockedAt()` covers tiles and `SOLID_DECOR` only; zone
  `objects` are made solid by the store's move path, which the playthrough
  planner has to mirror. Two places encode one rule.
- **BL-006.** 147 species still share their family's field note across stages, so
  the field guide reads the same for a Wisp and its final form.

**Not verified.** No human playtest, audio mix, frame budget or visual review:
no audio device, no GPU, no tester. Binaries unsigned (BL-083).

**Next.** BL-088 (one-line map fix, harness-proved), then BL-006 in families of
five so each release can be checked by eye, then BL-010/BL-011.
