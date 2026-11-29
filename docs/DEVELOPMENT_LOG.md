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

**Browser smoke, finally diagnosed.** Red since before v0.68.0 and never
investigated. Three defects, all in the harness:

1. The failure reason was only in an uploaded artifact, so a red run said
   "exit code 1". The workflow now tees Playwright's output and republishes the
   failing assertion plus a slice of the page snapshot as check annotations.
2. The spec walked to `6,5`, which is the doorway of Rook's workshop.
   `WALKABLE` in `zones.ts` is `. , g F f s ~ P v` and never includes `D`: doors
   are walls you step into. The test was asking for a move the engine forbids,
   so it could only ever have failed. It now stands on `6,6` and presses Up.
3. `walkTo` picked one direction per axis and pressed it fifty times, then
   treated a single swallowed keypress as a permanent wall. It now orders the
   four neighbours by distance, remembers edges it bounced off, prefers
   unvisited tiles, and retries a step three times before condemning it.

A tiles-only BFS over `zones.ts` reaches `6,6` from `8,6` in two steps, so the
map and the engine were right here and the harness was wrong.

**Published.** [`v0.69.0`](https://github.com/kidseib/wildsign/releases/tag/v0.69.0),
built by `release.yml` from the release commit on `development`. Verification
follows the release contract: workflow green, release non-draft, every asset
downloaded back and matched against `SHA256SUMS.txt`, tag commit equal to the
built commit. Any claim that this passed is taken from the run, not assumed.

**Not verified.** No human playtest, audio mix, frame budget or visual review:
no audio device, no GPU, no tester. Binaries unsigned (BL-083).

**Found, not fixed.** `blockedAt()` is documented as the single source of truth
for walkability but consults only tile artwork and `SOLID_DECOR`; zone
`objects` are invisible to it. Filed as BL-007.
