# Handoff

Updated 2026-12-08 (v0.76.11). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.11 — BL-093, overlays are phone-ready

**Dialog and menu both leave the board at phone width.** `.dialog-stage` and
`.overlay-stage` are siblings of `.frame` that mirror its content box on desktop
and pin to the window at ≤480 px wide or ≤460 px tall. The menu restacks to one
column instead of shrinking: measured per tab at 390×844 and 844×390, **14
combinations, 0 horizontal overflow, smallest tap target 40 px**. Desktop: the
same 27 element rects at 1440×900, 1366×768, 1920×1080 report **0 differences**.

**Still inside the scaled frame:** the battle screen (console, HUD,
`.panel-card`, timing bar) and the world itself. On a phone the world is still a
0.25× board — only the overlays have escaped it.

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
