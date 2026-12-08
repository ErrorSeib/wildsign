---

## 2026-12-08 (30) — Android packaging starts, and builds (v0.76.23)

**BL-094 is no longer queued.** Capacitor 7 wraps the bundle that already ran from
`app://`; nothing in `src/` imports it, so the renderer is byte-identical and the
desktop builds are untouched. `android/` is committed as source with the copied
bundle and Gradle output ignored by the generated `.gitignore`; icons are
generated from `build/icon.png` at every density (point-resampled, adaptive
foreground inset to the 66/108 safe zone, background `#0b1016` so launch is a cut
and not a white flash); `npm run android:apk` wraps the toolchain check, the web
build, the sync and Gradle.

**Measured: the debug APK builds, 5.44 MB**, in 5m33s cold and ~50s warm.

Three things worth carrying forward:

1. **The toolchain trap.** This machine's Android Studio ships JDK 25 and
   Capacitor 7's Gradle 8.11.1 dies on it (`Unsupported class file major version
   69`). A portable Temurin 21 in the temp folder fixed it with no system install.
   `scripts/android-apk.mjs` now names `JAVA_HOME` and `ANDROID_HOME` when they are
   missing or wrong instead of letting Gradle fail cryptically.
2. **`cmd.exe` does not search the working directory** for a bare `gradlew.bat`,
   so the wrapper is spawned by absolute path (and via `cmd.exe /c` rather than
   `shell: true`, which Node deprecates for concatenated arguments).
3. **It has never been launched.** `adb devices` is empty and there is no
   emulator. Packaged is not working: that line stays in the handoff until someone
   installs it.

The hardware back button still exits the app; doing it properly needs
`@capacitor/app` and one import in `src/main.tsx`, which is a renderer change and
was left out of a packaging commit on purpose.

## 2026-12-08 (29) — the five calls, coral wings, a phone-shaped tablet, and an honest bundle number (v0.76.23)

**The five feel decisions were parked on a human and the owner delegated them.**
Taken at the recommended value, each a single constant: hitstop 55 ms plus a
4-frame 4 px camera jolt on a damaging hit; battle speed 1× unchanged (every line
is skippable since 0.76.20, so the slow default costs nothing); trainer intro 2.8 s
but dismissed by any key or click; perfect window ±0.055 unchanged (the bar draws
what it scores and 161 ms of a 1451 ms sweep is reachable — moving it without play
data would be a guess); miss gets a 0.32 s dodge, the third feedback channel it was
missing. All three motions honour the save's Animation: Reduced setting, verified
in a browser probe (0 hitstop frames, 0 dodges with it on).

Two implementation notes worth their weight. The camera jolt is an **inline
transform**, not a class, because `.battle-screen` already owns `battle-in` and
swapping `animation-name` would replay the entry flash on every hit. And the
hitstop draws the shake's **first frame statically** (`animation: none` plus a
brightness filter) — otherwise the hold is only a delayed reaction.

**A real bug fell out of this: the player's creature turned round when hit.** Its
flip is an inline `transform: scaleX(-1)` and any animated `transform` replaces it,
so the 320 ms shake and the faint sink rendered it unmirrored. `struck-shake-flip`
and `faint-sink-flip` carry the mirror through every frame.

**Coralcrest's wings were redrawn**, which the art pass could not do with colour:
two flat tan triangles at the ground's own value became a scalloped crystal fan per
side (three points, two notches, a dark underside, lit points, a three-facet crest).
Measured contrast is unchanged at 48 against a median of 57 — the metric is an area
average and the value step is now on the edge — so the win is silhouette, and
`docs/ART.md` says exactly that rather than claiming a number.

**The tablet is a phone.** The phone CSS was keyed on 480 px while `frameFor()`
switches boards at 660/409, so 560×882 drew the desktop menu at 0.281. The
breakpoints were moved to 659/408 — the same condition the board uses — which also
brings the dialog and the battle sheet along. `test:text` 216 screens, 0 failing;
checked by eye at 560×882 that the bag is a full-width card and the battle is the
sheet.

**BL-096 was measured, not guessed, and is not fixed.** 675,898 bytes against
600 kB. terser + ES2022 saves 3.0 kB, ESNext 0.9 kB, duplicated literals are
739 bytes, so the 76 kB is content (React 145, art 113, zones 48, store 48, and so
on). Written up with the three candidate decisions in `docs/ARCHITECTURE.md` rather
than papered over by splitting the boot, which would move no byte. Docs updated:
`FEEL.md` §9, `ART.md` §5b, `ARCHITECTURE.md`, `BACKLOG.md` (BL-093 closed, BL-096
re-measured), `ROADMAP.md`, `CHANGELOG.md`, `docs/releases/0.76.23.md`.

Still weak, plainly: Coralcrest's contrast, the player's sprite never appearing in
the phone battle sheet (pre-existing; a 560-wide tablet now shares it), the 24
silhouette near-pairs, BL-095 and BL-096.

## 2026-12-08 (28) — the art pass, finished by eye (v0.76.22)

**The 0.76.21 palette was measured, not looked at, and it was wrong.** Rendering
before/after pairs at 4x showed five species whose dark back saddle had become a pale
patch and one whose dark wing turned orange. Causes: whole-step jumps in `lift`,
non-monotonic shading, and a hue shift that took the long way round (gold -18 deg =
orange). Fixed in `palette.ts`: luminance-targeted seven-step ramps, monotonic
`lift`/`sink`, `blend` restricted to its parents' ramps, and shadows that travel the
short way toward the cool side of their own hue.

**Contrast, measured not guessed.** Value separation from a mid-tone ground, roster
median 50: Mawtide 33, Duskwisp 34, Shadeling 37, Deepcarapace 38, Coralcrest 38.
Those five (and only those — Petalash/Batticlaw/Gloomwing measure 55/65/64) get a
`LOW_CONTRAST` rule: one ramp step away from the ground, heavier cel band, wider
pupil. 33/34/37/38/38 -> 48/45/50/60/39.

**Frames and tiles.** Attack/hurt/faint: 58 colours, 0 off-palette, max 15 — one
world with idle. Tiles: 624 colours of their own, kept; `tileArt` now shades through
`hueLift`/`hueSink` so the world shares the creature light without a repaint.

Final: 1,160 -> 58 colours, median 12 -> 9, max 35 -> 15, over-16 46 -> 0, edges
546 -> 526. Sheets in `wildsign-review/final-*`. Still weak: Coralcrest (tan wings at
ground value), Shadeling/Duskwisp lighter than their names, warm types one step
lighter, 24 silhouette near-pairs untouched.

# Development log

Newest first. One entry per working session. Keep it factual: what changed, what
was verified, what was not.

---

## 2026-12-08 (27) — art pipeline: palette locked, silhouettes counted (v0.76.21)

**Audit first, in `docs/ART.md`.** `scripts/art-audit.ts` (`npm run art:audit`)
builds the real grids and counts pixels. Inventory: 155 species, all procedural, 6
body plans across 39 `arch#form` slots, colour derived from 32 authored
`TYPE_STYLE` colours. Measured 1,160 unique colours, median 12 per sprite, max 35
(Cloudhound), 46 species over 16. Silhouettes: 155 unique masks, 0 exact duplicates,
0 pairs at IoU >= 0.95, 24 pairs >= 0.80 (closest 0.879 Staticub ~ Frostcub).

**One change.** `src/game/palette.ts`: five-step hue-shifted ramps and a 45-colour
shared palette; `creatureArt` aliases `lift`/`sink` to its `lighten`/`darken`
calls and snaps `mix` and the finished grid. Result: 1,160 -> 45 colours, median
12 -> 8, max 35 -> 14, over-16 46 -> 0, hard edges 546 -> 522 (detail kept). Two
smoke checks lock it. Before/after sheets in `wildsign-review/`.

**Not done:** no silhouette redraw (24 near-pairs reported), tiles untouched,
animation frames not audited. Verified: game loads and starts a wild battle with
both sprites rendering, 828 smoke checks, all eight gates. Not verified by eye —
the sheets are for the owner.

---

## 2026-12-08 (26) — feel, audited before it was touched (v0.76.20)

**Audit first, in `docs/FEEL.md`.** Press-to-pixel latency from a probe that
timestamps the real keydown and the first frame the DOM changed: 7.3 / 10.2 /
11.7 ms to walk, 20.7 ms from digit to timing meter, 2.7 ms from Space to the meter
closing. No latency bug; the budget was 100 ms.

**Pacing was the problem.** Seven log lines at `620 / battleSpeed` (default 1x) =
**4988 ms** from the player's last input to their next, with no key to shorten it.
That is the single worst number in the game and it was invisible to every gate.

**Three feedback lies in the timing bar.** Sweep 1461 ms; perfect window ±0.055
(161 ms) drawn as a 201 ms band; and 1.75x and 1.25x both announced as "Perfect
timing!". The bar could not be learned because it did not tell the truth twice.

**A miss answered in one channel** (text) out of four.

**What changed, one at a time, each re-measured:** skipBattleLine (**4988 ->
1098 ms**, all lines kept, turn cannot resolve early); band drawn 13.79% -> 10.84%
(drawing only, no threshold or damage moved); "Good timing. The hit lands true."
for the 1.25x tier; `miss` cue + `sfx.miss()` (verified by forcing accuracy to 1%
and seeing two `miss` events).

**One finding was my own error.** I first reported the battle menu as looking
live during the busy phase; I had measured the container's `pointer-events` and
`opacity`, not the buttons' `disabled`. They are already correctly disabled. The
section is struck through in `docs/FEEL.md` rather than deleted, because a
measurement that was wrong is worth as much to the next reader as one that was
right.

**Two harness traps, both recorded in `docs/FEEL.md`:** importing
`/src/game/store.ts` from `page.evaluate` gets a *different module instance* than
the running app (Vite HMR query strings), so `newGame` looked like it silently
reverted to the title; always drive `window.game`. And calling `newGame`,
`chooseStarter`, `doWarp` and `startWildBattle` in one `evaluate` works only
because it beats that race — split the steps.

**Left alone as taste, with costs stated for the owner:** hitstop, camera shake,
the 1x default battle speed, the 2.8 s trainer intro, and how generous the perfect
window should be.

## 2026-12-08 (25) — the first battle, bisected instead of guessed (v0.76.19)

**The trace named the thread, and it was not the main one.** 353 ms frame, longest
main-thread event in it 45 ms: the frame was not computing, it was waiting on the
GPU raster worker (`RasterDecoderImpl::DoEndRasterCHROMIUM` 385 ms of thread time,
`Graphics.Pipeline` 92.7 ms) for the first raster of a layer.

**Bisected by rendering less**, one fresh page per variant: full 339.2 ms, without
the arena SVG 36.1, without the overlays 53.6, without the sprites 35.6. A 1280x720
SVG with 69 shapes and no filters was 90% of it — gradients painted onto a new
layer at 1366x768 on a 2014 Intel GPU.

**Then per zone:** four battles in four zones gave 337.9, 18.2, 36.0, 18.3, and
18.1 back in the first zone. Different art, no second stall, so it is once per
session, not once per zone's art.

**The warm was written, measured, and reverted.** Drawing the arena behind the
title cut the first battle 338.4 -> 213.8 ms, but the worst boot frame went 249.3
-> **644.5 ms** and 214 ms of the battle stall survived anyway: the warm does not
transfer cleanly to the real arena's layer. A 645 ms freeze at boot to save 125 ms
at one screen is not a fix, so nothing of it ships. The lesson for the next person
is in `HANDOFF.md`: warming is only worth it when it removes the cost, not when it
shaves it.

**A measurement was wrong first, and the gates caught it.** The first version of
the warm indexed `ZONES[0]` on a `Record<string, Zone>`, crashed the component, and
blanked the app. A blank page still produces 18 ms frames, so the harness reported
a beautiful, entirely fictional fix. `npm run test:text` timed out waiting for
`.frame` and that is what exposed it. Every number in this entry was taken with the
app confirmed rendering.

**Consequence for the harness:** the caches are per browser process, so the same
first battle cost 370.7 ms in one page and 69.9 ms in the next page of the same
process. The three-battle scenario has to be run on its own to mean anything.

The matrix is otherwise unchanged, as it should be: no code that runs inside a
frame was touched. `npm run perf:budget` gained the three-battle scenario.

Gates: 14 / 19 / 5 / 51 / 64 / 224 / 17 / 31 s. Desktop 27-point harness: 0
differences.

## 2026-12-08 (24) — the frame budget, measured on the floor machine (v0.76.18)

**Measured before changing anything.** Seven screens, frame intervals from a rAF
sampler, the split from a Chrome trace, the culprit from a V8 CPU profile. The
machine is the owner's i5-4200U / HD 4400 / 1366×768, Chromium headed on the real
GPU (the renderer string is in the report). The harness is
`scripts/perf-budget.mjs`; the numbers and method are `docs/PERFORMANCE.md`.

**Steady state already met the budget.** p95 18.1 ms, p99 18.2 ms, no frame over
20 ms, 0.66–1.60 ms of script and under 0.2 ms of layout per frame. The frames
are paced by the display, not by the game. Saying that plainly mattered: the
suspicion was the 151-card guide, and the guide was not the problem.

**The cost was the opening frame, and the trace named it.** `canvas.toDataURL`
was 221 ms of the wild battle's 353 ms. `toDataUrl` drew each pixel with its own
`fillRect` and then encoded a PNG; on this machine that encode read the canvas
back from the GPU — 34.1 ms for a 96×96 sprite, 13 sprites, 444 ms to open a
battle. One `ImageData`/`putImageData` plus `willReadFrequently` took the encode
to 0.5 ms and the battle to 86 ms when its art is already cached.

**A regression caught by re-measuring.** `willReadFrequently` was applied to the
large map-board canvas as well, which forces software rasterising: crossing a
zone seam became a 374 ms frame. It was reverted there and a pre-warm of the
neighbouring board was written and then deleted — with the default context the
seam is 18 ms and none of that code was needed. Change one thing, re-measure.

**The guide.** 151 cards in one commit was 88.6 ms; twelve shelves plus
twenty-four per idle callback is 69.7 ms, with the rest filling in behind the
first screenful. That is a trade, and the release note says so.

**Still open:** the first wild battle of a session is 353 ms (battles two and
three in the same page are 18.2 ms; the profile is 337 ms of `(program)` — native
work — with no JS function above 7 ms, so it is a first-paint path, not a
function). And the bundle is 671 kB against the 600 kB contract, which the trace
shows is a load cost, not a frame cost.

Gates: 13 / 19 / 5 / 51 / 64 / 224 / 17 / 31 s = 424 s, all eight green. Desktop
27-point harness: 0 differences.

## 2026-12-08 (23) — the phone menus, opened one by one (v0.76.17)

**The menus were not a scaled desktop card.** 0.76.12 had already pinned the
layer to the window at ≤480px and collapsed the grids, and a capture showed a
378×832 card at 6,6 with readable type. What was wrong was narrower and only
visible by opening each tab: the bag and shop rows (a 260px name column and a
`1fr` description squeezed into two columns, so the description printed over the
name and the price was cut off the card), the guide (three 160px cards across
366px, so the first card's notes came out at 8px and were cut), the key list
(`grid-auto-flow: column` with four explicit rows — overriding the columns alone
left it two columns wide, cutting combos by up to 113px and stacking Change
buttons on each other's rows), and the title's foot line (`white-space: nowrap`
centred on a 1280px board, cut at both ends).

**The probe needed a fifth check.** Geometry said the bag rows were fine: the
box was big enough, nothing was clipped, nothing was covered. The text was
printed on top of other text. A pairwise collision test (two leaf text boxes
overlapping by more than 30% of the smaller, excluding content scrolled under an
opaque header) is what catches that class, and it is now part of the pass.

Ten screens × two sizes: 20 captures, 20 probed, 0 findings. All 20 looked at.

Gates: 13 / 19 / 5 / 51 / 64 / 226 / 18 / 31 s = 427 s, all eight green.
Desktop 27-point harness: 0 differences.

## 2026-12-08 (22) — the phone gets its own board (v0.76.16, BL-093 steps 4–5)

**The world was the last thing on the 1280x720 board.** On a 390x844 phone that
board fits at 0.25 and the whole game was a 320x180 stamp with 15.7 px tiles. The
tiles are a fixed 64 px, so the board's width is what decides how many a player
sees: a narrower board is a closer camera, not a smaller one.

`frameFor(vw, vh)` returns 1280x720 when that fits at 0.5 or better, and 480x1040
(1040x480 in landscape) otherwise. At 390x844 that is 360x780 on the glass, 47 px
tiles, 7.65 across — a path, the grass either side and the treeline, with 47 px
characters. `WorldView` takes the board and asks `worldViewFor` for its window;
`worldViewFor()` itself is unchanged and still returns 20/0.98 at the default.

**Two layers now have two scales.** The menus, the shop and the dialog are still
1280x720 boards, so they keep the old fit — capped to the phone board and centred
on the bigger stage through `--layer-left`/`--layer-top`. That is a custom
property rather than an inline `left` for a reason: the first attempt wrote
`left` inline, which beat the phone rule pinning the dialog to the window and put
it 77 px off-screen in landscape. Inline always wins; variables do not.

**The audit found three things the world captures could not.** Adding 390x844 and
844x390 (216 screens): the zone plate at the 1.3 text size pushed the money row
31 px past the board (the HUD rule was keyed on `max-width: 480px`, and a 560x882
window gets the same 480 px board without matching it — it is keyed on
`.stage.phone-board` now), and the credits scrolled sideways 35 px because a 58px
logo with 0.1em tracking does not fit 480 px.

Gates: 13 / 19 / 5 / 50 / 65 / 226 / 19 / 32 s = 429 s, all eight green. Desktop
27-point harness: 0 differences.

## 2026-12-08 (21) — what the captures saw that the probe did not (v0.76.15)

**Open every capture, not a sample.** 0.76.14 went out with the measurements
green; opening all sixteen found five faults. Three were layout bugs the probe
was not measuring, and two were the kind only an eye catches:

- A capped box (`max-height: 34vh`) does not stretch its grid row, so the
  console laid out at the *top* of the row and the sheet covered its buttons.
- `.trainer-tag` and `.battle-weather` are absolute against the screen; on a
  phone they landed across the player card and the trainer banner. Both now
  take part in the layout (a grid row, and hidden respectively — the log already
  states the weather).
- Two 170px move columns could not hold name, meta and PP, so the meta wrapped
  under the PP and the two printed on each other. One column of 346px fixes it;
  the sheet has the height for it.
- The FPS chip sat on the toast's first line. A gutter did not fix it (the chip
  is 80px wide) and a row cost 24px of sheet height, so it is hidden only while
  a toast is showing.

Lesson worth keeping: a clipping probe catches *cut* elements, not *colliding*
text inside a box that is big enough. Both were in the same release.

Gates: 12 / 20 / 4 / 50 / 65 / 117 / 17 / 32 s = 317 s, all eight green.

## 2026-12-08 (20) — the sheet, and a probe that can see clipping (v0.76.14)

**The battle reflow landed by changing the model, not the rules.** Option A from
the 0.76.13 write-up: the panel is no longer a grid row but a sheet with an
explicit budget (`inset: 48px 6px 108px`), the console collapses to its button
row beneath it, and the cards/banner/weather are hidden while it is open. That
removes the failure mode entirely: no `1fr` row decides the height of the
controls any more.

**Landscape: two columns were tried and measured, then rejected.** Cards across
the top, panel left, console right, at 844×390 — 33.6% of the move grid and
100% of the ACT rows clipped inside a 262px half. Landscape now takes the same
sheet with cards side by side. Recorded as a decision in `HANDOFF.md`, because
it is the kind of thing a later pass might otherwise "fix" back.

**The probe was the real blocker.** The old harness compared rects with the
viewport only, so it green-lit a screen whose buttons were cut mid-word. It now
computes each element's visible area against every clipping ancestor, checks
`scrollHeight`/`scrollWidth` against the element's own box, and hit-tests the
visible centre. The three faults that survived every earlier attempt were found
within one run of the new probe:

1. the landscape console's buttons sat at the *top* of their grid row, under the
   sheet (`justify-content: flex-end` fixed it);
2. an uncapped log grew the console row until the grid shrank the HP cards to
   42px (`max-height: 34vh` on the console);
3. the FPS chip printed across the toast (`padding-right: 60px` on the toast; a
   row for the chip cost 24px of sheet height and was rejected).

Result over 24 phases at both sizes: 0 surfaces outside the viewport, 0
controls clipped, 0 controls under anything else, log 15px with three lines.
One flag remains — the portrait ACT card body scrolls — and no control is cut.

**`styles.css` brace balance is now a smoke check** (818 checks), because
0.76.12 shipped an unclosed `@media` block and every gate passed for a whole
session.

Gates: 14 / 21 / 4 / 50 / 65 / 118 / 17 / 32 s = 321 s, all eight green.

## 2026-12-08 (19) — a stylesheet that never closed (v0.76.13)

**0.76.12 shipped `styles.css` ending inside an unclosed `@media` block.** The
previous session truncated the file from a comment marker with `head -n`, which
cut the block's closing brace. Browsers accept an unterminated block at EOF and
keep applying its rules, so all eight gates stayed green — and every rule
appended afterwards became part of that media query. This session's first
battle block did nothing at desktop width for exactly that reason, and it took a
brace count to see it. Cheap habit for next time: after any truncation of the
stylesheet, count braces.

**The battle reflow was attempted a second time and stopped, not shipped.** The
three faults the pass was aimed at are solved and the rules are in
`HANDOFF.md`:

- `.act-row` is `max-content 1fr`; overriding that column is what printed the
  label over the copy. It has to become a flex column.
- The trainer banner's slide-in **keyframes set `transform`**, which beats
  `transform: none`; without `animation: none` it stayed centred 189px to the
  left and was cut off at both ends.
- The "hint panel" over the move grid is the **toast** (`hintOnce` ->
  `showToast`), not a panel. It becomes a row of the stage above the screen.

What stopped it: four variable-height regions competing for 844px and 390px. A
`1fr` panel row with `min-height: 0` clips the move buttons mid-height; with
`min-height: auto` the grid overflows and pushes the console off-screen. A
two-column landscape middle region and a 40px compact move button were also
tried; the compact button's own text then collided. Screenshots decide, and they
showed buttons cut mid-word, so the CSS was reverted and the two structural
options written up instead of a third pass.

24 captures of the failed attempt are `battle2-*` in `wildsign-review/`.

## 2026-12-08 (18) — the battle leaves the frame (v0.76.12)

**A stacking context is not a z-index problem.** The battle had to become a
sibling layer to be restacked on a phone, and the toast and FPS meter had to
move with it. `.frame` carries `transform: scale()`, so it is a stacking
context: a toast inside it paints below *any* later sibling of the frame, at
any z-index. The obvious fix — raise the toast's z-index — cannot work, so the
fix was to put the toast in the same context as the arena and keep the order it
already had (`BattleView`, meter, toast). No z-index was added.

Proved it rather than asserting it: in a live wild battle, with
`pointer-events` switched to `auto` for the probe and restored after,
`elementFromPoint` at the toast's centre returns the toast at 1440×900,
390×844 and 844×390, and the same for the meter.

**Desktop parity, two harnesses.** 27 overlay measurements at three sizes: 0
differences. 48 battle measurements per phase (idle, moves open, ACT open) at
the same three sizes, captured *before* the change and compared after: 0
differences, font sizes included. Both drive a real battle through the dev
`window.game` handle — `startWildBattle()` and `startTrainerBattle(obj.trainer)`
— rather than walking to a trainer.

**The reflow was attempted and reverted.** Three overlaps, each needing a
structural change rather than another rule: the trainer intro banner floats over
the player HP card, the move hint panel sits over the move grid, and absolute
offsets for the cards and panel overlap as soon as a long species name wraps.
The last one is why the portrait attempt moved to a flex column; that worked for
the cards but not for the two overlays, which are positioned against the screen,
not against the panel. Shipping it would have put the move buttons underneath
the hint. Reverted; the tree at phone width is what 0.76.11 shipped.

Gates: 12 / 19 / 5 / 51 / 64 / 117 / 17 / 32 s = 317 s, all eight green.

## 2026-12-01 (16) — turn before you talk (v0.76.8)

**The browser smoke had been red for three releases.** Its first test presses
ArrowLeft and then Enter to talk to Rook. Since the 0.76.5 stride-clock
extraction (`827ffc3`, 02:06) a fresh direction press was applied on the next
animation frame, so the confirm arrived before the player had turned and looked
past Rook; `.dialog-choices .choice` stayed empty. Runs at 02:07, 05:28, 06:32,
06:41, 06:47 got the same failure, and 0.76.6 and 0.76.7 published while it was
red — the release workflow does not gate on `browser-smoke.yml`. I read the
failing job's log and Playwright error context (world screen at Rook's Workshop,
no dialog) before touching anything, and confirmed the frame race from
`useWalkKeyboard` plus a re-read of `store.move`, which sets `player.dir`
first.

**Fix.** A fresh (non-repeat) direction press now calls `input.due()` and
`game.move()` inside the same keydown. The stride clock still owns held keys and
the pad still feeds it; a fresh press no longer sits out a frame before turning.

**Also published, honestly.** 0.76.7 (release `464386742`, run `46593141961`, all
five jobs green, seven assets, sums digest `07f07008…`) shipped the title rename
and the held pad. Its tag points at the payload commit that first carried
`0.76.7`, because the workflow releases on the version change rather than on the
last docs commit; `docs/releases/0.76.7-evidence.md` records that and the red
smoke run instead of presenting the release as clean.

**Gate.** `npx tsc --noEmit`, `npm test` (803 smoke checks), `npm run build`
locally; the CI browser job is the confirmation for this fix and must be green
on the 0.76.8 commit.

## 2026-12-01 (15) — a name on the screen, and a pad you can hold (v0.76.7)

**The title screen said the retired name.** v0.76.4 renamed the product, but the
logo is a React component, not metadata, so `POKETALES / UNDERMON · a Vespera
chronicle` was still the first thing a player saw for three releases. Title and
credits now read **WILDSIGN / a Vespera chronicle**, and `content-audit` fails
any `src/ui/*.tsx` that prints the old working title. That is the rule this
project needed: a rename is not done until the screen says the right word.

**The on-screen pad now feeds the stride clock.** It was four `onClick` buttons,
so holding a direction stepped one tile and stopped. `src/ui/touchPad.ts` owns
one shared `WalkInput` instance; `useWalkKeyboard` pumps it and the pad feeds it
presses and releases. Each pointer id is its own hold, so two thumbs can hold
two directions (or one direction twice) without cancelling each other, pointer
capture keeps a finger that slides off the button, and a keyboard activation of
a focused button (`detail === 0`) still takes exactly one tile. CSS adds
`touch-action: none`, no tap highlight, no text selection, and a 64 px pad plus
raised party strip for coarse pointers.

**Docs reconciled.** HANDOFF, ROADMAP, BACKLOG, KNOWN_ISSUES (now `KI-###`,
no duplicate numbers, fixed items under Resolved), MASTER_PLAN (retitled, scored
at v0.76.7, M10 mobile added) and `docs/releases/README.md` now match the tree.
`docs/DEVELOPMENT_LOG.md` gained the missing 0.76.4–0.76.6 entries. The obsolete
`codemod.yml` (a pinned 0.76.2 applier pointing at the deleted `development`
branch) is deleted; `apply-reviewed-patch.yml` replaces it as the documented,
dispatch-only path for a session with no git credentials.

**Observed evidence.** `npx tsc --noEmit` clean; `npm test`: 803 smoke checks
(5 new pad checks: two holds on one direction, a second-thumb tap queued, the
first hold resuming, the last release stopping), content audit 155 species /
190 objects / 13 rooms / 0 shared stage notes / no retired title, act pass
1,342/1,342, collision 7,639 steps over 36 zones, gate parity, changelog 103
versions. `npm run build`: 669.49 kB (214.80 kB gzip), CSS 56.69 kB.

**Not verified.** Touch feel, hold cadence and multitouch on a real device;
phone-width appearance (the VM's Chromium cannot launch without
`libglib-2.0.so.0` and there is no sudo, so the Chromium text audit runs in CI).
The stage is still a fixed 1280×720 scaled to 0.25× on a 390 px phone — the pad
works, the screen is not yet readable. BL-093 is that work.

## 2026-12-01 (14) — ground you can walk on (v0.76.6)

**Buried caches stopped being invisible walls.** All thirty hidden caches
blocked the grass tile they were buried in, so the map refused a step onto empty
ground. `blockedAt()` now exempts `kind === 'item' && hidden`; the step that
crosses a cache reveals it (toast + sparkle, saved with the run) and A picks it
up from underfoot. The sparkle is drawn only after the reveal. A first attempt
used a dialog, which stalled the walk and produced fifteen collision-sweep
failures; the toast is the fix. Rook's cellar tin moved from (9,2) to (8,1)
because (9,2) is rack art and not standable. Content audit now requires a buried
cache to be standable and a standing object to block.

**Motes stopped reading as graph paper.** The `motes` weather was one 88 px dot
tile. It is now three speckle layers at 89/53/139 px with mismatched offsets and
lower alpha, still static per D23, so the frame budget is unchanged.

**Pad on the left, HUD out of the way.** The d-pad moved to the bottom-left
(party strip raised to `bottom: 188px`), and the zone plate fades after 2.6 s
while the menu corner and both control clusters idle at 25% and return on
hover/focus/press. Menu corner stays lit while a menu is open.

**Evidence and publication.** 798 smoke checks, 7,639 collision steps, 1,342 act
checks, tsc and build clean. Published as release `464329711`, tag `v0.76.6` on
`0ae962db55239b395ecfdb5448fa4e0e1d78b3a2`, run `46583475480` green on all five
jobs, seven assets, `SHA256SUMS.txt` 590 B, per-asset digests in
`docs/releases/0.76.6-evidence.md`. The applier that landed the commits ran the
quick gates and the release workflow ran the full list, including Chromium text
QA, before publishing.

## 2026-12-01 (13) — a steady stride (v0.76.5)

**Movement stopped dropping input.** The walk loop stepped only when a 16 ms
interval found the cooldown over, so a tap between steps vanished and releasing
one direction stopped the others. `src/game/walkInput.ts` is now a pure
`requestAnimationFrame` stride clock at 190 ms walking / 112 ms running: a fresh
press steps at once, a tap is queued, releasing the newest key falls back to a
held one, and a key that already moved earns no second tile. `.map` and
`.entity` read the same `--step-ms`, so the camera no longer trails at run speed.

**Evidence and publication.** 794 smoke checks including 13 new input checks;
tsc and build clean. Published as release `464194976`, tag on `bf8e9fe`, run
`46559594089` green, seven assets.

## 2026-12-01 (12) — one name: Wildsign (v0.76.4)

**The product was renamed.** Page title, window title, `productName`, installer
and download filenames, release titles and the README headline now read
Wildsign. `appId` and the `wildsign-save-v2:*` keys were deliberately left alone,
and `electron/profile.cjs` copies the pre-rename user-data folder once so an
upgrade finds its saves. Player-visible strings inside the game were supposed to
be part of this and were not: the title and credits logos kept the old name until
v0.76.7, which is recorded there rather than quietly fixed.

**Evidence and publication.** tsc, `npm test`, `battle:pass`, both playthroughs,
the Chromium text QA and the build were green; published as a prerelease with
seven assets.

## 2026-11-29 (11) — thirteen rooms, not one room thirteen times (v0.76.3)

**The clone kit was the problem, not the number of rooms.** v0.76.2 opened all
thirteen facades, but every room was the same 11×8 shell, three generic
furniture variants, the same tint and the same pickup list. The player saw one
room thirteen times with new text. This pass kept the shared builder and added
authored variation axes: floor plan, palette, floor/wall glyphs, light pools,
trade props, ambient bed, want shape and keepsake identity.

**Code.** `interiors.ts` now carries thirteen specs with distinct layouts
(alcove, loft stair, work bays, inner boiling room, partitioned office, vat
hall, catwalk, herb alcove, staggered reed bays, stone cellar stair, graft bench,
press floor and niche-walled ossuary). New tile art: flagstone, planks, earth,
glazed tile, iron catwalk, plank and stone stairs and `N` niche wall. Thirteen
trade props in `propArt.ts`; thirteen keepsakes in `items.ts`; thirteen room
motifs in `music.ts`; `ambience.ts` plays one of thirteen generated WAVs;
`WorldView` draws authored light pools; Electron serves `.wav`.

**Audit.** `content-audit` rejects duplicate floor plans, palettes, light/tint
signatures, prop sets, want kinds, room names, reward identities and dialogue
lines across rooms. It also rejects missing or byte-identical ambient files,
placeholder/stub/unclosed copy, missing trade props, and objects or doors that
cannot be approached from the room mat. **Passes with 13 rooms, 13 ambient
beds, and no duplicates.**

**Observed evidence.** `npx tsc --noEmit` clean; `npm test`: 781 smoke checks;
content audit 155 species, 190 objects, 13 unique rooms, 13 audio files; act pass
1,342/1,342; collision **7,656 steps over 36 zones, 190 objects, 0 sealed
approaches, 0 unreachable doors**; gate parity; changelog. `battle:pass`
3,992/3,992. Both playthroughs complete, 36/36 trainers. Build 667.06 kB
(213.96 kB gzip), CSS 55.78 kB. Local `test:text` cannot launch Chromium
(`libglib-2.0.so.0` missing); the evidence workflow runs text QA and captures six
room screenshots in CI. Six-shot evidence, text QA log and audio hashes are
recorded under `docs/releases/0.76.3-*` and `docs/screenshots/0.76.3/`.

**Not verified.** Human playtest, audio mix, frame budget, controller and
packaged binaries. No creature or save was removed or renamed.

## 2026-11-29 (10) — every facade opens (v0.76.2)

**The last excuse is gone.** Six northern hubs still had visible door tiles that
only printed a reason for being shut. The six zones held thirteen such doors:
Bellwether `(5,6)` and `(5,14)`, Saltmarch `(4,5)` and `(25,5)`, Coppervale
`(24,5)`, `(5,6)` and `(24,14)`, Highfen `(5,5)` and `(24,6)`, Thornhollow
`(4,5)`, `(25,5)` and `(5,16)`, and the Bell Vault inner door `(7,8)`. All
thirteen are now warps into authored rooms.

**One kit, thirteen places.** `src/game/interiors.ts` is a shared builder: 11×8
shell, built-in furniture (`bunk`, `shelf` or `counter`), a lit landmark, an
ambient tint, a walkable doormat tile `M`, and a return warp to the exact
doorstep. Each room adds a person with a concrete want, a notice and dialogue
that change after the local sigil, and a hidden reward. The persons are Orin
(Lamp Room), Sena (Wool Loft), Gale (Net Loft), Briny (Brine House), Lode (Assay
Office), Pigment (Dye Works), Cinder (Mold Loft), Mallow (Fen Apothecary), Weir
(Reed Loft), Pip (Cider Cellar), Briar (Grafting Shed), Stem (Press Room) and
Toll (Bell Ossuary).

**No sealed-door fallback remains.** `SEALED_DOOR_LINES` and the branch in
`store.interact()` that printed it are removed. `content-audit` now fails every
visible `D` without a warp at that exact tile, every door to a missing zone, a
barrier landing, a destination with no exit, and every kit room missing its
want, changed notice or hidden reward. Smoke drives all thirteen doors through
the real store, checks the return doorstep, and toggles each flag to prove the
person's line changes. The new `M` doormat is authored in `tileArt.ts` and is in
`WALKABLE`.

**Observed evidence.** `npx tsc --noEmit` clean. `npm test`: 781 smoke checks;
content audit 155 species, 53 staged families, 190 objects, every visible door a
warp into an enterable and exitable room; act pass 1,342/1,342; collision
**7,303 real steps over 36 zones, 190 objects, 0 sealed approaches, 0
unreachable doors**; gate parity; changelog. `battle:pass` 3,992/3,992. `play`
and `play:trainers` both complete, all 36 trainers beaten. Build 650.82 kB
(209.00 kB gzip), CSS 55.70 kB. Local `test:text` still cannot launch Chromium
(`libglib-2.0.so.0` missing); the release Gates job ran it and passed. Human
playtest, audio mix and frame budget remain unverified.

**Release.** Applier run `46273341961` applied the reviewed patch, passed the
same gate suite (including Chromium text QA and the production build) and
committed `release: 0.76.2` as `a7393cd0e6f6d10088554371ebdd0d60ddae76b4` on
`development`. Because a push made with `GITHUB_TOKEN` does not trigger `push`
workflows, `release.yml` was dispatched explicitly on that commit as run
`46273799854`; `Resolve version`, `Gates` (again including text QA), `Package
Linux`, `Package Windows` and `Publish and verify` all succeeded. Release id
`462423018`, tag `v0.76.2`, seven assets, `draft:false`, `prerelease:true`. The
published six-line `SHA256SUMS.txt` hashes to `0f935848...` exactly as a
640-byte file reconstructed from GitHub's six asset digests, so every line
matches its asset digest. Tag ref and `package.json` both verify at
`a7393cd`/0.76.2. v0.76.1's tag and release are untouched. Evidence:
`docs/releases/0.76.2-evidence.md`.

## 2026-11-29 (9) — the bridge holds, and the small doors answer (v0.76.1)

**The partnerless crash, reproduced and closed.** A new run can walk to the
millrace bridge before visiting Rook. If it met a wild Undermon, `beginBattle`
found `party.length === 0`, healed nothing, set `activeIndex = 0`, and crashed on
`displayName(undefined)`. The fix is deliberately two-layered: `stepIntoWorld`
now stops a starterless run leaving Alder Hollow with Mara's bridge line, and
`beginBattle` refuses an empty party for every encounter source, showing a
recovery line and returning the run to Rook's workshop. Smoke drives the real
store through both the bridge gate and `startWildBattle()` with no party.

**Alder Hollow's two dead doors.** The `D` tiles at `(15,5)` and `(25,5)` had no
warps. They are now the Bridge Office (Mara, bridge log, salve tin) and The
Cooperage (Tace, hoops, poultice), each an 11x8 authored room with a return door.
Mender Ilse moved from `(15,6)` to `(16,6)`, clearing the Bridge Office doorstep.

**Every other visible door answers.** `SEALED_DOOR_LINES` gives Bellwether,
Saltmarch, Coppervale, Highfen, Thornhollow and the Bell Vault a reason for their
closed doors. `content-audit` fails any `D` tile that is neither a warp nor
covered, and fails a line for a zone with no sealed door. Interacting with a
sealed door prints it instead of doing nothing.

**People have a voice.** `sfx.talk()` is a two-note interaction blip called for
NPCs, trainers, menders, shops and scripts. Signs and pickups stay quiet. The
AudioContext is guarded for Node, so smoke, playthroughs and proof scripts do not
throw.

**Observed evidence.** `npx tsc --noEmit` clean. `npm test`: 651 smoke checks;
content audit 155 species, 53 staged families, 151 objects, every visible door
accounted for; act pass 1,342/1,342; collision **6,470 steps over 23 zones, 151
objects, 0 sealed approaches, 0 unreachable doors**; gate parity; changelog.
`battle:pass` 3,992/3,992. `play` and `play:trainers` both complete (36
trainers). Build 633.02 kB (203.07 kB gzip), CSS 55.70 kB. Local `test:text`
could not launch Chromium (`libglib-2.0.so.0` missing); the release Gates job
ran it and passed. The new blip has not been heard by a human.

**Release.** With no git credentials, one-shot applier run `46267862209`
reconstructed the reviewed patch by SHA-256, applied it to a clean branch from
`857f81c`, and passed typecheck, `npm test`, battle pass, both playthroughs,
Chromium text QA and the production build before committing `release: 0.76.1` as
`427be89fc40b17d9e45277cbebd754291f8f8290` on `development`. `release.yml` run
`46268226407` then passed `Resolve version`, `Gates` (again including text QA),
`Package Linux`, `Package Windows` and `Publish and verify`. Release id
`462382204`, tag `v0.76.1`, seven assets, `draft:false`, `prerelease:true`. The
published six-line `SHA256SUMS.txt` hashes to `b267fa1f...` exactly as a file
reconstructed from GitHub's six asset digests, so every line matches its asset
digest; evidence in `docs/releases/0.76.1-evidence.md`. Browser smoke run
`46269436684` succeeded on `development` at `427be89` (run #176, 79 s).

**Not verified.** Human playtest, audio mix, frame budget. The packaged binaries
are built and checksum-verified by CI, not executed here.

## 2026-11-29 (8) — the last shared note, a wild voice, and the Drowned Shift (v0.76.0)

**BL-006 batch seven finishes the roster.** The last eight families with a
family-level note now carry one line per stage: Snowlet/Frostail, Icikle/
Iciknight, Flurrit/Flurrend, Chillbug/Chillcarapace, Frostcub/Frostjaw,
Hollowling/Hollowmaw, Veilpup/Veilhound and Dimmoth/Gloomwing — sixteen
species. **All 53 multi-stage families are staged, 0 of 151 guide species share
a family note, and there are 155 distinct field notes.** The audit now reports
53, not 54: `Monolith` is a single-stage family and had been inflating the
count, so it was removed from `AUTHORED_STAGE_FAMILIES` and the floor was set to
the true 53. The byte-identical and 60%-content stage-swap checks are unchanged
and were exercised against a temporary duplicate before being reverted.

**BL-004 consumer.** `wildFieldNote(sp)` in `acts.ts` returns the species'
authored `flavor`; `store.beginBattle` pushes it into the wild intro after the
type banter. The Guide and CHECK read the same field, so there is no second
table. `scripts/guide-proof.ts` prints the wild line for all sixteen new stages,
and `scripts/smoke.ts` asserts every species can read one.

**The Drowned Shift (BL-020, third optional area).** Slagmoor's north row gains
a fourth house and door at `(27,5)`, opening onto a 15x10 flooded seam. Nell,
three one-way sluice wheels, a black sump, a once-only Grand Elixir and a static
Frostjaw L26. The valves set `shiftValveA/B/C`; the third sets `shiftDrained`;
the sump sets `shiftReward` and pays exactly once. This is a pump-and-flood
puzzle, deliberately not another bell or sigil-ledger room. The return warp
lands at `slagmoor (27,6)`.

**Observed evidence.** `npx tsc --noEmit` clean. `npm test`: 625 smoke checks;
155 species, 84 families, 155 distinct notes, 53 fully staged, 0 shared; 137
authored acts; 145 objects; act pass 1,342/1,342; collision sweep 6,338 steps
over 21 zones with 0 sealed approaches and 0 unreachable doors; gate parity;
changelog check. `npm run battle:pass` 3,992/3,992. `npm run play` and
`npm run play:trainers` both complete (36 trainers). Build 629.17 kB
(201.78 kB gzip), CSS 55.70 kB. `npm run shift:proof` printed Nell, all three
wheels and the sump, ending with all five flags true and one Grand Elixir.
`npm run guide:proof` printed the guide card and wild line for all sixteen new
stages.

**Release.** Because this session had no git credentials, a one-shot applier on
a temporary branch applied the reviewed patch, ran typecheck, `npm test`, battle
pass, both playthroughs, guide proof, shift proof and the production build, then
landed `release: 0.76.0` as `b07945c` on `development`. The release workflow run
`46264606364` passed `Resolve version`, `Gates`, `Package Windows`, `Package
Linux` and `Publish and verify`. Release id `462354923`, tag `v0.76.0` on
`b07945c`, seven assets, `draft:false`, `prerelease:true`. The published
six-line `SHA256SUMS.txt` hashes to `8b73f8af...` exactly as a file reconstructed
from GitHub's six asset digests, so every line matches its asset digest;
evidence in `docs/releases/0.76.0-evidence.md`. Browser smoke run
`46265655861` succeeded on `development` at `b07945c`.

**Not verified.** Human playtest, audio mix, frame budget. Local Chromium still
cannot launch without system libraries; CI text QA and browser smoke are the
browser checks. The packaged binaries are not executed here.

## 2026-11-29 (7) — a bell vault, and forty-six staged families (v0.75.0)

**BL-006 batch six.** Eight more families now carry one line per stage:
Sootling/Sootclaw, Kindlet/Kindlemaw, Charco/Charhide, Gneissel/Sandwrithe,
Coilit/Coilfang, Battic/Batticlaw, Pylonlet/Pyloncrest and Joulet/Joulefang —
sixteen species. Each line names an anatomy, a behaviour and a tell that belong
to the body the renderer draws; the evolved form grows out of the stage before
it rather than repeating the family note. **46 of 84 families are fully staged**,
up from 38, and `STAGED_FAMILY_FLOOR` is 46 in `scripts/content-audit.ts`. The
byte-identical-stage and stage-word-swap checks still fail on violations. 16 of
151 guide species still share a family note, so the job is not finished.

**The Bell Vault (BL-020, second of three).** Bellwether's east house opens onto
a cold room under the market: a sigil-veined bell, Ossa the last ringer, a
water-stained ledger ending in a child's CASSIEL IS NOT A BELL, a hidden grand
elixir, and a static catchable Batticlaw roosting in the frame. It has no sigil
gate and is 23 steps from the south gate. The collision sweep now walks 20
zones, 137 objects and 6,013 real steps with **0 sealed object approaches and 0
unreachable doors**; both playthroughs finish.

**The guide shows the note.** Caught Guide cards now render the full `flavor`
line under the homes and evolution row, with a width-constrained card and a
scrolling menu body. `scripts/guide-proof.ts` prints the exact card fields; the
proof run was inspected for all sixteen new stages, including Sootling, Kindlet,
Batticlaw and Joulefang.

**Release path.** With no git credentials, a one-shot applier (run
`46260565062`) applied the reviewed diff in CI, ran typecheck, tests, battle
pass, campaign, trainers, build and guide proof, then committed `release:
0.75.0` and pushed. Its workflow and payload were removed in the post-release
cleanup commit. The release workflow run `46260690710` then passed `Resolve
version`, `Gates` (including Chromium text QA), both package jobs and `Publish
and verify`. Release id `462327484`, tag `v0.75.0` on `4f84e88`, seven assets;
the published six-line `SHA256SUMS.txt` matches GitHub's six asset digests line
for line. Browser smoke run `46261816280` succeeded (run #146, 68 s).

**Verified.** Local `npx tsc --noEmit` clean; `npm test` green (608 smoke
checks, 46 families staged, 147 distinct notes, 16 of 151 still shared, 137
authored acts, 1,342/1,342 act checks, 6,013-step collision sweep over 20 zones,
0 sealed approaches, 0 unreachable doors, gate parity, changelog 95 versions);
`npm run battle:pass` 3,992/3,992; `npm run play` and `npm run play:trainers`
complete (all 36 trainers); production build 621.79 kB (199.22 kB gzip), CSS
55.70 kB. The applier and release `Gates` job re-ran the same suite green.

**Not verified.** Human playtest, audio mix, frame budget. Local Chromium could
not launch without system libraries; CI text QA and browser smoke are the
browser checks. The packaged binaries were not executed here.

## 2026-11-29 (6) — a cellar, and seventeen more individuals (v0.74.0)

**BL-006 batch five.** The next eight families that still leaned on a single
family note now have one line per stage: Rayfin/Skatide, Coralit/Coralcrest,
Puddlet/Marshwake, Wickling/Torchling/Pyrelord, Ashling/Ashwarden,
Marlbug/Marlcarapace, Quarrycub/Quarryclaw, Staticub/Staticlaw - seventeen
species. Each line is written against the shape the renderer actually draws
(avian skate, walking coral blob, four-legged puddle, biped candle, insect clay
grub), and every pair was checked against the audit rule before it landed: no
shared content above 60%, no byte-identical pair. **38 of 84 families staged**,
floor raised from 30 to 38 in `scripts/content-audit.ts`.

**The Hum Cellar (BL-020, first of three).** Rook's Workshop gains a second door:
a chalked hatch at (3,7) with a sign beside it, opening onto a 14x9 cellar. The
room carries authored content rather than a reward chest: Ondine, who sleeps
there and explains that the hum is the old millrace still running under the town;
a hidden tin of salve; and a brick wall of tallies ending in the name CASSIEL,
which connects Rook's Warden past to the thing the campaign is about. Nothing
gates it, nothing points at it, and both playthrough scripts still finish.

**Verification.** `npx tsc --noEmit` clean; `npm test` green (content audit: 38
families fully staged, 137 authored acts, 131 objects each blocking its own tile;
act pass 1,342/1,342; collision sweep 19 zones, 0 sealed object approaches, 0
unreachable doors; changelog check); `npm run play` and `npm run play:trainers`
both complete. Release run `46257293697` green (`Gates`, `Package Linux`,
`Package Windows`, `Publish and verify`); release id `462303693`, tag `v0.74.0`
on `6d34017`, seven assets, published `SHA256SUMS.txt` matching GitHub's asset
digests line for line. Browser smoke run `46258334787` success (run #139).

**Not verified.** Human playtest, audio mix, frame budget.

## 2026-11-29 (5) — staged forms that read as different creatures (v0.73.0)

**BL-006, batch four, done properly.** The previous attempt at this batch was
dropped rather than half-checked, so it was picked up here with the rule made
explicit: a stage line has to describe the body the player is looking at. Eight
families named in the backlog now have one line per stage, grounded in anatomy
and behaviour that changes across the line — the squab whose gape is wide enough
to see down, the fledgling whose plumes lift before thunder does, the hunter that
drops the weight of the moor on things it dislikes, the flint that strikes its
own elbow when it is bored. **30 of 84 families are fully staged**, up from 22.

**Distinct is not enough.** The audit used to require only that stage strings
differ, which passes "A young thrush. It is small." and "An adult thrush. It is
large." It now strips stage vocabulary, compares each pair as bags of content
words, and fails at 60% shared content — so an adjective swap is a red build —
with byte-identical stages failed by family name. `STAGED_FAMILY_FLOOR = 30` is
pinned in `scripts/content-audit.ts`. All eight families express per-stage
differences as data the existing renderer and guide already draw; nothing in the
staging pipeline had to be faked or special-cased.

**A ledge is a hop, not a place to stand.** The collision sweep counted one of
127 object approaches as sealed: the tile in front of Hedge on Slagmoor Road is a
one-way ledge, which `blockedAt` correctly calls unblocked and the store
correctly refuses to stand on. `standableAt()` now answers "can a player be
standing here" (walkable, unblocked, not a ledge) and the sweep asks that.
**0 sealed approaches of 127, 0 door approaches unreachable, 5,670 real steps
over 18 zones**; the workshop doorstep and both playthroughs still walk.

**BL-089 closed.** The 0.69.0 release shipped without a changelog section; it is
restored from `docs/releases/0.69.0.md`. The one heading that had fallen out of
the bracketed form is normalised, every historical body is preserved, and the
file is sorted to strictly decreasing versions — 93 headings, 0.73.0 on top.
`scripts/changelog-check.ts` now runs inside `npm test`: newest entry must match
`package.json`, headings must decrease, duplicates and empty bodies fail.

**Release.** `package.json` 0.73.0, `docs/releases/0.73.0.md` as the body.
Run `46251788155` green: `Resolve version`, `Gates`, `Package Linux`, `Package
Windows`, `Publish and verify`. Release id `462264971`, tag `v0.73.0` on
`e7f39bf3`, seven assets, published `SHA256SUMS.txt` matching the API's per-asset
digests line for line. Browser smoke run `46252846366` success.

**Verified.** `npx tsc --noEmit` clean; `npm test` (smoke, content audit 30
families staged with 137 authored acts and 127 objects, act pass 1,342/1,342,
collision pass 5,670 steps with 0 sealed, changelog check 93 versions);
`npm run play` and `npm run play:trainers` both complete.

**Not verified.** Human playtest, audio mix, frame budget — no hardware here, and
the packaged binaries cannot be executed on this machine.

## 2026-11-29 (4) — one collision rule, and a majority ACT roster (v0.72.0)

**BL-007, root cause.** `blockedAt()` was the documented single source of
truth for standing somewhere, and it never looked at `zone.objects`. The
store blocked objects itself. Two rules, so the planner, the audit and the
runtime could each believe a different map — the same defect class as
BL-088, one layer down.

**Fix.** `objectAt(zone, x, y, taken?)` lives in `zones.ts` now, and
`blockedAt` folds it in. `taken` is the set of item objects whose flags are
set, so a picked-up cache stops blocking; nothing else about an object is
state-dependent. The store builds that set once per move and passes it
through the ledge hop, the world seam and roamer wandering. Its duplicate
checks are deleted. A hidden cache bumped for the first time now prints its
own line, once, keyed on a flag.

**Proof.** `--collision` in `scripts/playthrough.ts`: for every zone, find
the door and seam entries, plan a route to the tile in front of every door
and object with the same `stepsFrom` the campaign planner uses, then walk it
with the real `move()` and compare. 5,670 steps, 18 zones, 127 objects, 1
object approach sealed (legal), 0 door approaches unreachable. Wired into
`npm test` as `collision:pass`. The audit also checks objects directly: in
bounds, blocking their own tile, one walkable side.

**ACT.** 104 new species authored across eight type files (verdant, tide,
ember, volt, stone, gale, gloom, frost), 33 inline ones left in place. Type
files import `ActDef` as a type only, so there is no runtime cycle with
`act.ts`. Floor pinned at 137. `act:pass` 1,342/1,342.

**Gates.** Tried the clean fix first: `release.yml` calling `gates.yml` with
`uses:`. The applier run in CI applied it, passed every gate, and then could
not push — `refusing to allow a GitHub App to create or update workflow
release.yml without workflows permission`. That limit is real for the
Actions token. Split the change: the workflow file stays, and
`scripts/gate-parity.ts` compares the `run:` commands in both gate jobs and
fails `npm test` on any difference. Green on the push that landed BL-007.

**Not verified.** Human playtest, audio mix, frame budget. Binaries cannot be
executed on this machine; the Windows and Linux builds are compiled and
packaged by CI only.

## 2026-11-29 (3) — acts that cost something (M2, v0.71.0)

**The problem, measured.** `store.ts` built a sentence from
`actReaction(type, actionId)` and then did `b.calm = Math.min(MERCY_CALM, b.calm + 1)`.
The option's id was read only to pick flavour text, and the two options a species
offered were the same button twice. Mercy was one counter with one door: press the
nice button three times. A wild fight and a trainer fight therefore had exactly
one interesting decision between them.

**Extraction first.** `src/game/act.ts` (27.5 KB) owns ACT now: an `EffectId`
vocabulary of eight ids (`calm`, `deep`, `guardDown`, `slow`, `reveal`, `mend`,
`open`, `delay`), an `ARCH_ACTS` table keyed by body plan, a 33-species
`SPECIES_ACTS` table with two authored options and one sentence per option,
`MERCY_CALM`, `spareCalm()`, `spareReady()` and a single `resolveAct()` that
returns the lines and the numbers together. `store.ts` keeps the turn order, the
log and the serialisation and delegates the act; `acts.ts` became a re-export shim
so no other module had to move. That order was deliberate — the handler left the
84 KB file before anything about it changed.

**Why the store was not hand-edited.** A cloud session cannot read and rewrite
84 KB reliably, and a blind whole-file upsert is how `creatures.ts` was once
replaced with `PLACEHOLDER`. `tools/apply-act-refactor.mjs` carried anchored
replacements, asserted each anchor appeared exactly once, wrote the file, then ran
typecheck, `npm test`, `battle:pass`, `play`, `play:trainers` and the build in
`.github/workflows/codemod.yml` and pushed only if all six were green, deleting
itself afterwards. Run `46243331101`. The loop caught three real defects before
they reached `development`:

1. `speciesByName` lives in `creatures.ts`, not `creature.ts` — a type error, and
   proof that `scripts/` is only type-checked by the build, since `tsconfig`
   includes `src` alone.
2. `npm run test:text` was in the gate list but drives Chromium against a dev
   server; it failed in one second. It now lives only in `browser-smoke.yml` and
   the release job that installs Chromium and serves the app. Nothing was
   weakened: the text audit still runs in both of those.
3. Two act assertions healed 71 → 70: an L24 foe's return hit cancelled an 8 %
   mend. The check now uses an L5 foe for mend and delay. Observed as
   `1051/1053` before the repair; the corrected tree is green.

**Effects that land.** Calm +1; deep +2; guard down +1 calm and the foe's Attack
−1; slow +1 and Speed −1; reveal +1 and Defence −1; mend +1 and 8 % of your bar;
open +1 and the spare threshold drops to two; delay +1 and the foe loses its turn.
The stages stack to −3 and last the battle. Wild fights are the only place calm
builds, but the debuffs land in trainer fights too, so the two buttons have a use
in every battle. The hint on each option names the effect before you press it, and
`resolveAct` produces the sentence and the number in one place, so a line cannot
promise a drop that did not happen; the drop is also printed as its own log beat.

**A second route to the spare.** `open` is a real second door: an opened creature
can be spared at two calm instead of three. Deep calm and open are now a choice
about how long you want the fight, not two spellings of the same button. Both
routes end in the same resolved spare and the act pass counts both.

**Gated.** `scripts/content-audit.ts` now asserts: every ACT option resolves to a
defined effect; no effect id is orphaned; a species' two options do not do the
same thing; every species can still build calm, and a spare costs no more than an
act can reach; every authored table names a species that exists. Report line:
*"every act answered uniquely and with an effect, 33 species with authored acts"*.
`scripts/act-pass.ts` runs the **real store**: it presses every authored act on its
species and asserts the state moved (calm, the right stage, HP, or the foe's lost
turn), completes the pacify route for all 33, checks the two-calm spare on an
opened creature, confirms an act still bites in a trainer fight, and confirms a
refused spare costs the turn. It is `npm run act:pass` inside `npm test`, so a
future reflavor-only regression fails the suite instead of shipping.

**BL-090 closed.** `.github/workflows/gates.yml` runs the same gate list on every
push that touches `src/`, `scripts/`, `electron/` or the configs, via a separate
workflow rather than by editing `release.yml`'s skip logic. Verified on a
source-only push: run `46243069968` green.

**BL-006, batch three.** Eight more families with a note per evolutionary stage —
Fernick, Acorny, Vinesque, Petalpuff, Stalklet, Rootling, Eelip, Gulpip; seventeen
species, each note written as the thing the next stage grows out of. Run
`46243448843`. `AUTHORED_STAGE_FAMILIES` is pinned at 22 and the audit prints how
many of the 151 still share a family note.

**BL-089, partly closed.** `CHANGELOG.md` is 186 KB, so the two entries were
prepended by a codemod (run `46243575899`) that asserted the 185,633 bytes below
them were byte-identical afterwards. `0.71.0` is at the top and the missing
`0.70.0` entry is under it. The ordering below `0.68.0` is still wrong; that needs
a session that can afford a 189 KB round trip.

**Published.**
[`v0.71.0`](https://github.com/kidseib/wildsign/releases/tag/v0.71.0) — prerelease,
not draft, release id `462210714`, published 2026-11-29T08:50:45Z, tag on
`a3a8e656a8019c003fa318050fa91b5befb4047e`. Run `46243709559`: Resolve version,
Gates, Package Linux, Package Windows and Publish and verify all succeeded. Seven
assets: Linux `tar.gz` 120,147,589 B, `AppImage` 125,875,917 B, `win.zip`
153,748,689 B, `Windows-Portable.exe` 110,851,786 B, `Windows-Setup.exe`
120,937,254 B, `source.zip` 43,956,891 B, `SHA256SUMS.txt` 640 B. The six
checksum lines were compared against GitHub's own per-asset digests and are
identical; sizes match too. Evidence: `docs/releases/0.71.0-evidence.md`.

**Browser smoke.** Run `46244694157` on `development` at `a3a8e65`, job "Title to
journal", conclusion **success** (57 s, run #82).

**Found, not fixed.** The release workflow still skips Gates when `package.json`
keeps its version; `gates.yml` covers that case now, but the two gate lists can
drift apart. 118 species still use their body plan's pair rather than their own.
`blockedAt()` still does not know about zone objects (BL-007), which is the same
class of defect as BL-088.

**Not verified.** No human playtest, audio mix, frame budget or visual review: no
audio device, no GPU, no tester. The packaged binaries were downloaded back and
hashed, not executed. Binaries unsigned (BL-083).

---

## 2026-11-29 (2) — the first objective is a walk again (M2, v0.70.0)

**BL-088, in the game.** Leaving Rook's workshop, the millrace bridge lands the
player at `(8,6)` and the doorstep is `(6,6)`. `rook_bench` at `(7,6)` and
`town_sign` at `(7,7)` sat across that approach, so the only legal route ran up
the lane between the houses, west along the top of town, down the west edge and
back east under the buildings — about twenty steps, with nothing in the town
mentioning them. The bench was authored there before props became solid in
v0.66.

The bench now sits at `(9,5)`. The route is `L L U`: two steps and the doorway.
The correction is applied in `campaign.ts`, which is already the last pass over
the assembled map; `BASE_ZONES`, `NORTH_ZONES` and `TOWN_DECOR` are merged before
it runs. That was chosen over a full-file rewrite of the 72 KB map from a cloud
session, where one changed tile would be invisible in the diff. `LAYOUT_FIXES`
carries the reason next to the coordinates.

**Gated twice.** `test:content` imports `ZONES` and walks it with the game's own
rule — `WALKABLE`, `blockedAt`, and standing objects, the same triple
`scripts/playthrough.ts` had to learn. It fails when the bridgehead is more than
three steps from the doorstep, when the spawn cannot reach it, or when any door
in any zone has no walkable approach. The browser spec asserts the route length
before walking it, so a re-blocked doorway fails in seconds and names the reason.

**BL-006, batch one.** `LineDef` takes `stages`, one note per evolutionary stage.
Seven families authored: Spriglet, Emberling, Finlet, Kitewing (which shipped
empty), Monolith (which duplicated Cobbleknight), Zaplet and Shadeling —
18 species. Nothing renamed; no stat, type, learnset, evolution or id moved. The
audit pins those seven families and prints how many of the 151 still share a
family note, so the next batch has a number to move.

**Pacing.** `wildBand` narrowed from boss-5..boss-2 to boss-3..boss-2. The bottom
of the old band was a creature you could neither lose to nor learn from, which is
the definition of an XP tax. The top is unchanged, so no area outranks its
authored peak. Both full playthroughs and the trainer pass remain the check.

**A self-inflicted wound, recorded.** The BL-006 commit landed `PLACEHOLDER` as
the content of `creatures.ts` — a broken tree, live on `development` for two
minutes. It was caught by the next commit's own read and repaired in `39e11ca`.
The lesson is concrete: a full-file upsert is the only write path here, so the
payload has to be assembled before the call, not during it.

**Verified.** Browser smoke green on `9cda0c8` (run `46239579400`, job
"Title to journal", 56 s) and on `39e11ca` (run `46239637402`, same job, 49 s).
Release gates and the asset check are recorded below once the release run
reports.

**Found, not fixed.** `release.yml` skips its `Gates` job whenever `package.json`
keeps its version, so a push that changes `src/` but not the version gets a
*browser-smoke* run and nothing else. That is why the new audit's first real
execution was inside the release run itself. Filed as BL-090.

**Not verified.** No human playtest, audio mix, frame budget or visual review:
no audio device, no GPU, no tester. Binaries unsigned (BL-083).

---

## 2026-11-29 — Content honesty and the browser suite (M2, v0.69.0)

**Roster.** Two species (`Kitewing`, `Stormcrow`) had `flavor: ''` and seven
single-stage species reused another family's line verbatim: `Monolith` /
`Cobbleknight`, `Voltmane` / `Zaplet`, `Arcwyrm` / `Coilit`, `Glacierine` /
`Snowlet`, `Rimecolossus` / `Icikle`, `Umbrawraith` / `Shadeling`,
`Nightwarden` / `Hollowling`. All eight lines rewritten. No stat, type, move,
learnset, id or evolution changed.

**ACT.** `actReaction()` returned a type-keyed sentence and ignored `actionId`,
so every pair of body-plan acts answered identically — Pet and Fetch produced
the same line. Ten per-action replies added; the type reaction stays as the
fallback. This is flavour only: no battle number moved.

**New gate.** `scripts/content-audit.ts`, wired into `npm test` as
`test:content`. Checks roster shape (151 + 4, dense ids), field notes (present,
>= 24 chars, punctuated, no cross-family duplicates), learnsets (ordered,
inside the level cap, no unknown moves), evolution links (same family, next
stage) and ACT coverage (three options, unique labels, two *different* replies).

### Browser smoke: red for two releases, diagnosed and green

Red since before v0.68.0 and never investigated. Four defects, every one of them
in the harness, none in the game:

1. The failure reason was only in an uploaded artifact, so a red run said
   "exit code 1". The workflow now tees Playwright's output and republishes the
   failing assertion plus a slice of the page snapshot as check annotations.
2. The spec asked the walker to stand *on* `6,5`, the doorway of Rook's
   workshop. `WALKABLE` in `zones.ts` is `. , g F f s ~ P v` and never includes
   `D`: a door is a wall you step into, and the warp fires on the step toward
   it. The test was demanding a move the engine forbids.
3. The walker pressed one direction per axis, fifty times, and treated a press
   swallowed by the ~190 ms movement cadence as a permanent wall.
4. The route itself was wrong. A distance-ordered greedy walker was tried twice
   and failed twice, stopping at `8,4` and then at `8,6`. Both failures were
   correct behaviour: the town has no short route to Rook's doorstep.
   `scripts/playthrough.ts` is explicit about why — its planner treats zone
   objects as solid (`blockers() = objectAt() || blockedAt()`) — and two props
   sat across the approach. That defect is fixed in v0.70.0 (BL-088).

What fixed the harness: the spec now imports the same `ZONES`, `WALKABLE` and
`blockedAt` the game uses, runs BFS, and recomputes the route from the tile the
player is actually standing on after every keypress. It still drives the real
keyboard at the real cadence, and every assertion is unchanged. Coordinates are
no longer something a human has to keep true.

**Published.**
[`v0.69.0`](https://github.com/kidseib/wildsign/releases/tag/v0.69.0) —
prerelease, not draft, 7 assets, `target_commitish`
`bf6f19685a05aca40bdae48e61e2e8d6c9ae97e3`. Run `46238139559`: Gates, Package
Linux, Package Windows and Publish-and-verify all succeeded. Asset sizes: Linux
`tar.gz` 120,141,357 B, `AppImage` 125,871,849 B, `win.zip` 153,743,445 B,
`Windows-Portable.exe` 110,846,183 B, `Windows-Setup.exe` 120,932,007 B,
`source.zip` 43,927,645 B, `SHA256SUMS.txt` 640 B.

**Not verified.** No human playtest, audio mix, frame budget or visual review.
Binaries unsigned (BL-083).

## 2026-12-08 — the repo moves to ErrorSeib, and a Windows baseline

**The working repository moved.** The owner no longer has access to the
`kidseib` account that holds the upstream, so `kidseib/wildsign` is now read-only
history and the working fork is `ErrorSeib/wildsign`. The local clone at
`C:\work\wildsign` keeps both: `origin` → the fork over SSH, `upstream` → the
original over HTTPS, so upstream patches stay pullable. No history was rewritten:
the fork was created from upstream, so both trees share `ba8f542`, all 321
commits and every `checkpoint/*` tag arrived with it. Nothing was force-pushed
and `godot-development` was left alone.

**A real Windows baseline, measured.** First time this repo has been built
anywhere but the Linux CI image and a cloud VM. Node v26.14.0, npm 11.21.3,
`npm ci` 38 s / 355 packages. Every gate is green here:

| Gate | Result | Time |
| --- | --- | --- |
| `npm run typecheck` | pass | 22 s |
| `npm test` | pass (803 smoke, 1342 act, 7639 collision steps) | 19 s |
| `npm run battle:pass` | pass, 3992/3992 | 5 s |
| `npm run play` | pass, campaign complete, 8/8 sigils | 50 s |
| `npm run play:trainers` | pass | 64 s |
| `npm run test:text` | pass, 108 screens, 0 findings | 117 s |
| `npm run build` | pass, 669.55 kB / 214.82 kB gzip | 16 s |
| `npm run test:browser` | **pass locally**, 24.4 s | 34 s |

The last line matters: `HANDOFF.md` has carried "Chromium cannot run locally"
since the cloud VM, and it is no longer true. This machine runs the browser
smoke, so the gate that caught the 0.76.5 input regression can be run before a
push instead of after it. The full suite costs about five minutes.

**`gate:parity` fails on a CRLF checkout, and it is not a code bug.** The first
`npm test` run went red with `x .github/workflows/gates.yml: no run steps found`.
The cause is `core.autocrlf=true` in the machine's git config: the workflows
checked out with CRLF, and `scripts/gate-parity.ts` splits on `\n` and anchors
with `$`, which in JavaScript never matches past a trailing `\r`, so it parsed
zero `run:` commands. Fixed by setting `core.autocrlf` to `false` **for this
repository only** and re-materialising the tree. Anyone cloning on Windows must
do the same or that gate is red for a reason that has nothing to do with the
game. Left the script alone: making it CRLF-tolerant would hide the condition
from every other `\n`-splitting script rather than fix it.

**Electron had to be installed by hand.** npm 11 withheld the `electron`
postinstall script, so `npm rebuild electron` did nothing and
`node_modules/electron/dist/electron.exe` did not exist, which would have made
`package:win` a dead end. Running the package's own `install.js` fetched the
250 MB binary in 29 s. Note for the next machine: `npx electron-rebuild` is not
the fix — that rebuilds native modules, not the Electron download.

**BL-093 was investigated, not started, and the reason is measured.** The
responsive stage is not a CSS breakpoint; it is a re-layout of a UI that is
positioned in absolute pixels against one 1280×720 frame. `src/styles.css` has
**71 `position: absolute` rules and 22 fixed pixel widths**, and the two biggest
surfaces are sized in raw pixels: `.menu-card` is `width: 904px`, `.dialog` is
`width: 1264px`. At 390×844 the current fit scale is 0.25, which is why text is
~4 px. Any change that raises the scale crops the frame, which puts the HUD, the
dialog and the right-hand menu off-screen unless those surfaces are detached
from the frame and re-flowed. Detaching them is the actual work of BL-093, and
it is a multi-hour change across `App.tsx`, `MenuOverlay.tsx` (955 lines),
`BattleView.tsx`, `WorldView.tsx` and the camera, with the text audit's matrix
re-baselined afterwards.

Per the working rule for this repository, that is a stop-and-hand-off rather
than a half-applied layout: a compact mode that ships with the menu hanging off
the edge is worse than the small text it replaces. The camera half is understood
and ready to start: `WORLD_VIEW_W`/`WORLD_VIEW_H` in `src/ui/camera.ts` are
constants derived from the fixed frame, so they become parameters of the frame
size, and a 480 px-wide logical frame shows ~7.5 tiles at 0.81× instead of 20
tiles at 0.25×. `HANDOFF.md` carries the five-step plan.

## 2026-12-08 (second session) — BL-093 steps 1–2, and the repo becomes the fork

**The owner settled two decisions.** `AGENTS.md` §3 and §5 now name
`ErrorSeib/wildsign` where they used to say `kidseib/wildsign` (and the H1 with
them). Nothing else in that document moved: no permission was added, narrowed or
reordered, and the invariant list is untouched. The second decision confirms the
pattern this repository already followed — a docs-only commit lands on the
current released version, and only a commit that touches `src/` earns a bump and
a release note. This commit touches `src/`, so it is 0.76.9.

**BL-093 steps 1 and 2 landed; 3–5 did not.** The stage scale was arithmetic
inside a `useEffect` in `App.tsx`: untestable without a browser at the exact
window size, and invisible to everything else in the codebase. It is now
`src/ui/layout.ts` — `fitScale`, `applyWindowScale`, `stageBox` — with the hook
and its initial `1` state kept so the first paint is unchanged. The camera's
tile window was the same problem in a worse place: `WORLD_VIEW_W` was
`20 / WORLD_ZOOM` and `WORLD_VIEW_H` was `712 / 64 / (WORLD_ZOOM * GROUND_DEPTH)`,
a tile count and a pixel height that meant nothing outside a 1280×720 frame.
`worldViewFor(frameW, frameH)` derives both from the frame; at desktop size it
returns the old constants to floating-point equality.

**The desktop did not move, and that is now a test.** `scripts/smoke.ts` went
from 803 to 817 checks. Pinned: 1440×900 → 1.0625, 1366×768 → 0.9375,
1920×1080 → 1.3125, 560×882 → 0.375, `stageBox(0.9375)` → 1200×675, the whole/fit
and fixed-size clamping rules, `worldViewFor()` equal to the old constants, and
`worldViewFor(480, 1040)` giving 7.5 tiles across. The 390×844 case is pinned at
the 0.25 floor — the defect BL-093 exists to fix, recorded as a check so nobody
can quietly improve it into something else or regress it further.

**What is deliberately absent.** No compact layout, no portrait camera, no
stacked menus, no CSS change. Raising the scale at phone width without first
detaching the overlays just crops them, so step 3 (detach the dialog, menu and
battle panels from the scaled frame into a viewport-sized layer) is the gate on
everything visual. A half-applied compact mode that ships with a 904 px menu card
hanging off a 480 px frame is worse than the small text it replaces.

**Two tools for the art and audio pipeline.** ffmpeg 9.1 (Gyan essentials build)
and ImageMagick 7.1.2-25 Q16-HDRI, both via Chocolatey. ffmpeg's shim landed on
PATH by itself; ImageMagick's did not, because Chocolatey found no `ImageMagick*`
registry key to shim against, so its install directory was added to the user PATH
directly. `magick -version` and `ffmpeg -version` both answer.

**Not verified.** Nobody has played this build, no phone layout exists to review,
and audio and frame budget are still unmeasured on real hardware.

## 2026-12-08 (third session) — BL-093 step 3, half of it, measured

**The dialog and the menus left the scaled frame.** They render in sibling
layers that carry the frame's transform, so desktop is unchanged, and the layers
exist so an overlay can stop being cropped by a 1280x720 board drawn at 0.25x on
a phone. Two layers rather than one because the dialog is ready to leave the
board and the menu is not: `.overlay-stage` holds the menu and the shop,
`.dialog-stage` holds the dialog.

**Three attempts to make the layer line up, and only the third was right.** A
`left: 4px` inset was 0.25 px off at 1440x900 because a stage inset is unscaled
while the frame's 4 px border is not. `padding: 4px` was worse — 4 px out and
8 px too large — because an absolutely positioned child resolves `inset: 0`
against the *padding box*, and the padding box includes the padding. A
`4px solid transparent` border shrinks the padding box to exactly the frame's
1272x712 content box at 4,4, and measures exact at 17/16, 15/16 and 21/16. None
of the three was visible by eye at a glance; the difference between them is a
measurement.

**Desktop parity is a number.** A throwaway Chromium harness (kept outside the
repo) drove the real build at 1440x900, 1366x768 and 1920x1080, opened the
narration dialog and the menu, and recorded `x/y/w/h/fontSize` for `.frame`,
`.dialog-wrap`, `.dialog`, `.dialog-text`, `.overlay`, `.menu-card`, `.menu-head`
and `.journal-chapter` before and after the change: **27 measurements, 0
differences** beyond 0.01 px.

**The phone dialog is real.** At 390x844 it is 382 px wide, 17 px text, choices
stacked, and **0 elements** outside the viewport; at 844x390 it is 836 px, 17 px,
0 outside. The breakpoint is `max-width: 480px` or `max-height: 460px`. 480 and
not 560 on purpose: the text audit's narrow viewport is 560x882, and a 560 px
breakpoint would have changed the audit's own baseline mid-flight. That viewport
was checked to still take the desktop path (`position: absolute`, 32 px).

**What is deliberately incomplete.** The menu keeps the mirrored desktop
geometry: a 904 px card, twelve fixed grid templates, an 820 px shop table and
260 px columns. Shrinking the box without restacking those clips content, which
is the failure mode this pass was told to avoid. Battle panels are also still
inside the frame — `.battle-screen` is a screen rather than an overlay, and its
console and HUD need their own reflow. Both are written into `HANDOFF.md` as the
next actions.

**Not verified.** Nobody has looked at the phone dialog. It is measured, not
reviewed: no human has seen whether 17 px reads well against the game's
pixel font at that size, and no one has played a phone-width session.

## 2026-12-08 (fourth session) — BL-093: the menu restacks, the battle waits

**Every menu tab now fits a phone.** The narrow block takes `.overlay-stage` off
the board, gives `.menu-card` the window, makes `.menu-body` the scroll surface,
and collapses the declared grids to a single column. Measured per tab at 390x844
and 844x390: **14 tab/viewport combinations, 0 with anything horizontally outside
the viewport**, smallest tap target **40px**. Journal, Guide, Help and Settings
scroll at 390x844; Party and Bag fit without scrolling.

**Four surfaces refused the column rule and needed their own shape.** The guide's
`.dex-line` is deliberately unwrappable so an evolution family never splits
across rows, and each card held `flex: 0 0 160px` — the shelf now wraps and the
cards share the row. `.keeper-card` is `flex: 1`, and with the default
`min-width: auto` that pins each card to its content: three of them overflowed a
390px column by 36px, which is the kind of failure a column rule does not touch.
The schematic map sat in a flex row beside its legend and now stacks, SVG at
100%. The eight-type matrix cannot hold nine natural-width columns at 390px, so
it is fixed-layout with `overflow-wrap: anywhere` — deliberately not a horizontal
scroller, because a scroller leaves content outside the viewport by the measure
this pass is judged on.

**Desktop is untouched, again by measurement.** The same 27 element rects at
1440x900, 1366x768 and 1920x1080: **0 differences**.

**Battle panels did not land.** They still render inside the scaled frame and are
identical at every size. Moving `.battle-screen` into a layer is not the hard
part; reflowing its console, HUD, `.panel-card` insets and timing bar is, and the
acceptance test needs a scripted walk to Juno to reach a battle at all. Landing
that in the time left would have meant shipping either a moved-but-unreflowed
battle or an unmeasured one, so it is the next session's first action instead.
The working rule for this repository is explicit that a half-applied layout is
worse than none.

**Evidence a human can look at.** Sixteen PNGs at both phone sizes are in
`C:\work\wildsign-review\` (dialog, and all seven tabs). They are review
artefacts, not repository files. I looked at three of them: the dialog reads at
17px, the tabs wrap to two rows, and the journal and party cards stack cleanly.
That is one agent's glance, not a playtest.

**Still true, and worth saying plainly:** the world itself is a 0.25x board on a
phone. Only the overlays have left it, so a phone player now reads dialogue and
menus comfortably against a small world view. The portrait camera and the compact
stage are still steps 4-5, and the text audit still runs desktop and 560x882 only.

### Entry 31 — 0.76.24: the battle sheet's creatures

The 0.76.23 pass measured the phone battle sheet and reported the wrong sprite: it
said the player's creature was missing, when both were drawn *under* the HP cards
and it was the foe's that poked out past the card's edge.

Cause: `.battle-foe` (`top: 36px`) and `.battle-player` (`top: 200px`) are absolutely
positioned against `.battle-screen` with values written for the desktop two-column
layout. The sheet restacks that screen into rows, so both tops point at the cards.
Measured at 390×844: creatures 238–401, player's card 220–396, console 549.

Fix: `bottom: calc(34vh + 10px)` for both in one portrait media query, 128 px sprites
(`34vh` is the console's cap in this sheet). After: 408–547 at 390×844, 433–572 at
560×882.

Reverted along the way, and worth knowing: a `.battle-fighters` wrapper with a grid
row of its own. It fails twice — the template is declared in two portrait blocks
(the later, six-track one wins, so the spare `1fr` is row 5 not row 4), and the
console's `auto` track sizes to its uncapped content (424 px measured for a 283 px
element), which collapses that `1fr` to zero. Two attempts at explicit rows both
produced a sheet with the console floating mid-screen; the bottom anchor needs
neither a DOM change nor a grid change.

### Entry 32 — 0.76.25: Android's back button

Capacitor's default for the hardware back button is to exit the app, so back quit
mid-battle. The fix is deliberately not a second rulebook: `src/main.tsx` listens
for `backButton` and dispatches a synthetic `keydown` with the player's own `cancel`
binding, so back runs the code Escape already runs (close the sheet, advance the
dialog, close the battle panel, leave the credits). With nothing open —
walking the world — it calls `minimizeApp()`, which is what every other Android game
does: background, session kept.

Sizing mattered: a static `import { App } from '@capacitor/app'` put 9.4 kB into the
web bundle (677,383 → 686,735) for a listener the browser can never receive, and
BL-096 already has the bundle 79 kB over its contract. The listener is now behind
`window.Capacitor?.isNativePlatform?.()` (defined by the native bridge before the
bundle runs) with a dynamic import. Measured on the production build: web fetches
the main chunk only, at 679,008 B (+1.6 kB for the check); a stubbed native bridge
fetches the main chunk, the 8.2 kB plugin chunk and the web helper, with no console
errors either way.

The debug APK rebuilds at 5.44 MB, and `android/app/src/main/assets/capacitor.plugins.json`
lists `@capacitor/app` → `AppPlugin`, so Gradle ships the plugin. Nobody has pressed
the button: `adb devices` is empty and no emulator is installed.

### Entry 33 — 0.76.25: BL-095 measured shut

BL-095 asked for the field guide to be virtualised because it "sampled 29 FPS with
its clock stopped". Before writing any of that, `npm run perf:budget` re-measured the
guide as it ships: **56 FPS while wheel-scrolling** (median 18 ms, p95 18.1,
max 18.2, **0 frames over 20 ms**), open frame 89.5 ms. The whole matrix is at 56 FPS
with zero missed frames, including the bag.

The 29 FPS predates 0.76.19, which mounts twelve shelves with the tab and the rest on
idle callbacks, with `content-visibility: auto` on the cards — that is the fix, and
it shipped without being marked against the item. Virtualising on top of it would be
a rewrite of a screen that is inside budget, with a scroll-position implementation to
keep correct forever for no measured gain. The item is closed with the numbers in
`docs/BACKLOG.md` and the reopen condition written down.

Still open and unchanged: **the first battle of a session is 409 ms** (measured in
the same run; `docs/PERFORMANCE.md` §4 bisected it and the pre-warm was reverted —
do not re-try without reading that section), and **BL-096** at 679,008 bytes.

### Entry 34 — 0.76.25: the Windows binaries exist again

`npm run package:win` on 0.76.25 produced both contracted artefacts, unsigned (no
certificate on this machine — KI-001/BL-083):

- `release/desktop/Wildsign-0.76.25-Windows-Setup.exe` — **117 MB**
- `release/desktop/Wildsign-0.76.25-Windows-Portable.exe` — **107 MB**

Also produced, not contracted: `Wildsign-0.76.25-win.zip` (148 MB) and
`win-unpacked/`. `release/` is ignored by git, so the tree stays clean. **Neither
binary has been launched**: starting Electron would put a window on the owner's
desktop, and the renderer is the same bundle the eight gates and the browser smoke
test exercised.

### Entry 35 — 0.76.26: field notes first, and an art attempt that was thrown away

The owner's complaint about the creatures was checked against the code before
anything was drawn, and he was right in a way the docs had not noticed:
`creatureArt.ts` never reads `flavor`. `formFor` picks a plan from `arch` and a hash
of the id, `SHAPE_BY_NAME` adjusts a silhouette, and nothing anywhere consults the
sentence that says what the animal is. Spriglet's note has said "two blunt buds where
antlers will be" since BL-006, and `stagSpriglet` has drawn branching antlers the
whole time.

**Part 1, shipped.** 36 notes rewritten across the starters, the first route and the
next lines in id order. Each now carries form as a noun at 1x, scale against a person
and the single feature that makes it that animal, with behaviour after the shape and
the wry turn kept. Notes that were pure behaviour got an animal put in front of them
(Creepcap). Stage notes describe growth in anatomy. The rule went into
`docs/creature-art.md` as its first section so the next pass is held to it.

**Part 2, attempted and reverted.** The Spriglet line was re-authored to its notes
(loaf body, root feet, domed blunt buds, thorn collar, bramble with stone heart and
nest), five 8x renders deep. Every one read as a green lump with legs and two stages
lost the face. A sprite that is worse than the deer it replaced is not a facelift, so
`git checkout -- src/game/creatureArt.ts` and the spine is the shipped art. The
findings are in `docs/creature-art.md`; the renders in
`C:\work\wildsign-review\art-0.76.26\`.

Two of those findings are worth carrying into any pass: at a 5-6 px skull there is no
eye construction that scales down from a big animal's (pale sclera reads as a goggle,
a dark block as a speck), and any hook drawn outside the body contour floats once
`finish()` inks the silhouette.

### Entry 36 — 0.76.27: silhouette first, and the Emberling line lands

The previous pass failed because it drew whole sprites and judged them at the end.
This one inverts the loop: flat Midnight silhouette, render at 1x and 8x, judge the
read, then values, then colour — `scripts/_sil.ts` exists for it and every step is
saved under `C:\work\wildsign-review\art-0.76.27\`.

Emberling, Cinderpup and Pyrewolf now come from their notes: a cone of grit on four
stub legs with a flame at the crown, growing into a ridge-backed heap and then a tall
furnace with its chest cracked open. Coal is `mix(p.dark, INK, 0.55)` and amber is
only seam and flame; the first colour pass painted the heap orange and read as a fire
elemental, which is why the material rule is in `docs/creature-art.md`. `coalEye`
(light under a dark lid) is the family eye.

Spriglet was attempted a third time and reverted after four silhouettes all read as a
llama. The record now says why: a horizontal 12x8 mass on four legs is a quadruped at
1x no matter what is drawn on it, and the cotyledons vanish because they are 3 px of
the body's own tone. The next attempt must change the note's form first.

### Entry 37 — 0.76.28: the Finlet line becomes ice, and the Spriglet stops being a llama

Silhouette-first again, and this time the method paid twice. The Finlet line was
three fish with forked tails; it is now one `ribbon()` — a tapering stroke along a
centreline — growing from a bead of water with a tail thread, through a short ribbon
with its first four ribs, into an open-S ice serpent with ribs through pale skin, ice
plates on the outer curve and a flat blade at the tail. The number that mattered:
Tidalisk at 8 px filled its own coil and read as a boot twice; at 5 px it reads as a
serpent.

The Spriglet took a fourth attempt, and the fix was in `creatures.ts`, not the art:
"a knee-high sprout on four stub legs, its body a loaf of bread" is a quadruped
sentence, and three drawings of it read as llamas. Rewritten to a seed standing on
two split root-halves, it drew cleanly first time — vertical body, two root-feet, pale
coat seam down the back, cotyledons off the front shoulder, domed buds at the crown.
The field note now matches the sprite, which is the point of writing notes first.

`coldEye` (two lit pixels under a dark lid) is shared by both lines. Route 1's wild
lines are the next pass.

### Entry 38 — 0.76.29: the silhouette flags were drawing half-pixels

The `back` ornament branch in `shapeBody` wrote one grid cell per spike on a grid at
`drawScale` 2, so `spikes` and `ridge` did nothing visible at 64×64; `shell` and `hump`
worked because they are wide ellipses. That is why Oakenby/Stalkthorn survived two
passes as a 0.905 pair and why the 0.76.27 "0 pairs" claim was wrong. Ornaments are now
sized in drawn pixels.

Stalkthorn left the generic biped plan for `stalkThorn` — tall narrow thorn stack, head
capping it — and the pair is gone from the audit; worst is 0.896 (Depthlamp/Dynamo).
Creepcap got `creepCap`, a plate-wide mushroom cap with a gill band, and it reads as a
mushroom at 1x before it reads as a creature.

`art-shots` was read by eye: the Route 1 world frame shows the roamer envelope survives
at 14 px, and the Mossip battle frame shows Spriglet and Mossip too close in value —
the next pass starts with Mossip's own cushion envelope.

### Entry 39 — 0.76.30: Route 1 wild lines get five different envelopes

The 0.76.29 battle frame showed Spriglet and Mossip as the same animal, so the pass
started there: Mossip is now `mossCushion` — a low wide knobbly mat with no stems, a snout
low on the front and `mix(p.dark, INK, 0.3)` for a mass — against Spriglet's bright
vertical seed. Then Thistlewick (`thistleBush`, a ragged thorn dome), Fluffin (`puffBird`,
a 24 px circle with one tail tuft) and Chirpet (`chirpBird`, head above body on a visible
neck with a wedge beak).

Three thorn attempts were rejected and the reason is in `docs/creature-art.md`: a spike
reads as its *base* width, not its length — 3 px tips vanish in the down-sample and 9 px
one-pixel lines read as spokes. A single ink bar across two eyes also reads as a visor;
every face now gets per-eye brows.

`art-shots` read by eye: the 1x attack frame shows the Mossip cushion on the player's
side, and the world roamer frame holds its jagged envelope at 14 px. Dup audit 0 pairs
≥ 0.90, worst 0.896 Depthlamp/Dynamo. Next: the evolutions of these five (Loamling,
Mossheart and the rest), then Depthlamp/Dynamo.

### Entry 40 — 0.76.31: Route 1's evolutions, grown rather than scaled

Six new plans for the evolutions of the five Route 1 bases: `loamBasin` (Mossip's cushion
with a rim and a hollow), `mossHill` (a hill with a head on a neck and fern plumes),
`swoopHawk` and `stormRaptor` (Fluffin's puff broken into a half-furled span, then that span
across the frame), `warbleBird` and `songStorm` (Chirpet's teardrop lengthened with one wing
held open, then a heron with long legs and an S-neck).

Two shapes were rejected mid-pass and both were the same lesson as 0.76.29: Loamling's
hollow was first a cut-through, which the contour pass inked into a black bar; Dynamo's bolts
were one pixel wide and vanished at 1x. Ornament and aperture both read as their width.

Depthlamp (lantern high on a stalk, tentacle hem) and Dynamo (compact core, six thick bolts)
cleared the 0.896 pair. Worst is now 0.875 Monolith/Rimecolossus.

`art-shots` gained Chirpet, Songstorm, Fluffin and Tempestrel in battle so growth can be
checked at 1x in the real frame: round Chirpet versus tall heron Songstorm in the same foe
slot is the evidence.

### Entry 41 — 0.76.32: six block-and-bulk plans, and the knob bug

Monolith (`monolithBlock`), Rimecolossus (`rimeBulk`), Obsidrake (`obsidShard`), Capacitoad
(`toadSacs`), Cobbleknight (`wallKnight`) and Iciknight (`iciknightThin`) each got a plan
written from a one-line silhouette statement taken from the field note, before any drawing.
The two 0.87 pairs and the 0.875 pair are cleared: dup worst is now 0.871 Dimmoth/Gloomwing.

The useful find was in the pipeline, not the art. Bespoke species still carried rows in the
generic `SHAPE` table, and `if (!generic) shapeBody(ctx)` runs the knobs for them too, so a
`back: 'shell'` shelf was painted over Monolith and Iciknight. Removing the six rows fixed
it. I also added `scripts/_ascii.ts`, which prints a sprite as text — that is what proved the
shelf was not in the plan.

The idle-width test caught Cobbleknight swaying 3 px; a wall stands still, so its idle now
lifts only the moss on the cap by one pixel.

### Entry 42 — 0.76.33: the Bubblit line, all three stages

Closed the two gaps from 0.76.32 first: Rimecolossus and Capacitoad were both looked at in a
battle frame at 1x. Rimecolossus reads as a shouldered wall of ice. Capacitoad still read as
one lump with a bump, so its two cheek sacs got a 1 px groove and a flat crown.

Then the Bubblit line: `bubblitBall`, `frothfinSpan`, `brinemawFront`, each written from a
silhouette line taken from the note, and each of the three had its `SHAPE` knob row removed in
the same edit, as the rule from 0.76.32 requires.

Two rejects: Brinemaw's spray began outside the jaw (a column of dashes, and a detached mass
on every frame) and Bubblit's bubble was one pixel clear of the rim, which the hurt warp tore
free on f2 and f6. Both now touch the body, and the motion audit reads 0.

Dup worst is unchanged at 0.871 Dimmoth/Gloomwing; the Tide family added no close pairs.

### Entry 43 — 0.76.34: crab and eel families

Two Tide families, each all stages in one go. Crabs: `crabGlass`, `crabMosaic`, `crabDoor`, an
envelope of wide, low, hard-cornered shells that grow 20 -> 34 -> 48 across and never gain
height. Eels: `eelSoft`, `eelPlated`, a thick soft band with a jaw and no ribs, which grows by
taking on plates.

Rejects: wedges instead of pincers (fixed with a dark V cut on every claw), a mosaic seam
across the brow pair, and an arch over the back plate that read as a basket handle.

Dup worst unchanged at 0.871 Dimmoth/Gloomwing; motion 0 separated over 6200 frames.

### Entry 44 — 0.76.35: mouth and ray families, Eelip's jaw

`gulpMouth`, `mawSlot`, `rayDisc`, `raySail`. The mouth family grows by jaw width and shrinking
body; the ray family grows by sails and wake on a soft disc. Both jaws were first drawn as
parallel bars and read as crates, so both are wedges now.

Eelip and Slitherfin got a pale throat and a dark line under the lower jaw, which is the fix
for the 0.76.34 review note: the jaw had no contrast against its own body.

Dup worst unchanged at 0.871 Dimmoth/Gloomwing; motion 0 separated over 6200 frames.

### Entry 45 — 0.76.36: coral by notches, pond by value

Coralit (`coralKnuckle`) and Coralcrest (`coralThicket`) were built mass first: a solid plate
with a ragged edge, notches cut down into it, then growths rooted inside each trunk. Three and
six notches. This method came from the review after 0.76.35 stopped on the family.

Puddlet (`puddleCup`) and Marshwake (`marshMound`) are pale bowls, two steps above the moss
line, verified with Mossip in the same battle frame.

Rejects: two stages in two colours because `accent2` follows the second type, and dark spurs
that read as a platform under the mass.

Tide is complete. Dup worst unchanged at 0.871 Dimmoth/Gloomwing; motion 0 separated over 6200
frames.

### Entry 46 — 0.76.37: the Frost line starts with the snow-fox family

Wrote the Frost rules into `docs/creature-art.md` before drawing: straight edges first, three ice
values with a dark meeting line, shards rooted 2-3 px inside, growth as a count of facets, one
tone per family, and a dark base rim for pale-on-pale ground.

`snowKit` (Snowlet) and `snowBroom` (Frostail) follow them: a wedge body, a trapezoid head with
two ear triangles, a flat tail that becomes a five-blade broom, and spine facets that become
braided icicles.

`art-shots` gained a per-species overworld capture (`creature-world-<species>`), which sets the
roamer's `speciesId` and stands it beside the player, cropped to the player. That is the proof
for pale-on-pale readability; both read on the tan path.

Dup worst unchanged at 0.871 Dimmoth/Gloomwing; motion 0 separated over 6200 frames.
