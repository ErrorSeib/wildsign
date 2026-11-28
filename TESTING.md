# TESTING

What has actually been run, and what has only been assumed. Do not treat an unlisted item as
verified.

## Static checks (run every iteration)

| check | command | result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean (v0.56.0) |
| Build | `npm run build` | clean, 516.40 kB js (164.66 kB gzip), 55.18 kB css (11.91 kB gzip) (v0.55.0); the >500 kB advisory is raised to 540 kB in `vite.config.ts` (DECISIONS D50) |
| Duplicate silhouettes | `scripts/dup-audit.ts` (0.90 threshold) | **0** pairs at or above 0.90 inside one archetype+stage across 155 species (89 at v0.61.0, 1 at v0.62.0, 0 at v0.63.0 after Kindlet/Kindlemaw moved to their own plan); 2,053 pairs at or above 0.62 |
| Detached masses | scratch flood-fill over all 155 species, with and without `SHAPE_BY_NAME` | 0 species gain a detached mass over 20 px, i.e. the shaped sprites are as connected as the unshaped baseline (v0.62.0) |
| Quad/biped/insect bodies | contact sheets at 6x/10x plus 1x and 2x in-game captures | quad frames differ at 1x (Puddlet deep-chested over the forelegs, Marshwake long with a dipping back, Cloudpup high-withered, Obsidrake low and long); bipeds differ (Acorny hunched, Cobbleknight plated taper, Gritling stone upright); insect abdomens are plated (v0.66.0) |
| Evolution ornaments | 10x contact sheet of nine evolved species | antlers (Briarwold, Timberlord), dorsal crest (Elderfrond), back spikes (Marshwake), crown (Bedrockon), crest fan (Pyrelord), horns (Stalkthorn), eye stalks (Shellclaw), wing plates (Veilmoth) all still rooted in a surface (v0.66.0) |
| Motion / poses | `npm run art:motion` (5 moods × 8 frames × 155 species) + `npm run art:pose <group>` at 6x–10x + 1x in-game frames (roamer walk, attack mid-resolve, hurt) | **0** colliding frame-pairs at or above 0.90 (worst 0.897) and **0** masses separated by animation across 6,200 frames; walk/attack/hurt/faint distinct at 1× (v0.67.0) |
| Coil body / hit pose | `art:pose serpent 8`, a 12x Coilfang+Coilit strip, 1x idle/hurt pairs across 18 species, `creature-world-coil-1x`, `creature-battle-2x-serpent-hurt`, `-quad-hurt` | loop hole open and neck crossing in all seven poses; Coilfang's crest, hood and dorsal fins attached in idle, both walk frames, attack, hurt and faint; hit pose visibly tipped and dropped at 1x and 2x (v0.68.0) |
| Bodies | contact sheets at 6x/8x plus 2x in-game battle captures per body plan | blob masses differ (pooled slime, sagging flower, ragged shroud, waisted column, squat lure, bell), serpents have scutes/ridge/collar, birds have breast + folded wing + tail fan + toed feet (v0.65.0) |
| Body connectivity | ink-mass sweep vs the unshaped baseline | 0 species with a detached mass; six were introduced mid-pass (floating bird feet, floating slime sprig) and fixed before commit (v0.65.0) |
| Limbs | contact sheets at 6x/10x plus in-game 1x battle captures | thigh → knee → cannon → foot reads on the base, boar, drake, floof and frill forms; five distinct feet; boar and floof stay low while base/drake/frill stand taller (v0.64.0) |
| Limb regression | pixel diff of the same species before and after (`git stash` + sheet at 10x) | 42,340 changed pixels, confined to the lower band of the sprite (rows 76-95 of the 10x sheet), i.e. the change is in the legs and nowhere else (v0.64.0) |
| Faces | rendered contact sheets at 6x and 8x (`scripts/spritesheet.ts`) | stag family (Spriglet → Elderfrond) now reads sclera+pupil+catchlight at every stage; the shared quadruped face no longer loses its far eye behind an ear; Pyrewolf, the no-entry control, is unchanged (v0.62.0) |
| Species data | esbuild bundle of `creatures.ts` | 155 species, 151 dex, 83 lines, stages 83/53/15 |
| Smoke suite | `npm test` | 562 checks pass, including maps, save slots, keys, Mercy, ACT options/CHECK text, stored moves, trainer classes, status icons, post-game journal counts, long-road levels/wins, median-party anchoring and the route ramp, story trainer peaks and cap guards, route-ledger data, Tamsin's House, repeat-spare refusal, art variety, evolution growth, 96×96 sizing, a moving idle frame, whole guide families, level caps, wild bands, distinct max-level movesets at every evolution stage and family signatures, FPS defaults, old-pref migration and overworld relief invariants, the outdoor seam invariants and camera continuity at zone seams, seam-hedge ownership, map overlap and north-row placement, settlement music motifs and fight-theme routing, volume clamping/persistence, text-size snapping/range/persistence, and map card names short enough to fit at Largest text |
| Browser smoke | `npm run test:browser` | 1 test passes in 13.8s on the cloud Chromium build: title → creator → starter → first battle → journal; independent Playwright server on port 4173 |
| Battle pass | `npm run battle:pass` | 3,992 checks pass; 155 species, 620 native Lv. 100 entries, all 172 moves, per-family stage/signature checks, PP/zero-PP/Struggle and AI PP (v0.43.0) |
| Full playthrough | `npm run play` | complete, 8/8 sigils, credits seen, exit 0; final party 100/100/100/100 (v0.44.0) |
| Full sweep | `npm run play:full` | complete, all 36 trainers, all 151 dex species obtainable, long-road scaling active, 89 wild species caught at Lv. 93–100 in **194.8s** with **0 failed**, 201s wall, exit 0 (v0.43.1) |

## Animation and duplicate evidence (v0.61.0)

Two scripts, because they answer different questions. Both are run by hand; neither is
part of `npm test` (one needs a browser, the other is a review tool).

### `scripts/anim-sheet.ts` — what every frame is

Renders every frame of a family straight from `creatureGrid`, so no timer decides which
frame got photographed, and measures each cell: the **plant line** (median of the lowest
ink per column — the feet, not a trailing tail), the bbox, the ink mass, and whether ink
touches the left or right edge.

```
node scripts/anim-sheet.ts all 2      # 16 rows x 10 frames (8 idle + 2 hurt)
node scripts/anim-sheet.ts serpent 4  # jaw at 4x
```

v0.61.0: all 16 rows clean. The whole creature breathes up to 3 px (bob is ±1 design
px, scaled 1.5x); nothing jumps, no row touches the edge of its box, ink mass varies
2-4% across the loop.

### `scripts/anim-shots.mjs` — what the game shows

46 filmstrips from the running build: for each of the 14 reworked families it parks the
shared idle clock on frames 0..7, reads the **live `<img>` the battle screen is showing**
and tiles them into one strip at 1x and 2x (4x for serpents), then adds two frames of the
hurt beat by landing a hit and reading the sprite mid-strike. Then scenario frames:
attack, faint, evolution, catch, 2x window scale, phone width (560x882), party and
bestiary.

Output lands in `docs/screenshots/anim-*.png`:

| File | What it shows |
| --- | --- |
| `anim-loop-<family>-x1/x2` | the eight-frame idle loop of one family |
| `anim-loop-serpent-*-x4` | the same for the four serpents, jaw readable |
| `anim-beat-*.png` | the loop plus two hurt frames |
| `anim-attack-0..3` | the 0.32 s shake + flash, 60-200 ms in |
| `anim-faint-0..2` | the faint sink, 30 / 160 / 380 ms |
| `anim-evolve-0..2` | the evolution dialog (text-paced, no morph) |
| `anim-catch-0..3` | the capture throw |
| `anim-battle-2x`, `anim-battle-phone` | the same battle doubled and at 560 px |
| `anim-party`, `anim-dex`, `anim-party-phone`, `anim-dex-phone` | the panels |

Read in v0.61.0: every strip keeps one plant line, no clipping, no scale jump, no ghosted
frame; the knight's visor, the hooded void, the golem lenses and the scarecrow buttons
all read at 1x and 2x; the serpents' mouths open and shut between frames and the stage
heads differ at 4x.

### `scripts/dup-audit.ts` — which two creatures are the same animal

```
node scripts/dup-audit.ts 0.62 40
```

Normalises every silhouette (24x24 over its own bbox) and prints pairs by IoU. The score
is a prompt to look: two creatures can score high and still read differently. v0.61.0
found 2,144 pairs ≥0.62, 91 ≥0.90 and 89 same-archetype-same-stage, which is the honest
size of the duplicate problem and is recorded in KNOWN_ISSUES 29.

## Creature art review (v0.50.0 → v0.51.0)

All three starter lines were redrawn on bespoke skeletons. Each was reviewed as
a **144 px contact sheet** (three stages × eight idle frames, on the battle
background), with detailed passes at 288 px, and then in the running game — the
title card's starter row and one battle per line — with every shot inspected by
eye rather than scored by a check. Five revisions of the two new lines were
rendered before the shapes held; the rejected ones and why are in `DECISIONS.md`
(D47 for the wolf, D48 for the deer and fish). Archive:
`docs/screenshots/starters-before.png`, `starters-after.png`, `starters-title.png`,
`starters-battle-fish.png`, `starters-battle-stag.png`.

**v0.59.0 added the alignment test that the animation review needed.** "No misaligned
frames" was a human judgement until now. The smoke suite renders all eight frames of
seven reworked species (Ashwarden, Cobbleknight, Acorny, Thistlewick, Nightwarden,
Permafrost, Coilfang) and asserts that every frame shares one ground line (within 1 px)
and one right edge (within 2 px), plus that no creature is drawn outside its cell. A
stage that changes proportions per frame — the exact class of bug growth introduces —
fails these.

The visual review for this pass: four in-game frames at 1440x900 per species list
(battle, party, guide, 2x battle, 2x party via `scripts/art-shots.mjs`, which also
asserts `errors []` from the page) and 4x contact-sheet close-ups while iterating.
Animation beyond the idle loop (hurt, attack, evolution, catch) was exercised by
`npm run play`, which runs the whole game to the credits, and by the smoke suite's
battle and evolution checks — but it was **not** watched frame by frame in this pass;
that is the gap to close next.

**v0.58.0 reviewed the whole roster by eye (method recorded here).** Creature art
had only ever been checked through numbers and two hand-built families. New tools:

- `npm run art:sheet` (`scripts/spritesheet.ts`) renders every species to a 2x
  contact sheet in `shots/art/` — `all` (155 in one 3072x1920 image) or one arch,
  or a comma-separated list of names — by compositing the colour grid straight to
  a PNG with zlib. No browser, no canvas. The sheet background is mid grey so
  neither a near-black nor a pale body can hide on it.
- `scripts/art-shots.mjs` drives the running game and captures battle, party,
  guide and 2x window shots into `docs/screenshots/`.

The review itself: seven sheets at 2x (quad 50, biped 29, serpent 15, avian 20,
blob 29, insect 12, bespoke 22) and eight in-game shots. What the sheets showed,
in order of damage: final forms shared their line's body and only wore more
ornament; Flurrend was a hollow ring (its aura was painted over the body); every
third stage carried a horizontal band (the crown of light's horizontal rays);
`quadArmored` read as a basket on the back; Snowveil and Flurrit were one sprite.
All five are fixed or reduced; the rest is in KNOWN_ISSUES 27-30.

**The standing rule for new art**: a plan's proportions come from `ctx.evoStage`,
the masses are published on `ctx.geo`, and an ornament layer reads `ctx.geo` after
the base plan returns (D55).

**v0.57.0 composed the fence art from the run (results recorded here).** The
probe was re-run after the level edits (Vesper's 2x2 blocks and Thornhollow's
occluded rail deleted, Millrace's rail unchanged): **1398 approaches, 0
walk-throughs, 6 world-seam crossings**. The same pass walked along a run, into
an inside corner, through the Alder pen gate at (9,14) and back, and past the
Bellwether barrel at (8,7) with a rail beside it — all clean. Visually checked at
2x in the running game in six places: `docs/screenshots/fence-pen-alder-0-57.png`,
`fence-pen-slagmoor-0-57.png`, `fence-keep-gate-0-57.png`,
`fence-bellwether-0-57.png`, `fence-millrace-0-57.png`, `fence-coppervale-0-57.png`.
The standing limit: a run that crosses a terrace break is capped at the break, not
curved over it.

**v0.56.0 made the barrier rule single and the fences honest.** New checks:

- `every barrier drawn is a barrier`: every tile in `BARRIER_ART` (fence `=`,
  hedge `T`, boulder `c`, water `w`, wall `H`/`D`, interior `b`/`k`) must be a
  barrier under `blockedAt`.
- `every fence tile borders reachable ground`: a fence may not pinch a lane shut.
- `the towns still have fences`: a floor on how many fence tiles exist, so the
  feature cannot quietly disappear.
- `every door lands on standable ground`: a warp whose landing tile is a fence,
  wall, water or prop fails, unless the landing is the far side's own doorway
  (`D`), which is how every interior exit works.

**The runtime probe (`scripts/` scratch, results recorded here).** A Playwright
pass put the player on every walkable tile facing a fence or hedge in every zone
and called the real `game.move`: 1405 approaches, 0 walk-throughs, 6 world-seam
crossings (legitimate: the neighbouring map owns and draws that tile). The same
pass walked along a run (blocked, then slid one tile), into an inside corner
(blocked both ways, then escaped both ways) and around the end of a run.

**v0.55.0 made street props solid.** Three checks changed meaning, and the
playthrough grew a rule:

- `no unreachable floor` now counts a prop tile as a wall, because the runtime
  does (D52). It caught the Slagmoor planter, which sealed four tiles inside the
  crop pen.
- `no prop on a door or an interactable` is new: a solid prop on a warp, on an
  NPC tile or on the start tile is the exact shape of "that door cannot be
  reached".
- `scripts/playthrough.ts` `blockers()` now includes props. Without it the
  planner routed through a barrel and then walked into it for 4000 steps, which
  is how the lamp-in-the-lane problem was found.

Prop placement was checked tile by tile for every town (44 props, 10 zones) and
the towns were re-walked afterwards; the mantis and bee art passes are unchanged
by this.

**v0.54.0 added the mantis and bee families**: **Marlbug, Marlcarapace** (mantis)
and **Hearthbug** (bee), which together cover every species the dex puts on the
`insectMantis` and `insectBee` plans. Reviewed as eight-frame 144 px contact
sheets and a pure-black silhouette pass (`mantis-bee-sheet.png`,
`mantis-bee-silhouettes.png`) and in battle at 1440 × 900. Rejected passes are in
`DECISIONS.md` D51.

| pair | distance |
| --- | --- |
| Marlbug → Marlcarapace | 1,053 px |
| Hearthbug ↔ Chillbug (different lines) | 723 px |
| Hearthbug ↔ Marlbug (different lines) | 1,397 px |

The bee family is one species that does not evolve, so it has **no consecutive
stage pair**; the two cross-family figures above are what stand in for that check
and show the bee cannot be confused with the other stage-one insects. The second
and third bee builds exist for the silhouette run only.

**The dispatch rule, re-checked.** Every hand-built family dispatches on
`Ctx.evoStage`; only the generic `evolveBack`/`DRAW` path reads `detail`. The D47
bug class (a family keyed to the detail layer, so it stopped changing after one
evolution) is checked by grepping the family functions for `detail` — ten
families, zero uses.

**v0.53.0 added the beetle and drake families**, which between them cover every
species that used the `insectSpider` and `quadDrake` plans: **Chillbug,
Chillcarapace** (beetle) and **Fernick, Frondrake, Elderfrond, Marshwake,
Cloudhound, Obsidrake, Zaplet, Staticub, Capacitoad, Frostcub** (drake). Both
were reviewed as 144 px contact sheets with all eight frames and a pure-black
silhouette pass (`docs/screenshots/beetle-drake-sheet.png`,
`beetle-drake-silhouettes.png`) and in battle at 1440 × 900. Rejected passes are
in `DECISIONS.md` D50.

**The build knob.** `Ctx.build` (from `BUILD_BY_NAME`) is how two species on one
plan stop being one animal in two palettes: `0` default, `1` long and low, `2`
short and tall. `beastGreat` reads it; every new family must either read it or
be genuinely per-species. The stage-three boars it was added for:

| pair | before | after |
| --- | --- | --- |
| Titanslate ↔ Brinemaw | 163 px | **970 px** |
| Puddlet → Brinemaw | 1,547 px | 1,560 px |

| pair (new families) | distance |
| --- | --- |
| Chillbug → Chillcarapace | 1,260 px |
| Fernick → Frondrake | 1,453 px |
| Frondrake → Elderfrond | 1,330 px |

**v0.52.0 added two more bespoke families**: the boar plan (Puddlet, Brinemaw,
Cloudpup, Titanslate, Voltmane) and the bird plan (Chirpet, Skatide, Galecrest).
Both were reviewed as 144 px contact sheets with all eight frames plus a
pure-black silhouette pass (`docs/screenshots/boar-bird-sheet.png`,
`boar-bird-silhouettes.png`) and in one battle each. Rejected passes for every
family are in `DECISIONS.md` (D47 wolf, D48 deer/fish, D49 boar/bird).

| pair | distance |
| --- | --- |
| Puddlet → Brinemaw (boar stage 1 → 3) | 1,547 px |
| Chirpet → Skatide (bird 1 → 2) | 1,166 px |
| Skatide → Galecrest (bird 2 → 3) | 1,406 px |
| Titanslate ↔ Brinemaw (two stage-3 boars) | 163 px |

The last row is the honest limit of this approach: two stage-three cousins share
one skeleton and differ by ornament (stone shell and horn vs dorsal fin and
shards) plus palette. 163 px is distinguishable but not a different animal; the
lines they belong to are separate, so the smoke guard does not compare them.

The only automated art check is the smoke suite's evolution guard (≥ 300 px
silhouette difference per stage). Current numbers, all above the guard:

| family | stage 1 → 2 | stage 2 → 3 |
| --- | --- | --- |
| Spriglet → Thistlevine → Briarwold | 1,761 px | 1,226 px |
| Finlet → Shoalfin → Tidalisk | 1,651 px | 1,025 px |
| Emberling → Cinderpup → Pyrewolf | 1,747 px | 1,348 px |

The guard is what caught last pass's dispatch bug (stage 3 drawn as stage 2,
0 px). Both new families dispatch on `Ctx.evoStage` and were checked per stage
by the same measurement, so the numbers above also prove no stage is drawing
another stage's art.

### Dev-server note

`npm run test:text` (and every harness that reaches into the game with
`import('/src/game/store.ts')`) can fail with **“No save loaded”** after a long
dev-server session: Vite starts serving `store.ts` under an HMR-timestamped URL,
so the harness's bare import instantiates a *second* store with no save. Restart
the dev server before a verification run (`kill <vite pid>` then
`node ./node_modules/.bin/vite --host 0.0.0.0 --port 3000`). A ~94-minute
session hit this at v0.50.0 and passed 108/108 after the restart; no game code
was involved.

## Text-size / viewport audit (v0.48.0)

`scripts/text-size-qa.mjs` — `npm run test:text` — needs the dev server up
(`./node_modules/.bin/vite --host 0.0.0.0 --port 3000`) and Playwright's Chromium:

```
npm run test:text -- /tmp/text-matrix http://127.0.0.1:3000/
```

It plays a run (starter, dialog with choices, every menu tab, a wild battle), forces the credits
screen open, and audits each screen at every (window, text size) pair. A screen fails on: text
clipped inside its own box (either axis), a fixed panel shorter than its content, a key panel leaving
the 1280×720 frame, two opaque panels overlapping, a panel that scrolls sideways instead of wrapping,
a button whose label does not fit its hit area, text shortened with an ellipsis, a flex row whose
children spill past it, an SVG map label that leaves its stretch card, or a map that reaches below
the fold of its tab. The run exits non-zero when anything fails and names the viewport, step, screen
and element.

| matrix | screens per run | runs | audits | findings |
| --- | --- | --- | --- | --- |
| wide 1440×900 | 18 | 3 (0.9, 1, 1.3) | 54 | 0 |
| narrow 560×882 | 18 | 3 (0.9, 1, 1.3) | 54 | 0 |

The 18 screens: title, dialog, dialog choices, journal, party, bag, map, help, help scrolled to the
type matrix, field guide top, field guide mid, Settings top, Settings bottom, credits top, credits
bottom, battle, four-move grid, Mercy panel. The map is recorded with the whole valley walked, so
every stretch name and every sigil mark is drawn at every text step. Stage scale was 1.063 wide and 0.375 narrow; measured font sizes were
28.8 / 32 / 41.6 px for dialog text and 21.6 / 24 / 31.2 px for the battle log.

**What this pass found and fixed** (they were real, not theoretical):
- `.party-flavor` clamped itself to two lines with `overflow: hidden`, cutting the sentence by 24 px
  at Compact and 70 px at Largest. The clamp is removed; the card grows and the menu body scrolls.
- Two party cards per row squeezed the stat row and wrapped the flavour to four lines at large
  sizes, so the party grid is one card per row at Large and Largest.
- v0.48.0's row check caught the Mercy panel head at Largest: the player's vitals ran 31 px under
  the Back button. The head now keeps Back in its corner and wraps the vitals inside the meta.
- v0.48.0's map checks hold a rebuilt Map tab: each stretch is a fixed 200 px card, so a label
  longer than thirteen characters or a map taller than its tab fails the run instead of being
  discovered by a player.
- v0.49.0's logo-gap check caught a first-screen defect: at Largest text the wordmark's 12 px drop
  shadow reached the subtitle. The logo's gap now scales with the text setting.

**Proving the checks fire:** a check that has never failed proves nothing. Forcing the map's label
font to 26 px produced 10 `map-label-overflow` findings, and the Mercy head measured a 31 px
`row-overflow` before its fix and 0 after it. Both were run against the real page.

**Why the narrow window passes:** the game is a fixed 1280×720 stage scaled by CSS transform, so a
narrow window keeps the same layout at 0.375 scale. The matrix proves the composed result is fully
on-window and unclipped at that scale; it does not exercise a responsive relayout, because the game
does not have one. Screenshots were inspected at both extremes: dialog-with-choices and credits at
Largest on wide and narrow, battle at Largest narrow, party and Settings at Largest, Settings at
Compact.

**Still unverified:** only Chromium; only the two window sizes above (a phone narrower than 560 and
the 'whole'/'2×' window-scale modes are outside the matrix); the audit is geometric and cannot judge
whether a screen looks pleasant.

## Browser verification (v0.49.0)

The title card was reviewed as a rendered screenshot, not as source.

| check | what was seen |
| --- | --- |
| Wide, Default | One drawn night view: starfield, the moon with its craters and glow, seven gold sigils ringing it with the gap at the north, three ridge lines reading back to front, a fog band in the valley, pines on the near crest, and the road tapering up to a lit pass between two rocks. The three starters stand on the hillside; the wordmark and buttons are clear of the art. |
| Wide, Largest | The subtitle clears the wordmark's drop shadow, which the pre-v0.49 logo did not. |
| Narrow 560×882 | The same composition at 0.375 stage scale: nothing important is cropped and the buttons stay centred. |
| Cost | 60–62 FPS on the title screen; the art is one static SVG with no animation. |

**Not checked:** a real phone, a low-end GPU and a colour-blind review of the dark palette. The
contrast was judged by eye on these screenshots.

## Browser verification (v0.45.0)

The soundtrack routing and the new volume sliders were checked in the running game, not the source.

| check | what was seen |
| --- | --- |
| Theme per place | Warping the party reported `town_alder` → `town_highfen` → `cairn` → `foundry` → `gate` → `interior` → `town_slagmoor` from the live `music.theme`. The AudioContext reported `running` at every step and there were no page errors. |
| Volume sliders | Settings → Sound shows two sliders with a percentage. Keyboard-dragging music to 30% wrote `musicVol: 0.3` to `wildsign-prefs-v1`, the live prefs read `0.3`, and a reload restored `0.3`. |
| Effects test | The Test button next to Effects plays the level-up cue without an error; effects volume scales it. |

**Not verifiable here:** the container has no audio output, so no one has *heard* the eight motifs,
the harmony voice or the boss theme. What is verified is the theme table (root, beat, step range),
the routing, and that the scheduling runs without errors. A real listen is listed in KNOWN_ISSUES.

## Browser verification (v0.44.2)

The v0.44.1 leftovers were re-shot at 2× and 3× and fixed:

| scene | what was seen |
| --- | --- |
| Seam at 3× (Alder → Millrace) | One treeline against the border, brush on the far side instead of a second trunk row, path crossing intact. The 2× Slagmoor → road crossing is the same, with the town gate meeting the road gate on one row. |
| Terraces and a road bank | South and east faces both show the sunlit grass lip, hanging fringe, earth-toned face with tonal bands and a contact shadow. A road running beside a bank no longer has a flat green slab cut into it. |
| Maximum northward camera | Alder Hollow, Vesper Keep and Highfen all render with the ridges inside the frame. Measured from the DOM: the highest painted pixel is 18.7 px below the frame top in Alder and 40 px in Vesper. |
| Regressions | Highfen's thatch and forest boundary, the Alder terrace climb (lift samples still ease over ~200 ms) and the Alder/Millrace seam are unchanged. |

Remaining cosmetic notes: the seam treeline is a single row of small pines, so a border reads as a
hedge line rather than deep forest; the far side of a seam is brush only; and terraces are still
discrete steps, not slopes.

## Browser verification (v0.44.1)

Chromium runs in this container again, so the overworld was driven with real keyboard input at
1440×900 and screenshots were inspected rather than trusted.

| scene | what was seen |
| --- | --- |
| Alder Hollow → Millrace seam | Solid ground across the border, the road continues, no cliff, crack or black band. Camera transform measured at each step: −1216 px → −1280 px → −1344 px (64 px = one tile). |
| Terrace climb | The climb lift was sampled every 20 ms: −11 → −17.5 → −19.5 → −21.8 → −22.4 → −22 px over ~220 ms. It reads as a step up, with a small overshoot, not a pop with the tile step. |
| Stairs and depth | The Alder stair tiles, bridge and fenced gardens render in order; the player draws in front of the water and behind the houses he stands north of. |
| Tall roofs (Highfen) | Thatch bars, the two-row forest boundary and the houses at the frame edge show no strip tears, stretching or strip-over-actor errors. The ridge of a house on the map's north edge is cut by the frame because the camera cannot scroll above the map; that is framing, not strip clipping. |

Defects these scenes exposed, now fixed: the eleven-tile camera snap at a seam, a 10 px unpainted
shear wedge down every east seam, a bank-height band along every south seam, and streets walled in
by three-terrace banks.

Known cosmetic leftovers, not fixed: zone borders draw both neighbours' tree rows, so a seam reads
as a double hedge; plateau edges are still discrete terraces rather than slopes; and a house close to
a map's north edge can have its ridge outside the frame.

### Browser setup in this container (no root)

`sudo` is blocked (`no new privileges`), so the browser's shared libraries are unpacked into a
private prefix instead of installed system-wide:

```bash
# 1. Point apt at writable lists and fetch the dependency closure
mkdir -p ~/aptroot/{var/lib/apt/lists/partial,var/cache/apt/archives/partial,etc/apt}
printf 'deb http://archive.ubuntu.com/ubuntu noble main universe\ndeb http://archive.ubuntu.com/ubuntu noble-updates main universe\n' > ~/aptroot/etc/sources.list
APTOPT="-o Dir::State::Lists=$HOME/aptroot/var/lib/apt/lists -o Dir::Cache=$HOME/aptroot/var/cache/apt -o Dir::Etc::sourcelist=$HOME/aptroot/etc/sources.list -o Dir::Etc::sourceparts=- -o APT::Get::List-Cleanup=0"
apt-get $APTOPT update
apt-get $APTOPT install --print-uris -y --reinstall \
  libx11-6 libxcomposite1 libxdamage1 libxext6 libxfixes3 libxrandr2 libasound2t64 \
  libatk1.0-0t64 libatk-bridge2.0-0t64 libatspi2.0-0t64 libdbus-1-3 libgbm1 \
  libglib2.0-0t64 libnspr4 libnss3 libxcb1 libxkbcommon0 fontconfig libfontconfig1 \
  fontconfig-config fonts-dejavu-core \
  | grep "^'http" | sed "s/^'//; s/' .*$//" > ~/pwlibs-urls.txt

# 2. Unpack them next to the workspace (never into system paths)
mkdir -p ~/pwlibs-debs ~/pwlibs && cd ~/pwlibs-debs
xargs -n1 -P8 curl -fsSLO < ~/pwlibs-urls.txt
for d in *.deb; do dpkg-deb -x "$d" ~/pwlibs; done

# 3. A fontconfig file that points at the unpacked fonts
cat > ~/fonts.conf <<EOF
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>$HOME/pwlibs/usr/share/fonts</dir>
  <cachedir>$HOME/.cache/fontconfig</cachedir>
  <include ignore_missing="yes">$HOME/pwlibs/etc/fonts/conf.d</include>
</fontconfig>
EOF

# 4. Environment for every browser run (dev server on :3000 must be up)
export LD_LIBRARY_PATH=$HOME/pwlibs/usr/lib/x86_64-linux-gnu:$HOME/pwlibs/lib/x86_64-linux-gnu:$HOME/pwlibs/usr/lib
export FONTCONFIG_FILE=$HOME/fonts.conf FONTCONFIG_PATH=$HOME/pwlibs/etc/fonts
npm run dev &            # or reuse the running server
node scripts/visual-qa.mjs
```

Without the fontconfig file Chromium aborts with
`FATAL SkFontMgr_FontConfigInterface.cpp: Not implemented`; without the libraries it exits with
`libglib-2.0.so.0: cannot open shared object file`. System packages and this prefix do not survive an
archive, so re-run the steps above after a restore. `npm run test:browser` works with the same
environment once the dev server is not already holding port 4173.

## Release metadata (v0.42.0, last published)

- [x] The v0.42.0 GitHub prerelease has all six assets: Windows setup, portable and zip; Linux
  AppImage and tar.gz; source archive. All three workflow jobs completed successfully; the run is
  `45962887613`.
- [x] The v0.39.0 through v0.42.0 release bodies each contain their own `CHANGELOG.md` section plus
  the download table, not the old generic “downloadable build” paragraph.
- [x] `node scripts/release-notes.mjs v0.42.0` exits 0 and prints the 0.42.0 section. The script
  exits non-zero when a version heading is missing, so the release job fails instead of publishing
  boilerplate notes.
- [x] The repository description now names Poketales: Undermon, v0.42.0, the 151/8/36/8 content
  counts, the Lv. 100 campaign, the Undertale-hearted story and the Windows/Linux prerelease builds.
- [x] This metadata check exercised a fresh tag build: pushing `v0.42.0` at commit `972353c` built
  and published the release on GitHub, so the workflow is verified end to end rather than only
  against old sections.
- [ ] v0.42.1, v0.43.0 and v0.43.1 are prepared in the repository but have no tag, GitHub release
  or updated repository description yet.

## Battle pass and stage differentiation (v0.43.0)

- [x] **Native late sets.** `npm run battle:pass` builds all **155** species at Lv. 100 and executes
  every move in all **620** native four-move entries. Every set has four moves with initialised PP.
- [x] **Every stage distinct.** The pass checks that every evolution stage has a unique max-level set
  within its family and that every ordinary species keeps exactly one family signature. Smoke checks
  the stronger global claim: all **155** species/stage sets are unique. The learn-order audit shows
  **0** duplicate sets across **84** lines; the affected 17 families are resolved without changing
  final-form sets.
- [x] **Stage shapes.** Base stages use `t3`, middle stages use `t4`, secondary finals use
  `type2.t3`, and no-secondary finals use `t5`; every stage keeps the shared `signature`, `late` and
  `t6` moves.
- [x] **All moves.** The pass executes all **172** move-table moves, including **8** status, **10**
  buff, **2** debuff, **4** heal, **10** drain and **99** finisher moves, plus every signature. It
  checks status application, second-status refusal, stage changes and the +3 cap, healing, drain HP,
  damage, recoil, and exactly one PP spent per use.
- [x] **PP and AI.** Player zero-PP moves are refused without logging a turn. AI samples choose only
  moves with PP; representative status, buff, drain and finisher moves are each selectable when they
  are the only option; a depleted AI falls back to Struggle; and a real public turn showed the foe
  spending one PP. Foe action paths now pass `spendPp = true`; Struggle is exempt.
- [x] **Labels.** All 172 moves have a non-empty name, finite power, 0–100 accuracy, positive PP and a
  description; status moves resolve their display metadata; move names are unique.
- [x] **Browser.** The v0.42.1 battle UI check is unchanged by this learn-order release; in the cloud browser, a controlled Lv. 100 Spriglet battle showed
  `Spore Cloud no damage · 90% acc 15/15`, `Focus no damage · 100% acc 15/15`, `Sap Siphon 70 power ·
  95% acc · ×1.5 boosted 10/10` and `Heartwood Break 125 power · 75% acc · ×1.5 boosted 8/8`.
  Spore Cloud applied poison, spent to **14/15**, and the AI's Continental Shift spent a foe PP. At
  **0/15**, **0/15**, **0/10** and **0/8** all four buttons were disabled and **Struggle** appeared.
  No console errors were recorded.
- [ ] Every species' labels in a live browser; the browser pass used one representative four-move set.
  Phone-width battle controls and reduced-motion timing remain unverified.

**Coverage boundary:** native Lv. 100 sets now contain **123/172** move IDs. The stage capstones add
native base/middle t3/t4 coverage; early status, buff and drain moves still fall outside the final
four and are exercised in controlled sets. The last-four rule remains unchanged.

## Campaign level curve (v0.42.0)

- [x] **Peak table.** Smoke checks the story peaks in walk order: Millrace 10, Slagmoor Road 16,
  Cairn Hollow 24, Ashgate 32, Foundry Yard 40, Bellwether 48, Saltmarch 56, Coppervale 64, Highfen
  72, Thornhollow 80, Vesper Keep 100. Every trainer team stays at or below the Lv. 100 cap.
- [x] **Wild relationship.** The existing wild-band checks still pass after scaling: each generated
  level stays inside boss−2…boss−5; Millrace is 5–8, Slagmoor Road 11–14, Foundry Yard 35–38 and
  Thornhollow 75–78.
- [x] **Normal run.** `npm run play` exits 0 with 8/8 sigils; checkpoint levels are Carver
  16/17/17, Serle 34/37/34/34/36, Coyle 45/47/46/50, the five Warden towns 52–57 through 84/83/82/89,
  and the Provost party 100/100/100/100.
- [x] **Route sweep.** `npm run play:trainers` beats all 36 trainers and exits 0. `npm run play:full`
  was not rerun after this balance change; its previous v0.36.0 result remains in the table above.
- [ ] Human playthrough with a balanced team, phone-width battles and item use; the bot is the only
  current evidence for pacing.

## Trainer class identity (v0.41.0)

- [x] **Ace — Mira, Millrace Path.** The first-meeting card reads `ROUTE ACE / Mill-hand Mira` and
  the persistent tag above `Mira's Chirpet` reads `Route ace`. The older `MILL-HAND MIRA · 2 LEFT`
  footer is still present.
- [x] **Warden — Iris, Bellwether.** The card reads `WARDEN / Bell-warden Iris` with the Warden frame
  line. The tag above `Iris's Warblewing` reads `Warden`.
- [x] **Pilgrim — Ost, Cairn Hollow.** The card reads `PILGRIM / Pilgrim Ost` with the pilgrim frame
  line. The tag reads `Pilgrim`.
- [x] **Regression caught and fixed.** The first implementation reused the existing `.trainer-tag`
  class, which is absolutely positioned for the trainer footer; the new tag rendered in the wrong
  place. It is now `.trainer-class-tag`, and all three checks above pass visually.
- [x] **Rematch — Mira, tier 2.** The first-meeting card is absent, the persistent tag reads
  `Route ace` with `Rematch 2`, and the footer still shows `MILL-HAND MIRA · 2 LEFT`. The rematch
  option had to be clicked rather than selected with Space/Enter in the cloud browser.
- [ ] Phone width and reduced-motion presentation are unverified. The card is static UI; no new
  frame-budget measurement was taken.

## Town art calibration (v0.40.0)

- [x] **Alder Hollow, play camera.** Houses now show an 84 px two-storey wall under a 42 px pitched
  roof (126 px to the ridge, about 2.9 person-heights) on the original footprint. The front gable,
  timbering and attic vent sit in front of the roof plane; each door has a lintel and a worn stone
  threshold. The roof is a lifted slate value rather than a near-black lid.
- [x] **Ground continuity.** A low-frequency world-space tone replaces the per-tile colour dice and
  the triangle split is fixed to one diagonal. Grass reads as broad tonal ground instead of a
  checkerboard; paths receive directional wheel ruts and occasional stones.
- [x] **Frame sample.** The same Alder view read **45 FPS** over 1.5 s with Auto performance on
  `LITE`; this is a cloud-browser sample, not a low-end or 60 FPS claim.
- [ ] The map footprint and close camera still make the houses dominate the frame, and the north-edge
  roof framing issue remains. A projection-consistency spike is the next art task; narrow/phone
  overworld and a human route walk remain unverified.

## Creature idle cost (v0.39.0)

Measured in the cloud browser at 1120×630 by observing `src` mutations on every mounted image and
sampling `requestAnimationFrame`/`longtask` entries for 2 s. The machine and the 151-card guide are
both noisy; use the update count and long tasks as the primary result.

- [x] **Field guide, 151 seen.** Before: **1325 `src` changes / 2 s**, every card including off-screen,
  **3 long tasks totaling 719 ms**, and a **13 FPS cold** reading. After: **70 changes**, **0 off-screen
  changes**, **0 long tasks**, **32 FPS**. Scrolling to the bottom still shows the final guide rows and
  the Keepers block correctly; scroll height stayed stable.
- [x] **Clock isolation.** Stopping the 140 ms idle timer and remounting the guide left it at **29 FPS**
  in the same cloud browser, versus 32 FPS with visible-only animation. The remaining menu cost is
  layout/paint, not the shared clock. This is why a full sprite-sheet cache was not added.
- [x] **Party.** Six party cards: **52 → 18** `src` changes / 2 s, **27 → 34 FPS** in the cloud sample,
  no long tasks.
- [x] **Battle.** Two battle sprites: **18** changes / 2 s, **0 long tasks**, **36 FPS**. The two sprites
  remain visible and animated throughout the battle.
- [ ] Low-end GPU/Android and thermally loaded runs remain unverified. The guide menu shell still does
  not hold 60 FPS in the cloud browser even with its creature clock stopped.

## Overworld relief and depth (v0.38.0)

- [x] **Relief invariants.** Smoke walks every authored zone and checks the visual height field is
  finite, on the 11 px terrace grid, deterministic, never mutates the tile strings, and is zero on
  paths, bridges, steps, water and interiors. Outdoor zones contain raised ground (more than 100
  elevated tiles).
- [x] **Alder Hollow, 1120×630.** Terraces, faceted cliff bands and contact shadows are visible; the
  player and NPCs stand at the projected height of their tile. The scaled people fit doors, trees and
  the 112 px building facade. Houses now show a two-storey front wall with upper and lower windows, a
  stone footing, a pitched gable with two shaded roof slopes, shingle courses, bargeboards, a timbered
  gable and an attic vent, plus a darker east wall with its own corner board and foundation.
- [x] **Town-house massing (v0.38.0).** Each building is drawn once per depth slice from its
  footprint bounds: the gable ridge runs front-to-back, roof slopes have separate light/shade tones,
  and the side wall is a separate plane. The footprint still comes from `H`/`D` map tiles, so the
  collision and door tiles are the same data as before. The cloud browser sampled **33–60 FPS**
  around the taller Alder houses.
- [x] **Bellwether, 1120×630.** The high street reads as a cut road between raised grass banks, with
  fences and NPCs on the upper levels. The counter held **60 FPS** in this view before the house
  rebuild. The denser Alder tree edge sampled **33–54 FPS** in the cloud browser, and the taller
  houses sampled **33–60 FPS**; no low-end GPU profile exists.
- [x] **Depth strips.** A player was placed north and south of the interior Alder tree line and the
  rendered layers were inspected; canopy strips sit above actors behind them and below actors in
  front. Border trees are part of the ground bake and are not live depth strips. This is a visual
  ordering check, not an automated occlusion assertion.
- [ ] Narrow/phone overworld, a full camera pan at the new depth layers, and a human route walk at
  1440×900 remain unverified. The visual field is not collision: hills never block movement.

## Browser smoke (v0.43.1)

- [x] **Harness.** Playwright starts a dedicated Vite server on port 4173, clears `localStorage`, sets
  battle speed to instant, and fails on page errors. `npm run browser:install` downloads Chromium;
  the test is `npm run test:browser`.
- [x] **Flow.** The real UI is walked from the title through New game, the trainer creator, the bridge
  and Rook’s workshop, the starter choice, Juno’s first trainer battle, and the stage-one journal.
  The starter goal is asserted as done.
- [x] **Run.** **1 passed in 13.8s** on the cloud Chromium build. Failure traces and screenshots are
  written under `test-results/` and ignored by Git.
- [x] **CI.** `.github/workflows/browser-smoke.yml` runs on push, pull request and manual dispatch,
  installing Chromium with its system dependencies.
- [ ] The browser smoke uses a 1280×720 viewport; a phone-width version and a save/reload leg remain
  unverified.

## Post-game long road (v0.36.0; median anchor and route ramp v0.43.1)

- [x] **Rule.** The anchor is the **median** of the party's levels, not its strongest member. Smoke
  checks one Lv. 100 plus five Lv. 12 partners anchor at **12**; 200 samples at that anchor stay
  within **10–14**. A solo Lv. 100 party and a fully capped party still anchor at 100. The route
  ramp makes a Lv. 99 early-route sample span **91–95**, while a Lv. 100 Thornhollow sample spans
  **97–100** and never exceeds the cap. Authored story bands are still checked separately and are
  unchanged.
- [x] **Integration.** A credits-seen save with a Lv. 100 party starts a wild battle in Millrace at
  **Lv. 92–96** (Lv. 93 in the browser), sets the one-time long-road hint, records a win in
  `postgameWins`, sets `level100`, and `game.highestLevel()` reports 100. A second battle with one
  Lv. 100 and five Lv. 12 partners produces a Lv. 10–14 foe, proving the carry no longer pins the
  training band.
- [x] **Journal.** The fifth chapter has six aims; the level-100 and 10-win aims are closed by the
  real save flags, and both stay open at 0 wins / no cap. The sidebar shows Highest Lv and
  Long-road wins from the live save.
- [x] **Full bot with the long road active.** The end-of-run state includes `creditsSeen`,
  `postgameWildHint`, `postgameWins`, `level100`, all 36 trainers and all 151 guide species. The
  exhaustive sweep no longer disables the post-credits rule: it caught **89** wild species at
  Lv. 93–100 in **194.8s**, with **0 failed** species; the whole `play:full` command took **201s**
  wall time and exited 0. Running with `creditsSeen` set is also asserted directly before the sweep.
- [x] **Browser journal.** At 568×1600 the post-game journal shows the title, the long-road
  explanation, all six aims, Highest Lv `100/100` and Long-road wins `7`; the journal is clipped
  before the fit fix and fully visible after it. The 60 FPS counter remains visible.
- [x] **Browser loop.** At 560×882 (DPR 2), a credits-cleared six-Lv. 100 party caught five
  post-credits wilds in Millrace and Thornhollow: four at Lv. 98–100 under the flat band, then a
  route-eased Finlet at **Lv. 93** after the ramp. Tuned devices caught common species in one
  full-HP throw; the rare Sunbloom needed two throws and dealt 72 damage on the miss. Catches went
  to the box and the guide count and money updated.
- [ ] Full human post-game run and a 1440×900 browser pass remain unverified.

## Narrow-window fit (v0.36.0)

- [x] At 568×1600, the frame measured **480 px** wide (scale **0.375**) and sat from x=44 to x=524,
  inside the viewport. Before the fix it measured 640 px and cropped the right side.
- [x] The post-game journal's right sidebar, Close button and HUD were visible at that size.
- [ ] A 320–375 px portrait phone, touch battle controls and text legibility at the new minimum
  remain unverified. The game is designed around a 1280×720 frame; very small screens trade size for
  a complete view.

## Desktop packaging (v0.35.0)

Local Linux checks:

- [x] **Renderer build.** `npm run build` clean; the same `dist/` is copied into the Electron asar.
- [x] **Packaged asar.** `electron-builder` produced `linux-unpacked`, AppImage (121 MB) and tar.gz
  (115 MB). `@electron/asar` lists `dist/index.html`, `electron/main.cjs` and `build/icon.png`, and
  no `node_modules`, so the app ships only the prebundled renderer.
- [x] **Windows zip.** `npm run package:win:zip` produced `Poketales Undermon-0.35.0-win.zip` (147 MB)
  from Linux. It contains the executable and resources.
- [x] **Main syntax.** `node --check electron/main.cjs` passes. The protocol uses `fs.readFile`, which
  reads through asar; `net.fetch(file://)` was deliberately avoided because a blank packaged window
  would be an embarrassing feature.

Not tested: launching Electron in this container. It has no display server and lacks `libglib-2.0`, so
`npx electron` exits before the window opens. The Windows NSIS installer also needs Wine on Linux and
is built by the `windows-latest` workflow job. First-launch, SmartScreen, actual save persistence in
`app://game`, and the Windows installer are for the downloaded CI artifact/user to confirm. The
build is unsigned.

## Frame budget (v0.34.0)

Measured in the cloud-browser preview at 1440×900, using the page's own `requestAnimationFrame`
interval over several seconds (not a visual estimate):

| scene | before | after |
| --- | --- | --- |
| Idle wild battle, console on `choose` | ~30 FPS, p95 50 ms | **60 FPS**, p95 16.7 ms |
| Millrace world, idle | ~55 FPS | **60 FPS**, p95 16.7 ms |
| Battle under a 22 ms artificial main-thread block | 38 FPS | **40 FPS · LITE**, then 58 FPS once the block ended |

- [x] **Counter is present without setup.** After reloading with an old preference file that had no
  `fpsChosen` field, the title screen and battle both showed the counter (`60 FPS`). Hide records the
  choice; smoke checks the default and the migration path.
- [x] **Auto performance engages.** Four low samples switched `html.fx-lite` on and the meter changed
  to `40 FPS · LITE`; removing the artificial load recovered the scene to 58 FPS while Lite stayed on
  for the session, by design.
- [x] **Visual cost removed, not hidden.** The arena firefly groups and circles have no animation;
  the persistent sprite `filter` rules are gone; paint/layout containment is on the world viewport,
  battle screen and battle arena.

Not tested: a physical low-end Android/Tauri device, phone-width battle layout, long-session thermal
throttling, or a browser with GPU acceleration disabled. Auto performance protects decoration, not a
slow JavaScript main thread; the artificial-load row is a check that the fallback triggers, not a
promise that it can outrun arbitrary CPU load.

## Undertale battle layer (v0.33.0)

Checked in the cloud-browser preview at 1440×900 in a real Millrace wild Pebblit battle, plus the
headless smoke suite:

- [x] **Timing bar.** A damaging move (`Sprout Tap`) opened the sweeping bar; clicking Strike landed a
  **glancing** hit, the battle log printed `A glancing hit. The timing slipped.`, and the foe's HP
  dropped. Pressing **2** from the main command menu and from the move menu both opened the bar for
  `Bramble Hook`; Space resolved it through the engine. Perfect/good bands are code paths, not
  separately hand-timed.
- [x] **ACT panel.** The fifth console button opened ACT with three choices for Pebblit (`Check`,
  `Pet`, `Fetch`) in the three-column, two-row command console. Check produced
  `CHECK — Pebblit / Lv 4 · HP 14/19 · Stone` plus its flavour line and returned the turn immediately.
- [x] **Calming by ACT.** Smoke drives a non-CHECK wild action and asserts calm +1 with the foe's HP
  unchanged; the foe still takes its turn until fully calm. Trainer ACTs remain refusals in spirit
  (the foe takes the opening), not a mercy shortcut.
- [x] **Banter.** The wild opening showed a type-specific line (`A pebble rolls off its back and it
  watches it go like an old friend.`) below the weather and Mercy hints.
- [x] **Data coverage.** Smoke asserts every one of the 155 species has exactly Check plus two ACT
  choices, a banter line, and a CHECK readout containing level and HP.

Not tested: phone-width console/ACT wrapping, touch timing, reduced-motion timing, the perfect/good
bands by hand, or every species' ACT reaction prose in a live battle.

## Levels and move sets (v0.32.0)

- [x] **Cap.** `MAX_LEVEL` is 100 and `giveXp` stops exactly at the cap. The XP curve is monotonic
  from 1 to 100 (`xpNeeded` is asserted at every level).
- [x] **Starters.** A new starter is made at level 6 and already has two attacks.
- [x] **Wild bands.** Each area's wild band is the local strongest trainer minus 2 to 5 levels; the
  smoke suite samples every encounter repeatedly and fails if a generated level leaves the band.
  Millrace is 5–8, Slagmoor Road 11–14, Foundry Yard 35–38 and Thornhollow 75–78.
- [x] **Moves.** Every normal species has a body-plan learn order, a signature move and high-level
  technique; all 87 final forms have distinct max-level sets and at least one non-damage utility move.
  Legendaries also have late moves past level 32.
- [x] **Playthrough.** The bot trains to the local wild band before Carver, then completes all eight
  sigils with the party ending at Lv. 100.

Not tested by hand: every one of the 155 move sets in a live browser. The store-level battle pass now
executes all 620 native entries and all 172 moves (v0.43.0); the browser check used one representative
four-move set. A live Lv. 100 creature and the postgame route exist and are covered by smoke and the
full bot. The campaign itself now reaches the cap on the normal story route (v0.42.0); the post-credits
long road remains optional extra progression and wild-species cleanup.

## Field guide order (v0.31.1)

Checked in the cloud-browser preview:

- [x] **Families are whole.** All **83** evolution families are contiguous in `GUIDE` and ordered by
  stage; the smoke suite fails if a family is split or a later stage moves ahead of an earlier one.
- [x] **Walk order.** Starter families open the guide, then families follow their first zone in the
  route order and wild encounter weight; species never found in a wild slot fall to the end.
- [x] **First shelves.** The browser showed Spriglet → Thistlevine → Briarwold, then Emberling →
  Cinderpup → Pyrewolf, with #001 onward in sequence and the 151-count header unchanged.

Not tested: every one of the 151 card shelves at phone width, or the caught/missing filters across the
whole guide. The family-contiguity rule is asserted for all 83 families in smoke.

## Art direction (v0.31.0)

Checked in the cloud-browser preview:

- [x] **Sprite size and loop.** `CREATURE_W/H` are 96; the battle player image reports a 96×96 natural
  size and its source changed across two 420 ms samples, confirming the shared idle clock. Frame 7 is
  a blink. The 155-species sheet fits inside the 96-pixel canvas with no clipped silhouettes.
- [x] **Overworld.** Alder Hollow, Millrace Path and Rook's Workshop render: outdoor zones on the new
  faceted board with low-poly roofs, trees, water and props; the workshop on its original pixel tiles.
- [x] **All zone maps.** `lowPolyZoneImage` completed for all **18** zones with no thrown error and no
  empty result.
- [x] **Battle set.** A Mossheart vs Briarwold Millrace battle showed the faceted ridge, conifers and
  perspective ground behind the combatants; the player card, console and buttons stayed on top.

Not tested: every zone's battle arena, phone-width overworld, low-end device frame rate, or screen-reader
presentation of the new decorative SVG/canvas layers. The environment is baked decorative art; game
logic still uses the unchanged tile grid.

## Battle ground position (v0.30.1)

Checked in the cloud-browser preview at 640×360:

- [x] The player container sits at `top: 200px`; its feet are **21 px** above the console at the
  rendered stage, down from **63 px**. The opponent remains at `top: 36px` on its raised position.
- [x] A Mossheart vs Briarwold battle showed the active creature fully above the console, with no
  console errors. The player card on the right is unaffected.

Not tested: every battle background, very short viewports, or a full phone-width playthrough.

## Evolution anatomy (v0.30.0)

Run against the cloud-browser dev preview at 1440×900:

- [x] **Every evolution edge grows.** All second and final forms were rendered on per-archetype
  contact sheets. First forms stayed clean: Mossip, Spriglet, Emberling, Crabble and Finlet did not
  gain the evolution layers.
- [x] **Third forms are distinct.** Mossheart grew a blue leaf-wing mantle, Briarwold an antler canopy,
  Pyrewolf bat wings, Tidalisk a crest and Deepcarapace a tower shell. The final-form crown was
  visible on every tested third stage.
- [x] **Real battle.** A Millrace battle between third-form Mossheart and Wild Briarwold showed both
  evolved models at battle size; neither sprite covered its HUD card or the console, and no console
  errors were captured.
- [x] **Regression guard.** Smoke asserts every `evoInto` edge changes at least 300 silhouette pixels;
  a future scale-only evolution fails the suite.

Not tested: phone width, both idle frames of every evolved form, every evolution in motion, or a
fresh frame-rate benchmark. The change is rendering-only and does not alter battle logic.

## Creature silhouettes (v0.29.0)

Run against the cloud-browser dev preview at 1440×900:

- [x] **Full contact sheet.** All 155 species were rendered at once and reviewed. Creepcap is a
      capped mushroom; Sunbloom is a petal-ringed flower; the other blob forms (jelly, crystal, wisp,
      lantern, root, wraith) read separately, as do the six quadruped, six biped, five serpent, six
      avian and six insect families.
- [x] **Line consistency.** Evolutions keep the form chosen for their line; the secondary traits
      were checked on Acorny → Oakenby → Timberlord (same acorn cap), Hollowling → Hollowmaw (same
      lantern), and the antlered/wisp and kite lines.
- [x] **Real battle.** A Millrace fight with Sunbloom opposite Wild Creepcap showed two immediately
      distinguishable creatures at battle size: a flower disc with petals versus a mushroom cap with
      gills and a short stem.
- [x] **Smoke guards.** Six checks assert at least four silhouettes per body plan, one asserts the
      Creepcap/Sunbloom masks differ by more than 300 pixels, and one asserts no species renders an
      empty sprite.

Not tested: phone width, both idle frames of every species, every evolution in motion, or a fresh
frame-rate benchmark. The art pass is rendering-only and did not change the arena.

## Battle arenas (v0.28.0)

Run against the cloud-browser dev preview at 1440×900, starting real wild battles through the live
store and dismissing the opening queue:

- [x] **Forest / motes.** Millrace Path rendered the treeline, ridge, type-coloured sky, drifting
      cloud bands and firefly groups. A fresh-load rAF sample measured **60.3 FPS** at rest.
- [x] **Moor / rain.** Slagmoor Road rendered standing stones, mire-coloured ground and the static
      rain texture; the weather chip still read `RAIN · TIDE / FROST ×1.5`.
- [x] **Forge / ashfall.** Foundry Yard rendered stacks, lit windows and ash motes under an Ember
      accent; long foe names fit the HUD after the long-name style.
- [x] **Motion without DOM cost.** Clouds, three firefly groups and the two combatant bobs were the
      only arena animations; pausing the arena restored the baseline, and the final fresh-load arena
      measured 60 FPS rather than the first draft's 24.
- [x] **Console.** No console errors were captured after the final battle checks.

Not tested: a trainer battle, a town or interior (hall) arena variant, the reduced-motion setting,
phone width, or an audible check. Screenshots were inspected; motion was checked through computed
animations and rAF frame rate, not recorded video.

## Tamsin's House (v0.27.0)

Run against the cloud-browser dev preview at 1440×900, on a loaded save in Slagmoor:

- [x] **Doorway.** Standing at `(22,5)` and walking up crossed the third door into `Tamsin's House`;
      the HUD label changed and the player entered at `(6,6)`, one tile inside the door.
- [x] **Interior.** The warm `12×9` room rendered with Tamsin, two windows, the hearth, the shelf
      sparkle and the A/B touch controls; no console errors appeared.
- [x] **Return.** The interior's door warp is paired back to Slagmoor `(22,5)`; smoke checks the
      door, return and resident, and the world-graph BFS includes the new zone.

Not tested: walking a fresh game all the way to the third door, or interacting with Tamsin and the
shelf by hand. The doorway and return were exercised through the real store on a loaded save.

## Mercy audio (v0.26.0)

Run against the cloud-browser dev preview at 1440×900, in a real wild Creepcap battle started through
the live store on Millrace Path:

- [x] **Cue execution.** Clicking Soothe ran without console errors; the button was enabled at 0/3
      calm and the turn resolved normally.
- [x] **Theme switch.** Before the action the battle theme was active; after calm reached 1 the live
      `music.theme` read `mercy`, matching the new soundtrack path.
- [x] **Code coverage.** Smoke exercises the `mercy` theme selection through `music.update`, and the
      three new cue methods are type-checked and called only from the appropriate Mercy controls.

Not tested: audible output, a physical audio device, or the Spare/failed-Spare cues by ear. The
browser verifies execution, state and the absence of console errors, not sound quality.

## Post-game route ledger (v0.25.0)

Run against the cloud-browser dev preview at 1440×900, using a late-game save loaded through title →
Continue → credits → Return to the valley → Menu:

- [x] **Disclosure.** The journal ended with a native `Route ledger` summary reading `8 of 36`
      beaten. Clicking it expanded the list; the visible rows scrolled inside the menu without
      escaping it.
- [x] **Rows.** Mira read `Ace · Millrace Path`, `Tier 3` and a green check; Carver read `Tier 5`;
      unauthored rematch rows used an em dash; Coyle carried a green check. The actual DOM marks were
      `✓` for beaten rows even though the accessibility snapshot disguised the decorative glyph.
- [x] **Data.** `trainerLedger` smoke checks assert 36 entries, Mira's zone/class/beat/tier, and the
      tier-5 cap; the route ledger shares the same authored roster as the journal counts.
- [x] **Accessibility.** Rows are a `list` of `listitem`s with labels spelling out class, zone,
      beaten state and tier; the visual glyph is `aria-hidden`. The test save was restored after the
      session.

Not tested: navigating the ledger with a screen reader, or playing a full post-game run to fill it
naturally. The save state was injected; the UI read the real save flags and the real ledger helper.

## Post-game journal (v0.24.0)

Run against the cloud-browser dev preview at 1440×900, using a real late-game auto-save with the
party filled and the eight sigils set, then loading it through title → Continue:

- [x] **Chapter.** The journal opened on `Post-game — the long road` with a visible chapter heading
      and four aims; `Fight any trainer again` read `2`, `Climb one rematch ladder to tier 5` read
      `5/5`, the trainer aim read `7/36`, and the field guide read `151/151`.
- [x] **Counts.** `WARDENS 2` matched the two actual Warden-class trainers among the injected flags,
      not the seven `beat_` flags. `REMATCH PEAK 5/5` matched the highest ladder value. The header and
      sidebar both read `151/151` ordinary species; the four legendaries did not inflate the guide.
- [x] **Layout.** The longer goal labels wrapped inside the left column; the sidebar stayed inside the
      menu at this viewport, and the chapter accent remained readable. The test save was then restored.

Not tested: reaching the chapter through a completely played post-game run, or navigating it on a
phone-width viewport. The chapter position was injected into a valid save; the goals were evaluated
by the real journal UI and the real `journalState` path.

## Mercy edge cases (v0.23.1)

Run against the cloud-browser dev preview at 1440×900, in a real Foundry-warden battle:

- [x] **Trainer refusal panel.** Opening Mercy showed `Trainer battle`, the copy
      `This trainer's team is not wild. There is nothing here to calm or spare.`, and disabled Soothe
      and Spare buttons. Run remained enabled.
- [x] **Run refusal.** Clicking Run logged `There is no running from a fight you started!`, returned
      to the choose phase, and left the battle open.
- [x] **Smoke coverage.** The suite now proves a trainer battle exposes neither Mercy action, Soothe
      leaves a trainer team's calm at zero, and a second calm spare of the same species still ends the
      encounter but does not pay the survey note again.

Not tested: the first-spare flag surviving a manual save/load cycle through the UI. Repeat spare was
logic-checked, not walked through a second wild battle in the browser.

## Status and shortcut cues (v0.23.0)

Run against the cloud-browser dev preview at 1440×900, in a real trainer battle:

- [x] **Status shape.** Injecting burn produced an `▲ BURN` chip beside the existing type chips in
      the foe info card. The label remained present, so the icon is redundant rather than the only
      cue; the chip has a tooltip with the burn effect.
- [x] **Move shortcuts.** The move panel showed `1`, `2`, `3` and `4` badges on Sprout Tap, Vine
      Snap, Mend and Root Quake respectively. Clicking FIGHT and reading the panel was enough; no
      touch device was attached.
- [x] **Data coverage.** The 459-check suite now asserts every status has a distinct non-empty icon.

Not tested on a physical touch device, at phone width, or with a screen reader. The other four status
icons were not visually inspected in the browser; they share the same data-driven chip path.

## Trainer framing and foe labels (v0.22.0)

Run against the cloud-browser dev preview, using the real store and a real trainer definition:

- [x] **Class frame.** A Foundry-warden battle opened with
      `A hush settles. A Warden fights for the sigil, not for sport.` followed by
      `Foundry-warden Coyle wants to battle!`, the weather line and `Go on, Sunbloom!`.
- [x] **Owner label.** The HUD read `Coyle's Slagmaw`, not `Wild Slagmaw`.
- [x] **Switch label.** Setting Slagmaw's HP to zero and resolving the faint changed the label to
      `Coyle's Charhide` and advanced the foe index to the second team member.
- [x] **Coverage.** Smoke asserts all three classes occur across the 36 trainers, the three frame
      strings are distinct, a trainer's creature is owner-labelled, and the label follows a switch.

Not hand-tested: a Pilgrim battle, an Ace battle, and the rematch path skipping the class frame. The
browser switch was forced through the store rather than played out move by move.

## Help battle maths (v0.21.0)

Run against the cloud-browser dev preview at 1440×900, using the real menu:

- [x] **Full matrix.** Help shows eight attack rows and eight defender columns. Verdant→Tide and
      Verdant→Gloom are `2×`; Ember→Verdant is `2×`; the rest of the sampled cells matched `typeMult`.
- [x] **Readable values.** Cells use `2×`, `½×` and `·` text rather than colour alone. The first header
      column reads `Atk ↓`; the explanatory line says defender runs across the top and dual types
      multiply.
- [x] **Layout.** The table's headers separated cleanly after the header font was reduced to 14 px and
      column rules were added; the whole grid and `2× super effective · ½× resisted · dot (·) neutral`
      key fit at this viewport with vertical scrolling.
- [x] **Run rule.** Help states the wild 80% chance, that a failed attempt costs the turn, and that
      trainer battles cannot be run from.

Not tested: a phone-width viewport, browser zoom, or a screen reader's read order for the table. This
was a scripted manual session; the first-session path now has an automated Playwright smoke test
(`npm run test:browser`), but the Help table itself is not automated.

## Move replacement (v0.20.0)

Run against the cloud-browser dev preview at 1440×900 with a level-26 Sunbloom injected through the
real store:

- [x] **Stored set.** The creature held four moves (`Spore Cloud`, `Vine Snap`, `Mend`, `Root Quake`)
      in `moves`, with matching PP, instead of deriving a set from level.
- [x] **Full-set dialog.** Queuing a fifth move opened a dialog with four `Forget … (type)` buttons and
      a fifth `Keep … unlearned` button. The first line read
      `Sunbloom wants to learn Sprout Tap.` and the full-set explanation came after two advances.
- [x] **Replacement.** Clicking `Forget Spore Cloud` changed the stored set to
      `sprout_tap, vine_snap, mend, root_quake` and toasted
      `Sunbloom forgot Spore Cloud and learned Sprout Tap.` The pending queue was cleared.
- [x] **Reload.** A pending `spore_cloud` was written into the autosave, the page was reloaded, and
      Continue reopened the same choice in the world. Choosing `Keep Spore Cloud unlearned` cleared
      `pendingMoves` and left the four moves unchanged.
- [x] **Smoke coverage.** 453 checks now include an explicit initial set, queued overflow instead of a
      silent drop, old-save set normalisation, a five-choice dialog resolved through `chooseDialog`,
      evolution preserving old moves and offering its new body's moves, and no silent evolution drops.

Not hand-tested: the dialog arriving from a natural battle level-up, the post-evolution prompt, and
the credits-delay path where a final-battle move choice waits for the credits to close.

## Wild-battle Mercy (v0.19.0)

Run against the cloud-browser dev preview at 1440×900, with a party and zone injected through the
real store so the battle could be reached without walking a route:

- [x] **Panel and teaching line.** A wild Pebblit battle opened with the one-time line explaining
      Soothe and Spare; the Mercy button opened a panel reading `0/3 calm` with Soothe, Spare and Run.
- [x] **Calm meter.** Three Soothe clicks moved the pips to 1, 2 and 3; the foe used Pebble Toss on
      the wary turns and the party lost 6 HP, so the action is not free. At 3/3 the copy changed to
      `Pebblit has lowered its guard`, the pips turned gold and Spare became the primary button.
- [x] **Spare result.** Spare produced the `SPARED` result card (`Wild Pebblit was left in peace.` /
      `No one was hurt.`), paid the first-spare survey note (₽18 at level 4), and set the run's
      `mercySpared` flag.
- [x] **Failed Spare.** At 0/3 calm, Spare logged `Finlet is not ready to leave yet.`, let the foe
      answer with Ripple Slap, and returned to `choose` with no fake result card.
- [x] **Smoke coverage.** The 445-check suite now asserts a wild battle reaches `choose`, each Soothe
      adds calm, three Soothes make `canSpare()` true, Spare ends with `result === 'spared'`, and the
      result returns to the world.

Not hand-tested: Mercy in a trainer battle, repeat-spare currency suppression through the UI, and
the first-spare flag surviving a reload. The UI pass used a level-12 party injected into the dev
preview, not a normal route encounter. (Move replacement from v0.20.0 is tested in its own section
above; the older v0.14 note about no choice is historical.)

## Remappable controls (v0.18.0)

Run against the cloud-browser dev preview at 1440×900, using real browser key presses:

- [x] **Conflict refusal**: with Move up listening, pressing M showed `M is already used by Menu.`
      and left `up` at `ArrowUp + KeyW`. Pressing 1 showed
      `1 is reserved for dialog and battle choices.` and also left the binding untouched.
- [x] **All five categories**: bound Move up→K, Confirm→F, Cancel→G, Menu→H and Run→J through
      Settings → Controls; each row updated and the full binding object was written to localStorage.
- [x] **Movement**: from (8,12), ArrowUp no longer moved; K moved up one tile. Holding K for 600 ms
      walked four tiles; holding J+K for 600 ms ran six tiles.
- [x] **Menu and cancel**: H opened the journal, old M did not close it, and G closed it. G also
      advanced a dialog opened with F (two lines, then closed).
- [x] **Persistence**: after a full page reload the custom bindings were still in
      `wildsign-prefs-v1`; loading the autosave again, K moved, H opened the journal and G closed it.
- [x] **Reset defaults**: Reset defaults restored every original alias in the UI and storage. H and K
      then did nothing, while M opened the journal, Escape closed it and ArrowUp moved.
- [x] **Battle panel**: with Cancel remapped to G, opening Fight and pressing G closed the moves
      panel; the BattleView handler reads the same active bindings.
- [x] **Input isolation**: no game action fired while Settings was capturing, and no console errors
      appeared during the pass.

Not tested: Firefox or Safari, browser-reserved keys (for example F11), remapping while a direction
is physically held, touch buttons, and screen-reader announcements for the capture state.

## Save slots and migration (v0.17.0)

Run against the dev-server preview at 1440×900, with the browser carrying a v0.16 single save:

- [x] **Legacy migration on load**: after the reload only `wildsign-save-v2:auto` remained; the old
      `wildsign-save-v1` key was gone and the title offered Continue and Load a run.
- [x] **Title picker**: Autosave showed trainer, 0m playtime, Alder Hollow, 0/8 sigils and 1 caught.
      Slots 1–3 showed Empty and were disabled.
- [x] **Manual save**: Settings → Save file → Slot 1 wrote a snapshot, showed `Saved to Slot 1.`, and
      replaced the row with Wren, playtime and sigils. The autosave key did not change at that click.
- [x] **Overwrite guard**: pressing Overwrite on Slot 1 showed `Replace Slot 1? Its checkpoint cannot
      be recovered.` and did not touch the stored `savedAt` until Replace was pressed.
- [x] **Slot switching**: with autosave at 2,222₽, Slot 1 at 500₽ and Slot 2 at 2,222₽, loading Slot 1
      from the title picker restored 500₽, mirrored 500₽ into the autosave, and left Slot 2 at 2,222₽.
- [x] **New Game guard and flow**: with an autosave present, New Game showed `Start over?`, named
      the autosave, and said Slots 1–3 were untouched. Start new opened the creator; Begin created a
      fresh 500₽ autosave, while Slot 2 stayed at 2,222₽ and Slot 3 stayed empty.
- [x] **Smoke coverage**: 429 checks now include immediate autosave on new game, manual-vs-autosave
      isolation, loading a manual slot, slot summaries, hasSave targeting, export/import across the
      slot layer, and migration of a v1 save with its settings block removed.

Not tested: storage-quota failure, two tabs autosaving at once, and slot deletion (there is no UI).

## Movement and frame-rate pass (v0.16.1)

Run in the cloud browser at the dev-server preview, 1440×900 stage, software rendering:

- [x] **Facing**: standing right computes `transform: none`; standing left computes
      `matrix(-1, 0, 0, 1, 0, 0)`. This is the opposite of the broken build.
- [x] **Held movement**: one ArrowRight keydown and no repeats moved four tiles in 630 ms (≈190 ms
      per step), and the walk frame alternated `-64px` / `-128px` on consecutive steps. With Shift
      held the same input moved five tiles in 560 ms (≈112 ms per step) and cleared the running
      class on keyup.
- [x] **Walk cycle**: the step holds through the 180 ms tile transition and returns to idle only
      after the next step is genuinely late.
- [x] **Frame rate**: Alder Hollow measured ~11 FPS idle before the perf pass and **60 FPS idle /
      55 FPS while walking** afterwards. Raw `requestAnimationFrame` sampling agreed with the HUD.
- [x] **FPS toggle**: Settings → Picture → Hide removed the meter and saved `showFps: false`; Show FPS
      re-added it and saved `true`. The choice survived a reload.
- [x] **Visual intact**: a screenshot of the baked Alder Hollow map showed objects, NPCs and the
      player aligned; the HUD read 51 FPS during screenshot capture overhead. Rook's Workshop was
      also checked and read 60 FPS, so the baked path covers interiors as well as towns.
- [x] **Weather**: the overlay still tints/particles every mood, but no longer animates (D23).

Not tested: a physical low-end Android/Tauri device, a sustained pan across a whole route, frame
timing with a 96-card box, or whether the static weather reads as intended in motion to a human.
The FPS reading is a browser frame sample, not a GPU profile.

## Two-zone WorldView profiling (v0.18.0)

Run against the dev preview in the cloud browser at 1440×900 CSS pixels and device scale factor
1. The stage scale was 1.0625 and the browser held 60 fps idle. The only outdoor view that holds
two zones at once is the Slagmoor Road ↔ Slagmoor seam at x=15. The run started at Slagmoor Road
(15,3), held ArrowUp for 1.7 s, and ended at Slagmoor (15,14); the camera moved from y=-26 to
y=-33 and both `.map.world` layers stayed mounted throughout. Both baked zone images and both
overlay lists were warmed before timing. Deltas came from `requestAnimationFrame`, with
`longtask` and `long-animation-frame` observers alongside.

| variant | runs | frames | median | p95 | mean | frames >33 ms |
| --- | --- | --- | --- | --- | --- | --- |
| existing baked map + cached overlays | 3 | 80–83 | 16.7 ms | 33.4 ms | 23.5–24.2 ms | 33–35 |
| existing, fresh tab | 1 | 63 | 33.3 ms | 50.0 ms | 30.4 ms | 34 |
| overlay-list `React.memo` | 3 | 57–65 | 16.8–33.3 ms | 50.0–83.3 ms | 29.7–33.3 ms | 27–36 |
| full tile-layer `React.memo` | 1 idle | 14 / 1.2 s | 66.7 ms | 199.9 ms | 80.9 ms | — |

- Two-zone idle held 60 fps (mean 16.7 ms, p95 16.7 ms, no frame over 33 ms). A one-zone Alder
  Hollow pan measured mean 20.6 ms, p95 33.4 ms and 16/68 frames over 33 ms, so the transition
  itself already loses frames without a second zone.
- The first baseline tab and the later fresh tab differ by about 7 ms/frame. The memo runs are
  only comparable with the fresh baseline in the same session, where they were no faster and
  their p95 was worse.
- No `longtask` entries occurred; the few long-animation-frame entries attributed 0–8.3 ms to
  scripts. React reconciliation is not the limiting path; painting and compositing the two
  large animated maps is.
- The full tile-layer boundary (background and overlays in a memoized child) cut fresh idle to
  about 12 fps, so it was reverted immediately. The overlay-only memo left frame timing unchanged
  to worse and was also reverted.

Conclusion: `zoneMapImage` and `TILE_OVERLAYS` already perform the useful tile-layer memoization;
another React memo boundary does not measurably help. No source change was kept.

## Full completionist playtest (v0.8.0)

`npm run play:full` drives the shipping store through everything the game offers, in one run:

- [x] Title → creator → starter → rival → sigil → moor → keepers → Wildsign → foundry → the
      counting room, then walks the whole way home again.
- [x] **Blackout**: loses to Carver on purpose with one creature and five in the box, then
      asserts the party is mended, the purse is docked and the player is back in Alder Hollow.
- [x] **Shop**: buys one of every kind on Seppa's stall and checks money and bag move.
- [x] **Box**: catches past a full party, checks the overflow lands in the box, that withdraw is
      refused at 6/6, that a party member can be boxed, and that a boxed creature can be taken
      back.
- [x] **Every trainer**: all five (Mira, Tam, Carver, Coyle, Serle) beaten; flags asserted.
- [x] **Every wild species**: caught in its zone from the real encounter tables.
- [x] **Dex closure**: every non-legendary species is caught or is the evolution of something
      caught. The run ends with 103 species caught and all 151 obtainable.

Last run: 0 failures, ~970+ battles, ~2.5 minutes. Log kept as `/tmp/full4.log` for that run only;
rerun the npm script to reproduce (seeded, so it is deterministic).

## Settings screen (v0.7.3)

Clicked through against the dev server at 1440×900:

- [x] Pause menu → Settings renders Picture, Sound, Text and Motion with no scrollbar (542/542).
- [x] Title screen → Settings renders Picture and Sound with no scrollbar (455/455).
- [x] `1×` sets the stage to 1280 px; `Whole pixels` gives 1280 at this window size.
- [x] `Instant` sets `textSpeed` 3; `Reduced` adds `frame reduced`; `Smooth` switches
      `image-rendering` to `auto`.
- [x] Music off writes `wildsign-prefs-v1` and survives a reload (stage size does too).

Not tested: audible output (headless), the Fullscreen button (the browser refuses it without a
real display), and the frame-sync row, which is a readout rather than a control.

## Map authoring invariants (in `npm test`)

The five tile characters are small enough to misuse silently, so the suite checks the maps
rather than trusting a read-through:

- every character drawn from `zone.tiles` is in the authored vocabulary;
- every ledge has a walkable, object-free landing directly below;
- every fence post touches a fence or a fence corner;
- every step touches a door, another step, a bridge or a ledge;
- every walkable tile is reachable from `START_POS`, with ledges crossed only downward and
  warps followed. Ledge tiles themselves are exempt: you hop over them, never stand on them.

This replaced the one-off `scripts/audit.ts`, which found the Millrace tree-line hole at (22,7).

## Full playthrough (the important one)

`npm run play` drives the real `Game` in node with seeded `Math.random`, a fast battle queue and
a BFS walker over the same tile/collision/door rules the browser uses. It is not a mock: every
battle, catch and gate is the shipping code. The last run asserted, in order:

- [x] Title \u2192 character creator \u2192 Alder Hollow.
- [x] Rook's three-way choice; starter joins with its tuned device.
- [x] Caught wild creatures in the Millrace grass until the party had five.
- [x] Beat Juno (level 7 counter-pick) \u2014 took a real loss on an earlier attempt and a retrain.
- [x] Hollow Sigil from Rook; the moor seam opens with it and refuses without it.
- [x] Beat Carver on the switchbacks.
- [x] Caught **Hush** at the summit with the tuned device, using the Warden Seal.
- [x] Slagmoor reached, shop used, devices bought.
- [x] Cairn found; **Sunder** caught; **Wander** caught at the Ashgate after beating Serle.
- [x] Fusion at the Cairn: `wildsignMade`.
- [x] Ashgate lifts for the Wildsign; Foundry Yard; Coyle beaten; `sigilFoundry`; 2/8 sigils.
- [x] Counting Room reached, Cassiel's choice taken (`endingChapterOne`), walked back out.

Run it after any change to zones, gates, battles or the economy. A failure names the tile and
the last blocked line, so it is usually a one-line fix.

## Scripted browser checks (Playwright against the dev server)

- [x] Alder Hollow ↔ Millrace: four single steps, camera moves 64px per step, both zones
      drawn, no wipe.
- [x] Millrace ↔ Slagmoor Road: vertical seam, camera 256 → 320 → 384 px, no snap.
- [x] Slagmoor ↔ Cairn Hollow, Slagmoor ↔ Ashgate: continuous.
- [x] Rook's Workshop: still fades (`.zone-wipe` present) and centres.
- [x] Moor gate locked without `sigilHollow` (dialog shown, zone unchanged).
- [x] Moor gate open with `sigilHollow` (zone becomes `slagmoor_road`).
- [x] Cairn: first talk sets `foundCairn`, second explains the missing keepers.
- [x] Keeper encounter: dialogue → battle screen "Wild Sunder Lv 14".
- [x] Battle faint: "Wild Mossip fainted!" resolves to a win with an empty console.
- [x] Journal renders 8 aims, identical text to before the data refactor.
- [x] Ledge: down hops over it, up is refused.

## Verified this iteration

- [x] Fusion: `debugGrant('Sunder'|'Hush'|'Wander')` → `canFuseNow()` true → talking to the
      Cairn replaces all three with the Wildsign, sets `wildsignMade`, caught count rises.
- [x] Slagmoor doors: (4,4) → Brann's House with a fade, (6,6) → back to Slagmoor, (13,4) →
      Quarry Office.
- [x] Brann heals inside his house (dialog + `healParty`).

## Verified this iteration

- [x] Options tab renders with six tabs on one row at 1280×720 (screenshot `shots/options.png`).
- [x] Instant text speed: `say()` → `.dialog-text` shows the whole line on the next frame.
- [x] Reduced motion: `.frame` gains `reduced` after a toggle and loses it on toggle back.
- [x] Legacy saves with no `settings` block load with the defaults (asserted in `npm test`).

## Verified this iteration

- [x] Mood and weather render per zone: `.mood` + `.weather.motes|rain|ash` present in Alder
      Hollow, Slagmoor Road, Slagmoor and Cairn Hollow; computed styles show the gradient
      layers and running animation.
- [x] Weather is deliberately light — rain at 0.22 alpha reads as drizzle at 1:1
      (`shots/mood-moor-road.png`).
- [x] Display scaling: a 1366×768 window renders at 0.9375 and fills the screen
      (`shots/laptop-1366.png`), pixels still crisp.
- [x] Music module: theme switching and stop-on-null asserted in `npm test` (no AudioContext
      in node, so the notes themselves are not audio-tested).

## Verified this iteration

- [x] Ashgate refuses without `wildsignMade` (dialog, zone unchanged) and opens with it
      (warp lands in `foundry_yard`).
- [x] Foundry-warden Coyle: full battle won, `beat_coyle` and `sigilFoundry` set, ₽900 paid,
      summary includes the sigil lines, `sigilCount()` returns 2.
- [x] Camera coverage: nine positions including every map edge of the foundry, the ashgate
      north/south edges, cairn and millrace corners — the map fills the viewport at all of them.
- [x] Damage popup appears with the right number (`−9`, `−2`) on a hit.
- [x] Grass rustle element appears with the player's tile coordinates when stepping into grass.

## Verified this iteration

- [x] Map tab renders a 540×480 schematic with seven zone labels, the current zone outlined and
      the player dot on it (screenshot `shots/map.png`).

## Battle juice (v0.7.1, asserted in the browser against the DOM)

- [x] One exchange where both sides lose HP: `.battle-foe.struck` **and** `.battle-player.struck`
      are present, and two `.dmg-pop` nodes read `−9` and `−7`.
- [x] Damage to the player only: one pop, player struck, foe not.
- [x] A heal: `+N` with `.dmg-pop.heal`, and **no** `struck` on either side.
- [x] A different foe uid at lower HP: no pop at all (the phantom-hit case).
- [x] Sprite count stays at one per side across a full pop cycle (the keyed-remount leak).
- [x] `.battle-screen` still runs `battle-in` after deleting the overridden duplicate rule.
- [x] Screenshot mid-flash: `shots/hit-flash.png`.

## Not yet tested (do not claim these work)

- [ ] The soundtrack by ear: correct pitches, tempo and whether it is pleasant. Only the
      state machine is tested.


- [ ] Catching a Keeper through the *UI* (the bot calls the same store methods the buttons do,
      but nobody has clicked Bag \u2192 device \u2192 target in the browser since the catch-rate change).
- [ ] Cassiel's sell branch (the bot only takes "keep"): money, Wildsign removal, re-visit text.
- [ ] The counting-room cache and ledger lines via the UI.
- [ ] Evolution triggering in a real battle after a level-up.
- [ ] Shop purchase flow through the UI.
- [ ] Save/load across a page reload mid-battle.
- [ ] Triggering the battle-control hint toast on a first-ever battle.
- [ ] Long-session performance and memory.
- [ ] Any Android / desktop build.

## How to reproduce the automated checks

The browser scripts live in the chat history only; to re-run, start `npm run dev`, open the
preview, and drive the game with `localStorage` save patching (`wildsign-save-v2:auto`, fields
`zone`, `x`, `y`, `dir`, `flags`) plus synthetic `keydown` events for the arrow keys, ` ` for
A, `x` for B, `1`-`4` for battle moves, `m` for the journal.

## v0.9.0 — battle speed and field guide

Checked by hand in the browser at 1440×900 (`.title-screen` → new game → guide tab):

- [x] The guide lists **151** cards on a fresh save, **145** of them numbered `???` slots, not
      a blank page.
- [x] Patching `seen` and `caught` for species 1, 2, 3, 7, 33, 34 renders their art, type chips
      and, for caught entries, habitat from the zone tables: `Millrace Path · Slagmoor Road`,
      and evolution: `→ Thistlevine at 16`.
- [x] The All / Caught / Missing buttons show live counts (151 / 4 / 147) and the Caught filter
      narrows the grid to exactly those 4 cards.
- [x] Battle speed buttons exist in Settings (Normal / Fast / Instant) and write
      `battleSpeed` to `wildsign-prefs-v1`; the flush interval reads it on every battle.

Not yet checked by hand: the Instant setting in a real 20-battle stretch (the interval is
proven by construction, and `npm run play` exercises the queue but not the wall-clock feel).

## v0.9.1 — save export and import

- [x] Store round-trip: export at ₽1234, mutate to ₽1, import → ₽1234.
- [x] Refusal: `WILDSIGN1:not-base64` and `hello` both return false, toast, and leave the run
      at its current money.
- [x] UI path: Settings → Save file renders; *Download run* fires a browser download; loading
      the downloaded 342-byte file through the real file input restores ₽777 over ₽5, closes
      the menu and toasts. (The Playwright sandbox could not copy the downloaded artifact out
      of its temp directory, so the file used was the exported text written verbatim to disk.)
- [ ] Loading a save from a much older build (only v1 exists, so nothing to test yet).
- [ ] Download behaviour in Firefox and Safari (only Chromium is available here).

## v0.10.0 — trainer density, rematches, dropped moves

- [x] `npm test`: ten trainers exist; Millrace Path and Slagmoor Road carry two each; no trainer
  stands on a warp, another object, or a non-walkable tile; a creature levelled past four moves
  reports `droppedMoves`.
- [x] Browser: Wat (12,3) and Pell (10,13) are in Millrace Path with teams of levels 5–6.
- [x] Browser: with `wildsignMade` and `beat_mira` set, talking to Mira shows
  “Ask for a rematch / Leave them be”; choosing rematch starts a battle with both foes at level
  11 (base 5 + 6) and a purse of ₽480 (300 × 1.6).
- [x] `npm run play` completes; `npm run play:full` completes (exit 0).
- [ ] Rematch through the real dialog clicks (the store call was driven directly; the choice
  buttons share that path but were not clicked this time).
- [ ] A full hand-played route with the new trainers to judge their pacing and difficulty.

## v0.10.1 — guide bounty and milestones

- [x] Browser: first catch (level 5 Creepcap, `caught` cleared) paid ₽70, log line
      “New guide entry: #022 Creepcap. The survey pays ₽70.”
- [x] Browser: re-catching Spriglet, already registered, paid ₽0 and wrote no bounty line.
- [x] Browser: starting from 24 entries, the next catch reached 25 and paid ₽70 + ₽600, with
      `dex_milestone_25` set.
- [x] `tsc` clean, 267 smoke checks, build 300.3 kB.
- [ ] The 50/100/151 milestones (same code path, only 25 was exercised).

## v0.12.0 — eight towns, start to finish

- [x] `npm run play` on the committed build: starter → Juno → Hollow sigil → moor → Keepers →
      fusion → Ashgate → Foundry sigil → counting room → **north road → five Warden towns →
      Vesper Keep → Provost**, exit 0, `sigils 8 / 8`.
- [x] Each of the five northern towns, inside that run: the shop opens with **18 kinds** and its
      mender restores a deliberately damaged creature to full HP (real assertions, not a pass).
- [x] Browser, towns 1 and 2: Alder Hollow's Harlow opens 18 kinds and Mender Ilse heals a
      damaged party; Slagmoor's Seppa opens 18 kinds and Mender Brann heals.
- [x] Browser: Bellwether renders with eight interactables (sign, shop, mender, three NPCs,
      Warden, hidden cache) and two warps, the north one gated on `sigilBell`.
- [x] Browser: Vesper Keep shows the keep gate behind the Provost; its shop, mender, three NPCs,
      boss and cache are all present.
- [x] `npm test` 368 checks, including flood-fill reachability of every new town and item ids.
- [ ] `npm run play:full` after the expansion: it now has 17 zones and six more trainers to fight
      and catch through, which exceeds the 5-minute command limit here. It passed at v0.8.0.
- [ ] A hand-played pass of the new towns for pacing and visual density.

## v0.12.1 — battle speed, guide and save review

- [x] `npx tsc --noEmit` clean; `npm test` 368 checks; `npm run build` clean.
- [x] `npm run play` after the turn-loop refactor: 36 checks, no failures, `sigils 8 / 8`.
- [x] Browser: a `.wsave` exports as `WILDSIGN1:{...}` plain JSON and re-imports; a hand-made
      base64 file from the v0.9 format also imports; garbage is refused.
- [x] Browser: with four legendary ids pushed into `caught`, the guide reports 1 caught of 151
      (not 5), and seen likewise.
- [x] Browser, Instant speed: a wild battle's two intro lines and a four-line turn land in the
      same call with `queue 0` and no timer; Normal/Fast pacing is exercised by `npm run play`.
- [x] Visual check of the new always-visible **Battles** card at 1440x900 (screenshot `shots/settings-battles.png`).

## v0.13.0 — trainers and the rematch ladder

- [x] `npm test` 381 checks: 26 trainers, unique ids, every route has at least two, tier clamp.
- [x] `npm run play`: Ost fought, then two rematches; `game.rematchTier('pilgrim_ost') === 2`;
      full run still 8/8 sigils, exit 0.
- [x] `npx tsc --noEmit` clean; `npm run build` clean.
- [ ] Hand-played feel of the 10 new trainer placements (walking past them, not only standing).

## v0.13.1 — weather boosts

- [x] `npm test` 387 checks, including the weather mapping and a fixed-RNG damage comparison
      (rain raises a matching hit by 1.5× and marks it boosted).
- [x] Browser: Gulpip on rain-soaked Slagmoor Road used Ripple Slap; the wild Zaplet took 29 and
      the log read `The rain boosts Tide moves!`.
- [x] `npx tsc --noEmit` clean; `npm run build` clean.
- [x] `npm run play` complete, 8/8 sigils, exit 0.
- [ ] A hand-played check that the boost feels fair across all three skies.

## v0.14.0 — a second pair on every route

- [x] `npm test` 397 checks: 36 trainers, unique trainer ids, every route carries at least four.
- [x] `npm run play` complete in 5 s, 8/8 sigils, exit 0.
- [x] `npm run play:trainers` complete in 7 s: full campaign then every trainer,
      `beat every trainer (36)`, exit 0.
- [x] `npm run play:full` complete in 74 s: every trainer plus every wild species.
- [x] `npx tsc --noEmit` clean; `npm run build` clean.
- [ ] Hand-played walk past the ten new trainers (the bot proves reachability and fights only).

## v0.14.1 — moves that fall out are named

- [x] `npm test` 400 checks, including `evolution reports every move it forgot` and
      `evolution keeps four moves`.
- [x] Browser battle: forced a Lv. 25 Spriglet one win from Lv. 26 (Finlet, Millrace Path).
      The win panel read `Spriglet grew to Lv. 26!`, `Spriglet learned Root Quake.`,
      `Spriglet forgot Sprout Tap.`
- [x] Browser evolution: Thistlevine at Lv. 40 evolved into Briarwold; the dialog read
      `It learned Rock Slam.`, `It learned Quarry Crush.`,
      `It forgot Vine Snap and Mend in the change.`
- [x] `npx tsc --noEmit` clean; `npm run build` clean.
- [ ] No forget/replace choice yet; the newest four level moves still win. Not hand-played.

## v0.14.2 — weather visible in battle

- [x] `npm test` 406 checks: every sky favours two types, each of those types gains damage under
      that sky, and rain-vs-dry remains a 1.5× gap.
- [x] Browser, Millrace Path (motes): badge read `Motes · Verdant / Gloom ×1.5`; opening log read
      `Motes are drifting. Verdant and Gloom moves hit 1.5× harder here.`; the move panel marked
      both Verdant damaging moves `×1.5 boosted`.
- [x] Browser, Slagmoor Road (rain) and Foundry Yard (ash): matching badges, overlays and opening
      lines for `Tide / Frost` and `Ember / Stone`.
- [x] Browser, motes battle: a Verdant hit logged `The motes boosts Verdant moves (1.5×)!`.
- [x] `npm run play`: complete, 8/8 sigils. `npm run play:trainers`: complete,
      `beat every trainer (36)`.
- [x] `npx tsc --noEmit` and `npm run build` clean.
- [ ] Ash and rain damage numbers not separately browser-inspected (formula path is shared with
      motes and covered by smoke checks). Balance is bot-level, not hand-played.

## v0.15.0 — box sort and release

- [x] `npm run play:full` (79 s): complete, `the box holds the overflow` and
      `a boxed creature can be released` both pass. Keeper refusal was checked separately in the
      browser.
- [x] Browser, four-card box: `Level` ordered Sunder 20 / Spriglet 12 / Pebblit 7 / Gulpip 5;
      `A–Z` ordered Gulpip / Pebblit / Spriglet / Sunder; Dex order checked at default.
- [x] Browser release: armed `Release Pebblit? This cannot be undone.`, confirmed, box went 4 → 3,
      toast read `Pebblit was released.`
- [x] Browser keeper: Sunder's Release button was disabled.
- [x] Browser, seeded 96-card box: all 96 cards rendered, menu body scrolled to 5044 px, Level and
      Dex sorting both worked.
- [x] `npm test` 406 checks; `npx tsc --noEmit` and `npm run build` clean.
- [ ] No bulk "release all duplicates" action; release is one card at a time. Sort is only in the
      box, not the party list. Not hand-played.

## v0.16.0 — credits and documentation recovery

- [x] `npm test` 406 checks; `npx tsc --noEmit` clean.
- [x] `npm run play` completes; the run log shows `the chapter-two credits are marked seen` and
      `all eight sigils`.
- [x] Browser: forced the Provost win/`endBattle()` path; the credits overlay opened with trainer,
      playtime, sigils, guide, lead and Wildsign stats. **Return to the valley** closed it and set
      `creditsOpen` false.
- [x] Browser: title footer reads “Eight sigils, three keepers, and a road north”.
- [x] Documentation audit: GOAL, ROADMAP, PROGRESS, TODO, KNOWN_ISSUES, README, NEEDS_USER and
      DECISIONS now describe the current build; stale “two sigils”, “258 checks” and “economy has no
      income” claims removed.
- [x] Browser: journal shows **View credits** after `creditsSeen`; clicking it opens the credits, and
      closing returns to the game.
- [x] Browser: Help type lines now read e.g. `beats Tide and Gloom · weak to Ember and Gale`.
- [x] `npm run build` clean.
- [ ] Credits layout not checked at every window scale; only the current 1280×720 stage.
- [x] Old completed save migration: a save with `sigilKeep` and no `creditsSeen` was written and
      continued; the credits opened and set `creditsSeen`.
- [ ] Not hand-played; no fresh human campaign.

## Motion and pose evidence (v0.67.0)

Three tools, because motion fails in three different ways.

### `npm run art:motion` — every shipped frame, both gates

`scripts/motion-audit.ts` renders 155 species × 5 moods × 8 frames (6,200 grids) and asks two questions.

1. **Do two species collide in silhouette in the same mood and frame?** Masks are normalised to 24×24 over
   their own bounding box (the same measure as the duplicate audit) and compared pairwise *within* a mood
   and frame, because the idle clock is shared and two creatures at the same frame are on screen together.
   Gate: 0 pairs at or above 0.90.
2. **Does a pose separate ink the drawing held together?** A frame fails when it has more four-connected
   masses than the creature's own idle loop *and* its main mass holds less of the ink than any idle frame
   (a 2 % margin). The first condition alone counts authored floating decorations — song notes, spores,
   motes — which touch and part as the body breathes; masses under 8 px are ignored for the same reason.
   Gate: 0 frames separated by animation.

It also prints, per plan, the median pixels of silhouette changed against the neutral pose, so "it moves"
is a number: blob idle 469, quad 357–490, biped 357, serpent 347, avian 603, insect 440, faint 1,082–1,622.

### `npm run art:pose <group>` — the same species across the moods

`scripts/pose-sheet.ts` lays out seven columns (idle f0, idle f4, walk f2, walk f6, attack, hurt, faint) per
row at 6×–10×. Groups: `quad`, `biped`, `blob`, `serpent`, `avian`, `insect`, `plants`, `look`, `arachnid`
(mantis + spider + crabs), `evo` (crowned, antlered, crested and spiked final forms). Used this pass at 6×
for every plan and 10× for the evolved ornaments, naming species: Briarwold's antlers, Elderfrond's crest,
Marshwake's dorsal spikes, Bedrockon's crown, Pyrelord's crest fan, Timberlord's boughs, Stalkthorn's horns,
Shellclaw's stalk eyes and big claw — all in the same place on the same surface in all seven frames.

### `scripts/art-shots.mjs` — what the game shows

1× frames of the real build: a roamer on screen in **Millrace Path** using the walk pose, a battle driven
through the shipped UI (FIGHT → move → STRIKE) captured mid-resolve so the player's attack lunge is in the
frame, and the hurt frame after the damage lands. 2× battle captures per plan: `quad-hoof`, `quad-claw`,
`quad-sway`, `quad-sprint`, `biped-sack`, `biped-plate`, `biped-stone`, `blob`, `serpent`, `avian`.

A frame that has only been rendered is not a frame that has been looked at: every sheet above was opened,
and the claims in CHANGELOG 0.67.0 are limited to what was seen at the stated zoom.

## Coil rebuild and hit-pose evidence (v0.68.0)

### What was rebuilt, and what was looked at before it was accepted

The coil body was rebuilt four times in this pass. Each one was rendered and opened, and each was thrown
away for a reason that is in the images rather than in a number:

| construction | what it looked like at 10×–14× | kept? |
| --- | --- | --- |
| per-stage stacked loops (v0.67.0) | a three-tier pagoda with fins | no |
| inward spiral, solid disc, no hole | a beanbag with a head on it | no |
| flat spiral with radial gaps and a wander to radius 0 | a scribbled pancake with an ink knot in the middle | no |
| rising helix, far pass thinned to a highlight | a ring with a dark bar across the hole — a mouth | no |
| rising helix, far pass removed | arcs floating over inked holes | no |
| solid disc with a spiral seam scored through it | a snail shell | no |
| **single open loop + neck crossing it** (`serpentBase` now) | a coiled cobra: hole, crossing neck, hood, tail free | **yes** |

The before/after pair is `docs/screenshots/pose-serpent-before-x10.png` and
`docs/screenshots/pose-serpent-x8.png`; the evolved-ornament strip at 12× is
`docs/screenshots/coil-poses-x12.png` (Coilfang and Coilit, idle · walk f2 · walk f6 · attack · hurt ·
faint).

### The numbers, from the tools rather than from the sheets

- `npm run art:motion`: 155 species × 5 moods × 8 frames = **6,200 frames**, **0** silhouette collisions at
  or above 0.90 (worst 0.897, Staticub vs Frostcub idle f0), **0** masses separated by animation.
- Motion per plan (pixels of silhouette changed against the neutral pose): hurt is now larger than attack on
  every plan — avian 603 → 919, biped 375 → 878, blob 475 → 681, insect 416 → 754, quad 576 → 923,
  serpent 566 → ~820 — which is the numeric form of "the hit lands as hard as the other three".
- Smoke: Coilfang's idle loop ground line reads **one row across eight frames** (it was four, which failed).

### In the game, at the stated zoom

| claim | file | zoom | what is visible |
| --- | --- | --- | --- |
| a coil roams the field | `creature-world-coil-1x.png` | 1× | Coilit, east of the player on Millrace Path: loop with an open hole, raised head |
| a coil in battle | `creature-battle-2x-serpent-hurt.png` | 2× | Coilfang on the right, loop and hooded head, mid-hit: the loop is skewed and the body dropped under the damage flash |
| a hit lands on a quadruped | `creature-battle-2x-quad-hurt.png` | 2× | Puddlet tipped back and dropped, unflashed — this is the pose itself, not the white hit flash |
| the hit reads on every plan | `docs/screenshots/hurt-pairs-x1.png` | 1× | 26 species across all six plans, idle and hurt side by side |

The white damage flash covers the recolour for its duration, so a capture taken during it proves the *state*
but not the pose; the Puddlet frame was taken after the flash and is the one that shows the pose. Both are
reported as what they are.

### What was not checked

- The coil's neck is still a thin stem at 12× on a stage-two adult; it reads at 2× and is the next polish,
  not a fix.
- Long-run battle feel (does the hit pose read *in motion* at 350 ms?) was not measured, only the still.
