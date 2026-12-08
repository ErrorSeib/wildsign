# Handoff

Updated 2026-12-08 (v0.76.12). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.12 — BL-093, battle is a layer, reflow still to do

**Dialog, menu and battle are now all siblings of `.frame`.** `.battle-stage`
joined `.dialog-stage` and `.overlay-stage`: same mirrored content box on
desktop, and the toast and FPS meter moved into it. That move was forced, not
cosmetic — `.frame` has `transform: scale()`, so it is a stacking context and a
toast inside it can never paint above a sibling layer at any z-index. Proven by
hit-testing a live battle at three sizes. Desktop: 27 overlay measurements and
48 battle measurements, **0 differences**.

**The battle does not yet reflow at phone width.** It is a layer, but its narrow
rules were attempted and reverted; at 390×844 and 844×390 it still renders on
the 0.25× board exactly as in 0.76.11. The next attempt must fix these three,
which are structural rather than a missing rule:

1. **The trainer intro banner** (`.battle-*` banner showing "MILL-HAND MIRA / a
   route ace steps onto the field") is positioned against the screen and floats
   over the player HP card once the cards stack.
2. **The move hint panel** ("PICK A MOVE, THEN TIME THE STRIKE…") sits over the
   move grid at narrow width, so the buttons are underneath it. Fix the hint's
   positioning against the panel before anything else — a reflow that hides the
   move buttons is worse than the 0.25× board.
3. **Absolute card/panel offsets are the wrong tool.** Card height changes with
   a wrapping species name, so any fixed `top` for the panel overlaps it. The
   attempt that worked used `display:flex; flex-direction:column` on
   `.battle-screen` in portrait with `order: 1/2/3` on the cards, panel and
   console — keep that, and make the two overlays in (1) and (2) respect it.

**Still inside the scaled frame:** the world itself. On a phone the world is
still a 0.25× board — BL-093 steps 4–5 (portrait frame size into
`worldViewFor`, then 390×844 and 844×390 into the text audit) are untouched.

## Where the repository lives

`origin` → `git@github.com:ErrorSeib/wildsign.git` (push here, SSH verified).
`upstream` → `https://github.com/kidseib/wildsign.git` (read-only).
`AGENTS.md` §3 and §5 name the fork by owner decision. Do not touch
`godot-development`.

## Environment (Windows, `C:\work\wildsign`)

Node v26.14.0, npm 11.21.3; full gate suite ≈ 5.5–7.5 minutes. ffmpeg 9.1 and
ImageMagick 7.1.2-25 installed.

Traps: `core.autocrlf=false` for this repo or `gate:parity` is red for no code
reason; `npm rebuild electron` does not fetch Electron (run
`node node_modules/electron/install.js`); ImageMagick has no Chocolatey shim
(full path or a fresh shell); `test:text` needs a dev server on port 3000.

**The narrow breakpoint is 480 px, not 560**, because `test:text`'s narrow
viewport is 560×882 and changing its baseline is a separate, deliberate step.

## Review artefacts

`C:\work\wildsign-review\` holds 16 phone screenshots (dialog + all seven tabs at
390×844 and 844×390), produced by a throwaway harness outside the repo. Nothing
in that folder is committed.

## Next three actions

1. **Battle panels — the last blocker for a usable phone build.** `.battle-screen`
   is a screen, not an overlay, so it needs its own sibling layer. Two things
   must be handled together, not sequentially:
   - **Toast stacking.** `.toast` currently paints above `.battle-screen` by DOM
     order inside `.frame`. Moving the battle out reverses that silently, so the
     toast and `.fps-meter` must move with it or be given an explicit z-index.
     Fix the regression, do not accept it.
   - **The console.** `.panel-card` (left/right 32 px, bottom 232 px,
     max-height 420 px), the move grid (`repeat(3, 1fr)` twice), `.strike-overlay`
     and the HP cards all assume 1272×712.
   Acceptance: at 390×844 the HP cards, move list, ACT panel and timing bar are
   readable and reachable with **0 elements outside the viewport**, measured the
   way the menu was. Reaching a battle in automation means scripting the walk to
   Juno — copy the path from `tests/browser/smoke.spec.ts` rather than inventing a
   second route.
2. **The compact stage and portrait camera (BL-093 steps 4–5).** `worldViewFor`
   already takes a frame size, so this is choosing the portrait frame, feeding it
   through, and letting `layout.ts` decide. The pins in `smoke.ts` at 390×844
   (0.25) are the checks that must change deliberately when it lands.
3. **Re-baseline the text audit.** Add 390×844 and 844×390 to `VIEWPORTS` in
   `scripts/text-size-qa.mjs`. Until then the audit proves desktop and 560×882
   only, and the 480 px breakpoint exists to keep it honest.

## Open, not blocking

- **BL-095** window the field guide (151 cards mount at once, 29 FPS).
- **BL-096** renderer 669.9 kB against the 600 kB contract in
  `docs/ARCHITECTURE.md`.
- **Human judgement**: nobody has confirmed the 17 px pixel font reads well, or
  played a phone session. The screenshots are the input for that.
- **Unsigned binaries** (KI-001/BL-083); Android packaging is BL-094.

## How to release

Bump `package.json`, write `docs/releases/<version>.md`, commit on `main`;
`release.yml` gates, packages and publishes a non-draft prerelease. Docs-only
commits stay on the released version.
