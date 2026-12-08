# Handoff

Updated 2026-12-08 (v0.76.14). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.14 — BL-093, the battle restacks on a phone

**Dialog, menu and battle are now all siblings of `.frame`.** `.battle-stage`
joined `.dialog-stage` and `.overlay-stage`: same mirrored content box on
desktop, and the toast and FPS meter moved into it. That move was forced, not
cosmetic — `.frame` has `transform: scale()`, so it is a stacking context and a
toast inside it can never paint above a sibling layer at any z-index. Proven by
hit-testing a live battle at three sizes. Desktop: 27 overlay measurements and
48 battle measurements, **0 differences**.

**The battle restacks at phone width, as a sheet.** The panel is
`position: absolute; inset: 48px 6px 108px` (44 / 94 landscape) with the console
collapsed to its button row beneath it, the toast a row of the stage above the
screen, and the cards/banner/weather hidden while the sheet is open. Measured
over 24 phases at both sizes: 0 surfaces outside the viewport, 0 controls
clipped, 0 controls under anything else, log 15px with at least three lines.
Desktop: the same 27 measurements, **0 differences**.

Decisions taken here that a later pass should not silently reverse:

- **Landscape uses the same sheet.** Two columns were measured first — cards on
  top, panel left, console right — and clipped 33.6% of the move grid and 100%
  of the ACT rows in a 262px half. The sheet is the decision, not a fallback.
- **The cards are hidden while the sheet is open.** The sheet's own head carries
  the active HP, so nothing needed to choose a move is lost, and nothing shows
  cut in the 48px strip above it.
- **The ACT copy is hidden in landscape** (the rows' hints say what each option
  does) and clamped to three lines in portrait; without that the rows overflow
  the 242px landscape sheet.
- **The FPS chip gets a 60px gutter on the toast** rather than a row of its own:
  a row cost 24px of sheet height and pushed the ACT list over.
- **A cosmetic point left alone:** in landscape the console's button row sits on
the arena art and the sprite shows around the buttons. Readable and tappable,
  but a backing strip would be cleaner.

## BL-093 steps 4–5: next

The world is still a 0.25× board on a phone. The remaining work is the portrait
frame size into `worldViewFor` (`src/ui/camera.ts`), then adding 390×844 and
844×390 to the text audit's matrix in `scripts/text-size-qa.mjs`, changing the
two pinned phone checks in `scripts/smoke.ts` deliberately and explaining both.

## BL-093 battle reflow: how each fault was solved (kept for the record)

### Solved, with the exact rules that solve them

1. **ACT rows printed their label on top of their copy.** `.act-row` is
   `grid-template-columns: max-content 1fr`; overriding that first column to a
   fixed width made the label overflow its own cell. Fix: do not override the
   columns — make the row a column.
   ```css
   .act-row { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
   .act-label { white-space: normal; }
   ```
2. **The trainer intro banner floated over the player HP card.** It is
   `position: absolute; top: 118px; left: 50%`. Put it in the layout flow as a
   row above the cards. The non-obvious part: its slide-in **keyframes set
   `transform`**, which beats `transform: none` in the cascade, so the banner
   stays shifted by half its width and is cut off on both sides. `animation:
   none` is required, not optional.
   ```css
   .trainer-intro {
     position: relative; inset: auto; left: 0; right: 0;
     grid-row: 1; grid-column: 1; z-index: 6;
     animation: none; transform: none; max-width: 100%; overflow: hidden;
   }
   .trainer-intro > * { white-space: normal; min-width: 0; text-align: center; }
   ```
   (At 390×844 the banner costs ~75px; hiding `.trainer-intro-line` is safe —
   the same sentence is printed in the log.)
3. **The "hint panel" over the move grid is not a panel — it is the toast.**
   `store.ts` `hintOnce('battle', …)` calls `showToast`, so the box is
   `.toast`. Do not try to reposition a hint element. Make the stage a column
   and the toast a row of it:
   ```css
   .battle-stage.in-battle { display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; }
   .battle-stage.in-battle > .battle-screen { position: relative; inset: auto; flex: 1 1 auto; min-height: 0; width: 100%; }
   .battle-stage.in-battle > .toast { position: static; order: -1; margin: 0 6px 6px; transform: none; max-width: none; }
   ```
   `App.tsx` must add `in-battle` to the stage class when `game.screen ===
   'battle'`. Clamp the toast to 3 lines at 13px: unclamped it is 180px of an
   844px screen and starves the panel.

Also required, and easy to miss: a grid item with `position: static` **cannot
be stacked**, so the arena sprites and the console painted over the panel's
buttons. The panel and console need `position: relative` plus the z-index the
desktop layout already gave them (8 and 5).

### The height budget, and how it was resolved

A grid of `auto auto auto 1fr auto` could not promise the panel the height its
controls need: with `min-height: 0` the row shrank and `overflow: hidden` cut the
move buttons in half, and with `min-height: auto` the grid overflowed and pushed
the console off the screen. Both were measured and both were unshippable.

**Resolved by taking the panel out of the flow entirely** (option A from the
0.76.13 write-up): an explicit box, `inset: 48px 6px 108px`, with the console
collapsed to its button row. Option B (a `ResizeObserver` height budget) was not
needed and remains available if the log ever has to stay visible behind a sheet.

### Evidence

`battle3-*` in `C:workwildsign-review` are the shipped captures (16 files:
wild/trainer x start/idle/moves/act x both sizes). `battle2-*` are the rejected
two-column attempt and are kept only as the record of why landscape uses a sheet.

The harness now measures visible area against every clipping ancestor, each
element's own `scrollHeight`/`scrollWidth` overflow, and hit-tests the centre of
the visible box. The previous version compared rects with the viewport only and
green-lit a screen whose buttons were cut mid-word; do not trust a harness that
cannot see clipping.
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

1. **The compact stage and portrait camera (BL-093 steps 4–5).** `worldViewFor`
   already takes a frame size, so this is choosing the portrait frame, feeding it
   through, and letting `layout.ts` decide. The pins in `smoke.ts` at 390×844
   (0.25) are the checks that must change deliberately when it lands.
2. **Re-baseline the text audit.** Add 390×844 and 844×390 to `VIEWPORTS` in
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
