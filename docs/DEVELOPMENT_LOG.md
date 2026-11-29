# Development log

Newest first. One entry per working session. Keep it factual: what changed, what
was verified, what was not.

---

## 2026-11-29 — Foundation (M1)

**Branch consolidation.** `main` (`b171abc`) and the development branch
(`e05be01`, version 0.68.0) had unrelated histories; `main` held only a README
stub, `NEEDS_USER.md` and `SYNC.md`. Rather than force a ref, both tips were made
recoverable first:

- tag `checkpoint/main-stub-2026-11-29` → `b171abc`
- tag `checkpoint/dev-0.68.0` → `e05be01`
- branch `archive-main-docs-only` → `b171abc`

`development` was then created at `e05be01` and declared authoritative. `main`
was left untouched except for a pointer README and an AGENTS.md that redirects
future sessions. No ref was force-updated and nothing was deleted.

**Root cause of the missing releases.** Tag list stops at `v0.42.0`. The release
workflow triggers on `v*` tags only, so 26 versions (0.43.0 → 0.68.0) were never
built. Workflow runs confirm the last successful build was the `v0.42.0` tag on
2026-11-27. This was a trigger gap, not a permissions or packaging failure.

**Documentation.** Saved the approved plan and standards into the repository:
`docs/MASTER_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY_STANDARDS.md`,
`docs/TESTING_STANDARDS.md`, `docs/BACKLOG.md`, `docs/releases/`, plus
`AGENTS.md` and `docs/README.md` as the map. `ROADMAP.md` was rewritten as the
ordered plan and `TODO.md`/`PROGRESS.md` reduced to pointers; the old text stays
in git history.

**Release automation.** Rewrote `.github/workflows/release.yml` so it: computes
the tag from `package.json`, skips when a release already exists, runs the full
gate set on Linux, packages Windows and Linux on their own runners, generates a
source zip and `SHA256SUMS.txt`, publishes a prerelease, then downloads its own
assets back and verifies the checksums.

**Verified.** See the release for the run id. Gates run in CI (types, unit,
battle pass, campaign, trainer coverage, text QA, build). Not verified: audio,
visual polish, human playtest — this environment has no audio device, GPU or
tester.
