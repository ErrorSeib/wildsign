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

**Published.** [`v0.68.0`](https://github.com/kidseib/wildsign/releases/tag/v0.68.0),
a non-draft development prerelease built from `569df80` (tag `v0.68.0` points at
the same commit). Seven assets, exactly:

| File | Bytes |
| --- | --- |
| `Poketales-Undermon-0.68.0-Windows-Setup.exe` | 120,931,522 |
| `Poketales-Undermon-0.68.0-Windows-Portable.exe` | 110,847,084 |
| `Poketales-Undermon-0.68.0-win.zip` | 153,742,892 |
| `Poketales-Undermon-0.68.0-Linux-x86_64.AppImage` | 125,871,827 |
| `Poketales-Undermon-0.68.0-Linux-x64.tar.gz` | 120,140,944 |
| `wildsign-v0.68.0-source.zip` | 43,919,316 |
| `SHA256SUMS.txt` | 640 |

**Verified (run `46233426984`, workflow `release.yml`).** Typecheck, `npm test`,
`battle:pass` (3992/3992), the campaign playthrough, trainer coverage, the
Chromium text audit and the production build all passed. Both platforms packaged.
The publish job then downloaded every asset back from the release, confirmed the
set matched the build one-for-one, and passed `sha256sum -c SHA256SUMS.txt`.

**Publishing defects found and fixed along the way.** The pipeline reported
success three times while shipping the wrong thing, so each fix is recorded:

1. The publish job merged *all* artifacts, including the text audit's evidence,
   which put ~150 screenshots on the release. It now downloads `*-packages` only
   and reconciles the release against the build output, deleting strays.
2. `gh release upload artifacts/*` exited 0 while the 153 MB Windows zip never
   arrived (runs `46228864653`, `46231124347`, `46232250783` each published six
   of seven files). Uploads are now sequential, retried, and confirmed against
   the release's asset list rather than gh's exit code; the archive's space is
   normalised to a hyphen before checksums, since it was the only name that
   silently failed to publish.
3. The tag-commit assertion caught `v0.68.0` still pointing at `a529a13` while
   the assets were built from `569df80`. The tag was moved to `569df80` — the
   commit its own source archive contains — and the publish job re-ran green.

**Not verified.** No human playtest, audio mix, frame budget or visual polish
review: this environment has no audio device, GPU or tester. The binaries are
unsigned (BL-083). `browser-smoke.yml` failed on an earlier commit in this
session and was not investigated.
