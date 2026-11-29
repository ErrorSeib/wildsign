# Handoff

Updated 2026-11-29 (v0.70.0). Read `AGENTS.md` first.

## State

- Authoritative branch: **`development`**.
- Latest release: **`v0.70.0`** \u2014 development prerelease. Confirm the run id,
  the tag's target commit and the asset table in `docs/DEVELOPMENT_LOG.md`
  before quoting them; this file does not carry evidence, the log does.
- Since v0.69.0: BL-088 fixed in the map (the bench that sealed Rook's doorway
  moved to the lane at `(9,5)`), two gates added so it cannot regress, BL-006
  batch one (seven families, eighteen species), and the wild level band narrowed
  to remove the low end of the grind.
- Stack unchanged. No save key, roster id, zone id, trainer, chapter or species
  name was touched.

## Next three actions

1. **BL-006, batch two** \u2014 take the count printed by `npm run test:content`
   ("N of 151 still share a family note") and author the next eight families.
   Add their base species to `AUTHORED_STAGE_FAMILIES` in
   `scripts/content-audit.ts` so the batch is pinned. Do not try to do all 151 in
   one pass; the gate exists to keep each batch honest.
2. **BL-010/BL-011 \u2014 ACT effects.** This is blocked by file size, not by
   design: the effect has to be applied in `store.ts` (84 KB), and this
   environment can only write whole files, so the payload cannot be produced
   safely. Either give a session a real checkout, or extract the ACT handler
   into its own module first (a small, mechanical move that makes the feature
   writable).
3. **BL-090** \u2014 `release.yml` skips `Gates` when `package.json`'s version is
   unchanged, so `src/` changes can reach `development` without typecheck, unit,
   content or playthrough gates. Add a push-triggered gates workflow before the
   next content batch, or the same silent gap recurs.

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
  full-file upsert is the only write path, which is why `CHANGELOG.md` (2,935
  lines) cannot be appended to (BL-089).

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, push to
`development`. The workflow does the rest and refuses to publish twice for the
same tag.

To republish an existing version dispatch `release.yml` on `development` with
`force: true`. It rebuilds, re-uploads with `--clobber`, prunes anything the
build did not produce, and only goes green when the release contains exactly the
built files, their checksums match on download, and the tag points at the commit
it built.
