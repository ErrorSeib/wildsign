# Handoff

Updated 2026-12-08 (v0.76.22). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.22 — mobile done, frame budget clean, feel audited, art audited by eye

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

## For the owner — what changed overnight

**What you will notice.** Every creature in the game is drawn from one palette now
instead of a thousand ad-hoc colours. The cast looks like one artist made it: the
shading runs warm at the top and cool at the bottom on every species, in every pose.
The thing you will notice first is that creatures stand off the grass, because the
five that used to sink into it now sit a step away from it and carry a heavier
outline inside their silhouette.

**What to look at first.** Open `wildsign-review/final-sprites-x1.png` beside
`before-sprites-x1.png`. The difference is easiest to see on Cloudhound, Marshwake
and Deepcarapace, which gained real separation between body and back. Then play one
wild battle at phone size and watch the sprite in the panel: small sprites are where
the old palette was weakest, and where the fix should show.

**The five decisions still waiting on you.** None of these were touched. One line
each, with my recommendation.

Hitstop and camera shake on a hit: there is none today, and a 40–60 ms freeze would
make a hit land heavier. I recommend trying it; it is taste.

The 1× default battle speed: every line can now be skipped with a key, so 1× costs
the player nothing. I recommend leaving it.

The 2.8 s trainer intro: it is character rather than friction, and it can be skipped.
I recommend leaving it.

How forgiving the perfect timing window should be (±0.055, and the bar now draws
what is scored): it is honest today. I recommend leaving it until you have played a
few battles.

A miss animation beyond the sound: a miss has a dull tone and no motion. I recommend
a short recoil if you want misses to teach; otherwise leave it.

**What is worse than it was yesterday.** Two things, both deliberate. Shadeling and
Duskwisp are lighter than they used to be — they read better against the ground but
no longer look like creatures made of shadow, and if that trade is wrong the fix is
their two names in `LOW_CONTRAST`. Warm creatures (Staticub, Capacitoad, Obsidrake)
sit about one step lighter than yesterday, which costs a little richness and buys
contrast. Coralcrest is still the weakest sprite in the game and no palette change
will fix it: its tan wings sit at the ground's own value, so it needs a wing redraw.
The 24 near-identical silhouettes are still there, untouched.

### The art (0.76.21)

Creatures are procedural, and before this pass every sprite shaded itself by scaling
RGB in place: **1,160 unique colours** across the roster, median 12 per sprite, max
35, 46 species over a 16-colour budget, all derived from 32 authored type colours.
Silhouettes were measured the same way (filled black, trimmed, compared pairwise) and
are **not** duplicated: 155 unique masks, 0 exact, 0 pairs at IoU >= 0.95.

`src/game/palette.ts` now owns the colour: five-step hue-shifted ramps (shadow -24 deg
toward blue-violet, highlight +20 deg toward yellow) and a 45-colour shared palette
that everything snaps to. `creatureArt` imports `lift`/`sink` under the old
`lighten`/`darken` names, so its 237 shading calls moved without being edited.
**1,160 -> 45 colours, median 12 -> 8, max 35 -> 14, over-16 46 -> 0**, hard edges
546 -> 522 (detail kept, not flattened). Two smoke checks fail if a sprite paints
off-palette or spends more than 16 colours.

Decisions a later pass should not silently reverse:

- **The palette is enforced at the end of `creatureGrid()`, not at every call site.**
  A final snap pass means a new literal cannot escape it; alpha shadows are exempt
  because they are a composite, not a colour.
- **No silhouette was redrawn.** The 24 near-pairs at IoU >= 0.80 (closest Staticub ~
  Frostcub, 0.879) are reported in `docs/ART.md` for the owner to size that job.
- **Tiles keep their own palette (624 colours) but share the lighting rule.**
  `tileArt` shades through `hueLift`/`hueSink` from `palette.ts`: same warm highlight
  and cool shadow as the creatures, no base colour repainted. Do not snap tiles into
  `SHARED_PALETTE` — 624 colours is fine for a world, and it would turn grass blue.
- **Shading is luminance-targeted and monotonic, on seven-step ramps.** `lift`/`sink`
  pick the step nearest the brightness the call asked for and never return a darker
  tall one in the wrong direction. Changing that back to "move N steps" re-breaks
  every species with a dark back plate — that was the 0.76.21 bug.
- **Warm hues shadow toward the cool side of their own hue, not a fixed −18°.** Gold
  must shadow to olive, never orange; orange reads as an Ember creature.
- **`LOW_CONTRAST` is five names, chosen by measurement.** Petalash, Batticlaw and
  Gloomwing are above the roster median and must stay out of it.

Still weak, and honest about it: the eight species that did not change a colour
(Petalash, Deepcarapace, Mawtide, Coralcrest, Batticlaw, Shadeling, Duskwisp,
Gloomwing) were already inside the budget, so their weakness is silhouette and
contrast, not palette. Animation frames (attack/hurt/faint) were not audited.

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

## BL-093 steps 4–5: done (0.76.16)

**The world has a phone board.** `frameFor()` (`src/ui/layout.ts`) returns
1280×720 when that fits at 0.5 or better and 480×1040 (1040×480 landscape)
otherwise; `WorldView` asks `worldViewFor` for that board's window and the camera
math is untouched. At 390×844: board 480×1040 at 12/16 → 360×780 on the glass,
**47.04 px tiles, 7.65 across** (was 15.7 px and 20 across on a 320×180 stamp).
At 844×390: 1040×480 at 11/16 → 715×330, 43.12 px tiles, 16.58 across.
`worldViewFor()` with no arguments still returns the desktop constants exactly,
and `scripts/smoke.ts` pins the board, the scale, the stage and the tile size.

**The audit covers both phones.** `VIEWPORTS` in `scripts/text-size-qa.mjs` is
now 1440×900, 560×882, 390×844 and 844×390 — 4 × 3 = 216 screens, 0 failing. The
three faults it found were fixed, not excused: the zone plate pushing the money
row 31 px off the board at the 1.3 text size (HUD type keyed on
`.stage.phone-board`, because a 560×882 window gets the same board without
matching `max-width: 480px`), the credits scrolling sideways 35 px, and the
dialog sitting 77 px off the window in landscape because the centring offset was
an inline `left` that beat the phone rule — it is `--layer-left`/
`--layer-top` now.

### What this deliberately did not do

The menus, the shop and the dialog are still **1280×720 boards**: they keep the
desktop fit where it fits, are capped to the phone board otherwise, and are
centred on the stage. At 0.281 they fill a 390 px phone at 6 px margins and every
tab passes the audit at 0.9/1/1.3 — but they are a desktop card scaled down, not
a phone layout. Restacking them (twelve fixed grid templates, an 820 px shop
table, a 904 px card) is the next piece of work and should not be smuggled in as
a side effect of the world's board.

Known, accepted, not a bug: while a dialog is open the D-pad sits under the
dialog box. `store.ts` returns early from movement when `dialog` is set, so the
covered pad is inert and the dialog's own tap advances it.

### The menus (0.76.17)

At ≤480px wide or ≤460px tall the menus were already a phone layout (0.76.12).
What 0.76.17 fixed was what only opening each tab showed: bag and shop rows
printing the description over the item name (and the price off the card), the
guide's three-across cards at 8px, the key list still two columns with combos cut
by up to 113px, and the title's nowrap foot line. Ten screens at both phone sizes
are now probed with five checks — outside, clipped, covered, own scroll overflow,
and **text on text** — and all 20 captures have been looked at.

Still ugly, ranked, and deliberately left:

1. **The map's SVG** sits top-left in a much wider panel with empty space to its
   right. It reads; it looks unfinished.
2. **The FPS chip** overlaps the credits panel's corner. A debug counter; hiding
   it per screen is more change than it is worth.
3. **560×882 (tablet)** still gets the 1280×720 menu card at 0.281, centred —
   passing, readable, small. The phone menu is keyed on the phone viewport, not
   on the phone board; converting it would mean moving the whole 0.76.12 block
   from a media query to `.stage.phone-board`.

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
## Waiting on a human

Everything below needs a person at the machine. There is nothing else to build
first; these are checks, not tasks.

**On the laptop (1366×768, Windows 10), in this order:**

1. `npm run dev -- --host 127.0.0.1 --port 3000`, open `http://127.0.0.1:3000`.
2. **Turn the FPS counter on:** Settings (title screen) → *Show FPS*. It is saved
   with the other settings and stays on. It reads `57 FPS` on a smooth frame and
   `57 FPS · LITE` when auto-performance has parked the expensive scenery;
   `LITE` on this laptop at rest would be a finding, not normal.
3. **Title → new game → walk into the first tall grass.** Expect **one** pause of
   about a third of a second here: that is the known, measured cost of the first
   battle and it should never happen again in the session. The thing worth
   reporting is a second pause, or one that feels longer than that.
3b. **In that battle, press Space while the text is running.** The log should jump
   to the next line each press; the turn should still take its time. If pressing
   ever skips a *line* of text or resolves the turn early, that is a bug.
4. **Walk across a zone seam twice**, once each way. There should be no pause.
5. **Open the Guide and scroll it hard** to the bottom. The first screenful is
   there immediately, the rest arrive a fraction of a second later; what matters
   is whether scrolling stutters.
6. **Open the bag with a full inventory** and page through it.
7. **A trainer battle** — does the intro land cleanly?

**On the phone, after that** (untouched this pass, needs eyes): portrait board,
whether the D-pad sits under the thumb, whether the menus at full window width
are comfortable, and whether it holds frame rate walking the moor.

If any of it is wrong, the number and the screen are what to bring back.

## Feel (0.76.20)

The audit is `docs/FEEL.md`: every number, how it was taken, what was fixed, and
what was deliberately left alone. Read it before touching timing.

- **Input latency is not a problem** (7-21 ms press to pixel; the budget was
  100 ms). Do not optimise it; frames are display-paced.
- **Battle pacing was the problem.** One exchange was 4988 ms from last input to
  next with no key to shorten it. Confirm, cancel or a click on the battle
  console now advances the log (`store.skipBattleLine`), measured at 1098 ms for
  the same exchange with every line kept.
- **Two numbers in the timing bar were lies** and are fixed: the drawn band is now
  the scored window (10.84% vs 11%), and 1.25x says "Good timing" instead of
  claiming perfection. If you touch `StrikeMeter` or the scoring constants in
  `store.ts`, keep those two in step.
- **Do not add juice to cover a rule the player cannot see.** The remaining items
  (hitstop, camera shake, default speed, the trainer intro's 2.8 s) are the
  owner's taste calls, listed with costs in the report.

## Performance (0.76.19)

**The one number that is still bad: the first battle of a session, 340–370 ms.**
Cause known and measured — the first raster of the arena SVG (`docs/PERFORMANCE.md`
section 4). A warm-up behind the title was tried and reverted: it made boot 645 ms
and still left 214 ms of the stall. Do not re-try a warm without reading that
section; the next real idea is making the arena cost less to raster (fewer
full-screen gradients), which is an art trade and needs a person's opinion.

Measured on this laptop, which is the floor: i5-4200U, Intel HD 4400, 1366×768.
`npm run perf:budget` (dev server running) prints the table and writes
`perf-out/perf.json`. Steady state is inside the budget on every screen — p95 18.0-18.1 ms, p99
18.1-18.2 ms, no frame over 20 ms — except the opening frame of the first battle
of a session, which is the finding above.

The budget, the method, the before/after numbers and what is still wrong are all
in `docs/PERFORMANCE.md`. Two things to know before touching it:

- **`canvas.toDataURL` is the expensive call on this machine** (34 ms per 96×96
  encode before 0.76.18, 0.5 ms after) because it reads the canvas back from the
  GPU. Any new canvas that gets encoded wants `willReadFrequently: true` — except
  a *large* one that is drawn into a lot, where it forces software rasterising
  and costs far more than it saves (the map board, measured at 374 ms a seam).
- **Re-measure after every single change.** The map-board regression above was
  introduced and then caught by the same harness in the same pass.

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

1. **A phone session, played by a person.** Everything mobile is measured and
   looked at in stills; nobody has walked the moor on a phone. Whether 47 px
   tiles, a 123 px D-pad and a full-window menu feel right is not something a
   capture can answer, and it is what should set the next round.
2. **The renderer is 671 kB against the 600 kB contract** (BL-096). The trace
   shows this is a load cost, not a frame cost, so it does not belong in the
   frame-budget work; it is still open.
3. **The production build has never been measured.** Every number in
   `docs/PERFORMANCE.md` is from the dev server, because the game can only be
   driven through the dev-only `window.game`. If a way to drive the built bundle
   appears, that is the next measurement — not a new fix.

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
