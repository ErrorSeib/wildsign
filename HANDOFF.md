# Handoff

Updated 2026-12-01 (v0.76.8). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build (v0.76.8)

**Turn before you talk.** 0.76.5's stride clock applied a fresh direction press
on the next animation frame, so ArrowLeft immediately followed by Enter
interacted before the player had turned. The browser smoke caught it on every
push since `827ffc3` and stayed red through the 0.76.6 and 0.76.7 releases. A
fresh press now steps inside its own keydown (`useWalkKeyboard`); held keys and
the pad still run on the clock. 0.76.8 exists to take that job green.

**The title screen says the game's name.** v0.76.4 renamed the product, and the
page title, window title, installer and release filenames all changed — but the
title screen and the credits are React components, not metadata, and they had
kept drawing `POKETALES / UNDERMON · a Vespera chronicle` for three releases.
Both now read **WILDSIGN / a Vespera chronicle**, and `content-audit` fails if
any file under `src/ui/` prints the retired working title again.

**The on-screen pad is a held control, not four tap targets.** It now feeds the
same `WalkInput` stride clock as the keyboard (`src/ui/touchPad.ts`), so holding
a direction walks continuously at the real 190 ms / 112 ms cadence instead of
one tile per click. Each pointer is its own hold, so two thumbs can hold two
directions (or one direction twice) without cancelling each other; pointer
capture keeps a finger that slides off the button wired to the same hold.
`touch-action: none` stops the page scrolling, selecting the glyph or opening
the context menu mid-walk, and coarse pointers get a 64 px pad and a raised
party strip.

**Local evidence.** `npx tsc --noEmit` clean; `npm test`: **803 smoke checks**
(5 new pad checks), content audit **155 species, 190 objects, 13 rooms, 0 shared
stage notes**, act pass 1,342/1,342, collision **7,639 real steps over 36 zones,
0 sealed approaches, 0 unreachable doors**, gate parity, changelog 103 versions;
`npm run build`: renderer **669.49 kB (214.80 kB gzip)**, CSS 56.69 kB. The
release workflow re-runs every gate including Chromium text QA, packages both
platforms, and re-downloads every asset against `SHA256SUMS.txt`.

**Not verified.** No human has played this build: the cloud VM has no audio, no
GPU and no desktop session, and its Chromium cannot launch (missing
`libglib-2.0.so.0`, no sudo), so the phone-width/desktop screenshots must come
from CI's text QA. Touch feel, hold cadence and multitouch are asserted in the
headless scheduler and in the DOM wiring, not felt on a device.

## Published: v0.76.8 (2026-12-01)

Release [`464404313`](https://github.com/kidseib/wildsign/releases/tag/v0.76.8),
tag `v0.76.8` on `e91a66929b948307923dca1228290a38aa7dedff`, seven assets,
`SHA256SUMS.txt` digest
`4190ef691a5c65d5f4d71f4420d4e788560021fc15b58d15d08239d7ed8be25c`, publishing
run `46595933955` green. **`Browser smoke` run `46595932972` passed on the same
commit** — the first green title-to-journal run since 0.76.5. Per-asset digests:
`docs/releases/0.76.8-evidence.md`.

## Published: v0.76.7 (2026-12-01)

Release [`464386742`](https://github.com/kidseib/wildsign/releases/tag/v0.76.7),
tag `v0.76.7` on `26ddb481af3c24611e134e237fb1759a41a5c442`, `draft:false`,
`prerelease:true`, **seven assets**, all `state:uploaded`, `SHA256SUMS.txt`
590 B with digest `07f0700893e344001874d16f4950f834d5c9ef79af325876f1ef652b71cebd6b`.
Publishing run `46593141961` passed all five jobs. Per-asset digests and the tag
caveat (the tag sits on the payload commit that first carried `0.76.7`, four
docs commits before the end of the session) are in
`docs/releases/0.76.7-evidence.md`, together with the red `Browser smoke` run
`46593142045` that 0.76.8 fixes.

## Published: v0.76.6 (2026-12-01)

Release `464329711`, tag on `0ae962db55239b395ecfdb5448fa4e0e1d78b3a2`, seven
assets, `SHA256SUMS.txt` digest
`706a44b4108bd5b47b404d32aaa9344912f1274cba17a8c427e99354405ba872`, run
`46583475480` green. Full detail: `docs/releases/0.76.6-evidence.md`.

## Previous published builds

- **v0.76.7** — the title screen says Wildsign, the pad is a held control.
- **v0.76.6** — walkable buried caches, speckled motes, left pad, quieter HUD.
- **v0.76.5** — movement stride. Release `464194976`, tag on `bf8e9fe`, run
  `46559594089` green, seven assets, `prerelease:true`.
- **v0.76.4** — the product renamed to Wildsign with the Electron profile copy.
- **v0.76.3** — thirteen authored interiors, 667.06 kB bundle, 781 checks.

## Next three actions

1. **Responsive stage (mobile).** The game is still one fixed 1280×720 stage
   scaled by CSS: a 390×844 phone fits it at **0.25× (320×180 px)** with ~4 px
   text and ~13 px pad buttons. The pad now walks correctly when held, but a
   phone cannot read it. The next milestone is a compact layout: a portrait
   stage and camera that shows fewer tiles at a larger scale, stacked menus, and
   a text/target QA pass at 390×844 and in landscape.
2. **Window the field guide (KI-015).** All 151 cards mount at once and the
   guide sampled 29 FPS with its clock stopped. Virtualise the shelves; this is
   the last measured frame-budget miss.
3. **Reconcile the bundle contract.** `docs/ARCHITECTURE.md` says keep the
   renderer under 600 kB; it is 669.49 kB. Either do measured trimming or raise
   the contract with a recorded reason — do not leave the two disagreeing.

## Blockers

- **No git credentials in the agent environment.** Pushes go through
  `.github/workflows/apply-reviewed-patch.yml`: a reviewed diff is gzipped,
  base64-encoded, committed with its SHA-256, then the dispatch-only workflow
  verifies the hash, applies it, runs the quick gates and pushes to `main`. The
  payload directory is deleted by the commit it lands. Keep this workflow while
  it is the only write path; remove it when a token is available.
- **Chromium cannot run locally.** `libglib-2.0.so.0` is missing and the VM has
  no sudo, so `test:text`, `test:browser` and screenshots run in CI only.
- **Human playtest, audio mix, frame budget and packaged binaries remain
  unverified.** They gate stable promotion, not prereleases.
- **Unsigned binaries:** Windows SmartScreen warns on first run (KI-001).
- **Android distribution is not set up** (no Capacitor/Tauri target yet); the
  touch input and pad layout are the groundwork, not a distribution.

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, and land
the commit on `main`. `.github/workflows/release.yml` does the rest: full gates,
both platform packages, a non-draft prerelease, `SHA256SUMS.txt`, a
re-download-and-verify job, and a tag/commit equality check. It refuses to
publish twice for one tag; dispatch with `force: true` only to republish.
