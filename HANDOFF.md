# Handoff

Updated 2026-11-29 (v0.76.3). Read `AGENTS.md` first.

## This release (v0.76.3) — read this before the State section below

- **Thirteen rooms, not one room thirteen times.** The shared `RoomSpec`/
  builder in `src/game/interiors.ts` remains one kit, but each room has its own
  floor plan, palette, floor/wall treatment, light pools, trade props, ambient
  bed, want shape, changed-after-flag consequence and keepsake. Full table in
  `docs/releases/0.76.3.md`.
- **New axes, not thirteen engines.** Tile glyphs `1 2 3 4 5 7 8 N`, thirteen
  trade props, thirteen key items, thirteen room motifs and thirteen distinct
  2.4 s WAV beds in `public/audio/rooms/`. `ambience.ts` plays one bed at a time;
  Electron's app protocol serves `.wav` as `audio/wav`.
- **The audit rejects interchangeability.** Duplicate floor plan, palette,
  light/tint signature, prop set, want kind, room name, reward identity or
  dialogue line all fail. Missing/identical audio, placeholders, stubs,
  unclosed lines, missing trade props, and unreachable mats/doors/objects also
  fail. No two rooms are interchangeable.
- **Local evidence.** `npx tsc --noEmit` clean; `npm test`: 781 smoke checks,
  190 objects, **36 zones, 7,656 collision steps, 0 sealed approaches, 0
  unreachable doors**, 13 unique rooms, 13 ambient beds, act 1,342/1,342, gate
  parity, changelog. `battle:pass` 3,992/3,992; both playthroughs complete with
  all 36 trainers; build 667.06 kB (213.96 kB gzip), CSS 55.78 kB. Chromium is
  missing `libglib-2.0.so.0` locally, so the evidence workflow runs text QA and
  captures six rooms; evidence lives in `docs/releases/0.76.3-evidence.md`,
  `docs/releases/0.76.3-audio-proof.txt` and `docs/screenshots/0.76.3/`.
- **Not verified.** Human playtest, audio mix, frame budget, controller and
  packaged-binary execution. No creature, save key or existing zone was removed
  or renamed.

## Previous release (v0.76.2)

- **Every visible facade door now opens.** Thirteen `D` tiles in Bellwether,
  Saltmarch, Coppervale, Highfen, Thornhollow and the Bell Vault used to print a
  sealed-door line. They are all working warps into the shared interior kit now,
  and each room returns to its own doorstep. No `SEALED_DOOR_LINES` fallback
  remains.
- **The kit.** `src/game/interiors.ts` gives every room the same 11×8 shell,
  built-in furniture, lit landmark, ambient tint, walkable `M` doormat and exit.
  Each has a person with a concrete want, a notice and NPC line that change
  after the local sigil, and a hidden reward. The rooms: Lamp Room, Wool Loft,
  Net Loft, Brine House, Assay Office, Dye Works, Mold Loft, Fen Apothecary,
  Reed Loft, Cider Cellar, Grafting Shed, Press Room and Bell Ossuary.
- **Enforced, not described.** Content audit fails any visible `D` without a
  warp at its exact tile, a warp to a missing zone, a barrier landing, a
  destination with no exit, or a kit room missing its want, changed notice or
  hidden reward. Smoke walks all thirteen doors with the real store and toggles
  each flag to prove the person's line changes.
- **Evidence.** `npx tsc --noEmit` clean; `npm test`: 781 smoke checks, 190
  objects, **36 zones, 7,303 collision steps, 0 sealed approaches, 0 unreachable
  doors**, every visible door a warp into an enterable and exitable room, act
  1,342/1,342, gate parity, changelog. `battle:pass` 3,992/3,992; both
  playthroughs complete with all 36 trainers; build 650.82 kB (209.00 kB gzip),
  CSS 55.70 kB. Local `test:text` cannot launch Chromium (`libglib` missing); the
  release Gates job ran it and passed. Human playtest, audio mix and frame
  budget remain unverified.
- **Published.** v0.76.2 is [release `462423018`](https://github.com/kidseib/wildsign/releases/tag/v0.76.2),
  tag on `a7393cd0e6f6d10088554371ebdd0d60ddae76b4`, seven assets,
  `draft:false`, `prerelease:true`. Release run `46273799854` passed Resolve
  version, Gates (including the Chromium text QA), Package Linux, Package
  Windows and Publish and verify. The published `SHA256SUMS.txt` digest
  `0f935848...` exactly matches a 640-byte file reconstructed from the six
  asset digests line for line. Evidence: `docs/releases/0.76.2-evidence.md`.
  v0.76.1's tag and release are untouched.

## Older release (v0.76.1) — read this before the State section below

- **The partnerless crash is closed.** A run that left Alder Hollow before
  choosing a partner could reach a wild battle with an empty party and crash on
  `party[0]`. Mara now stops it at the bridge with her line; Juno repeats the
  warning; `beginBattle` refuses an empty party for every encounter source and
  sends a legacy save back to Rook's workshop. Smoke drives both the bridge gate
  and `startWildBattle()` with no party.
- **Alder Hollow's two dead doors now open.** `(15,5)` is the **Bridge Office**
  (Mara, bridge log, salve tin); `(25,5)` is **The Cooperage** (Tace, hoops,
  poultice). Mender Ilse moved from `(15,6)` to `(16,6)` so the Bridge Office
  doorstep is legal.
- **Every other visible door answers.** The remaining non-warp `D` tiles in
  Bellwether, Saltmarch, Coppervale, Highfen, Thornhollow and the Bell Vault are
  authored sealed doors. `content-audit` now fails any `D` tile that is neither
  a warp nor covered by `SEALED_DOOR_LINES`, and fails orphaned lines.
- **NPC interaction sound.** `sfx.talk()` is called for NPCs, trainers, menders,
  shops and scripts; signs and pickups remain silent. The AudioContext is
  guarded for headless scripts.
- **Evidence.** `npm test`: 651 smoke checks, 151 objects, **23 zones, 6,470
  collision steps, 0 sealed approaches, 0 unreachable doors**, every visible
  door accounted for, act 1,342/1,342, gate parity, changelog. `battle:pass`
  3,992/3,992; both playthroughs complete; build 633.02 kB (203.07 kB gzip),
  CSS 55.70 kB. Local `test:text` could not launch Chromium (`libglib` missing);
  the release Gates job ran it and passed.
- **Published.** v0.76.1 is [release `462382204`](https://github.com/kidseib/wildsign/releases/tag/v0.76.1),
  tag on `427be89fc40b17d9e45277cbebd754291f8f8290`, seven assets,
  `draft:false`, `prerelease:true`. Release run `46268226407` passed Resolve
  version, Gates (including the Chromium text QA), Package Linux, Package
  Windows and Publish and verify. The published `SHA256SUMS.txt` digest
  `b267fa1f...` exactly matches a file reconstructed from the six asset digests
  line for line. Browser smoke run `46269436684` succeeded on `427be89`.
  Evidence: `docs/releases/0.76.1-evidence.md`.

## Previous release (v0.76.0) — kept for the record

- **BL-006 is complete.** Batch seven staged the final eight families:
  Snowlet / Frostail, Icikle / Iciknight, Flurrit / Flurrend, Chillbug /
  Chillcarapace, Frostcub / Frostjaw, Hollowling / Hollowmaw, Veilpup /
  Veilhound, Dimmoth / Gloomwing. **53 of 53 multi-stage families fully staged,
  0 of 151 guide species sharing a family note, 155 distinct field notes.**
  `Monolith` is single-stage and was removed from the count, so the floor moved
  to the true **53** in `scripts/content-audit.ts`. The byte-identical and
  60%-shared stage-swap checks still fail on violations; both were exercised
  against a temporary duplicate and the source was reverted before the green
  run.
- **BL-004 consumer is live.** `wildFieldNote(sp)` in `src/game/acts.ts` returns
  the authored `flavor`; `store.beginBattle` pushes it after the type banter for
  every wild encounter. Guide and CHECK read the same field. `guide:proof`
  prints the wild line for all sixteen new stages; `smoke` asserts every species
  has one.
- **BL-020, third optional area: the Drowned Shift.** A fourth house on
  Slagmoor's north row at `(27,5)` opens onto a 15x10 flooded seam. Nell, three
  one-way sluice wheels, a black sump, a once-only Grand Elixir and a static
  Frostjaw L26. `shiftValveA/B/C` → `shiftDrained` → `shiftReward`; the sump
  pays once. Not a bell/ledger beat. Return warp is `slagmoor (27,6)`.
- **Evidence.** `npm test`: 625 smoke checks, 53 staged families, 0 shared,
  155 distinct notes, 145 objects, act 1,342/1,342, collision **6,338 steps over
  21 zones, 0 sealed approaches, 0 unreachable doors**, gate parity, changelog.
  `battle:pass` 3,992/3,992; `play` and `play:trainers` complete; build 629.17 kB
  (201.78 kB gzip), CSS 55.70 kB. `shift:proof` observed all five flags true and
  exactly one Grand Elixir; `guide:proof` printed all sixteen new cards.
- **v0.76.0 is published.** Release id `462354923`, tag `v0.76.0` on
  `b07945c072d056ba8368695cc4eb8a367c7b9cbc` (`package.json` 0.76.0), seven
  assets, `draft:false`, `prerelease:true`, all five jobs green in run
  `46264606364`. Sizes, GitHub digests and the six-line `SHA256SUMS.txt`
  cross-check: `docs/releases/0.76.0-evidence.md`.
- **Browser smoke on that commit:** run `46265655861`, **success**
  (workflow_dispatch on `development` at `b07945c`).
- **Packages still travel by Actions cache.** `release.yml` staged both packages
  with `actions/cache/save` and `enableCrossOsArchive: true`; the publish job
  restored both with `fail-on-cache-miss`. The v0.76.0 run restored both and
  published without touching artifact storage.

## Previous release (v0.75.0) — kept for the record

- **BL-006, batch six.** Eight more families now give every stage its own line:
  Sootling / Sootclaw, Kindlet / Kindlemaw, Charco / Charhide, Gneissel /
  Sandwrithe, Coilit / Coilfang, Battic / Batticlaw, Pylonlet / Pyloncrest and
  Joulet / Joulefang — sixteen species. **46 of 84 families are fully staged**,
  up from 38. `STAGED_FAMILY_FLOOR = 46` is pinned in
  `scripts/content-audit.ts`; 16 of 151 guide species still share a family note.
- **BL-020, second optional area: the Bell Vault.** The east house in Bellwether
  opens onto a cold stone room under the market. Ossa the last ringer, a
  water-stained ledger ending in CASSIEL IS NOT A BELL, a hidden grand elixir and
  a static catchable Batticlaw. No sigil gate; 23 steps from the south gate.
  Collision sweep: 20 zones, 6,013 steps, 137 objects, **0 sealed approaches,
  0 unreachable doors**; both playthroughs finish.
- **The guide draws the note.** Caught Guide cards render the full `flavor` line
  under homes and evolution; `scripts/guide-proof.ts` prints the card fields for
  all sixteen new stages. The menu body scrolls and the card constrains width.
- **v0.75.0 is published.** Release id `462327484`, tag `v0.75.0` on
  `4f84e8857691563ad46532af395079c6d93945b5` (`package.json` blob
  `257c0108e48bf236195b769262b5269eeaa04503`, version 0.75.0), seven assets,
  all five jobs including `Publish and verify` green in run `46260690710`.
  Sizes, GitHub digests and the six-line `SHA256SUMS.txt` cross-check:
  `docs/releases/0.75.0-evidence.md`.
- **Browser smoke on that commit:** run `46261816280`, **success** (run #146,
  68 s), dispatched on `development` at `4f84e88`.
- **Release path.** This session had no git credentials. The reviewed diff was
  applied by a one-shot CI applier (run `46260565062`), which ran typecheck,
  tests, battle pass, both playthroughs, build and guide proof before committing
  `release: 0.75.0` and pushing. The applier workflow and payload were removed in
  the post-release cleanup commit.
- **Packages still travel by Actions cache.** Artifact storage remains full;
  `release.yml` staged both packages with `actions/cache/save` and
  `enableCrossOsArchive: true`, and the publish job restored both with
  `fail-on-cache-miss`. The v0.75.0 run restored both and published without
  touching artifact storage.

## Previous release (v0.74.0) — kept for the record

- **BL-006, batch five.** Eight more families now give every stage its own line:
  Rayfin / Skatide, Coralit / Coralcrest, Puddlet / Marshwake, Wickling /
  Torchling / Pyrelord, Ashling / Ashwarden, Marlbug / Marlcarapace, Quarrycub /
  Quarryclaw, Staticub / Staticlaw. **38 of 84 families are fully staged**, up
  from 30, and `STAGED_FAMILY_FLOOR = 38` is pinned in
  `scripts/content-audit.ts`. The 60%-shared-content and byte-identical rules
  are unchanged.
- **BL-020, first optional area: the Hum Cellar.** A second door in Rook's
  Workshop leads to a 14x9 cellar with an NPC (Ondine), a hidden salve tin and a
  wall of tallies ending in CASSIEL. It is walkable from the first hub, optional,
  and has no requirement. Collision sweep and both playthroughs still pass.
- **v0.74.0 is published.** Release id `462303693`, tag `v0.74.0` on
  `6d34017e0d5ef96375271452d583d3d8f0932f06` (`package.json` at 0.74.0), seven
  assets, `Publish and verify` green in run `46257293697`. Sizes, GitHub digests
  and the `SHA256SUMS.txt` cross-check: `docs/releases/0.74.0-evidence.md`.
- **Browser smoke on that commit:** run `46258334787`, **success** (run #139,
  job "Title to journal", 50 s).
- **Packages now travel by Actions cache.** Artifact storage was full, so
  `release.yml` stages both packages in `artifacts/`, saves them with
  `actions/cache/save` and `enableCrossOsArchive: true`, and the Linux publish
  job restores them with `fail-on-cache-miss`. The v0.74.0 run restored both and
  published without touching artifact storage.

## Previous release (v0.73.0) — kept for the record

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

## Historical state (v0.71.0)

- Authoritative branch: **`development`**.
- Latest release at that time: **`v0.71.0`** — development prerelease, published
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

1. **BL-006, batch seven.** 46 of 84 families are staged; 38 remain, and 16 of
   151 guide species still share a family note. Take the next eight
   backlog-named families, write every stage against its own body plan, raise
   `STAGED_FAMILY_FLOOR` to the reported count, and keep the byte-identical and
   stage-word-swap checks red on violations.
2. **BL-020 — one optional area still to land.** The Hum Cellar (starting town)
   and the Bell Vault (Bellwether) are in. The third should sit off the northern
   route or a hold not already used, with an authored encounter, item or story
   beat rather than an empty room.
3. **BL-004 — behaviour lines with a consumer.** Nothing reads a per-species
   behaviour line yet, so authoring it is still dead data. Build the
   wild-encounter description path first, then author and gate the lines.

## Blockers

- **Owner decision:** the working title's trademark exposure and the final name
  (see `NEEDS_USER.md`). Identifiers are frozen until then.
- **Owner decision:** whether `main` should become `development`'s target. The
  safe one-command merge is documented in `NEEDS_USER.md`.
- **Hardware:** audio mix, frame budget and human playtest need a person with a
  machine. They gate stable promotion, not prereleases.
- **Unsigned binaries:** Windows SmartScreen warns on first run (BL-083).
- **No git credentials in the agent environment.** The repository is private.
  This session worked from a downloaded tar checkout and pushed the reviewed
  diff through a one-shot CI applier; every gate ran in CI. There is still no
  `git clone`/`git push` path from the sandbox. A full-file upsert is the only
  direct write path; anything larger than about 40 KB is edited by a committed
  one-shot script that is gated before it pushes (see `tools/apply-*.mjs` in the
  history).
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
