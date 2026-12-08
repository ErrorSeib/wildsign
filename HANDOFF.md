# Handoff

Updated 2026-12-08 (v0.76.13). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.13 — BL-093, battle is a layer, reflow still to do

**Dialog, menu and battle are now all siblings of `.frame`.** `.battle-stage`
joined `.dialog-stage` and `.overlay-stage`: same mirrored content box on
desktop, and the toast and FPS meter moved into it. That move was forced, not
cosmetic — `.frame` has `transform: scale()`, so it is a stacking context and a
toast inside it can never paint above a sibling layer at any z-index. Proven by
hit-testing a live battle at three sizes. Desktop: 27 overlay measurements and
48 battle measurements, **0 differences**.

**The battle does not yet reflow at phone width.** It is a layer, but its narrow
rules were attempted twice and reverted; at 390×844 and 844×390 it still renders
on the 0.25× board exactly as in 0.76.11. Read the next section before trying a
third time: the three original faults are solved, and what is left is a height
budget that CSS alone cannot express.

## BL-093 battle reflow: what is solved, and what it structurally needs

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

### What still fails, and why it cannot be fixed by more of the same CSS

The battle screen has four variable-height regions — banner, two HP cards,
panel, console — competing for 844px in portrait and 390px in landscape. A grid
of `auto auto auto 1fr auto` cannot say "the panel gets at least what its
controls need":

- with `.panel-card { min-height: 0 }` the `1fr` row shrinks below the panel's
  content and `overflow: hidden` **cuts the move buttons and ACT rows in half**
  (measured: portrait trainer moves, buttons cut at the panel's bottom edge);
- with `.panel-card { min-height: auto }` the grid overflows instead and pushes
  the console's button row off the bottom of the screen.

Both were tried, plus a two-column middle region for landscape and a compacted
move button (40px, meta line hidden — at which point the button's own text
collides). Neither state is shippable: the screenshots show move buttons cut
mid-word.

### What the next pass should build instead

Pick one; both are structural, neither is another CSS rule:

- **A. The panel as a sheet over the console.** When a panel is open, collapse
  the console to its button row (log hidden or two lines) and give the panel an
  explicit box: `position: absolute; inset: 48px 6px 108px` inside the screen.
  An explicit height budget, not a `1fr` row. The log returns when the panel
  closes. Smallest change that guarantees the panel's height.
- **B. An explicit height budget computed in JS.** Measure the cards and the
  console with a `ResizeObserver` in `BattleView` and set `--battle-panel-h` on
  the panel, letting the log absorb the remainder. More code, but it keeps the
  log visible while a panel is open.

Landscape needs the same decision regardless: 390px cannot hold two HP cards
(176), a five-button console, four move cards and a log. While a panel is open
the log must go to two lines or the console to buttons-only.

### Evidence

The failed attempt's captures are in `C:\work\wildsign-review\` as
`battle2-*` (24 phases: wild/trainer × start/idle/moves/act × both sizes). They
show precisely where it clips and should not be confused with the shipped
`battle-*` set from 0.76.12.

One measurement caveat worth knowing: the harness's "tap target covered" check
reported buttons "under" the log in cases where the screenshot showed them
*clipped by the panel's own box* rather than overlapped. When they disagree, the
screenshot is right — the probe cannot tell clipping from occlusion.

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
