# Handoff

Updated 2026-11-29 (v0.70.0). Read `AGENTS.md` first.

## State

- Authoritative branch: **`development`**.
- Latest release: **`v0.70.0`** — development prerelease, published
  2026-11-29T08:12:01Z, tag on `d4a43c10bf3f42478374e7ee808bb1aba151db00`,
  seven assets. `Gates`, `Package Linux`, `Package Windows` and
  `Publish and verify` all succeeded on that commit (run `46240707308`).
  Per-asset sizes and digests: `docs/releases/0.70.0-evidence.md`.
- Since v0.69.0: **BL-088 fixed in the map** (`LAYOUT_FIXES` in `campaign.ts`
  moves `rook_bench` from (7,6) to (9,5); workshop door → doorstep is `L L U`),
  **two gates** so it cannot regress (content-audit walkability + door approaches;
  browser route-length assertion), and **BL-006 batch one and two** — fourteen
  families, thirty-eight species with per-stage field notes.
- **The wild level band was tried and reverted** (`a4ae3f1`). `scripts/smoke.ts`
  pins "the wild band is 2-5 levels under the local boss". Changing the band
  means changing that assertion in the same commit, deliberately.
- Stack unchanged. No save key, roster id, zone id, trainer, chapter or species
  name was touched.

## Next three actions

1. **BL-006, batch three** — take the count printed by `npm run test:content`
   ("N of 151 still share a family note") and author the next eight families.
   Add their base species to `AUTHORED_STAGE_FAMILIES` in
   `scripts/content-audit.ts` so the batch is pinned. Do not attempt all 151 in
   one pass; the gate exists to keep each batch honest.
2. **BL-010/BL-011 — ACT effects.** Blocked by file size, not design: the effect
   has to be applied in `store.ts` (84 KB), and this environment can only write
   whole files. Give a session a real checkout, or extract the ACT handler into
   its own module first (mechanical, small, unblocks the feature).
3. **BL-090** — `release.yml` skips `Gates` when `package.json`'s version is
   unchanged, so `src/` changes can reach `development` without typecheck, unit,
   content or playthrough gates. Add a push-triggered gates workflow before the
   next content batch.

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
- **Known doc debt:** the dev-log entry for this version still contains a
  paragraph describing the reverted wild-band change. The correction is recorded
  in `docs/releases/0.70.0-evidence.md`; fold it in from a session with a
  checkout.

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
  That job is the evidence; the checkmarks alone are not.

To republish an existing version dispatch `release.yml` on `development` with
`force: true`. It rebuilds, re-uploads with `--clobber`, prunes anything the
build did not produce, and only goes green when the release contains exactly the
built files, their checksums match on download, and the tag points at the commit
it built.
