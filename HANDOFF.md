# Handoff

Updated 2026-12-08 (v0.76.9). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.9 — BL-093 steps 1–2

**The stage scale and the camera window are now functions.** `src/ui/layout.ts`
owns `fitScale` / `applyWindowScale` / `stageBox`; `src/ui/camera.ts` owns
`worldViewFor(frameW, frameH)`. Desktop rendering is byte-for-byte unchanged and
that is asserted: `scripts/smoke.ts` pins the scale at five window sizes, the
stage box, the whole/fit and fixed-size clamping, and the camera window at both
1280×720 and a 480×1040 frame (817 checks, up from 803).

**BL-093 is not finished.** There is no compact layout in this build. The screen
at 390×844 is still the 0.25-fit desktop frame with ~4 px text, and the smoke
suite now pins that as a known defect so it cannot drift unnoticed.

## Where the repository lives

`origin` → `git@github.com:ErrorSeib/wildsign.git` (push here, SSH verified).
`upstream` → `https://github.com/kidseib/wildsign.git` (read-only history; the
owner no longer controls that account). Both share `ba8f542` and earlier; the
fork carries all 321 commits and every `checkpoint/*` tag. `AGENTS.md` §3 and §5
now name the fork, by owner decision, with no other term of the authorization
altered. Do not touch `godot-development`.

## Environment (Windows, `C:\work\wildsign`)

Node v26.14.0, npm 11.21.3, `npm ci` 38 s. The full gate suite is **about five
minutes**, so budget one cycle per change. `test:browser` works locally here —
the old "Chromium cannot run outside CI" note is obsolete.

Three things that will waste an hour if forgotten:

1. **`core.autocrlf=false` for this repo.** Otherwise `scripts/gate-parity.ts`
   parses zero `run:` steps (it splits on `\n`; `$` will not match past `\r`) and
   `npm test` is red for no code reason.
2. **`npm rebuild electron` does not fetch Electron.** npm 11 withholds the
   postinstall; run `node node_modules/electron/install.js`. `npx electron-rebuild`
   is not the fix either — it rebuilds native modules.
3. **ImageMagick has no Chocolatey shim.** Its directory is on the user PATH
   directly; a shell with a stale environment block needs the full path
   (`C:\Program Files\ImageMagick-7.1.2-Q16-HDRI\magick.exe`). ffmpeg is shimmed
   and fine.

Art and audio tooling is installed: ffmpeg 9.1, ImageMagick 7.1.2-25.

## Next three actions

1. **BL-093 step 3 — detach the overlays. This is the load-bearing step and
   nothing visual can land before it.** Render the dialog, the menu and the
   battle panels into a sibling layer sized to the viewport instead of inside the
   scaled 1280×720 `.frame`, then give them narrow-width rules. The fixed sizes
   to break: `.menu-card` 904 px, `.dialog` 1264 px, `.panel-card` insets at
   32 px, across a stylesheet with 71 absolute positions. Keep `layout.ts` as the
   only place that decides scale.
2. **BL-093 steps 4–5 — the compact stage and its baseline.** Choose the portrait
   frame size, feed it to `worldViewFor`, add 390×844 and 844×390 to
   `VIEWPORTS` in `scripts/text-size-qa.mjs`, and re-baseline. The 0.25 pin and
   the 390×844 pin in `smoke.ts` are the two checks that must change when this
   lands; changing them deliberately is the whole point of pinning them.
3. **BL-095, window the field guide.** 151 cards mount at once and the guide
   sampled 29 FPS. Self-contained, and the last measured frame-budget miss.

## Blockers

- **No phone-height layout exists to review.** Steps 3–5 above are the work;
  until they land, KI-013 stands.
- **Human verification is outstanding and now cheap:** this machine has audio, a
  GPU and a person. Audio mix, frame budget on real hardware and the
  stable-release playtest can happen here.
- **`AGENTS.md` §4 invariant 5** says the build must stay deployable; the
  renderer is 669.55 kB against the 600 kB contract in `docs/ARCHITECTURE.md`
  (BL-096). Unresolved, and it is a docs-or-trim decision, not a bug.
- **Unsigned binaries** (KI-001, BL-083). **Android distribution** is BL-094,
  after BL-093.

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, land the
commit on `main`; `.github/workflows/release.yml` gates, packages both platforms
and publishes a non-draft prerelease with `SHA256SUMS.txt`. Docs-only commits
stay on the current released version — that is the owner's standing decision.
