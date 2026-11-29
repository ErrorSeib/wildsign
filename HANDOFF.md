# Handoff

Updated 2026-11-29 (foundation session). Read `AGENTS.md` first.

## State

- Authoritative branch: **`development`**, head `569df80`.
- Latest release: **`v0.68.0`** — non-draft development prerelease, seven assets,
  built from `569df80` and verified by `.github/workflows/release.yml` (run
  `46233426984`): every asset was downloaded back and matched `SHA256SUMS.txt`.
- The tag `v0.68.0` points at `569df80`, the same commit the shipped source
  archive contains. It was moved there from `a529a13` after the rebuild; the
  commit history is intact.
- Checkpoints exist for both pre-consolidation tips.
- Stack unchanged: React + TypeScript + Vite + Electron.
- No gameplay code was changed in the foundation session. The game is exactly
  v0.68.0's behaviour, now published.

## Next three actions

1. **BL-001/BL-002** — write the two missing flavour lines and replace the seven
   duplicated ones; add the duplicate-string test (BL-003). Small, real, and it
   removes the clearest evidence that the roster was quota-fitted.
2. **BL-010/BL-011** — per-species ACT data model and effect vocabulary. Design
   only; no UI yet.
3. **BL-003 gate** — wire the new test into `npm test` so it cannot regress.

## Blockers

- **Owner decision:** the working title's trademark exposure and the final name
  (see `NEEDS_USER.md`). Identifiers are frozen until then.
- **Owner decision:** whether `main` should become `development`'s target. The
  safe one-command merge is documented in `NEEDS_USER.md`; nothing is broken in
  the meantime.
- **Hardware:** audio mix, frame budget and human playtest need a person with a
  machine. They gate stable promotion, not prereleases.
- **Unsigned binaries:** Windows SmartScreen warns on first run (BL-083). Code
  signing is an owner cost decision.
- **`browser-smoke.yml`** failed on an earlier commit this session and has not
  been diagnosed. It is not part of the release gate.

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, push to
`development`. The workflow does the rest and refuses to publish twice for the
same tag.

To republish an existing version — for example after a pipeline fix — dispatch
`release.yml` on `development` with `force: true`. It rebuilds, re-uploads with
`--clobber`, prunes anything the build did not produce, and only goes green when
the release contains exactly the built files, their checksums match on download,
and the tag points at the commit it built.
