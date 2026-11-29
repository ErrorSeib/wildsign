# Handoff

Updated 2026-11-29 (v0.73.0). Read `AGENTS.md` first.

## This release (v0.73.0) — read this before the State section below

- **BL-006, batch four.** Eight backlog-named families now carry one line per
  stage: Chirpet / Warblewing / Songstorm, Pipwing / Swoopclaw / Galecrest,
  Mothlet / Veilmoth, Driftling / Driftwing, Swifttail / Talonstorm, Cloudpup /
  Cloudhound, Gritling / Shalefist / Bedrockon, Flintlet / Flintlance. **30 of
  84 families are fully staged**, up from 22. The audit now fails when two
  stages of a counted family are byte-identical or share 60% of their content
  words after stage vocabulary is stripped, so a substituted stage word is a
  red build. `STAGED_FAMILY_FLOOR = 30` in `scripts/content-audit.ts`.
- **BL-089 is closed.** `CHANGELOG.md` is monotonic: 93 version headings,
  0.73.0 on top, 0.69.0 restored from `docs/releases/0.69.0.md`, the one
  non-bracketed heading normalised, every older body preserved verbatim.
  `npm run changelog:check` runs inside `npm test` and fails on disorder,
  duplicates, empty entries, or a top entry that disagrees with
  `package.json`.
- **Zero sealed object approaches.** `standableAt()` answers "can a player
  stand here" — walkable, unblocked and not a one-way ledge — and the sweep
  asks that instead of `blockedAt`. **0 of 127 object approaches sealed, 0
  door approaches unreachable, 5,670 real steps over 18 zones.** The workshop
  doorstep and both playthroughs still walk.
- **v0.73.0 is published.** Release id `462264971`, tag `v0.73.0` on
  `e7f39bf3d7a2f3e19acd38c232b96a8ee155799a` (`release: 0.73.0`,
  `package.json` at 0.73.0), seven assets, `Publish and verify` green in run
  `46251788155`. Sizes, GitHub digests and the `SHA256SUMS.txt` cross-check:
  `docs/releases/0.73.0-evidence.md`.
- **Browser smoke on that commit:** run `46252846366`, **success** (run #121,
  job "Title to journal", 62 s).

## Previous release (v0.72.0) — kept for the record

- **BL-007 is closed.** `blockedAt()` owns collisions: tiles, props and zone
  objects, with an optional `taken` set so cleared caches stop blocking. The
  store, planner and audit no longer keep their own copies.
- **`npm test` now runs `collision:pass`** — 5,670 real steps over 18 zones,
  every door and object approached with the real `move()`. It fails by name
  when the map model and the step function disagree.
- **137 of 155 species have authored ACT options**, floor pinned at 137 in
  `scripts/content-audit.ts`. The roster lives in `src/game/acts/*.ts`.
- **`gate:parity`** compares the commands in `gates.yml` and `release.yml`
  and fails `npm test` if they differ. The `uses:` refactor is blocked by
  GitHub: the Actions token may not edit workflow files.
- Open: BL-006 staging (22 of 84 families staged; the eight families named
  in the backlog still shared a family note), BL-089 changelog ordering below
  0.68.0, one sealed object approach — all three closed in v0.73.0 — and the
  standing gaps: human playtest, audio mix, frame budget.

- **v0.72.0 is published.** Release id `462244610`, tag `v0.72.0` on
  `e357180`, seven assets, `Publish and verify` green in run `46248934303`.
  Sizes, digests and the SHA256SUMS cross-check:
  `docs/releases/0.72.0-evidence.md`.
- **Browser smoke on that commit:** run `46249968877`, **success** (61 s,
  run #112).

The State block below describes v0.71.0 and is kept for history.

## State

- Authoritative branch: **`development`**.
- Latest release: **`v0.71.0`** — development prerelease, published
  2026-11-29T08:50:45Z, release id `462210714`, tag on
  `a3a8e656a8019c003fa318050fa91b5befb4047e`, seven assets. `Resolve version`,
  `Gates`, `Package Linux`, `Package Windows` and `Publish and verify` all
  succeeded (run `46243709559`). Per-asset sizes, GitHub digests and the
  `SHA256SUMS.txt` cross-check: `docs/releases/0.71.0-evidence.md`.
- Browser smoke on that commit: run `46244694157`, job "Title to journal",
  **success** (57 s, run #82), `development` at `a3a8e65`.
- Since v0.70.0: **ACT has effects** (`src/game/act.ts`, eight effect ids,
  thirty-three authored species, an `open` route to a spare at two calm, trainers
  still take the debuff), **the resolution path left the store**, **the effects
  are gated** (`content-audit` invariants plus `npm run act:pass` inside
  `npm test`), **BL-090 is closed** (`.github/workflows/gates.yml` runs the gate
  list on every source push), **BL-006 batch three** (eight families, seventeen
  species), and **BL-089 is partly closed** (0.71.0 and the missing 0.70.0 entry
  prepended to `CHANGELOG.md`; the 185,633 bytes below them were asserted
  untouched).
- The 84 KB `store.ts` was never hand-written: `tools/apply-act-refactor.mjs`
  applied anchored replacements in a workflow that gated the result before
  pushing, then deleted itself. That is the pattern for any future store change.
- Stack unchanged. No save key, roster id, zone id, trainer, chapter or species
  name was touched. `open` is battle-only state and is never serialised.

## Next three actions

1. **BL-006, batch five.** 30 of 84 families are staged. Take the next eight
   backlog-named families, give every stage its own body-plan-grounded line,
   and raise `STAGED_FAMILY_FLOOR` to the number the audit actually reports.
   Do not count a family whose stages only swap a stage word.
2. **BL-004 — behaviour lines with a consumer.** Nothing reads a per-species
   behaviour line yet, which is why authoring it would be dead data. Build the
   wild-encounter description path first, then author the lines and gate them.
3. **BL-020 / BL-023 — world density.** Three optional areas with a reason to
   visit, and a second approach into each of the first three holds. That is the
   highest-impact gap left in how the campaign reads to a player.

## Blockers

- **Owner decision:** the working title's trademark exposure and the final name
  (see `NEEDS_USER.md`). Identifiers are frozen until then.
- **Owner decision:** whether `main` should become `development`'s target. The
  safe one-command merge is documented in `NEEDS_USER.md`.
- **Hardware:** audio mix, frame budget and human playtest need a person with a
  machine. They gate stable promotion, not prereleases.
- **Unsigned binaries:** Windows SmartScreen warns on first run (BL-083).
- **No local checkout in the agent environment.** The repository is private and
  the session has no credentials, so there is no `git clone`: every change is
  authored through the GitHub API against files read from the API, and every
  gate runs in CI. Never claim a gate passed unless a workflow run says so. A
  full-file upsert is the only write path; anything larger than about 40 KB is
  edited by a committed one-shot script that is gated before it pushes (see
  `tools/apply-*.mjs` in the history).
- **Doc debt:** none known. `CHANGELOG.md` is sorted and gated by
  `npm run changelog:check`, and `docs/releases/<version>.md` carries the long
  form of each release. The whole-file upsert is still the write path for the
  changelog, so keep the in-file entry short.

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, push to
`development`. The workflow does the rest and refuses to publish twice for the
same tag.

Two things the workflow does that the notes file must not:

- It **appends** the download table, the verify block and the saves section to
  the release body. Do not repeat them in `docs/releases/<version>.md` or the
  published page shows them twice.
- It **verifies** by downloading every asset back and checking it against
  `SHA256SUMS.txt`, and by confirming the tag points at the commit it built.
  That job is the evidence; the checkmarks alone are not. Cross-check the
  published checksums against the API's per-asset `digest` field and record the
  result in `docs/releases/<version>-evidence.md`.

To republish an existing version dispatch `release.yml` on `development` with
`force: true`. It rebuilds, re-uploads with `--clobber`, prunes anything the
build did not produce, and only goes green when the release contains exactly the
built files, their checksums match on download, and the tag points at the commit
it built.
