# Handoff

Updated 2026-11-29 (foundation session). Read `AGENTS.md` first.

## State

- Authoritative branch: **`development`**.
- Latest release: **v0.68.0**, development prerelease, built and verified by
  `.github/workflows/release.yml`.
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

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, push to
`development`. The workflow does the rest and refuses to publish twice for the
same tag.
