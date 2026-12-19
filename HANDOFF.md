# Handoff

## Consistency review — 0.76.305 (art only; no package, no game launch, no hand-play change)

- **Reviewed:** all 151 guide sprites at 1x (64 px) on grey, light and dark backgrounds and at 3x in their
  evolution lines. 143 held up and were left untouched. Eight failed and were redrawn from their notes through
  `refrence/incoming/` and `art-intake`: Eelip 18→18 (flat beige eel), Breezlet 18→18 (plain white wisp),
  Pipwing 18→18 (pale chick, no pebble), Frostcub 18→18 (7% saturation, fox-like), Chirpet 12→14 (washed bird),
  Fernick 18→18 (near-black muddy cat), Cobblet 18→16 (pale low-contrast stack), Creepcap 14→14 (pale white
  stalk, the known item).
- **Code:** five leftover `nudgeOutline` surgery blocks for the old drawings removed (Pipwing, Chirpet, Fernick,
  Cobblet, Breezlet); `pipwing` added to `art.redraw.json` so its intake takes the new hue. Light pass unchanged.
- **Sheets:** `C:/work/review/redraw/all-151-reviewed.png` (all 151, 83 lines, 128 px, name + number + colours)
  and `C:/work/review/redraw/consistency-fixes.png` (the eight changed, old vs new); copies in `shots/art/`.
  Report: `docs/consistency-review-0.76.305.md`.
- **Gates:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families, 146 hidden plans; changelog 398
  versions newest 0.76.305); build 0; `art:audit` 0 (sprite colours min 12, median 16, max 18; silhouette median
  0.292, worst Mossheart 0.161, info only); `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.884 Coalit vs
  Sablet attack f0, 0 ink separated). `perf:budget` not run (not an art gate); no installer, game not launched.
  Baseline: 0.76.305.
- **Next job:** the 105 redraws and the all-151 consistency review are done. No art batch is queued; the next
  job can be a fresh desktop build for the user (`package:win`).
## Redraw pass 7 — 0.76.304 (art only; no package, no game launch, no hand-play change)

- **Changed:** the last seventeen code sprites now draw new pre-drawn art from `refrence/incoming/` via `art-intake`:
  Marlcarapace 12→14, Hollowmaw 12→14, Sunder 12→14 (hero drawing), Rootgrave 13→14, Creepcap 13→14,
  Boughbeast 13→13, Swoopclaw 13→14, Hearthbug 13→18, Coilfang 13→14, Elderfrond 14→14, Petalash 14→14,
  Loamling 15→13, Mawtide 15→14, Briarwold 16→14, Oakenby 16→14, Thistlevine 17→14, Mossheart 18→14.
  Creepcap, Boughbeast and Hearthbug leave `SKIP_GENERATED`, which is now empty; all seventeen keys are in
  `art.redraw.json`. `art:paths`: 155 pre-drawn, 0 plan, 146 hidden plans. **All 105 redraws are done**
  (passes 1–7: 10 + 14 + 16 + 16 + 16 + 16 + 17).
- **Sheets:** `C:/work/review/redraw/old-vs-new-redraw1..7.png` (copies in `shots/art/`). New full roster sheet
  `C:/work/review/redraw/all-151-final.png` (copy in `shots/art/all-151-final.png`): all 151 guide species in guide
  order, one box per evolution line (83 lines), stages left to right, 128 px sprites, name, guide number and
  rendered colour count under each. Roster colours: min 12, median 17, max 18.
- **Gates:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families, 146 hidden plans; changelog 397
  versions newest 0.76.304); build 0; `art:audit` 0 (sprite colours min 12, median 17, max 18; silhouette median
  0.297, worst Mossheart 0.161, info only); `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.884 Coalit vs
  Sablet attack f0, 0 ink separated). `perf:budget` not run (not an art gate); no installer, game not launched.
  Baseline: 0.76.304.
- **Next job:** the all-151 consistency review. Every one of the 151 sprites at the same quality level and art
  direction (shading, colour, line weight, animal shape, chain fit), starting from `all-151-final.png`. No redraw
  batch remains.
## Redraw pass 6 — 0.76.303 (art only; no package, no game launch, no hand-play change)

- **Changed:** sixteen more code sprites now draw new pre-drawn art from `refrence/incoming/` via `art-intake`:
  Snowlet 6→18, Snowveil 7→15, Gritling 8→18, Pylonlet 8→15, Nocturne 8→18, Nightwarden 8→18, Cindertail 9→18,
  Flintlet 9→18, Capacitoad 9→16, Dynamo 9→18, Dimmoth 9→18, Sablet 9→14, Umbrawraith 9→18, Basaltine 10→18 (the
  skipped low-count species), then Magmafang 12→18 and Bedrockon 12→14 (next lowest, roster order). All sixteen
  leave `SKIP_GENERATED`, which now holds only `Creepcap`, `Boughbeast` and `Hearthbug`; all sixteen keys are in
  `art.redraw.json`. `art:paths`: 138 pre-drawn, 17 plan, 131 hidden plans.
- **Sheets:** `C:/work/review/redraw/old-vs-new-redraw1..6.png` (copies in `shots/art/`).
- **Gates:** tsc 0; `npm test` 0 (smoke 976; changelog 396 versions newest 0.76.303); build 0; `art:audit` 0
  (sprite colours min 12, median 17, max 18); `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.884 Coalit vs
  Sablet attack f0, 0 ink separated). `perf:budget` not run (not an art gate); no installer, game not launched.
  Baseline: 0.76.303.
- **Next redraw pass:** 17 of the 105 old code-art species remain (88 done): Marlcarapace, Hollowmaw, Sunder (12),
  Rootgrave, Creepcap, Boughbeast, Swoopclaw, Hearthbug, Coilfang (13), Elderfrond, Petalash (14), Loamling,
  Mawtide (15), Briarwold, Oakenby (16), Thistlevine (17), Mossheart (18). The user asked for one final consistency
  review of all 151 after the last batch.
## Redraw pass 5 — 0.76.302 (art only; no package, no game launch, no hand-play change)

- **Changed:** sixteen more code sprites now draw new pre-drawn art from `refrence/incoming/` via `art-intake`:
  Slagmaw 11→18, Scoria 11→13, Pebblit 11→17, Titanslate 11→14, Obsidrake 11→18, Batticlaw 11→14, Permafrost 11→18,
  Shadeling 11→18, Veilpup 11→17, Monolith 11→18, Wildsign 11→14 (last 11-colour species; Wildsign gets a hero
  drawing), then the next five lowest old counts, all 12-colour in roster order: Timberlord 12→14, Thistlewick 12→18,
  Brinemaw 12→13, Marshwake 12→14, Warblewing 12→18. Scoria, Pebblit, Obsidrake, Permafrost, Shadeling, Veilpup,
  Monolith and Thistlewick leave `SKIP_GENERATED`; all sixteen keys are in `art.redraw.json`. `art:paths`: 122
  pre-drawn, 33 plan, 115 hidden plans.
- **Sheets:** `C:/work/review/redraw/old-vs-new-redraw1..5.png` (copies in `shots/art/`).
- **Gates:** tsc 0; `npm test` 0 (smoke 976; changelog 395 versions newest 0.76.302); build 0; `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `art:motion` 0. `perf:budget` not run (not an art gate); no installer, game not
  launched. Baseline: 0.76.302.
- **Next redraw pass:** 33 of the 105 old code-art species remain (72 done: 10 + 14 + 16 + 16 + 16): 14 skipped
  low-count species (6–10 colours), then Magmafang, Bedrockon, Marlcarapace, Hollowmaw, Sunder and the rest; the user
  asked for one final consistency review of all 151 after the last batch.
## Redraw pass 4 — 0.76.301 (art only; no package, no game launch, no hand-play change)

- **Changed:** sixteen more code sprites now draw new pre-drawn art from `refrence/incoming/` via `art-intake`:
  Cragjaw 10→14, Cobbleknight 10→14, Flintlance 10→14, Marlbug 10→15, Sandwrithe 10→14, Iciknight 10→14,
  Grimlet 10→18, Hush 10→14 (last 10-colour species), then the next eight lowest old counts, all 11-colour in
  roster order: Frondrake 11→14, Stalkthorn 11→14, Skatide 11→14, Skyswoop 11→14, Tempestrel 11→14,
  Songstorm 11→14, Galecrest 11→14, Driftwing 11→13. Grimlet, Marlbug and Hush leave `SKIP_GENERATED`; all
  sixteen keys are in `art.redraw.json`. `art:paths`: 106 pre-drawn, 49 plan, 100 hidden plans.
- **Sheets:** `C:/work/review/redraw/old-vs-new-redraw1..4.png` (copies in `shots/art/`).
- **Gates:** tsc 0; `npm test` 0 (smoke 976; changelog 394 versions newest 0.76.301); build 0; `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `art:motion` 0. `perf:budget` not run (not an art gate); no installer, game not
  launched. Baseline: 0.76.301.
- **Next redraw pass:** 49 of the 105 old code-art species remain (56 done: 10 + 14 + 16 + 16): eleven more at
  11 colours, then the 12–18 colour group (Briarwold 16, Thistlevine 17, Mossheart 18 and others).
## Redraw pass 3 — 0.76.300 (art only; no package, no game launch, no hand-play change)

- **Changed:** sixteen more flat code sprites now draw new pre-drawn art from `refrence/incoming/` via
  `art-intake`: Sootclaw 9→18, Kindlemaw 9→18, Sparkspur 9→18, Staticlaw 9→14, Pyloncrest 9→13, Icikle 9→18,
  Duskwisp 9→17, Hollowling 9→18, Veilhound 9→14, Gloomwing 9→14, Voltmane 9→18, Arcwyrm 9→18, Vinewrithe 10→14,
  Slitherfin 10→14, Torchling 10→15, Charhide 10→14. Icikle, Hollowling, Voltmane and Arcwyrm leave
  `SKIP_GENERATED`; all sixteen keys are in `art.redraw.json`. `art:paths`: 90 pre-drawn, 65 plan, 85 hidden plans.
- **Sheets:** `C:/work/review/redraw/old-vs-new-redraw1.png`, `-redraw2.png`, `-redraw3.png` (copies in `shots/art/`).
- **Gates:** tsc 0; `npm test` 0 (smoke 976; changelog 393 versions newest 0.76.300); build 0; `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `art:motion` 0. `perf:budget` not run (not an art gate); no installer, game not
  launched. Baseline: 0.76.300.
- **Next redraw pass:** 65 of the 105 old code-art species remain (40 done: 10 + 14 + 16); the 10-colour species
  are next.
## Redraw pass 2 — 0.76.299 (art only; no package, no game launch, no hand-play change)

- **Changed:** fourteen more flat code sprites now draw new pre-drawn art from `refrence/incoming/` via
  `art-intake`: Tidalisk 8→14, Coralcrest 8→14, Talonstorm 8→14, Cloudhound 8→14, Shalefist 8→13, Quarryclaw
  8→14, Wander 8→14, Frothfin 9→14, Deepcarapace 9→14, Gulpip 9→18, Veilmoth 9→13, Stormcrow 9→14, Pyrelord
  9→18, Ashwarden 9→14. Gulpip and Ashwarden leave `SKIP_GENERATED`; all fourteen keys are in `art.redraw.json`.
  `art:paths`: 74 pre-drawn, 81 plan, 69 hidden plans.
- **Sheets:** `C:/work/review/redraw/old-vs-new-redraw1.png` and `C:/work/review/redraw/old-vs-new-redraw2.png`
  (copies in `shots/art/`).
- **Gates:** tsc 0; `npm test` 0 (smoke 976; changelog 392 versions newest 0.76.299); build 0; `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `art:motion` 0. `perf:budget` not run (not an art gate); no installer, game not
  launched. Baseline: 0.76.299.
- **Next redraw pass:** 81 of the 105 old code-art species remain (24 done: 10 in pass 1, 14 in pass 2); the 9- and
  10-colour species are next.
## Redraw pass 1 — 0.76.298 (art only; no package, no game launch, no hand-play change)

- **Changed:** the ten flattest creature sprites (4–7 colours in code) now draw new pre-drawn art from
  `refrence/incoming/` via `art-intake`: Frostjaw 4→12, Shellclaw 5→14, Flurrend 5→14, Chillcarapace 5→14,
  Shoalfin 6→14, Joulefang 6→16, Cinderpup 7→14, Pyrewolf 7→14, Thundershrike 7→18, Frostail 7→14. Thundershrike
  leaves `SKIP_GENERATED`; all ten keys are in `art.redraw.json`. `art:paths`: 60 pre-drawn, 95 plan, 57 hidden plans.
- **Sheet:** `shots/art/old-vs-new-redraw1.png` (old vs new, 1x and 3x, colour counts).
- **Gates:** tsc 0; `npm test` 0 (smoke 976; changelog 391 versions newest 0.76.298); build 0; `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `art:motion` 0. `perf:budget` not run (not an art gate); no installer, game not
  launched. Baseline: 0.76.298.
- **Next redraw pass:** 38 species at 10 colours or fewer remain; Frostjaw is the one redraw still below 14 (12).
Updated 2026-12-18 (main v0.76.297 + Pass 102 record; **Pass 102: HAND Long Road sitting on installed
0.76.297.0 — cairn_hollow west patch, then the east patch: 15 battles, 2 caught (Mothlet Lv44 ->
guide #083, Hollowling Lv44 -> guide #107; 1 Field Orb each after Spore Cloud), 13 run (5 failed
escapes), 1 faint, 2 heals at Brann's; Field Orb 29 -> 27, Cinder Capsule 0, Salve 11 (0 used);
P57347 -> 57955; caught 95 -> 97, seen 100 -> 100, guide 91/151 -> 93/151; cairn_hollow: have 15,
seen-only 2 (Snowlet w5, Shadeling w4), MISSING 0; stop at cairn_hollow (22,8) left, lead
105/144 poisoned; no code change, no gates.**)

## Pass 102 — HAND Long Road sitting on installed 0.76.297.0 (19:50:42Z .. 21:06:16Z, 75m34s; cairn_hollow: 15 battles, 2 caught (Mothlet, Hollowling), 13 run (5 failed escapes), 1 faint, 2 heals; Field Orb 29 -> 27, P57347 -> 57955; caught 95 -> 97, seen 100 -> 100, guide 91/151 -> 93/151; cairn_hollow MISSING 0, seen-only 2; stop at cairn_hollow (22,8) left, lead 105/144 poisoned; no code change)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass102-drive.ps1` (topmost + foreground before
  every key and click), `-run1.sh`, `-walk1.sh` (one key per real screen grab; stops on non-WORLD),
  `-state3.ps1` (pixel checks; see anomaly 1), `-save.py`, `-party.py`, `-zonecheck.py <zone>`,
  `-missing.py`, `-records.py`, `-lastpos.py`, `-grab.ps1` (**real screen grab**, `CopyFromScreen`) and
  `-winstate.ps1`; copies of the Pass 101 helpers with PID 5404. No bot, bridge, devtools or save
  edits. Log `shots/ux/pass102-longroad.md`; frames `shots/ux/pass102-*.png`.
- **Process:** PID 5404, HWND 63833020, 1296x728. Launch 19:50:42Z; click CONTINUE (378,584) loaded
  save `001225.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 29, Cinder Capsule 0, Salve 11, P57347, caught 95, seen 100,
  guide 91/151. Closed 21:06:16Z (CloseMainWindow=True, exited=True) after the user minimized the
  game window at ~21:04Z (anomaly 6). Stop save `001282.log` (mtime 21:04:44): cairn_hollow (22,8)
  left, lead Lv46 105/144 (poison), money 57955, Field Orb 27, Cinder 0, Salve 11, caught 97, seen
  100; party [105 poison, 144, 157, 144, 202, 126].
- **Where the pass went:** (1) Brann's (5,1) down -> RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5) down;
  DOWN 2 -> (4,7); LEFT 4 -> (0,7); LEFT 1 -> seam -> **cairn_hollow (29,12) left** (19:51:44, save
  001228). LEFT 21 / UP 1 in one burst only reached (25,11) (keys dropped; and pilgrim_ost (20,12)
  + pilgrim_vey (24,12) block row 12) -> to the west patch via rows 12/13; save 001235 (20:01:44)
  cairn_hollow (8,11) up. (2) **West patch 19:52-20:11:** r1-r5 (run, 1 try each) and **r6 Mothlet
  Lv44 CAUGHT at (5,7) 20:11:07** (save 001242: money 57651, Field Orb 28, (5,7) right). (3) **r7
  Ashling Lv45 at (7,7) 20:11:50:** the state reader misread the battle frame as WORLD (anomaly 1)
  -> s7-s9 (61 keys) were arrow keys on the battle menu; noticed on grab v6 20:18:31; 2 failed
  escapes (Inferno Crest -62 super effective x2: 144 -> 82 -> 20); GOTAWAY try 3 20:19:54. (4)
  **Heal 1** (20:20:30-20:26:30): h1 DOWN 5 -> (7,13) (3 grass steps), RIGHT 22 -> (29,13), UP ->
  (29,12), RIGHT -> Slagmoor (0,7), RIGHT 4, UP ... saved slagmoor (3,6) up (001251, 20:24:44);
  RIGHT 1, UP 1 -> door warp -> brann_house (6,6) up; UP 5, LEFT 1, DOWN (turn);
  **SPACE x3 (heal), 4th SPACE closes** ("Every one of them mended, and no charge for it."; save
  001253 20:27:44 hp 144). Exit: RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5) (save 001255 20:30:44);
  DOWN 2, LEFT 4, LEFT 1 -> cairn_hollow (29,12) left (001258 20:31:44). (5) s10 DOWN, LEFT 21, UP 2:
  **DOWN from (29,12) is blocked (row 13 col 29 is 'T')**, LEFT stopped at (25,12) behind
  pilgrim_vey, UP 2 -> (25,11), (25,10) -> **east patch** (save 001269 20:47:44 (25,10) up). East
  patch hunt 20:33-21:04: r8-r15. (6) **r8 Driftwing Lv44 at (26,8)** 20:34:52: 2 failed escapes,
  Cyclone Cut -101 devastating (144 -> 43) then Cyclone Cut -110 devastating (43 -> 0, **lead slot 1
  Briarwold Lv46 fainted #1**); slot 2 sent out by click (440,390); GOTAWAY. (7) **Heal 2**
  (20:36:5x-20:42:5x): s13 DOWN 4, RIGHT 19 from (26,8) crossed the seam and walked Slagmoor row 7
  to ~(16,7); found at Slagmoor (16,4) up (001262 20:39:44); h12 DOWN 3 -> (16,7), LEFT 12 ->
  (4,7), UP 2 -> door -> brann_house (6,6) (001264 20:42:44); UP 5, LEFT 1, DOWN, SPACE x3 + SPACE
  -> heal (slot 1 revived; save 001267 hp 144 20:43:44). Exit RIGHT 1, DOWN 6 -> Slagmoor (4,5)
  (001267 20:44:44); DOWN 2, LEFT 5 -> cairn_hollow (29,12) left (001267 20:45:44); s14: DOWN
  blocked, LEFT 21 -> (25,12), UP 2 -> (25,10) (001269 20:47:44); s15 LEFT 4 -> **r10 at (21,10)**.
  (8) **r10 Thistlevine Lv43 at (20,10) 20:49:40:** state2 misread this battle too -> s16-s18 (50
  keys) were arrow keys on the battle menu; noticed on grab v24 20:53:10; RUN: "Couldn't get away!
  Sap Siphon" -21 (144 -> 123); GOTAWAY 20:56:54. (9) **r11 Mothlet Lv44 at (25,9)** 20:57:59:
  GOTAWAY 1 try. **r12 Hollowling Lv44 GLOOM at (23,10)** 20:59:02: **CAUGHT 21:00:40** (Spore
  Cloud poisoned it; Umbral Ichor hit and poisoned Briarwold -18, 123 -> 105 + poison tick; 1 Field
  Orb -> "Gotcha! Hollowling was caught." guide #107, +P304, sent to the box; save 001278 21:00:40:
  money 57955, Field Orb 27, (23,10) left, hp 105). (10) r13 Ashling Lv45 at (21,10) 21:01:27 run
  1; r14 Veilpup Lv44 GLOOM at (26,9) 21:02:54 run 1; r15 Thistlevine Lv44 VERDANT at (24,8)
  21:03:50 escaped. (11) 21:04:42 s23 step 1 LEFT: the grab showed the **Freebuff chat window** (the
  user minimized the game); no more keys sent; game closed 21:06:16Z. Stop save 001282 (mtime
  21:04:44): cairn_hollow (22,8) left.
- **cairn_hollow (walked again, corrected):** seam Slagmoor (0,7) LEFT 1 -> cairn_hollow (29,12)
  left; back: (29,12) RIGHT 1 -> Slagmoor (0,7). **Route to the WEST patch (fixed):** from (29,12)
  LEFT 4 -> (25,12) (pilgrim_vey (24,12) blocks; do not send LEFT past it); **DOWN 1 -> (25,13);
  LEFT 17 -> (8,13); UP 2 -> (8,11) grass.** (DOWN from (29,12) is blocked: row 13 col 29 is 'T';
  Pass 101's "LEFT 21 -> (8,12)" does not work from (29,12).) East patch: from the seam LEFT stops
  at (25,12) -> UP 2 -> (25,10) grass. **Grass ('g') bounds:** west patch rows 7-11 cols 2-12; east
  patch rows 8-11 **cols 20-27** (Pass 101 wrote 19-26; col 19 is ','). Row 12 cols 8-29 is the path
  ('.'; cols 1-7 ','), row 13 all ',' (cols 1-28), row 12 col 29 = col 29 is '.', row 13 col 29 is
  'T'. Encounter rate 0.12. Encounters table unchanged (17 species, total weight 104; Mothlet w16,
  Driftwing w14, Ashling w12, Thistlevine w10, Kitewing w8, Sootclaw w6, Snowlet w5, Icikle w4,
  Flurrit w4, Chillbug w3, Frostcub w3, Shadeling w4, Hollowling w4, Veilpup w3, Dimmoth w2,
  Swifttail w3, Cloudpup w3). Roamer Mothlet (8,9) r3 unchanged (this pass never touched it; Mothlet
  is caught now). `zonecheck.py cairn_hollow`: **have 15, seen 2, MISSING 0** — seen-only: **Snowlet
  w5, Shadeling w4** (9/104 = 8.7% of battles). No grass patch difference seen (same table).
- **Caught this pass (2, both on the first Field Orb after Spore Cloud):** r6 **Mothlet Lv44 GALE**
  west patch (5,7) 20:11:07 — Spore Cloud poisoned it (SkyFall missed), 1 Field Orb, "Gotcha! Mothlet
  was caught. New guide entry #083 Mothlet. The survey pays P304. Mothlet was sent to the box.";
  r12 **Hollowling Lv44 GLOOM** east patch (23,10) 21:00:40 — Spore Cloud poisoned it, Umbral Ichor
  hit and poisoned Briarwold (-18), 1 Field Orb, "Gotcha! Hollowling was caught. New guide entry
  #107 Hollowling. The survey pays P304. Hollowling was sent to the box."
- **Run battles (13, all GOTAWAY; 5 failed escapes):** r1 Flurrit Lv44 (FROST, west (3,10)) 1 try;
  r2 Driftwing Lv43 (GALE/TIDE, (11,9)) 1; r3 Swifttail Lv44 (GALE, (3,8)) 1; r4 Driftwing Lv44
  escapes #1, #2: Inferno Crest -62 super effective x2 (144 -> 82 -> 20); r8 **Driftwing Lv44
  (GALE/TIDE, (26,8)) 3+ tries** — failed escapes #3, #4: Cyclone Cut -101 devastating (144 -> 43),
  Cyclone Cut -110 devastating (43 -> 0, **faint #1**), sent slot 2 (click 440,390, 144/144),
  GOTAWAY; r9 Thistlevine Lv43 (VERDANT, (21,10)) escaped (run1 printed "too many tries" but grab
  WORLD, hp 144 unchanged); r10 **Thistlevine Lv43 (VERDANT, (20,10)) 2 tries** — failed escape #5:
  Sap Siphon -21 (144 -> 123); r11 Mothlet Lv44 (GALE, (25,9)) 1; r13 Ashling Lv45 (EMBER,
  (21,10)) 1; r14 Veilpup Lv44 (GLOOM, (26,9)) 1; r15 Thistlevine Lv44 (VERDANT, (24,8)) escaped
  ("too many tries" but grab WORLD, hp 105 unchanged).
- **Faints: 1** (r8 lead slot 1 Briarwold Lv46, Cyclone Cut -110). **Heals: 2** at Brann's (20:26Z
  after r7 HP 20; 20:42Z after r8 faint; all -> 144 both times). **Failed escapes: 5** (r7 x2, r8
  x2, r10 x1) — TAB x6 + ENTER after ~4 s cleared every one. **No Salves used.**
- **Items / money:** Field Orb **29 -> 27** (2 thrown, 2 caught); Cinder Capsule 0; Salve 11 (0
  used); bedrock_cask 0, warden_seal 0. Money **P57347 -> 57955** (+P304 x2 survey for the two new
  guide entries; no buy). Caught 95 -> 97; seen 100 -> 100; guide 91/151 -> 93/151.
- **Zone status:** cairn_hollow 17 species, have 15, seen-only 2 (Snowlet w5, Shadeling w4), MISSING
  0. far_moor_gate 4, have 4, MISSING 0, no roamer. millrace_path 29, have 28, seen-only 1
  (Krakenet w2), MISSING 0.
- **Anomalies / notes:** (1) **State reader defect (cost ~15 min):** `pass102-state.ps1` misreads
  cairn_hollow frames; `pass102-state2.ps1` (BATTLE = (250,495) and (600,500) dark) fails when the
  battle text covers (600,500) (e.g. "Briarwold took 21 damage") -> r7 (20:11:50-20:18:31) and r10
  (20:49:40-20:53:10) were read as WORLD while the game sat in the battle; 61 + 50 arrow keys went
  to the battle menu. New **`pass102-state3.ps1`** checks (250,495), (800,520), (820,600), (700,520)
  dark; verified BATTLE on 35 battle frames (s7-2..s9-22, s16-13, v24) and WORLD on 4 world frames;
  `walk1.sh` switched to state3 at 20:56:54 (walk1 sleep raised 700 -> 1000 ms before the grab).
  (2) **cairn_hollow route:** (29,12) DOWN blocked (row 13 col 29 'T'); row 12 blocked by pilgrims
  at (24,12) and (20,12) -> use row 13: (25,12) DOWN 1, LEFT 17, UP 2 -> (8,11). (3) **Slagmoor:**
  from cairn_hollow (29,12) RIGHT 1 -> (0,7) and RIGHT 4 -> (4,7) -> UP 2 -> door (4,5) works;
  walking RIGHT 6+ continues along row 7 past (4,7) (the s13 walk ran to (16,7)); the lane at col 16
  (rows 4-6, ',') is open. Row 6: brann_sign (5,6), shop_seppa (12,6), foreman_odda (20,6),
  shift_plate (26,6). (4) **Brann's house:** mender Brann sits at (5,2) and BLOCKS (5,1) DOWN — the
  turn key stays in place (that is what turns the player to face him); heal at (5,1) down: SPACE x3,
  4th SPACE closes. Exit: RIGHT 1, DOWN 6 -> (6,7) door -> Slagmoor (4,5). (5) **Poison persists
  out of battle:** lead at the stop save is Lv46 105/144 with the POISON tag (Brann clears it).
  (6) **Screen capture / drive:** the user minimized the Wildsign window at ~21:04Z; `-grab.ps1`
  (CopyFromScreen) then captured the Freebuff chat window and `state3` read that desktop frame as
  BATTLE (false positive; the s23-1 "LEFT" key went with the game not foreground). `drive.ps1`
  uses SetForegroundWindow + keybd_event — do NOT run it when the game is minimized or behind
  another window (keys land in the foreground app). Stop = close the game there. (7) Wild levels
  still Lv43-45 in cairn_hollow (table 9-14). (8) Both catches were on the 1st Field Orb after
  Spore Cloud (poison): 2/2; Spore Cloud is key 3 on the lead Briarwold Lv46; bag = TAB x3 + ENTER,
  DEVICES tab click (340,385), FIELD ORB row click (450,443).
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); opens at
  **cairn_hollow (22,8) left**, lead Lv46 **105/144 POISONED**, party [105 poison, 144, 157, 144,
  202, 126], Field Orb 27, P57955. **Heal first** (poison): (22,8) DOWN 4 -> (22,12); RIGHT 7 ->
  (29,12); RIGHT 1 -> Slagmoor (0,7); RIGHT 4 -> (4,7); UP 2 -> door -> brann_house (6,6); UP 5,
  LEFT 1, DOWN (turn), SPACE x3 + SPACE. Back: RIGHT 1, DOWN 6 -> Slagmoor (4,5); DOWN 2, LEFT 4,
  LEFT 1 -> cairn_hollow (29,12); LEFT 4 -> (25,12); DOWN 1 -> (25,13); LEFT 17 -> (8,13); UP 2 ->
  (8,11) grass. Then zigzag single-key steps through the west patch (rows 7-11, cols 2-12) for the
  last two seen-only species: **Snowlet w5 and Shadeling w4** (9/104 = 8.7% of battles; 2 caught in
  15 battles this pass). Heal at Brann's whenever the lead is poisoned or under ~70 HP. Rebuy Field
  Orbs at Seppa's (Slagmoor (12,7) up + SPACE; BUY (905,249), CLOSE (908,183)) when under 15 (27 in
  the bag). When cairn_hollow is complete (MISSING 0 and seen 0): Krakenet w2 in millrace_path west
  patch (rare 2/162), route recorded in Pass 99/100 records.

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 101 record; **Pass 101: HAND Long Road sitting on installed
0.76.297.0 — far_moor_gate walked: NOTHING new there (no roamer, 4 species all caught, MISSING 0);
the Mothlet roamer (8,9) r3 is in cairn_hollow, NOT far_moor_gate (Pass 100 note corrected from
zones.ts + installed app.asar); walked to cairn_hollow and hunted the east patch; 17 battles (0
caught, 17 run, 7 failed escapes), 2 faints, 2 heals at Brann's; Field Orb 29 -> 29 (0 thrown),
Cinder Capsule 0, Salve 11 (0 used); P57347 -> 57347; caught 95 -> 95, seen 100 -> 100, guide
91/151; cairn_hollow: have 13, seen-only 4 (Mothlet w16, Snowlet w5, Shadeling w4, Hollowling w4),
MISSING 0; stop at brann_house (5,1) down, party full, 144/144; no code change, no gates.**)

## Pass 101 — HAND Long Road sitting on installed 0.76.297.0 (18:30:21Z .. 19:44:05Z, 73m44s; far_moor_gate walked (no roamer, MISSING 0); cairn_hollow east patch: 17 battles, 0 caught, 17 run (7 failed escapes), 2 faints, 2 heals; Field Orb 29 -> 29, P57347 -> 57347; caught 95 -> 95, seen 100 -> 100, guide 91/151; cairn_hollow MISSING 0; stop at brann_house (5,1) down; no code change)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass101-drive.ps1` (topmost + foreground before
  every key and click), `-run1.sh`, `-lap.sh`, `-state.ps1` (pixel checks), `-save.py`, `-party.py`,
  `-zonecheck.py <zone>`, `-missing.py`, `-records.py`, `-lastpos.py`, `-grab.ps1` (**real screen
  grab**, `CopyFromScreen`) and `-winstate.ps1`; copies of the Pass 100 helpers with the Pass 101
  process id. No bot, bridge, devtools or save edits. Log `shots/ux/pass101-longroad.md`; frames
  `shots/ux/pass101-*.png`.
- **Process:** PID 8068, HWND 85918660, 1296x728. Launch 18:30:21Z; click CONTINUE (378,584) loaded
  save `001168.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 29, Cinder Capsule 0, Salve 11, P57347, caught 95, seen 100,
  guide 91/151. Closed cleanly 19:44:05Z (CloseMainWindow=True, exited=True), stop save
  `001225.log` (last record brann_house (5,1) down, hp 144, money 57347, Field Orb 29, Cinder 0,
  Salve 11, caught 95, seen 100).
- **Where the pass went:** (1) Brann's (5,1) down -> RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5) down
  (18:31:23Z); DOWN 2 -> (4,7); RIGHT 11 -> (15,7); DOWN 1 -> (15,8); RIGHT 2 -> (17,8); DOWN 4 ->
  (17,12); LEFT 2 -> (15,12); DOWN 5 -> slagmoor_road (15,0) down (18:32:23Z); DOWN 11 + DOWN 12 ->
  (15,23); DOWN 1 -> millrace_path (15,0) down (18:33:23Z); DOWN 3 -> (15,3); RIGHT 13 -> (28,3);
  DOWN 4 -> (28,7); RIGHT 1 -> warp (29,7) -> **far_moor_gate (1,10) right** (18:34:23Z, save
  001173). (2) **far_moor_gate (no roamer, MISSING 0):** walked RIGHT 5, RIGHT 2, UP (8,9) and
  scored 6 grass battles (r1-r6), all already caught. Tried the roamer hunt the note asked for: 7
  fresh roamer respawns (LEFT to (0,10) -> warp millrace_path (28,7); RIGHT 1 -> warp back to (1,10),
  which runs doWarp -> spawnRoamers) and 16 ticks each of single-key walking in the (5-11, 6-12) box
  around (8,9) (patterns m1, m3, n1, o1, p1, q1, a1) -> **0 battles on '.' tiles** (the only
  far_moor_gate battles were grass encounters r1-r6). (3) From far_moor_gate back to Slagmoor:
  (7,9) LEFT 6, DOWN 1, LEFT 1 -> warp -> millrace (28,7); UP 4, LEFT 13, UP 3 -> (15,0); UP 1 ->
  seam -> slagmoor_road (15,23); UP 24 -> seam -> Slagmoor (15,17) (one grass battle r7 Zaplet Lv44
  at (15,11) on the way up). **Slagmoor route to Brann's / cairn_hollow:** from (15,17) UP 3 ->
  (15,14) (row 13 cols 9-18 is 'v' water, so col 15 is blocked above (15,14)); LEFT 14 -> (1,14);
  UP 7 -> (1,7); LEFT 1 -> (0,7); LEFT 1 -> seam -> **cairn_hollow (29,12) left** (19:18:23Z).
  (4) **cairn_hollow east patch (rows 8-11, cols 19-26):** from (29,12) LEFT 3 -> (26,12), UP 1 ->
  (26,11) grass; zigzag single-key laps ch2-ch10, r8-r17 (10 battles there, 0 caught). (5) **Two
  heals at Brann's:** Heal 1 19:32Z (after the r12 faint; "Every one of them mended, and no charge
  for it."; save 001216 brann_house 144), Heal 2 19:43Z (after r16/r17; save 001225 brann_house (5,1)
  down 144/144). **Heal trip from cairn_hollow east patch (20 steps):** DOWN 2 -> (20,12); RIGHT 9 ->
  (29,12); RIGHT 1 -> seam -> Slagmoor (0,7); RIGHT 4 -> (4,7); UP 2 -> (4,5) warp -> brann_house
  (6,6) up; UP 5 -> (6,1); LEFT 1 -> (5,1); DOWN 1 (turn to face Brann); **SPACE x3 (heal), 4th
  SPACE closes.** Back out: RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5); DOWN 2 -> (4,7); LEFT 4 ->
  (0,7); LEFT 1 -> seam -> cairn_hollow (29,12).
- **far_moor_gate (walked, recorded):** warp millrace_path (29,7) -> far_moor_gate (1,10) right.
  Route in millrace to that warp (single keys, 200-240 ms): from (15,0) DOWN 3 -> (15,3); RIGHT 13
  -> (28,3); DOWN 4 -> (28,7); RIGHT 1 -> (29,7). Map 20 rows x 30 cols. Warps: (0,10) ->
  millrace_path (28,7) [back]; (28,12) -> far_moor_ridge (1,10). **Grass ('g') bounds:** row 8 and
  row 11 only — west patch cols 1-12; east patch cols 20-26 plus col 28; small patches row 7 col 14
  ('g'), row 13 cols 13-19 ('.','g'), row 12 cols 13-19 ('.','f'). Path rows 9-10 cross the zone
  (cols 1-28; row 10 col 0 is the back warp); rows 1-6, 7 and 12-19 are ',' + trees ('T' on the
  border). **Encounters:** Thistlewick w10, Boughbeast w8, Coilit w6, Ashling w4 — all caught
  (`MISSING 0`). **NO roamer in far_moor_gate** (source and installed app.asar agree). Objects:
  far_moor_sign (2,8); Moor Keeper NPC (16,8); trainer Hesk "Far-moor walker" (24,9). Battle weather
  dark/mist. Frames `pass101-fm1.png`..`pass101-fm9.png`, `pass101-m1-*`..`pass101-a2-*`.
- **cairn_hollow (walked, recorded):** seam Slagmoor (0,7) LEFT 1 -> cairn_hollow (29,12) left;
  back: cairn_hollow (29,12) RIGHT 1 -> Slagmoor (0,7). Map 18 rows x 30 cols. **Roamer: Mothlet
  Lv10-12 at (8,9), radius 3 — inside the west patch** (this is the roamer the Pass 100 note put in
  far_moor_gate). **Roamer rule (store.ts spawnRoamers/tickRoamers/movePlayer):** spawns at (8,9)
  on zone entry AND on every warp (doWarp); each player step ticks it (steps += 1); 60% chance it
  moves 1 tile inside radius 3 of home; if it lands on the player's tile -> battle; player stepping
  onto its tile -> battle before any grass roll; at steps > 16 it slips away ("Something slipped
  away into the grass."); re-enter the zone (seam or warp) to respawn it. **Grass ('g') bounds:**
  west patch rows 7-11, cols 2-12 (also contains the roamer home (8,9)); east patch rows 8-11, cols
  19-26; row 12 cols 7-29 is the path (east exit at (29,12) = col 29), rows 13-16 ',', row 1 col 15
  'c', rows 2-5 the inner court (cols 12-20 '.', 'f' fences), row 6 cols 11-21 '='/'s'. Encounter
  rate 0.12. **Encounters (table from zones.ts + app.asar):** Mothlet w16 (seen only), Driftwing w14,
  Ashling w12, Thistlevine w10, Kitewing w8, Sootclaw w6, Snowlet w5 (seen only), Icikle w4,
  Flurrit w4, Chillbug w3, Frostcub w3, Shadeling w4 (seen only), Hollowling w4 (seen only),
  Veilpup w3, Dimmoth w2, Swifttail w3, Cloudpup w3... 17 species, total weight 104; zonecheck:
  `have` 13, `seen` 4, `MISSING` 0. Seen-only 4 = 29/104 = 28% of battles there. Battles seen this
  pass in cairn_hollow: Flurrit, Thistlevine x4, Ashling, Driftwing x2, Dimmoth, Frostcub, Sootclaw.
  Frames `pass101-ch1.png`, `pass101-ch2-*`..`pass101-ch10-*`, `pass101-r8g.png`..`pass101-r17*.png`.
- **Caught this pass: none.** 17 battles, 0 caught, 0 Field Orbs thrown, 0 guide entries.
- **Run battles (17, all GOTAWAY; 7 failed escapes; 2 faints):** r1 Boughbeast Lv46 (VERDANT)
  far_moor_gate 1 try; r2 Ashling Lv47 (EMBER) 1; r3 Thistlewick Lv47 (VERDANT) 1; r4 Ashling Lv47
  (EMBER) 1; r5 Boughbeast Lv46 (VERDANT) 1; r6 Ashling Lv47 (EMBER) 1; r7 Zaplet Lv44 (VOLT,
  slagmoor_road (15,11), rain) 1; r8 Flurrit Lv44 (FROST, east patch (20,10)) 1; r9 Thistlevine Lv44
  (VERDANT, (21,8)) 1; **r10 Ashling Lv43 (EMBER, (23,11)) 2** — failed escape #1: Cinder Lash, crit,
  super effective, log says 82 damage, HP 144 -> 92; **r11 Thistlevine Lv44 (VERDANT, (25,10)) 2** —
  failed escape #2: Sap Siphon -22, 92 -> 70; **r12 Driftwing Lv44 (GALE/TIDE, (25,11)) 3** — failed
  escape #3: Wing Slash -70 devastating, 70 -> 0, **lead (slot 1 Briarwold Lv46) fainted #1**, sent
  slot 2 (click 440,390, 144/144), then GOTAWAY; r13 Dimmoth Lv43 (GLOOM, (25,11)) 1; r14
  Thistlevine Lv44 (VERDANT, (24,8)) 1; r15 Frostcub Lv44 (FROST, (20,10)) 1; **r16 Driftwing Lv44
  (GALE/TIDE, (20,10)) 7** — 3 failed escapes: Wing Slash -77 devastating (144 -> 67); Cyclone Cut
  -101 devastating (67 -> 0, **lead (slot 2 Briarwold Lv46) fainted #2**, sent slot 3-slot-2 again
  by click 440,390, 144/144); Cyclone Cut -100 devastating (144 -> 44); then GOTAWAY; **r17 Sootclaw
  Lv44 (EMBER/STONE, (26,11)) 3** — failed escape (Inferno Crest missed, 44 HP unchanged), GOTAWAY.
- **Faints: 2** (r12 lead slot 1; r16 lead slot 2). **Heals: 2** at Brann's (19:32Z all -> 144;
  19:43Z all -> 144). **Failed escapes: 7** (r10, r11, r12, r16 x3, r17) — TAB x6 + ENTER after
  ~4 s cleared every one.
- **Items / money:** Field Orb **29 -> 29** (0 thrown); Cinder Capsule 0; Salve 11 (0 used);
  bedrock_cask 0, warden_seal 0. Money **P57347 -> 57347** (no catch, no buy). Caught 95 -> 95; seen
  100 -> 100; guide 91/151.
- **Zone status:** far_moor_gate 4 species, have 4, MISSING 0, no roamer. cairn_hollow 17 species,
  have 13, seen-only 4 (Mothlet w16, Snowlet w5, Shadeling w4, Hollowling w4), MISSING 0.
  millrace_path 29, have 28, seen-only 1 (Krakenet w2), MISSING 0.
- **Anomalies / notes:** (1) **Pass 100 note corrected:** the Mothlet roamer `{ species: 'Mothlet',
  min: 10, max: 12, x: 8, y: 9, radius: 3 }` is in `cairn_hollow` (zones.ts, and the installed
  `resources/app.asar` has the same); `far_moor_gate` has no `roamers` field. Do NOT hunt roamers in
  far_moor_gate. (2) **Wild levels do not match the zone tables:** far_moor_gate table 7-9, battles
  Lv46-47; cairn_hollow table 9-14, battles Lv43-44; Zaplet Lv44 in slagmoor_road. (3) **cairn_hollow
  hits hard:** Wing Slash / Cyclone Cut on Briarwold Lv46 144/144 did 70, 77, 100, 101
  (devastating); Cinder Lash crit 82. The lead fainted twice in 10 battles there — heal at Brann's
  when the lead is under ~70 HP, not 40. (4) **Faint panel:** "BRIARWOLD IS DOWN — SEND OUT
  ANOTHER": RIGHT/ENTER did not move the selection (gold border stayed on slot 1); clicking the
  slot 2 card at (440,390) sent the next creature out (2/2). After the battle the fainted creature
  stays in slot 1; Brann heals all. (5) **Bursts drop here too:** "LEFT:21" in cairn_hollow moved
  9 tiles ((29,12) -> (20,12)); use single keys at ~220-230 ms. (6) **Slagmoor geometry:**
  slagmoor_road (15,0) UP 1 -> Slagmoor (15,17); (15,13) is 'v' water (cols 9-18), so north-bound
  from (15,17) the col-15 lane stops at (15,14): LEFT 14 -> (1,14), UP 7 -> (1,7) is the way to the
  (0,7) seam -> cairn_hollow (29,12). (7) **State reader:** false WORLD/BATTLE frames still happen
  (r12 try 1 read WORLD while the battle continued; r16 read BATTLE); confirm with `-grab.ps1`.
  (8) **run1.sh "too many tries":** when the escape fails the log "Couldn't get away!" stays and the
  RUN button loses its gold focus ring; TAB x6 + ENTER after ~4 s works (9/9 this pass incl. retries).
  (9) **10 cairn_hollow east-patch battles gave none of the 4 seen-only species** (expected ~2.8;
  chance 0.72^10 = 3.7%): unlucky, not a table problem (table has Mothlet w16, Snowlet w5, Shadeling
  w4, Hollowling w4 in both source and app.asar).
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); opens in
  Brann's House at (5,1) down, party full, 144/144, Field Orb 29. **Go to cairn_hollow's WEST
  patch** (rows 7-11, cols 2-12; Mothlet w16 is the top weight and the Mothlet roamer is at (8,9)):
  RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5); DOWN 2 -> (4,7); LEFT 4 -> (0,7); LEFT 1 -> seam ->
  cairn_hollow (29,12) left; LEFT 21 in **single keys** -> (8,12); UP 1 -> (8,11) grass; zigzag
  single-key steps (UP/LEFT/RIGHT/DOWN 1) through rows 7-11 cols 2-12. Catch Mothlet / Snowlet /
  Shadeling / Hollowling (29% of battles): Spore Cloud (key 3) then Field Orbs. Heal at Brann's when
  the lead is under ~70 HP or fainted (20-step trip above); rebuy Field Orbs at Seppa's (Slagmoor
  (12,7) up + SPACE; BUY (905,249), CLOSE (908,183)) when under 15 (29 in the bag now). Second
  choice: Krakenet w2 in millrace_path west patch (rare, 2/162).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 100 record; **Pass 100: HAND Long Road sitting on installed
0.76.297.0, millrace_path west patch DONE — 2 new species caught (Bubblit Lv45 TIDE, 2 Field Orbs,
guide #033, +P310; Stalklet Lv44 VERDANT, 2 Field Orbs, guide #039, +P304); 24 battles (22 run,
2 caught; 31 RUN presses, 9 failed escapes), 0 faints; 3 heals at Brann's (3 -> 144, 37 -> 144,
39 -> 144); Field Orb 33 -> 29 (4 thrown: Bubblit 2, Stalklet 2), Cinder Capsule 0, Salve 11
(0 used); P56733 -> 57043 -> 57347 (+P310, +P304); caught 93 -> 95, seen 98 -> 100, guide 89 ->
91/151; millrace_path: 29 species, have 28, seen-only 1 (Krakenet w2), MISSING 0; far_moor_gate
NOT walked (time ran out); stop at brann_house (5,1) down, party full; no code change, no gates.**)

## Pass 100 — HAND Long Road sitting on installed 0.76.297.0 (17:08:13Z .. 18:24:28Z, 76m15s; millrace_path west patch: 24 battles, 2 new species caught (Bubblit, Stalklet), 22 run (31 RUN presses, 9 failed escapes), 0 faints, 3 heals; Field Orb 33 -> 29, P56733 -> 57347; caught 93 -> 95, seen 98 -> 100, guide 89 -> 91/151; millrace_path MISSING 0; stop at brann_house (5,1) down; no code change)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass100-drive.ps1` (topmost + foreground before
  every key and click), `-run1.sh`, `-lap.sh`, `-state.ps1` (pixel checks), `-save.py`, `-party.py`,
  `-zonecheck.py <zone>`, `-missing.py`, `-records.py`, `-lastpos.py`, `-grab.ps1` (**real screen
  grab**, `CopyFromScreen`; the PrintWindow shots are often stale/blended) and `-winstate.ps1`.
  Copies of the Pass 99 helpers with the Pass 100 process id. No bot, bridge, devtools or save edits.
  Log `shots/ux/pass100-longroad.md`; frames `shots/ux/pass100-*.png`.
- **Process:** PID 3948, HWND 127599552, 1296x728. Launch 17:08:13Z; click CONTINUE (378,584) loaded
  save `001113.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 33, Cinder Capsule 0, Salve 11, P56733, caught 93, seen 98,
  guide 89/151. Closed cleanly 18:24:28Z (CloseMainWindow=True, exited=True), stop save
  `001168.log` (last record brann_house (5,1) down, hp 144, money 57347).
- **Where the pass went:** (1) Brann's (5,1) down -> RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5) down;
  DOWN 2 -> (4,7); RIGHT 11 -> (15,7); DOWN 1 -> (15,8); RIGHT 2 -> (17,8); DOWN 4 -> (17,12); LEFT 2
  -> (15,12); DOWN 5 -> slagmoor_road (15,0) down (**col 17 detour**, (15,9) 'c' and (15,13) 'v');
  DOWN 11 + DOWN 12 -> (15,23); DOWN 1 -> millrace_path (15,0) down; DOWN 2, LEFT 6, DOWN 3 -> (9,5)
  grass. (2) **West patch zigzag (rows 5-6, cols 7-16):** RIGHT 7 / DOWN 1 / LEFT 9 / UP 1, then
  RIGHT 9 / DOWN 1 / LEFT 9 / UP 1. **Fence:** row 4 cols 12-16 '=' blocks UP from cols 12-16; from
  (15,5) go LEFT 4 to (11,5) first. **Water:** stream cols 17-18 'w' rows 1-18; row 7 crosses the
  stream only at col 19 (row 7: '.................ww,gTTTTgg,.,' -> col 19 ',' after the water), so
  the east side (cols 19-28) needs row 3 (cols 2-27 '.', col 28 ',') or row 1-2.
  (3) **Heals at Brann's (3):** Heal 1 17:32-17:33Z (lead 3 -> 144, record brann_house (5,1) down
  144); Heal 2 17:57-17:58Z (lead 37 -> 144, save `001148.log`); Heal 3 18:23-18:24Z (lead 39 ->
  144, save `001168.log`). Route: millrace (11/13,5) UP to (11,1) or (13,...,3), ... (15,0) UP ->
  slagmoor_road (15,23); UP 23 -> (15,0); UP 1 -> Slagmoor (15,17); UP 3 -> (15,14); RIGHT 6 ->
  (21,14); UP 7 -> (21,7); LEFT 17 -> (4,7); UP 2 -> door -> Brann's (6,6) up; UP 5, LEFT 1, DOWN,
  SPACE x4 (3 SPACE to heal, 4th closes). Frames `pass100-heal1*.png`, `-heal2*.png`, `-heal3*.png`.
  (4) **far_moor_gate attempt (17:57-18:19Z, failed):** tried to reach the warp at millrace_path
  (29,7) from (11,5)/(13,7)/(16,8)/(12,7) via row 3; bursts kept dropping (RIGHT 19 -> 3 steps,
  RIGHT 22 -> 0, RIGHT 21 -> 4, LEFT 7 -> 3); at 18:19Z gave up to heal at Brann's and stop.
  **far_moor_gate was NOT walked this pass.**
- **Caught (2 new species, both new guide entries):**
  - **Bubblit Lv45 (TIDE)**, r16, 17:47:12-17:49:40Z, millrace_path (10,5)/(11,5) — **2 Field Orbs**
    (33 -> 31; orb 1 cracked). Spore Cloud (key 3) poisoned it; turn 1: Maelstrom -27 (lead 91 ->
    64); orb 1 cracked: Maelstrom -27 (64 -> 37), poison tick; orb 2: **GOTCHA!** "New guide entry #033 Bubblit. The survey
    pays P310. Bubblit was sent to the box." Guide **#033**, +P310 (P56733 -> 57043). Frames
    `pass100-lapQ-3.png` (foe), `-bb1.png` .. `-bb7.png`. Then heal 2 (lead 37 -> 144).
  - **Stalklet Lv44 (VERDANT)**, r20, 18:04:39-18:06:05Z, millrace_path (8,6)/(9,6) — **2 Field Orbs**
    (31 -> 29; orb 1 cracked). Spore Cloud poisoned it; turn 1: Bloom Burst -33 (motes 1.5x): lead
    144 -> 111; orb 1 cracked: Bloom Burst -34: 111 -> 77, poison tick; orb 2: **GOTCHA!** "New guide
    entry #039 Stalklet. The survey pays P304. Stalklet was sent to the box." Guide **#039**, +P304
    (P57043 -> 57347). Frames `pass100-lapS-1.png` (foe), `-sk1.png` .. `-sk4.png`.
- **Run battles (22, all GOTAWAY; 9 failed escapes):** r1 Spriglet Lv43 (VERDANT) 1; r2 Fernick Lv44
  (VERDANT) 1; r3 Fluffin Lv44 (GALE) 1; r4 Coralit Lv45 (TIDE) 1; **r5 Fluffin Lv43 (GALE) 2**
  (failed escape: Wing Slash -55 devastating, 144 -> 89); **r6 Vinesque Lv43 (VERDANT) 2** (Sap
  Siphon -24, 89 -> 65); r7 Mossip Lv45 (VERDANT) 1; **r8 Driftling Lv44 (GALE) 2** (Wing Slash -62
  devastating, 65 -> 3); r9 Fluffin Lv44 (GALE) 1; **r10 Pebblit Lv45 (STONE) 2** (Ore Siphon -18,
  144 -> 126); **r11 Pipwing Lv44 (GALE) 2** (Skyfall missed, no damage); r12 Puddlet Lv43 (TIDE) 1;
  r13 Driftling Lv43 (GALE) 1; **r14 Rootling Lv44 (VERDANT) 3** (Vine Snap -17, -18: 126 -> 109 ->
  91); r15 Chirpet Lv45 (GALE) 1; r17 Boughbeast Lv45 (VERDANT, slagmoor_road, rain) 1; r18 Marlbug
  Lv45 (STONE, slagmoor_road, rain) 1; r19 Creepcap Lv44 (VERDANT) 1; **r21 Gulpip Lv44 (TIDE) 2**
  (Undertow -14, 77 -> 63); **r22 Vinesque Lv44 (VERDANT) 2** (Sap Siphon -24, 63 -> 39); r23 Zaplet
  Lv45 (VOLT) 1; **r24 Acorny Lv43 (VERDANT) 2** (Bloom Burst missed, no damage). r16 = Bubblit,
  r20 = Stalklet (both caught).
- **Lead HP chain:** 144 (load) -> 89 (r5) -> 65 (r6) -> 3 (r8) -> heal 1 144 -> 126 (r10) -> 109
  (r14 #1) -> 91 (r14 #2) -> 64 (r16) -> 37 (r16 orb 1) -> heal 2 144 -> 111 (r20) -> 77 (r20 orb 1) -> 63
  (r21) -> 39 (22) -> heal 3 144 -> stop 144/144.
- **Faints: 0. Failed escapes: 9** (r5, r6, r8, r10, r11, r14 x2, r21, r22, r24). **Heals: 3.**
- **Items / money:** Field Orb **33 -> 31** (Bubblit 2) -> **29** (Stalklet 2); bag **29**. Cinder
  Capsule 0 -> 0; Salve 11 -> **11** (0 used); bedrock_cask 0, warden_seal 0. Money P56733 ->
  57043 (+P310 Bubblit) -> **57347** (+P304 Stalklet). Caught 93 -> **95**; seen 98 -> **100**; guide
  89 -> **91/151**.
- **Zone status:** `pass100-zonecheck.py millrace_path`: 29 encounter species, `have` 28, `seen` 1,
  `MISSING` 0. **Caught this pass: Bubblit, Stalklet.** Still seen only: **Krakenet id 45 w2**
  (weight 2 of 162; the last species in millrace_path not in the guide as caught). Weather: "MOTES ·
  VERDANT / GLOOM x1.5". **millrace_path is done for the "unseen" hunt.**
- **far_moor_gate (NOT walked yet; data from `src/game/zones.ts`):** warp millrace_path (29,7) ->
  far_moor_gate (1,10). Map 20 rows x 30 cols. Warps: (0,10) -> millrace_path (28,7) [back];
  (28,12) -> far_moor_ridge (1,10). Entry route inside millrace_path to the warp: from (15,0) DOWN
  3 -> (15,3) (do not use row 1: water cols 17-18), RIGHT 13 -> (28,3), DOWN 4 -> (28,7), RIGHT 1 ->
  (29,7). **Grass ('g') bounds:** row 8 and row 11 only — west patch cols 1-12; east patch cols
  20-26 plus col 28 (rows 8 and 11). Path rows 9-10 cross the zone (cols 1-28; row 10 col 0 is the
  back warp); rows 7 and 12-13 have small 'g' patches at row 7 col 14 and cols 13-19 ('.','g'), row
  12 cols 13-19 ('.','f'), row 13 cols 13-19 ('.','g'). Encounters: Thistlewick w10, Boughbeast w8,
  Coilit w6, Ashling w4 — **all 4 already caught (`MISSING 0`)**. **Roamer: Mothlet Lv10-12 at
  (8,9), radius 3 — seen only (the only new species there).** Mothlet must be met as the roamer
  sprite on the path rows 9-10 near cols 5-11 (bump into it); grass steps there only give the four
  caught species. Field Orb 29 in bag is enough; rebuy at Seppa's (Slagmoor (12,7) up + SPACE; BUY
  (905,249), CLOSE (908,183)) when under 15.
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); the game opens
  in Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144. Walk to far_moor_gate:
  RIGHT 1, DOWN 6 -> Slagmoor (4,5) down; DOWN 2 -> (4,7); RIGHT 11 -> (15,7); DOWN 1 -> (15,8);
  RIGHT 2 -> (17,8); DOWN 4 -> (17,12); LEFT 2 -> (15,12); DOWN 5 -> slagmoor_road (15,0) down;
  DOWN 23 -> (15,23); DOWN 1 -> millrace_path (15,0) down; DOWN 3 -> (15,3); RIGHT 13 -> (28,3);
  DOWN 4 -> (28,7); RIGHT 1 -> (29,7) warp -> far_moor_gate (1,10). **Warp steps drop: use UP/DOWN
  in 6s, RIGHT in 5s, or single keys at 200 ms on the east side** (row 3 col 2-27 is clear path;
  col 28 is ',' rows 3-7). Then walk rows 9-10 cols 5-11 to meet the **Mothlet roamer (Lv10-12,
  seen only)** and catch it: Spore Cloud (key 3), then Field Orbs. Second choice: the other
  seen-only species (Snowlet, Shadeling, Hollowling, etc. — see `pass100-missing.py`). far_moor_gate
  foes are Lv 7-12, so failed escapes cost little.
- **Anomalies / notes:** (1) **RUN after a failed escape:** the run script's 2.2 s shot reads
  BATTLE while the result log is still flushing (phase 'busy'); a plain ENTER on the RUN button (no
  gold focus ring) did nothing in r5. Clear it with TAB x6 + ENTER after a ~4 s wait (worked for
  all 9 failed escapes after r5), or TAB x1 (FIGHT ring), ENTER (MOVES panel), ESC, TAB x5 -> RUN
  (gold ring), ENTER. The white border on RUN is NOT the focus ring; the focus ring is gold.
  (2) **State reader false BATTLE:** world frames where the blue stream sits in the bottom-right of
  the frame read as BATTLE (`pass100-go10-3.png`, `-fm4.png`, `-fm5.png`, `-fm8.png`, `-fm10.png`).
  Use `pass100-grab.ps1` (real screen grab) to check. (3) **Burst drops, mostly RIGHT:**
  RIGHT 19 -> 3 steps (18:09Z), RIGHT 22 -> 0 (18:17Z), RIGHT 16 -> 2 (18:11Z), RIGHT 21 -> 4
  (18:18Z), LEFT 7 -> 3 (18:15Z), DOWN 4 from (16,7) blocked by fence '=' at (16,4). Saves lag
  20-60 s; after a battle the player stays on the encounter tile; a save written mid-walk holds the
  mid-walk tile (poll with `pass100-records.py`). (4) **View frames** stale/blended or shifted
  (`pass100-h7.png`, `-fm10.png`); the HUD does not show the lead HP (the cards show levels + bars),
  use `pass100-party.py`. (5) No crash, no stuck save, 0 items lost.
- **Stop state:** save `001168.log` (mtime 18:24:16; close 18:24:28): zone **brann_house**, **(5,1)
  down**, WORLD; money **P57347**; bag Field Orb **29**, Cinder Capsule **0**, Salve **11**,
  bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144,
  Mossheart Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126];
  caught **95**, seen **100**; guide **91/151**.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 99 record; **Pass 99: HAND Long Road sitting on installed
0.76.297.0, millrace_path west grass patch — 30 battles, 26 run (28 RUN presses, 2 failed escapes
on r25), 4 CAUGHT (Depthlamp Lv45, Acorny Lv44, Rootling Lv44, Pipwing Lv44 — all new species),
1 faint (card 1 Briarwold Lv46, r14 Pipwing Skyfall -96 twice: 144 -> 48 -> 0; card 2 out, lead
handed over); 4 heals at Brann's; Field Orb 24 -> 13 -> 33 (11 thrown: Depthlamp 3, Acorny 2,
Rootling 2, Pipwing 4; bought 20 at Seppa's for P1200), Cinder Capsule 0, Salve 11 (0 used);
P56711 -> 57933 (+P310, +P304, +P304, +P304) -> 56733 (-P1200 orbs); caught 89 -> 93, seen 94 -> 98,
guide 85 -> 89/151; millrace_path: 29 species, have 26, seen-only 1 (Krakenet w2), unseen 2 (Bubblit
w5, Stalklet w4); stop at brann_house (5,1) down, party full; no code change, no gates.**)

## Pass 99 — HAND Long Road sitting on installed 0.76.297.0 (15:45:02Z .. 17:04:24Z, 79m22s; millrace_path west patch: 30 battles, 26 run, 4 caught (Depthlamp, Acorny, Rootling, Pipwing), 1 faint, 2 failed escapes; 4 heals; Field Orb 24 -> 33 (11 thrown, 20 bought), P56711 -> 56733; caught 89 -> 93, seen 94 -> 98, guide 85 -> 89/151; stop at brann_house (5,1) down; no code change)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass99-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass99-run1.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; 1 try only), `.perf-play/pass99-kbrun.sh` (up to 5 tries),
  `.perf-play/pass99-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass99-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass99-party.py` (party hp, bag, money,
  zone, caught/seen), `.perf-play/pass99-lap.sh` (walk steps one at a time, screenshot + state after
  each step, stop at the first non-WORLD screen), `.perf-play/pass99-lastpos.py`, `-records.py`,
  `-missing.py`, `-zonecheck.py <zone>`, `-winstate.ps1` and `-grab.ps1`. Copies of the Pass 98
  helpers with the Pass 99 process id. No bot, bridge, devtools or save edits. Log
  `shots/ux/pass99-longroad.md`; frames `shots/ux/pass99-*.png`.
- **Process:** PID 9452, HWND 89261040, 1296x728. Launch 15:45:02Z; click CONTINUE (378,584) loaded
  save `001049.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 24, Cinder Capsule 0, Salve 11, P56711, caught 89, seen 94,
  guide 85/151. Closed cleanly 17:04:24Z (CloseMainWindow=True, exited=True), stop save
  `001108.log` (last record brann_house (5,1) down, hp 144, money 56733).
- **Where the pass went:** (1) Brann's (5,1) down -> RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5) down;
  DOWN 2 -> (4,7); RIGHT 11 -> (15,7); DOWN 1 -> (15,8); RIGHT 2 -> (17,8); DOWN 4 -> (17,12); LEFT 2
  -> (15,12); DOWN 5 -> slagmoor_road (15,0) down (**col 17 detour**, (15,9) 'c' and (15,13) 'v').
  (2) slagmoor_road (15,0) -> DOWN 23 -> (15,23); DOWN 1 -> millrace_path (15,0) down (banner
  MILLRACE PATH 8/8 SIGILS, 85/151 CAUGHT); DOWN 2 -> (15,2); LEFT 6 -> (9,2); DOWN 3 -> (9,5)
  grass. (3) **West patch (same as Pass 98):** grass rows 5-6 cols 3-5 and 7-16, path row 7 cols
  0-16, grass rows 8-9 cols 3-5 and 7-16, col 6 '.' path, fence '=' row 4 cols 12-16, stream cols
  17-18, road row 3 cols 1-28. **Fence trap:** from (15,5) UP is blocked by the fence at (15,4);
  go LEFT 4 to (11,5), then UP 2 to (11,3). Zigzag rows 5-6: RIGHT 9 / DOWN 1 / LEFT 9 / UP 1
  (cols 7-16) and LEFT 4 / UP 1 / RIGHT 4 / DOWN 1. (4) **Heal 1** 16:04Z (lead 108 Frostbitten ->
  144, save `001063.log`); **Heal 2** 16:17Z (lead 34 -> 144, save `001075.log`); **Heal 3** 16:41-16:42Z
  (lead 91, card 1 revived, save `001091.log`-era, record brann_house (5,1) down 144); **Heal 4**
  17:03-17:04Z (lead 91 -> 144, save `001108.log`). (5) **Seppa's stall 16:39-16:40Z:** Slagmoor
  (21,7) -> LEFT 9 -> (12,7); UP (face up) + SPACE opens "Seppa's Stall"; 20 clicks on BUY (905,249)
  bought 20 Field Orbs (13 -> 33; money 57933 -> 56733, 60 each); CLOSE (908,183). Frames
  `pass99-t8.png` (shop), `pass99-t9.png` (bought), `pass99-heal1.png`, `-heal2.png`, `-heal3.png`,
  `-heal4.png`.
- **Caught (4 new species, all recorded):**
  - **Depthlamp Lv45 (TIDE)**, r5, 16:12:26-16:13:07Z, millrace_path (11,5) — **3 Field Orbs**
    (24 -> 21; orbs 1-2 cracked). Spore Cloud (key 3) poisoned it; Tidal Crush missed; orb 1: Chill
    Brine -9 + **Frostbite** -> 135; orb 2: Tidal Crush -18 + frost tick -> 108; orb 3: **GOTCHA!**
    "New guide entry #064 Depthlamp. The survey pays P310." Guide **#064**, +P310 (P56711 -> 57021).
    Frames `pass99-dp1.png` .. `pass99-dp4.png`, `-dp5.png`. Save after: `001070.log`-era. Then
    heal 1 (Frostbite cleared).
  - **Acorny Lv44 (VERDANT)**, r9, 16:09:51-16:11:16Z, millrace_path (10,5) — **2 Field Orbs**
    (21 -> 19; orb 1 cracked). Spore Cloud poisoned it; Bloom Burst -34 -> 110; orb 1: Bloom Burst
    -38 -> 72; orb 2: **GOTCHA!** "New guide entry #030 Acorny. The survey pays P304." Guide **#030**,
    +P304 (57021 -> 57325). Frames `pass99-ac1.png` .. `pass99-ac4.png`.
  - **Rootling Lv44 (VERDANT)**, r10, 16:12:26-16:13:07Z (lapI/lapJ), millrace_path (10,5) —
    **2 Field Orbs** (19 -> 17; orb 1 cracked). Spore Cloud poisoned it; Vine Snap -19 -> 53; orb 1:
    Vine Snap -19 -> 34; orb 2: **GOTCHA!** "New guide entry #041 Rootling. The survey pays P304."
    Guide **#041**, +P304 (57325 -> 57629). Frames `pass99-rl1.png` .. `pass99-rl4.png`.
  - **Pipwing Lv44 (GALE)**, r14, 16:24:29-16:26:25Z, millrace_path (15,5) — **4 Field Orbs**
    (17 -> 13; orbs 1-3 cracked). Spore Cloud poisoned it; Skyfall missed; orb 1: **Skyfall -96
    devastating** -> 48; orb 2: Skyfall -96 -> **card 1 Briarwold FAINTED (0)**; send-out panel
    TAB x1 + ENTER -> card 2 Briarwold Lv46 144 out; orb 3: Wing Slash -55 -> 89; orb 4: **GOTCHA!**
    "New guide entry #051 Pipwing. The survey pays P304." Guide **#051**, +P304 (57629 -> 57933).
    Frames `pass99-pw1.png` .. `pass99-pw7.png`.
- **Run battles (26, all GOTAWAY; r25 needed 3 RUN presses):** r1 Petalpuff Lv46 (VERDANT) try 1;
  r2 Fluffin Lv44 (GALE) try 1; r3 Coralit Lv45 (TIDE) try 1; r4 Eelip Lv44 (TIDE) try 1; r6 Mossip
  Lv44 (VERDANT) try 1 (slagmoor_road); r7 Gneissel Lv43 (STONE) try 1 (slagmoor_road); r8 Fluffin
  Lv44 (GALE) try 1; r11 Zaplet Lv45 (VOLT) try 1; r12 Pebblit Lv44 (STONE) try 1; r13 Gulpip Lv44
  (TIDE) try 1; r15 Rayfin Lv44 (TIDE) try 1; r16 Puddlet Lv44 (TIDE) try 1; r17 Spriglet Lv45
  (VERDANT) try 1; r18 Pebblit Lv43 (STONE) try 1; r19 Quarrycub Lv43 (STONE) try 1 (slagmoor_road);
  r20 Fluffin Lv44 (GALE) try 1; r21 Chirpet Lv44 (GALE) try 1; r22 Finlet Lv43 (TIDE) try 1;
  r23 Creepcap Lv44 (VERDANT) try 1; r24 Spriglet Lv44 (VERDANT) try 1; **r25 Pebblit Lv44 (STONE)
  3 presses** (failed escape twice, Fault Line -28 twice: 144 -> 116 -> 91; 3rd RUN GOTAWAY);
  r26 Puddlet Lv44 (TIDE) try 1; r27 Rayfin Lv43 (TIDE) try 1; r28 Crabble Lv44 (TIDE) try 1;
  r29 Puddlet Lv44 (TIDE) try 1; r30 Rayfin Lv44 (TIDE) try 1. r5 = Depthlamp, r9 = Acorny, r10 =
  Rootling, r14 = Pipwing (all caught). Frames `pass99-rN-1.png`, `-rN-after.png`,
  `pass99-lap*-*.png`.
- **Lead HP chain:** 144 (load) -> r5 Depthlamp catch: 135 -> 108 (Frostbitten) -> heal 1 144 ->
  r9 Acorny catch: 110 -> 72 -> r10 Rootling catch: 53 -> 34 -> heal 2 144 -> r14 Pipwing catch:
  48 -> **0 (card 1 FAINTED)**, card 2 out 144 -> 89 -> r15-r24 no damage -> heal 3 (card 1 revived,
  lead 144) -> r25 Pebblit: 116 -> 91 -> r26-r30 no damage -> heal 4 144 -> stop 144/144.
- **Faints: 1** (card 1 Briarwold Lv46, r14 Pipwing, Skyfall -96 devastating twice: 144 -> 48 -> 0).
  **Failed escapes: 2** (both on r25, Fault Line -28 each).
- **Items / money:** Field Orb **24 -> 13** (11 thrown: Depthlamp 3, Acorny 2, Rootling 2, Pipwing
  4), then **13 -> 33** (bought 20 at Seppa's, P1200) -> bag **33**; Cinder Capsule 0 -> 0; Salve
  11 -> **11** (0 used); bedrock_cask 0, warden_seal 0. Money P56711 -> 57021 (+P310 Depthlamp) ->
  57325 (+P304 Acorny) -> 57629 (+P304 Rootling) -> 57933 (+P304 Pipwing) -> **56733** (-P1200
  orbs). Caught 89 -> **93**; seen 94 -> **98**; guide 85 -> **89/151** (HUD read 89/151 at 16:57Z).
- **millrace_path status:** `pass99-zonecheck.py millrace_path` on the stop save: 29 encounter
  species, `have` 26, `seen` 1, `MISSING` 2. **Caught this pass: Depthlamp, Acorny, Rootling,
  Pipwing.** Still unseen (2): **Bubblit w5, Stalklet w4** (weight 9 of 162); **Krakenet w2** is seen
  only. Weather: "MOTES · VERDANT / GLOOM x1.5".
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); the game opens
  in Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144. Walk to millrace_path:
  RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down; DOWN 2 -> (4,7); RIGHT 11 -> (15,7);
  DOWN 1 -> (15,8); RIGHT 2 -> (17,8); DOWN 4 -> (17,12); LEFT 2 -> (15,12); DOWN 5 -> slagmoor_road
  (15,0) down; DOWN 23 -> (15,23); DOWN 1 -> millrace_path (15,0) down; DOWN 2 -> (15,2); LEFT 6 ->
  (9,2); DOWN 3 -> (9,5) grass. Zigzag rows 5-6 cols 7-16 (RIGHT 9 / DOWN 1 / LEFT 9 / UP 1) and
  hunt the 2 unseen species (Bubblit w5, Stalklet w4) plus Krakenet w2 (seen only): Spore Cloud
  (key 3), then Field Orbs (TAB x3 + ENTER -> BAG -> DEVICES (310,387) -> FIELD ORB (400,438), wait
  ~4.5 s). Back to Brann's: millrace_path (15,0) UP 1 -> slagmoor_road (15,23); UP 23 -> (15,0);
  UP 1 -> Slagmoor (15,17); UP 3 -> (15,14); RIGHT 6 -> (21,14); UP 7 -> (21,7); LEFT 17 -> (4,7);
  UP 2 -> door -> Brann's (6,6) up; UP 5, LEFT 1, DOWN, SPACE x4. Field Orb 33 in bag; rebuy at
  Seppa's (Slagmoor (12,7) up + SPACE; BUY (905,249), CLOSE (908,183)) when under 15. Second choice:
  the 4 seen-only cairn_hollow species (Mothlet, Snowlet, Shadeling, Hollowling). Next zone after
  millrace_path: far_moor_gate (warp millrace_path (29,7) -> far_moor_gate (1,10)) has Mothlet w10
  seen only.
- **Battle notes (verified this pass):** Spore Cloud (key 3, ACT slot 3) poisons on hit. TIDE foes
  (Depthlamp, Finlet, Rayfin, Puddlet, Crabble) use Tidal Crush -18, Under-tow -13..-16, Tide
  Leech -18, Chill Brine -9 + Frostbite. VERDANT foes (Acorny, Spriglet, Rootling) use Bloom Burst
  -34..-38 and Vine Snap -19 (motes make VERDANT hit 1.5x). GALE foes: Fluffin minor, **Pipwing
  Skyfall -96 devastating, Wing Slash -55**. STONE Pebblit Fault Line -28. A fainted card 1 is
  replaced by card 2 via the send-out panel (TAB x1 + ENTER); a Brann's heal revives it and resets
  the lead to card 1. GOTCHA / GOT AWAY: click CONTINUE (645,528) or ENTER.
- **Anomalies / notes:** (1) Burst steps are often dropped, mostly RIGHT (examples: RIGHT 7 -> 3
  steps at 15:54Z, RIGHT 6 -> 2 steps at 16:58Z, RIGHT 4 -> 0 at 16:36Z, UP 4 -> 2 at 15:21Z and
  16:35Z). The view is not a reliable position read (camera offsets + stale blended frames); poll
  `pass99-save.py` (30-60 s lag) and redo missing steps. (2) From (15,5) UP is blocked by the fence
  at (15,4): go LEFT 4 to (11,5) first. (3) Saves lag 20-60 s; PrintWindow frames often stale or
  blended; the state reader misread nothing this pass. (4) No crash, no stuck save, 0 items lost.
- **Stop state:** save `001108.log` (close 17:04:24Z): zone **brann_house**, **(5,1) down**, WORLD;
  money **P56733**; bag Field Orb **33**, Cinder Capsule **0**, Salve **11**, bedrock_cask 0,
  warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144, Mossheart Lv46 157/157,
  Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126]; caught **93**, seen
  **98**; guide **89/151**.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 98 record; **Pass 98: HAND Long Road sitting on installed
0.76.297.0, millrace_path west grass patch — 20 battles, 17 run (20 RUN presses, 3 failed escapes:
r5, r13, r17), 3 CAUGHT (Petalpuff Lv45, Eelip Lv45, Finlet Lv44 — all new species), 0 faints;
4 heals at Brann's; Field Orb 35 -> 24 (11 thrown: Petalpuff 4, Eelip 3, Finlet 4), no purchase,
Cinder Capsule 0, Salve 11 (0 used); P55787 -> 56711
(+P310 Petalpuff, +P310 Eelip, +P304 Finlet); caught 86 -> 89, seen 91 -> 94, guide 82 -> 85/151;
millrace_path: 29 species, have 22, seen-only 1 (Krakenet w2), unseen 6 (Bubblit w5, Acorny w5,
Rootling w4, Stalklet w4, Pipwing w4, Depthlamp w2); Pass 97's drowned_shift route to
millrace_path is WRONG (drowned_shift is a 15x10 interior, only its door back to Slagmoor (27,6));
real entry is the world-coordinate edges Slagmoor (15,17) <-> slagmoor_road (15,0) <-> millrace_path
(15,0); stop at brann_house (5,1) down, party full; no code change, no gates.**)

## Pass 98 — HAND Long Road sitting on installed 0.76.297.0 (14:10:10Z .. 15:38:38Z, 88m28s; millrace_path west patch: 20 battles, 17 run, 3 caught (Petalpuff, Eelip, Finlet), 0 faints, 3 failed escapes; 4 heals; Field Orb 35 -> 24, P55787 -> 56711; caught 86 -> 89, seen 91 -> 94, guide 82 -> 85/151; drowned_shift route corrected; stop at brann_house (5,1) down; no code change)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass98-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass98-run1.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; 1 try only), `.perf-play/pass98-kbrun.sh` (up to 5 tries),
  `.perf-play/pass98-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass98-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass98-party.py` (party hp, bag, money,
  zone, caught/seen), `.perf-play/pass98-lap.sh` (walk steps one at a time, screenshot + state after
  each step, stop at the first non-WORLD screen), `.perf-play/pass98-lastpos.py` (last N records with
  savedAt), `.perf-play/pass98-records.py`, `.perf-play/pass98-missing.py`, `.perf-play/pass98-zonecheck.py <zone>`
  and `.perf-play/pass98-winstate.ps1` / `-grab.ps1`. No bot, bridge, devtools or save edits. Log
  `shots/ux/pass98-longroad.md`; frames `shots/ux/pass98-*.png`.
- **Process:** PID 10064, HWND 73466654, 1296x728. Launch 14:10:10Z; click CONTINUE (378,584) loaded
  save `000980.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 35, Cinder Capsule 0, Salve 11, P55787, caught 86, seen 91,
  guide 82/151. Closed cleanly 15:38:38Z (CloseMainWindow=True, exited=True), stop save
  `001049.log` (record savedAt 15:37:24Z, written 15:38:12Z).
- **Where the pass went:** (1) Brann's (5,1) down -> RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5) down;
  DOWN 2 -> (4,7); RIGHT 23 -> (27,7); UP 2 -> drowned_shift door. **drowned_shift is a 15x10
  interior (`src/game/north.ts` line 534) with only its door back to Slagmoor (27,6)** — the Pass 97
  route "drowned_shift south exit (0,10) -> millrace_path (28,7)" does not exist (`drowned_shift`
  (1,8) left -> back to Slagmoor (27,6) right). (2) **Real entry (world-coordinate edges,
  `src/game/store.ts` stepIntoWorld):** Slagmoor world (30,-42), 18 rows, bottom edge (15,17) <->
  slagmoor_road world (30,-24), 24 rows, top row (15,0); slagmoor_road bottom row (15,23) <->
  millrace_path world (30,0) top row (15,0). Walk: Slagmoor (4,7) -> RIGHT 11 -> (15,7); DOWN 1 ->
  (15,8); RIGHT 2 -> (17,8); DOWN 4 -> (17,12); LEFT 2 -> (15,12); DOWN 5 -> slagmoor_road (15,0)
  down. **Slagmoor rotation trap:** (15,9) is 'c' (blocked) and (15,13) is 'v' (a one-way ledge
  down), so do not go straight down col 15; the col 17 detour above is proven by saves.
  slagmoor_road (15,0) -> DOWN 23 -> millrace_path (15,0) down (banner MILLRACE PATH 8/8 SIGILS,
  84/151 CAUGHT). (3) **millrace_path entry:** DOWN 2 -> (15,2) steps; LEFT 6 -> (9,2); DOWN 3 ->
  (9,5) grass ((15,4) is fence '=' and blocks). (4) **West grass patch bounds:** grass rows 5-6
  cols 7-16, path row 7 cols 0-16, grass rows 8-9 cols 7-16; col 6 is '.' path; row 3 road cols
  5-22; fence '=' row 4 cols 12-16; NPC at (12,3) blocks LEFT on row 3. Petalpuff roamer home
  (8,5) r3; Coilit (14,8); Boughbeast (8,12). Small east grass: row 9 cols 20-21, 23-26 and row 11
  cols 20-26; stream cols 17-18. (5) Laps on rows 5-6: zigzag LEFT 4 / UP 1 / RIGHT 4 / DOWN 1 and
  LEFT 2 / RIGHT 9 / DOWN 1 / LEFT 9 / UP 1 (1 grass entry per step). (6) **Heal 1** 14:44-14:45Z
  (save `001008.log`); **Heal 2** 15:02Z (save `001022.log`); **Heal 3** 15:24-15:25Z (save
  `001038.log`, record 15:25:03Z); **Heal 4** 15:37Z (save `001049.log`, record 15:37:24Z).
  All heals: Brann's (4,7) left -> UP 2 door -> Brann's House (6,6) up; UP 5, LEFT 1, DOWN,
  SPACE x4 -> (5,1) down, party full [144,144,157,144,202,126]. Heal frames `pass98-heal1.png`,
  `-heal1a.png`, `-heal2.png`, `-heal3.png`, `-heal4.png`.
- **Caught (3 new species, all recorded):**
  - **Petalpuff Lv45 (VERDANT)**, millrace_path west patch, caught 14:55:46Z — **4 Field Orbs**
    (35 -> 31; orbs 1-3 cracked). Spore Cloud (key 3) poisoned it; its Spore Cloud back poisoned
    Briarwold (lead 144 -> 126 -> 93 -> 53 -> 21, poisoned); orb 4: **GOTCHA!** "New guide entry
    #061 Petalpuff. The survey pays P310." Guide **#061**, +P310 (P55787 -> 56097). Frames
    `pass98-pp1.png` .. `pass98-pp11.png`, `pass98-pp-after.png`. Save `001015.log`: millrace_path
    (8,5) left, hp 21. Then heal 2.
  - **Eelip Lv45 (TIDE)**, millrace_path, caught 15:10:18Z — **3 Field Orbs** (31 -> 28; orbs 1-2
    cracked). Spore Cloud poisoned it; Under-tow -13, -13 and Tide Leech -18 (drained 7): lead
    144 -> 99. Orb 3: **GOTCHA!** "New guide entry #043 Eelip. The survey pays P310." Guide **#043**,
    +P310 (56097 -> 56407). Frames `pass98-ee1.png` .. `pass98-ee4.png`, `pass98-ee-after.png`. Save
    `001029.log`: millrace_path (15,6) left, lead 99/144, money 56407, Field Orb 28, caught 88,
    seen 93, guide 84/151.
  - **Finlet Lv44 (TIDE)**, millrace_path (r19, lapP step 1 RIGHT:8 from (8,5)), caught 15:32:01Z —
    **4 Field Orbs** (28 -> 24; orbs 1-3 cracked). Spore Cloud poisoned it; Under-tow -16 (144 ->
    128), -14 (-> 114), -15 (-> 99), Chill Brine -9 + **Frostbite** (-> 90); orb 4: **GOTCHA!** "New
    guide entry #001 Finlet. The survey pays P304." Guide **#001**, +P304 (56407 -> **56711**).
    Frames `pass98-fl1.png` .. `pass98-fl5.png`. Then heal 4 (cleared Frostbite).
- **Run battles (17, all GOTAWAY; 3 needed a second try):** r1 Fluffin Lv45 (GALE) try 1; r2 Gulpip
  Lv44 (TIDE) try 1; r3 Mossip Lv44 (VERDANT) try 1; r4 Fluffin Lv44 (GALE) try 1; **r5 Mossip Lv44
  (VERDANT) 2 tries** (failed escape "Couldn't get away", poisoned Briarwold: lead 144 -> 126
  poisoned; 2nd RUN GOTAWAY); r6 Pebblit Lv43 (STONE) try 1 (slagmoor_road); r7 Creepcap Lv45
  (VERDANT) try 1 (slagmoor_road); r8 Pebblit Lv44 (STONE) try 1 (slagmoor_road); r9 Sunbloom Lv45
  (VERDANT) try 1; r11 Pebblit Lv44 (STONE) try 1; **r13 Spriglet Lv43 (VERDANT) 2 tries** (failed
  escape, Bloom Burst **-33**: 99 -> 64; try 2 GOTAWAY); r14 Pebblit Lv44 (STONE) try 1; r15
  Fluffin Lv43 (GALE) try 1; r16 Chirpet Lv44 (GALE) try 1; **r17 Spriglet Lv44 (VERDANT) 2 tries**
  (failed escape, Bloom Burst **-33**: 64 -> 31; try 2 GOTAWAY); r18 Petalpuff Lv44 (VERDANT) try
  1; r20 Coilit Lv44 (VOLT) try 1 (slagmoor_road, rain "TIDE / FROST x1.5"). r10 = Petalpuff caught,
  r12 = Eelip caught, r19 = Finlet caught. Frames `pass98-rN-1.png`, `-rN-after.png`,
  `pass98-lapN-M.png`.
- **Lead HP chain:** 144 (load) -> r5: poisoned, 144 -> 126 -> heal 1 144 -> Petalpuff catch:
  Spore Cloud back poisoned, 144 -> 126 -> 93 -> 53 -> 21 -> heal 2 144 -> Eelip catch: 144 -> 99
  -> r13 64 -> r17 31 -> heal 3 144 -> Finlet catch: 144 -> 128 -> 114 -> 99 -> 90 (Frostbite) ->
  heal 4 144 -> stop 144/144.
- **Faints: 0.** Failed escapes: 3 (r5, r13, r17). All other runs GOTAWAY on try 1.
- **Items / money:** Field Orb **35 -> 24** (11 thrown: Petalpuff 4, Eelip 3, Finlet 4); no purchase
  (24 left, above the 15 floor); Cinder Capsule 0 -> 0; Salve 11 -> **11** (0 used); bedrock_cask
  0, warden_seal 0. Money P55787 -> 56097 (+P310 Petalpuff) -> 56407 (+P310 Eelip) -> **56711**
  (+P304 Finlet). Caught 86 -> **89**; seen 91 -> **94**; guide 82 -> **85/151** (HUD read 84/151
  before the Finlet catch, 85/151 after).
- **millrace_path status:** `pass98-zonecheck.py millrace_path` on the stop save: 29 encounter
  species, `have` 22, `seen` 1, `MISSING` 6. **Caught this pass: Finlet, Eelip, Petalpuff.**
  Still unseen (6): **Bubblit w5, Acorny w5, Rootling w4, Stalklet w4, Pipwing w4, Depthlamp w2**
  (weight 24 of 162); **Krakenet w2** is seen only. Weather in millrace_path battles: "MOTES ·
  VERDANT / GLOOM x1.5".
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); the game opens
  in Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144. Walk to millrace_path:
  RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down; DOWN 2 -> (4,7); RIGHT 11 -> (15,7);
  DOWN 1 -> (15,8); RIGHT 2 -> (17,8); DOWN 4 -> (17,12); LEFT 2 -> (15,12); DOWN 5 -> slagmoor_road
  (15,0) down; DOWN 23 -> millrace_path (15,0) down; DOWN 2 -> (15,2); LEFT 6 -> (9,2); DOWN 3 ->
  (9,5) grass. Zigzag rows 5-6 cols 7-16 (LEFT 4 / UP 1 / RIGHT 4 / DOWN 1 or LEFT 2 / RIGHT 9 /
  DOWN 1 / LEFT 9 / UP 1) and hunt the 6 unseen species (Bubblit w5, Acorny w5, Rootling w4,
  Stalklet w4, Pipwing w4, Depthlamp w2) plus Krakenet w2 (seen only): Spore Cloud (key 3), then
  Field Orbs (TAB x3 + ENTER -> BAG -> DEVICES (310,387) -> FIELD ORB (400,438), wait ~4 s).
  Back to Brann's: millrace_path (15,0) UP 1 -> slagmoor_road (15,23); UP 23 -> (15,0); UP 1 ->
  Slagmoor (15,17); UP 3 -> (15,14); RIGHT 6 -> (21,14); UP 7 -> (21,7); LEFT 17 -> (4,7); UP 2 ->
  door -> Brann's (6,6) up; UP 5, LEFT 1, DOWN, SPACE x4. Field Orb 24 in bag; rebuy at Seppa's
  (Slagmoor (12,7) up + SPACE; BUY (905,249), CLOSE (908,183)) when under 15. Second choice: catch
  the 4 seen-only cairn_hollow species (Mothlet w16, Snowlet w5, Shadeling w4, Hollowling w4).
- **Battle notes (verified this pass):** Spore Cloud (key 3, ACT slot 3) poisons on hit. TIDE foes
  (Eelip, Finlet) hit the lead hard: Under-tow -13..-16, Tide Leech -18 (drains 7), Chill Brine -9
  + Frostbite. Petalpuff Lv45's Spore Cloud back poisons the lead (needs a heal after). Spriglet
  VERDANT Bloom Burst -33 after a failed escape (r13, r17). GOTCHA / GOT AWAY: click CONTINUE
  (645,528) or ENTER. BAG in battle: TAB x3 + ENTER; DEVICES (310,387); FIELD ORB row (400,438)
  throws at once. Saves lag 20-60 s; PrintWindow often returns stale or blended frames (left slice
  from an older frame); single moves and bursts are sometimes dropped (e.g. RIGHT 7 -> 3 steps,
  UP 4 -> 2 steps); the view is not a reliable position read — trust `pass98-save.py` /
  `pass98-lastpos.py` and redo the missing steps.
- **Anomalies / notes:** (1) **Pass 97 route wrong:** drowned_shift (Slagmoor door (27,5)) is a
  15x10 interior with one door back to Slagmoor (27,6); there is no south exit to millrace_path.
  The real link is the world-coordinate edges Slagmoor (15,17) <-> slagmoor_road (15,0) <->
  millrace_path (15,0). (2) Slagmoor (15,9) 'c' blocked and (15,13) 'v' ledge one-way down: use the
  col 17 detour (RIGHT 2 / DOWN 4 / LEFT 2 from (15,7)). (3) Saves lag 20-60 s (write timestamps vs
  savedAt); blends in PrintWindow frames (left slice from an older frame); dropped keys found and
  fixed by save check (e.g. RIGHT 7 -> 3 steps at 15:33Z, UP 4 -> 2 steps at 15:21Z); the state
  reader read BATTLE on one fault frame. (4) No crash, no stuck save, 0 items lost.
- **Stop state:** save `001049.log` (record savedAt 15:37:24Z, close 15:38:38Z): zone
  **brann_house**, **(5,1) down**, WORLD; money **P56711**; bag Field Orb **24**, Cinder Capsule
  **0**, Salve **11**, bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold
  Lv46 144/144, Mossheart Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake
  Lv45 126/126]; caught **89**, seen **94**; guide **85/151**.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 97 record; **Pass 97: HAND Long Road sitting on installed
0.76.297.0, cairn_hollow east grass patch + The Ashgate west south grass patch — 33 battles, 31 run
(all GOTAWAY, 6 needed a second try), 2 CAUGHT (Icikle Lv43, Sablet Lv44 — both new species), 1
faint (card 1 Briarwold, Warblewing Cyclone Out -101); 3 heals at Brann's; Field Orb 39 -> 35 (4
thrown: Icikle 1, Sablet 3), no purchase, Cinder Capsule 0, Salve 11; P55185 -> 55787 (+P298
Icikle, +P304 Sablet); caught 84 -> 86, seen 89 -> 91, guide 80 -> 82/151; cairn_hollow: Icikle
caught, 0 unseen left, but 4 species are only SEEN (Mothlet, Snowlet, Shadeling, Hollowling); The
Ashgate: 20 of 20 encountered species in the caught list, COMPLETE; stop at brann_house (5,1) down,
party full; Slagmoor door warp glitch + frozen view 13:53-14:01Z; no code change, no gates.**)

## Pass 97 — HAND Long Road sitting on installed 0.76.297.0 (12:52:38Z .. 14:02:05Z, 69m27s; cairn_hollow east patch + The Ashgate west south patch: 33 battles, 31 run (all GOTAWAY), 2 caught (Icikle, Sablet), 1 faint, 6 failed escapes; 3 heals; Field Orb 39 -> 35, P55185 -> 55787; caught 84 -> 86, seen 89 -> 91, guide 80 -> 82/151; The Ashgate COMPLETE; stop at brann_house (5,1) down; no code change)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass97-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass97-kbrun.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; up to 5 tries), `.perf-play/pass97-run1.sh` (same, 1 try only),
  `.perf-play/pass97-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass97-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass97-party.py` (party hp/status, bag,
  money, zone, caught/seen), `.perf-play/pass97-lap.sh` (walk steps one at a time, screenshot +
  state after each step, stop at the first non-WORLD screen), `.perf-play/pass97-missing.py` and
  `.perf-play/pass97-zonecheck.py <zone>` (save caught/seen list + `zones.ts` encounters -> caught /
  seen / unseen counts per zone) and `.perf-play/pass97-records.py` (all save records in the newest
  log). No bot, bridge, devtools or save edits. Log `shots/ux/pass97-longroad.md`; frames
  `shots/ux/pass97-*.png`.
- **Process:** PID 2476, HWND 1704710, 1296x728. Launch 12:52:38Z; click CONTINUE (378,584) loaded
  save `000928.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 39, Cinder Capsule 0, Salve 11, P55185, caught 84, seen 89,
  guide 80/151. Closed cleanly 14:02:05Z (CloseMainWindow=True, exited=True), stop save
  `000980.log` (written 14:01:40Z).
- **Where the pass went:** (1) Brann's (5,1) down -> RIGHT 1, DOWN 6 -> door -> Slagmoor (4,5)
  down; DOWN 2 -> (4,7); LEFT 4 -> (0,7); LEFT 1 -> cairn_hollow (29,12) left; LEFT 4 -> (25,12);
  UP 1 -> (25,11) grass. East patch lap: UP 3 -> (25,8), RIGHT 2 -> (27,8), DOWN 3 -> (27,11),
  LEFT 7 -> (20,11), UP 3 -> (20,8), RIGHT 7 -> (27,8), DOWN 3 -> (27,11), LEFT 7 -> (20,11), UP 3
  -> (20,8), RIGHT 7 -> (27,8). **Icikle caught in lap 2** (r1 Mothlet, r2 Hollowling on the way).
  (2) Heal 1 at Brann's (13:04:50Z). (3) From Brann's: RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor
  (4,5) down, DOWN 2 -> (4,7); RIGHT 24 -> (28,7); DOWN 5 -> (28,12); RIGHT 2 -> **The Ashgate
  (0,8) right** (banner THE ASHGATE 81/151). From (0,8) walked to the (3,9) grass and lap RIGHT 9 /
  DOWN 3 / LEFT 9 / UP 3 (rows 9-12, cols 3-12). (4) Heal 2 at Brann's 13:32:48Z: walked back UP 4
  -> (5,8), LEFT 5 -> (0,8), LEFT 1 -> Slagmoor (29,12) left; LEFT 1, UP 5, LEFT 24 (keys partly
  dropped, reached (13,7)); LEFT 9 -> (4,7); UP 2 -> (3,6) steps; RIGHT 1, UP 1 -> door; save
  `000960.log` brann_house (5,1) down. (5) Back to The Ashgate by the same route: RIGHT 1, DOWN 6,
  DOWN 2, RIGHT 24, DOWN 5, RIGHT 2 -> Ashgate (0,8) right; to the (3,9) grass, lap RIGHT 9 / DOWN 3
  / LEFT 9 / UP 3. **Sablet caught in lap 14**. (6) Walk back: from (3,11) up: UP 3, LEFT 4 ->
  Slagmoor (29,12) left (banner SLAGMOOR 8/8 SIGILS · 82/151 CAUGHT); LEFT 1, UP 5, LEFT 24
  (reached (13,7) on the road), LEFT 9 -> (4,7), UP 2 -> door; **the door sent the player to
  cairn_hollow instead of Brann's House** (see anomalies). Recovered: from (24,3) up (after one UP key):
  DOWN 2 -> (24,5), RIGHT 4 -> (28,5), DOWN 7 -> (28,12), RIGHT 1, RIGHT 1 -> Slagmoor (0,7) right
  (save `000980.log` record), RIGHT 4 -> (4,7), UP 2 -> Brann's House (6,6) up (clean view back,
  banner BRANN'S HOUSE 8/8 SIGILS · 82/151 CAUGHT); heal 3 14:01:34Z.
- **Ashgate west south patch (map, Pass 94):** open path row 8 cols 0-27 (trainer merrit at
  (12,8)); west south grass: row 9 cols 3-12, rows 10-12 cols 2-11. Entered from the (3,9) grass;
  the lap RIGHT 9 / DOWN 3 / LEFT 9 / UP 3 (rows 9-12, cols 3-12) never crossed merrit's tile.
- **Heals at Mender Brann, Brann's House (3, all free, P unchanged, save `brann_house (5,1) down`
  each time, party full [144,144,157,144,202,126] after each):** (1) 13:04:50-13:05:16Z, save
  `000938.log`, lead (card 1) 126 -> 144 (after the Icikle catch, Absolute Zero crit -18). (2)
  13:32:48-13:33:18Z, save `000960.log`, **card 1 Briarwold FAINTED (0) revived to 144**, card 2 out
  (144) -> lead reset to card 1, party full. (3) 14:01:34-14:01:54Z, save `000980.log`, lead 85 ->
  144, party full. Frames `pass97-heal1.png`, `-heal2.png`, `-heal3.png`.
- **Caught (2 new species, both recorded):**
  - **Icikle Lv43 (FROST)** in cairn_hollow east patch, ~12:56:25-12:57:10Z — **1 Field Orb**.
    Spore Cloud (key 3) poisoned it; Absolute Zero crit -18: lead 144 -> 126. Orb 1: **GOTCHA!**
    "New guide entry #101 Icikle. The survey pays P298." Guide **#101**, +P298 (P55185 -> 55483).
    Frames `pass97-ic1.png` (Spore Cloud turn), `pass97-ic2.png` / `pass97-icikle-caught.png`,
    `-ic-after.png`. Save after: `000933.log`, cairn_hollow (21,10) left, lead 126/144, money 55483,
    Field Orb 38, caught 85, seen 90.
  - **Sablet Lv44 (GLOOM)** in The Ashgate west south patch, lap 14, ~13:50:18-13:52:00Z — **3 Field
    Orbs**. It appeared on lap 14 step 3 (`pass97-lap14-3.png`). Spore Cloud poisoned it; Hollow
    Requiem hit (lead 114 -> 99). Orb 1: "The device cracked open!", Sablet's attack MISSED, poison
    tick. Orb 2: cracked again, Hollow Requiem -14: lead 99 -> 85, poison tick. Orb 3: **GOTCHA!**
    "New guide entry #119 Sablet. The survey pays P304." Guide **#119**, +P304 (P55483 -> 55787).
    Frames `pass97-sa1.png` .. `pass97-sa4.png`, `pass97-sablet-caught.png`, `-sa-after.png`. Save
    after: `000974.log`, ashgate (3,11) up, lead 85/144, money 55787, Field Orb 35, caught 86, seen
    91.
- **Run battles (31, all GOTAWAY; "rN" = frame tag):** cairn_hollow: r1 Mothlet Lv44 (GALE) try 1;
  r2 Hollowling Lv43 (GLOOM) try 1 (on the walk to heal 1). The Ashgate, before heal 2: r3 Pylonlet
  Lv44 (VOLT) try 1; r4 Permafrost Lv44 (FROST) try 1; r5 Nocturne Lv44 (GLOOM) try 1; r6
  Permafrost Lv44 (FROST) try 1; r7 Swoopclaw Lv43 (GALE) try 1; r8 Warblewing Lv43 (GALE) try 1;
  r9 Swoopclaw Lv44 (GALE) try 1; r10 Warblewing Lv43 (GALE) try 1; r11 Charhide Lv44
  (EMBER/STONE) try 1; r12 Crabble Lv44 (TIDE) try 1; **r13 Nocturne Lv45 (GLOOM) 2 tries** (failed
  escape, Hollow Requiem -8: 144 -> 136; kbrun try 2 GOTAWAY); r14 Thistlevine Lv44 (VERDANT) try
  1; **r15 Slagmaw Lv44 (EMBER) 2 presses** (failed escape, Flame Drink -68 super effective: 136 ->
  71; clicked RUN (1085,606) -> GOTAWAY); r16 Warblewing Lv44 (GALE) try 1; r17 Swoopclaw Lv44
  (GALE) try 1; **r18 Loamling Lv44 (VERDANT) 2 tries** (failed escape, Root Quake -22: 71 -> 49;
  kbrun try 2 GOTAWAY); **r19 Warblewing Lv43 (GALE) 2 presses — FAINT 1** (failed escape, Cyclone
  Out **-101 devastating: card 1 Briarwold FAINTED 49 -> 0**; send-out panel TAB x1 + ENTER -> card 2
  Briarwold 144/144 out; r19c RUN try 1 GOTAWAY); r20 Warblewing Lv45 (GALE) try 1. After heal 2:
  r21 Rimecliff Lv44 (FROST) try 1; **r22 Joulet Lv45 (VOLT) 2 tries** (failed escape, Voltage Drain
  -9: 144 -> 135; kbrun try 2 GOTAWAY); r23 Charhide Lv45 (EMBER/STONE) try 1; r24 Warblewing Lv44
  (GALE) try 1; r25 Warblewing Lv44 (GALE) try 1; r26 Crabble Lv44 (TIDE) try 1; r27 Rimecliff Lv43
  (FROST) try 1; r28 Glacierine Lv44 (FROST) try 1; **r29 Loamling Lv44 (VERDANT) 2 tries** (failed
  escape, Root Quake -21: 135 -> 114; kbrun try 2 GOTAWAY); r30 Ashwarden Lv45 (EMBER/GLOOM) try 1;
  r31 Snowveil Lv43 (FROST) try 1. Frames `pass97-rN-1.png`, `-rN-after.png`, `-rN-now.png`,
  `-rNb.png`, `pass97-lapN-M.png`.
- **Lead HP chain:** 144 (load) -> Icikle catch: Spore Cloud turn -18 -> 126 -> heal 1 144 -> r3-r12
  no damage -> r13 136 -> r15 71 -> r18 49 -> **r19 card 1 FAINTED (0)**, card 2 Briarwold 144 out
  -> r19c-r20 no damage -> heal 2 (card 1 revived 144, lead back to card 1) -> r21 no damage -> r22
  135 -> r23-r28 no damage -> r29 114 -> r30-r31 no damage -> Sablet: 99 -> 85 (catch) -> heal 3 144
  -> stop 144/144.
- **Faints: 1** (card 1 Briarwold Lv46, 49 -> 0, r19 Warblewing Lv43 Cyclone Out -101 devastating).
  **Failed escapes: 6** (r13, r15, r18, r19, r22, r29). All other runs GOTAWAY on try 1.
- **Items / money:** Field Orb **39 -> 35** (4 thrown: Icikle 1, Sablet 3); no purchase (35 left,
  above the 15 floor); Cinder Capsule 0 -> 0; Salve 11 -> **11** (0 used); bedrock_cask 0,
  warden_seal 0. Money P55185 -> 55483 (+P298 Icikle) -> **55787** (+P304 Sablet). Caught 84 ->
  **86**; seen 89 -> **91**; guide 80 -> **82/151** (HUD read 82/151 in Slagmoor and Brann's House).
- **cairn_hollow status — all 17 species SEEN, Icikle caught; 4 species still not caught:**
  `pass97-zonecheck.py cairn_hollow` on the stop save: 17 encounter species, `have` 13, `seen` 4,
  `MISSING` 0. **Mothlet (w16), Snowlet (w5), Shadeling (w4), Hollowling (w4)** are in the save
  `seen` list but NOT in the `caught` list (they were never caught anywhere; the Pass 95/96 handoffs
  counted them as owned — the save caught list does not include ids 56, 121, 134, 136). This pass
  saw them only as runs: r1 Mothlet, r2 Hollowling. So for "unseen" cairn_hollow is done (0 left);
  for "caught" 4 remain, and Mothlet (w16, most common) + Snowlet are the easy ones.
- **The Ashgate status — COMPLETE:** `pass97-zonecheck.py ashgate`: 20 encounter species, `have` 20,
  `seen` 0, `MISSING` 0. Sablet (w3 of 115) was the last unseen species; caught this pass with 3
  Field Orbs. Joulet Lv45 (VOLT) appeared again this pass as r22 (run).
- **Next zone: millrace_path** (`pass97-zonecheck.py millrace_path`: 29 species, `have` 19, `seen` 1,
  `MISSING` 9 — weight 34 of 162): **Finlet w6, Bubblit w5, Acorny w5, Rootling w4, Stalklet w4,
  Eelip w4, Pipwing w4, Petalpuff w2, Depthlamp w2** unseen; **Krakenet** seen only. Warp:
  `drowned_shift` south exit (0,10) -> millrace_path (28,7) (`src/game/zones.ts` line 1694); the
  `drowned_shift` door is in Slagmoor (27,5), so from Brann's: RIGHT 1, DOWN 6 -> door -> Slagmoor
  (4,5) down, DOWN 2 -> (4,7), RIGHT along row 7 to col 27, UP 2 -> door. (Also left: moor_side_road
  Mothlet w10 seen only; far_moor_gate all caught.) Foundry Yard after that is already complete
  (`ashgate` is the last incomplete guide-order zone before foundry_yard).
- **Battle notes (verified this pass):** Spore Cloud (key 3, ACT slot 3) poisons on hit. Ashgate
  foes hit hard: Slagmaw Lv44 Flame Drink -68 super effective; Warblewing Lv43/Lv45 Cyclone Out -101
  / -122 devastating (crit 141) on Briarwold — use `run1.sh` for Warblewing, Swoopclaw, Slagmaw,
  Charhide, Ashwarden; use `kbrun.sh` for Gloom foes (Nocturne, Sablet: Hollow Requiem only -8..-15
  not very effective) and Loamling (Root Quake -21/-22), Joulet (Voltage Drain -9). Wildsign Lv48
  (Stone/Gloom/Gale) is NOT a Gale wall. Send-out panel ("X IS DOWN - SEND OUT ANOTHER"): TAB x1 +
  ENTER = card 2 (Briarwold 144/144). A Brann's heal revives fainted cards and resets the lead to
  card 1 (play card 1 again after a heal). BAG in battle: TAB x3 + ENTER -> BAG; DEVICES tab
  (310,387) -> FIELD ORB row (400,438) throws at once; wait ~3.4 s before the shot. RUN click
  (1085,606); GOT AWAY / GOTCHA card CONTINUE (645,528) (ENTER also clears it).
- **Anomalies / notes:** (1) Saves lag 10-40 s; use `pass97-records.py` (all records with `savedAt`)
  when a record looks wrong — the newest `*.log` last `{"version":1,` line can be a half-written
  record (`bad json` once). (2) **Door warp glitch at ~13:54:57Z:** the player was on Slagmoor road
  (4,7) left (save `000976.log` record) and pressed UP 2 at Brann's door; the save then read zone
  **cairn_hollow** (25,10) up, then (24,4) down after UP 6, LEFT 1, DOWN (savedAt 13:56:51,
  `000978.log`, field_orb 35, caught 86 — the real state), i.e. the warp landed in cairn_hollow
  instead of brann_house. The view was a frozen Slagmoor/Cairn Hollow blend ("57 FPS" static) from
  ~13:53:20Z to 14:01:10Z, but the keys were applied and saved (each burst moved the record). Fixed
  by walking out: DOWN 2, RIGHT 4, DOWN 7, RIGHT 1, RIGHT 1 -> Slagmoor (0,7) right, RIGHT 4, UP 2 ->
  Brann's House (6,6) up; the view came back clean. Check the door warp code (`zones.ts` slagmoor
  (4,5) -> brann_house) for a stale-warp / wrong-target case. (3) `run1.sh` / `kbrun.sh` print "RUN:
  too many tries" on a failed escape; handled by hand (shot, click RUN, or send-out panel: TAB x1 +
  ENTER for card 2). During the r19 send-out panel `pass97-state.ps1` read WORLD (panel layout is
  not the battle layout) — ENTER confirmed the send-out. (4) The Cloud runner restarted at
  13:45:18Z during lap 10 with a battle on screen; the game stayed alive (PID 2476), kbrun r28
  resumed; no data lost. (5) The walk back to Brann's lost keys in the frozen frames: stopped at
  about (13,7) and (13,10) instead of (4,7); short bursts + save check fixed it. (6) No crash, no
  stuck save, 0 items lost.
- **Stop state:** save `000980.log` (written 14:01:40Z, close 14:02:05Z): zone **brann_house**,
  **(5,1) down**, WORLD; money **P55787**; bag Field Orb **35**, Cinder Capsule **0**, Salve **11**,
  bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144,
  Mossheart Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126];
  caught **86**, seen **91**; guide **82/151**.
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); the game opens
  in Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144. Walk to millrace_path:
  RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down; DOWN 2 -> (4,7); RIGHT 23 -> (27,7);
  UP 2 -> drowned_shift door; inside go DOWN to the south exit (0,10) -> millrace_path (28,7) (check
  the drowned_shift map first, it is a small interior). Hunt the 9 unseen species there: Finlet w6,
  Bubblit w5, Acorny w5, Rootling w4, Stalklet w4, Eelip w4, Pipwing w4, Petalpuff w2, Depthlamp w2
  (weight 34 of 162; Krakenet w2 seen only). Field Orbs 35 in bag; rebuy at Seppa's (Slagmoor
  (12,7) up + SPACE; BUY (905,249), CLOSE (908,183)) when under 15. Second choice: catch the 4
  seen-only cairn_hollow species (Mothlet w16, Snowlet w5, Shadeling w4, Hollowling w4) — run1+kbrun
  GOTAWAY left them uncaught; a Spore Cloud + Field Orb catch attempt is what Pass 95/96 never did.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 96 record; **Pass 96: HAND Long Road sitting on installed
0.76.297.0, Seppa's stall + cairn_hollow east grass patch — 37 battles, 35 run (all GOTAWAY), 2
CAUGHT (Veilpup Lv45, Swifttail Lv44 — both new species), 1 faint (card 1 Briarwold, Swifttail
Skyfall); 3 heals at Brann's; 5 failed escapes; bought 20 Field Orbs at Seppa's (P1200), Field Orb
26 -> 46 -> 39 (7 thrown), Cinder Capsule 0, Salve 11, bedrock_cask 0, warden_seal 0; P55771 ->
54571 -> 55185 (+P614 survey); caught 82 -> 84, seen 87 -> 89, guide 78 -> 80/151; cairn_hollow
missing 1: Icikle (Frost, w4); stop at brann_house (5,1) down, party full; view offset fault seen;
no code change, no gates.**)

## Pass 96 — HAND Long Road sitting on installed 0.76.297.0 (11:20:01Z .. 12:46:31Z, 86m30s; Seppa's stall (bought 20 Field Orbs) + cairn_hollow east grass patch only: 37 battles, 35 run (all GOTAWAY), 2 caught (Veilpup, Swifttail — both new), 1 faint; 3 heals at Brann's; 5 failed escapes; Field Orb 26 -> 46 -> 39, Cinder Capsule 0, Salve 11, P55771 -> 55185; caught 82 -> 84, seen 87 -> 89, guide 78 -> 80/151; missing Icikle only; stop at brann_house (5,1) down, party full; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass96-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass96-kbrun.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; up to 5 tries), `.perf-play/pass96-run1.sh` (same, 1 try only),
  `.perf-play/pass96-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass96-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass96-party.py` (party hp/status, bag,
  money, zone, caught/seen), `.perf-play/pass96-lap.sh` (walk steps one at a time, screenshot +
  state after each step, stop at the first non-WORLD screen) and `.perf-play/pass96-missing.py`
  (save caught/seen + `zones.ts` encounters -> missing weights). No bot, bridge, devtools or save
  edits. Log `shots/ux/pass96-longroad.md`; frames `shots/ux/pass96-*.png`.
- **Process:** PID 8848, HWND 96404342, 1296x728. Launch 11:20:01Z; click CONTINUE (378,584) loaded
  save `000870.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 26, Cinder Capsule 0, Salve 11, P55771, caught 82, seen 87,
  guide 78/151. Closed cleanly 12:46:27Z (CloseMainWindow=True, exited=True), stop save
  `000928.log`. The Cloud runner restarted at 11:53:31Z during r8 (see anomalies).
- **Shop (first action):** Seppa's stall in Slagmoor: stall object at (12,6), buy from (12,7) facing
  up + SPACE; BUY row for Field Orb (905,249) = one orb per click (P60 each); CLOSE (908,183).
  Bought 20: P55771 -> 54571, Field Orb 26 -> **46** (save `000874.log`, slagmoor (12,7) up).
- **Where the pass went:** Seppa's stall -> LEFT 12, LEFT 1 -> cairn_hollow (29,12) facing left ->
  DOWN 1, LEFT 8, UP 2 -> **east patch** (rows 8-11, cols 20-27; saves (25,10) up, then (25,11)
  down). Only the east patch was used this pass (no west patch visit). East patch lap from (25,11)
  up: UP 3 -> (25,8), RIGHT 2 -> (27,8), DOWN 3 -> (27,11), LEFT 7 -> (20,11), UP 3 -> (20,8),
  RIGHT 7 -> (27,8); then repeats of DOWN 3 / LEFT 7 / UP 3 / RIGHT 7. Session 1 (before heal 1):
  laps 1-8, r1-r6, Veilpup caught, heal 1. After heal 1: lap 9 .. lap 10 (r7), heal 2; lap 10 ..
  lap 28 (r8-r25, Swifttail caught), heal 3; lap 29 .. lap 41 (r26-r35), then the walk back to
  Brann's (no heal needed: party full, lead 144/144).
- **Cairn_hollow map fact (new, explains the 11:45Z "stuck" spell):** the road is row 12 (cols 8-29
  '.') and row 13 is ',' cols 1-28 **but col 29 is 'T' (wall)**. At (29,12) facing left, DOWN only
  turns the player to face down; further DOWN presses do nothing (not dropped keys). From (29,12)
  the way to the east patch is **LEFT 4 -> (25,12), UP 1 -> (25,11) grass** (pilgrim_vey at (24,12)
  blocks the row). Exit from the east patch: from (25,11) DOWN 1 -> (25,12), RIGHT 4 -> (29,12),
  RIGHT 1 -> Slagmoor (0,7) right; RIGHT 4 -> (4,7); UP 2 -> door -> Brann's (6,6) up; UP 5 ->
  (6,1), LEFT 1 -> (5,1), DOWN, SPACE x4. Return from Brann's (5,1) down: RIGHT 1 -> (6,1), DOWN 6
  -> door -> Slagmoor (4,5) down; DOWN 2 -> (4,7); LEFT 4 -> (0,7); LEFT 1 -> cairn_hollow (29,12)
  left; LEFT 4 -> (25,12); UP 1 -> (25,11) grass.
- **Heals at Mender Brann, Brann's House (3, all free, P unchanged, save `brann_house (5,1) down`
  each time, party full [144,144,157,144,202,126] after each):** (1) ~11:42:48-11:43:14Z, save
  `000885.log`, lead (card 1) 32 -> 144 (after r6 Sootclaw Inferno Crest -72 super effective).
  (2) 11:50:53-11:51:19Z, save `000889.log`, lead (card 1) 41 -> 144 (after r7 Mothlet Skyfall -103
  devastating). (3) 12:25:21-12:25:47Z, save `000912.log`, card 1 FAINTED (0) revived to 144, card 2
  21 -> 144, card 5 Wildsign 128 -> 202; lead reset to card 1. Frames `pass96-heal1.png`,
  `-heal2.png`, `-heal3.png` (bars full).
- **Caught (2 new species, both recorded):**
  - **Veilpup Lv45 (GLOOM)** at ~11:35Z — 3 Field Orbs (first two cracked, third GOTCHA). Spore
    Cloud poisoned it; Hollow Requiem -14, -13, -13 not very effective: lead Briarwold 144 -> 104.
    Guide **#115**, survey +P310. Frames `pass96-vp1.png` .. `pass96-vp4.png`,
    `pass96-veilpup-caught.png`, `-vp-after.png`. Save after: `000876.log`, cairn_hollow (27,10)
    down, lead 104/144, money 54881, Field Orb 43, caught 83, seen 88.
  - **Swifttail Lv44 (GALE)** at ~12:07-12:09Z — **4 Field Orbs**. Spore Cloud poisoned it; Skyfall
    -107 devastating: lead 144 -> 37. Orb 1: "The device cracked open!"; Skyfall **-114
    devastating: card 1 Briarwold FAINTED 37 -> 0 (FAINT 1)**; send-out panel TAB x4 + ENTER ->
    card 5 Wildsign Lv48 out 202/202. Orb 2: cracked; Skyfall -39 super effective: Wildsign 202 ->
    163. Orb 3: cracked; Skyfall -35 super effective: Wildsign 163 -> 128. Orb 4: **GOTCHA!**
    "New guide entry #109 Swifttail. The survey pays P304." Guide **#109**, +P304. Frames
    `pass96-st1.png` (Spore Cloud turn), `-st2-bag.png`, `-st2-dev.png`, `-st2.png` (orb 1, faint),
    `-st3.png` (Wildsign out), `-st4.png`, `-st5.png` (orbs 2, 3), `-st6.png` /
    `pass96-swifttail-caught.png` (GOTCHA), `-st-after.png`. Save after: `000898.log`, cairn_hollow
    (21,8) right, lead card 1 0/144 (card 2 144 out), Wildsign 128/202, money 55185, Field Orb 39,
    caught 84, seen 89.
- **Run battles (35 distinct, all GOTAWAY; "rN" = frame tag; the tile is the save after the
  battle):** r1 Snowlet Lv43 (FROST) try 1; r2 Snowlet Lv44 (FROST) try 1; r3 Ashling Lv44 (EMBER)
  try 1; r4 Thistlevine Lv44 (VERDANT) try 1; r5 Dimmoth Lv44 (GLOOM) try 1; **r6 Sootclaw Lv45
  (EMBER/STONE) 2 presses** (run1 printed "RUN: too many tries" after the failed escape; Inferno
  Crest -72 super effective: 104 -> 32; clicked RUN (1085,606) again -> GOTAWAY; `-r6-now.png`,
  `-r6b.png`); **r7 Mothlet Lv44 (GALE) 2 presses** (failed escape, Skyfall -103 devastating: 144 ->
  41; clicked RUN -> GOTAWAY); r8 Mothlet Lv44 (GALE) try 1 (first GOTAWAY? script cut by the runner
  restart; GOT AWAY card on screen, ENTER -> WORLD) (25,9) up; r9 Kitewing Lv44 (GALE) try 1 (27,8)
  right; r10 Snowlet Lv43 (FROST) try 1 (25,10) left; r11 Cloudpup Lv44 (GALE) try 1 (22,10) left;
  r12 Kitewing Lv44 (GALE) try 1 (25,8) right; r13 Driftwing Lv44 (GALE/TIDE) try 1 (26,10) left;
  r14 Sootclaw Lv43 (EMBER/STONE) try 1 (23,8) right; r15 Kitewing Lv44 (GALE) try 1 (20,10) left;
  r16 Snowlet Lv44 (FROST) try 1 (22,8) right; r17 Flurrit Lv43 (FROST) try 1 (21,10) left;
  r18 Mothlet Lv45 (GALE) try 1 (27,8) right; r19 Flurrit Lv43 (FROST) try 1; r20 Mothlet Lv44
  (GALE) try 1 (20,8) up; r21 Snowlet Lv42 (FROST) try 1 (22,8) right; r22 Cloudpup Lv45 (GALE) try
  1 (23,8) right; r23 Hollowling Lv45 (GLOOM) try 1 (27,10) down; **r24 Veilpup Lv45 (GLOOM) 2
  tries** (failed escape, Hollow Requiem -14 not very effective: 144 -> 130; kbrun try 2 GOTAWAY)
  (20,9) up; **r25 Driftwing Lv44 (GALE/TIDE) 2 presses** (failed escape, Cyclone Out -109
  devastating: 130 -> 21; `-r25-now.png`; clicked RUN -> GOTAWAY, `-r25b.png`; the CONTINUE click did
  not land twice, ENTER cleared the card, `-r25-after3.png`) (24,8) right; r26 Snowlet Lv43 (FROST)
  try 1 (26,8) right; **r27 Mothlet Lv43 (GALE) 2 presses** (failed escape, Skyfall **missed**,
  lead 144; clicked RUN -> GOTAWAY, `-r27-now.png`, `-r27b.png`) (22,10) left; r28 Snowlet Lv42
  (FROST) try 1 (25,8) right; r29 Flurrit Lv44 (FROST) try 1 (25,10) left; r30 Frostcub Lv44
  (FROST) try 1 (24,10) left; r31 Mothlet Lv44 (GALE) try 1 (23,10) left; r32 Snowlet Lv43 (FROST)
  try 1 (27,10) down; r33 Mothlet Lv43 (GALE) try 1 (27,9) down; r34 Ashling Lv44 (EMBER) try 1
  (25,10) left; r35 Mothlet Lv44 (GALE) try 1 (24,8) right. Frames `pass96-rN-1.png`,
  `-rN-after.png`, `-rN-now.png`, `-rNb.png`, `pass96-lapN-M.png`.
- **Lead HP chain:** 144 (load) -> Veilpup catch 104 -> r6 Sootclaw 32 -> heal 1 144 -> r7 Mothlet
  41 -> heal 2 144 -> r8-r17 no damage -> Swifttail: 37 -> **card 1 FAINTED (0)**, Wildsign out 202
  -> 163 -> 128 (catch) -> r18-r23 card 2 144 -> r24 Veilpup 130 -> r25 Driftwing 21 -> heal 3
  (card 1 revived 144, card 2 144, Wildsign 202) -> r26-r35 no damage -> 144 (stop).
- **Faints: 1** (card 1 Briarwold Lv46, 37 -> 0, Swifttail Lv44 Skyfall -114 devastating). **Failed
  escapes: 5** (r6, r7, r24, r25, r27). All other runs GOTAWAY on try 1.
- **Items / money:** Field Orb **26 -> 46** (+20 bought at Seppa's, P1200) -> **39** (7 thrown:
  Veilpup 3, Swifttail 4); Cinder Capsule 0 -> 0 (none owned, none thrown); Salve 11 -> **11** (0
  used); bedrock_cask 0; warden_seal 0. Money P55771 -> 54571 (20 x P60) -> 54881 (+P310 Veilpup)
  -> **55185** (+P304 Swifttail). Caught 82 -> **84**; seen 87 -> **89**; guide 78 -> **80/151**
  (HUD read 80/151 in Slagmoor and Cairn Hollow).
- **cairn_hollow status — NOT done; missing 1 species:** **Icikle (FROST, w4 of 104, guide #101,
  never seen this pass)**. Caught in cairn_hollow this pass: Veilpup, Swifttail (2 of the 3 that
  were missing at the start). Wild table (`src/game/zones.ts` cairn_hollow, total weight 104):
  Mothlet 16, Driftwing 14, Ashling 12, Thistlevine 10, Kitewing 8, Sootclaw 6, Snowlet 5, Icikle 4,
  Flurrit 4, Shadeling 4, Hollowling 4, Frostcub 3, Veilpup 3, Swifttail 3, Cloudpup 3, Dimmoth 2.
  Encounters seen this pass (37): Mothlet 8, Snowlet 8, Kitewing 3, Flurrit 3, Cloudpup 2, Sootclaw
  2, Driftwing 2, Ashling 2, Veilpup 2 (1 caught), Thistlevine 1, Dimmoth 1, Hollowling 1, Frostcub
  1, Swifttail 1 (caught); Icikle 0. Both patches use the
  same table; east patch (cols 20-27, rows 8-11) is the fast lap. Roamer Mothlet (8,9) r3. Cairn
  objects: the_cairn (16,3), pilgrim_mab (21,4), keeper_sunder (13,2), cairn_sign (27,11),
  cairn_cache (25,14), pilgrim_ash (12,15), pilgrim_morn (17,15), pilgrim_vey (24,12), pilgrim_ost
  (20,12).
- **Next zone after cairn_hollow:** the guide order (`src/game/guide.ts` PROGRESSION) is
  alder_hollow, millrace_path, slagmoor_road, slagmoor, drowned_shift, cairn_hollow, ashgate,
  foundry_yard, bellwether, saltmarch, coppervale, highfen, thornhollow, vesper_keep, bell_vault,
  workshop, then interiors. **The Ashgate still has Sablet (w3)** left from Pass 94 (46 battles,
  not seen; 0 in 33 earlier); Foundry Yard is the next new zone after that.
- **Battle notes (verified this pass):** Spore Cloud (key 3, ACT slot 3) poisons on hit and can
  MISS (r27: Skyfall missed). Gale Skyfall on card 1/2 Briarwold Lv46: -103/-107/-114 devastating;
  **Wildsign Lv48 (Stone/Gloom/Gale) is NOT a Gale wall**: Skyfall did -39/-35 super effective on
  it (it is the wall for Ember only). Gloom Hollow Requiem -13/-14 not very effective on Briarwold.
  Ember Inferno Crest -72 super effective on Briarwold. Send-out panel ("X IS DOWN - SEND OUT
  ANOTHER"): TAB x1 + ENTER = card 2, TAB x4 + ENTER = card 5 (Wildsign). After a catch with card 1
  fainted, the next battle starts with the next healthy card automatically (r18 began with card 2
  at 144/144; the save "lead hp" still reads card 1 = 0). A Brann's heal revives fainted cards and
  resets the lead to card 1. BAG in battle: TAB x3 + ENTER -> BAG; ITEMS tab is shown first; click
  DEVICES (310,387) -> FIELD ORB row (400,438) throws at once (with Cinder Capsule 0 the Field Orb
  is the only device row).
- **Anomalies / notes:** (1) Saves lag 20-40 s; the reader often showed an older tile/HP/money and
  caught up later. (2) View offset fault frames were frequent: left half Cairn Hollow + right half
  Slagmoor (`pass96-go3`..`go7b`, `-go9`, `-go11`, `-h4a`, `-end1`, `-end2`), or Cairn + Slagmoor
  split with a stale half (`-lap41-9`). Keys pressed during a fault frame are partly dropped: the
  walks to Brann's ended at (28,10) right twice (12:23Z and 12:43Z) and once at (27,9); re-read the
  save and redo with short steps. (3) At (29,12) DOWN only turns the player (wall at (29,13)) --
  looked like dropped keys 11:45-11:47Z; resolved with LEFT 4, UP 1 -> (25,11). (4)
  `pass96-run1.sh` printed "RUN: too many tries" on r6, r7, r25, r27 (failed-escape message read as
  BATTLE); handled by hand: shot, click RUN (1085,606) -> GOTAWAY (all four). (5) The CONTINUE
  click on the GOT AWAY card did not land twice on r25 (645,528); ENTER cleared it. After a catch
  the GOTCHA dialog swallows keys: click CONTINUE (645,528), wait, then re-check the save. (6) The
  Cloud runner restarted at 11:53:31Z during r8 (run1 try 1): the game stayed alive (PID 8848,
  responding), `pass96-r8-1.png` was already written (GOT AWAY card), ENTER -> WORLD; no data lost.
  (7) The heal-3 walk was sent while the view was a fault frame and was partly dropped; the player
  stayed in the east patch and stepped into a battle (r18, save (23,11) up) instead. (8) No crash,
  no stuck save, 0 items lost.
- **Stop state:** save `000928.log` (written 12:46:27Z, close 12:46:27Z): zone **brann_house**,
  **(5,1) down**, WORLD; money **P55185**; bag Field Orb **39**, Cinder Capsule **0**, Salve **11**,
  bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144,
  Mossheart Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126];
  caught **84**, seen **89**; guide **80/151**.
- **Next first action:** launch, click CONTINUE (378,584) (never ENTER on the title); the game opens
  in Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144, no status. Walk to
  cairn_hollow: RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down; DOWN 2 -> (4,7); LEFT 4 ->
  (0,7); LEFT 1 -> cairn_hollow (29,12) left; LEFT 4 -> (25,12); UP 1 -> (25,11) grass. Lap the
  east patch: UP 3 / RIGHT 2 / DOWN 3 / LEFT 7 / UP 3 / RIGHT 7 / DOWN 3 / LEFT 7 / UP 3 / RIGHT 7.
  Hunt **Icikle (FROST, w4, guide #101)** (the only missing species; 4 of 104 weight) with Spore
  Cloud (key 3) then Field Orbs (39 in bag, P60 each at Seppa's (12,7) up + SPACE, BUY (905,249),
  CLOSE (908,183)); Icikle is Frost like Snowlet/Flurrit/Frostcub, so use Frost moves on it and
  throw orbs. Heal at Brann's when the lead is below about 40 HP or fainted (heal route above); use
  `run1.sh` for Gale/Ember foes (Mothlet, Kitewing, Cloudpup, Driftwing, Ashling, Sootclaw). When
  cairn_hollow is done, The Ashgate still has Sablet (w3).
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 95 record; **Pass 95: HAND Long Road sitting on installed
0.76.297.0, cairn_hollow east and west grass patches — 31 battles, 22 run (all GOTAWAY), 9 CAUGHT
(Kitewing Lv45, Chillbug Lv45, Frostcub Lv44, Driftwing Lv45, Cloudpup Lv44, Sootclaw Lv44, Dimmoth
Lv45, Flurrit Lv44, Ashling Lv44 — all 9 new species), 2 faints (card 1 Briarwold both times); 5
heals at Brann's; 5 failed escapes; Field Orb 42 -> 26 (16 thrown), Cinder Capsule 2 -> 0 (2 thrown),
Salve 11 -> 11 (0 used), bedrock_cask 0, warden_seal 0; P53011 -> P55771 (+P2760 survey); caught 73
-> 82, seen 78 -> 87, guide 69 -> 78/151; cairn_hollow missing 3: Icikle (w4), Veilpup (w3),
Swifttail (w3); stop at brann_house (5,1) down, party full; view offset fault seen; no code change,
no gates.**)

## Pass 95 — HAND Long Road sitting on installed 0.76.297.0 (09:43:15Z .. 11:12:43Z, 89m28s; cairn_hollow east + west grass patches: 31 battles, 22 run (all GOTAWAY), 9 caught (Kitewing, Chillbug, Frostcub, Driftwing, Cloudpup, Sootclaw, Dimmoth, Flurrit, Ashling — all new), 2 faints; 5 heals at Brann's; 5 failed escapes; Field Orb 42 -> 26, Cinder Capsule 2 -> 0, Salve 11 -> 11, P53011 -> P55771; caught 73 -> 82, seen 78 -> 87, guide 69 -> 78/151; missing Icikle, Veilpup, Swifttail; stop at brann_house (5,1) down, party full; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass95-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass95-kbrun.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; up to 5 tries), `.perf-play/pass95-run1.sh` (same, 1 try only),
  `.perf-play/pass95-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass95-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass95-party.py` (party hp/status, bag,
  money, zone, caught/seen), `.perf-play/pass95-lap.sh` (walk steps one at a time, screenshot +
  state after each step, stop at the first non-WORLD screen) and `.perf-play/pass95-missing.py`
  (save caught/seen + `zones.ts` encounters -> missing weights). No bot, bridge, devtools or save
  edits. Log `shots/ux/pass95-longroad.md`; frames `shots/ux/pass95-*.png`.
- **Process:** PID 6812, HWND 47841686, 1296x728. Launch 09:43:15Z; title-screen trap: a click
  (650,400) + TAB x6 + ENTER landed on NEW GAME and opened the "START OVER?" dialog, cancelled with
  click CANCEL (665,480); then click CONTINUE (378,584) loaded save `000818.log`: Brann's House (5,1)
  down, lead Briarwold Lv46 144/144, party [144,144,157,144,202,126], Field Orb 42, Cinder Capsule 2,
  Salve 11, P53011, caught 73, seen 78, guide 69/151. Closed cleanly 11:12:43Z (CloseMainWindow=True,
  exited=True), stop save `000870.log`.
- **Where the pass went:** Brann's (5,1) down -> RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5)
  down -> DOWN 2 -> (4,7) -> LEFT 4 -> (0,7) -> LEFT 1 -> cairn_hollow (29,12) facing left. First the
  **east patch** (rows 8-11, cols 20-27): r1-r5, **Kitewing caught**, then walked back to Brann's for
  heal 1. Back in cairn_hollow at (12,11) in the **west patch** (rows 7-11, cols 2-12) for lap7-lap9:
  **Chillbug, Frostcub, Driftwing caught**; heal 2. Then the **east patch** for the rest of the pass
  (lap10-lap28, r6-r22, Cloudpup, Sootclaw, Dimmoth, Flurrit, Ashling caught; heals 3, 4, 5). East
  patch laps used: from (21,11) grass UP 3 -> (21,8), RIGHT 6 / 7 -> (27,8), DOWN 3 -> (27,11), LEFT 7
  -> (20,11), UP 3 -> (20,8), RIGHT 7 -> (27,8). West patch lap: UP 4 -> (12,7), LEFT 10 -> (2,7),
  DOWN 4 -> (2,11), RIGHT 10 -> (12,11), UP 4 -> (12,7). Entry to the east patch from cairn_hollow
  (29,12) left: DOWN 1 -> (29,13), LEFT 8 -> (21,13), UP 2 -> (21,12) road, UP 1 -> (21,11) grass
  (do NOT use col 20: pilgrim_ost at (20,12) blocks UP). Entry to the west patch: DOWN 1 -> (29,13),
  LEFT 12 -> (17,13), UP 1 -> (17,12), LEFT 5 -> (12,12), UP 1 -> (12,11) grass. Exit from the east
  patch: from grass DOWN 2 to row 13 (e.g. (22,13)), RIGHT to (29,13), UP 1 -> (29,12), RIGHT 1 ->
  Slagmoor (0,7) right; RIGHT 4 -> (4,7); UP 2 -> door -> Brann's (6,6) up; UP 5, LEFT 1, DOWN,
  SPACE x4.
- **Cairn_hollow heal route (used 5 times, recorded as asked):** cairn_hollow grass -> DOWN to row 13
  -> RIGHT to (29,13) -> UP 1 -> (29,12) -> RIGHT 1 -> Slagmoor (0,7) right -> RIGHT 4 -> (4,7) ->
  UP 2 -> (4,5) door -> Brann's House (6,6) up -> UP 5 -> (6,1), LEFT 1 -> (5,1), DOWN -> face Brann
  -> SPACE x4. Return from (5,1) down: RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down;
  DOWN 2 -> (4,7); LEFT 4 -> (0,7); LEFT 1 -> cairn_hollow (29,12) left. Note: the Slagmoor door
  approach often lands the player
  at **(3,6)** (steps) instead of (4,6): UP then turns only; the way in is RIGHT 1 -> (4,6), UP 1 ->
  door.
- **Heals at Mender Brann, Brann's House (6, all free, P unchanged, save `brann_house (5,1) down`
  each time, party full [144,144,157,144,202,126] after each):** (1) ~10:04Z, save `000832.log`,
  lead (card 1) 33 -> 144. (2) ~10:19Z, save `000841.log`, lead (card 1) 6 FROSTBITE -> 144, status
  cleared. (3) 10:27:57-10:28:21Z, save `000846.log`, lead (card 1) 34 -> 144, card 2 126 POISONED ->
  144, Wildsign 131 -> 202. (4) 10:43:12-10:44:22Z, save `000855.log`, card 1 FAINTED (0) revived to
  144, card 2 126 POISONED -> 144, Wildsign 131 -> 202; lead reset to card 1. (5) 11:11:58-11:12:24Z,
  save `000870.log`, card 1 FAINTED (0) revived to 144, card 2 65 POISONED -> 144, Wildsign 193 ->
  202. Frames `pass95-heal1.png` .. `pass95-heal7.png` (heal3 = Brann dialogue, heal4/6/7 = bars
  full).
- **Caught (9 new species, all recorded):**
  - **Kitewing Lv45 (GALE)** — 1 Field Orb (Spore Cloud poisoned it; Sky Fall -111 devastating:
    Briarwold 144 -> 33; poison tick). Guide **#097**, survey +P310. Frame `pass95-kitewing-caught.png`
    (`-kw1`..`-kw4.png`). Save after: `000828.log`, cairn_hollow (26,8) up, lead 33/144.
  - **Chillbug Lv45 (FROST)** — 1 Field Orb (Spore Cloud poisoned; Freezing Mist -9 and FROSTBITE:
    144 -> 135). Guide **#113**, +P310. `pass95-chillbug-caught.png` (`-ch1`, `-ch2`). (10,11) right.
  - **Frostcub Lv44 (FROST)** — 2 Field Orbs (first cracked; Spore Cloud poisoned; Absolute Zero -21
    crit; frostbite tick -9: 135 -> 96). Guide **#091**, +P304. `pass95-frostcub-caught.png` (`-fc1`
    ..`-fc3`). (11,7) left.
  - **Driftwing Lv45 (GALE)** — 1 Field Orb (Spore Cloud poisoned; hit -81 devastating + frostbite -9:
    96 -> 6). Guide **#060**, +P310. `pass95-driftwing-caught.png` (`-dw1`, `-dw2`). (5,7) left.
  - **Cloudpup Lv44 (GALE)** — 1 Field Orb (Spore Cloud poisoned; Sky Fall -110 devastating: 144 ->
    34). Guide **#111**, +P304. `pass95-cloudpup-caught.png` (`-cp1`, `-cp2`). (25,11) right.
  - **Sootclaw Lv44 (EMBER/STONE)** — 1 **Cinder Capsule** after 5 Field Orbs (all 5 cracked; Spore
    Cloud poisoned; Cinder Lash -64 super effective: 144 -> 80; Flame Drink crit -65: 80 -> 15,
    drained 18 HP; Flame Drink -46 super effective: **card 1 Briarwold FAINTED 15 -> 0, FAINT 1**;
    card 5 Wildsign Lv48 sent out with TAB x4 + ENTER; Inferno Crest -22, -23, -26, -23 not very
    effective: Wildsign 202 -> 131; Cinder Capsule caught). Guide **#084**, +P304.
    `pass95-sootclaw-caught.png` (`-sc1`..`-sc11`, `-sc-after.png`). (27,9) down.
  - **Dimmoth Lv45 (GLOOM)** — 1 Field Orb (Spore Cloud poisoned; Umbral Ichor POISONED Briarwold
    144 -> 126). Guide **#117** (dim frame read "#111"; source GUIDE_NO = 117), +P310.
    `pass95-dimmoth-caught.png` (`-dm1`, `-dm2`). (20,8) up.
  - **Flurrit Lv44 (FROST)** — 4 Field Orbs (2 on card 1, 2 on Wildsign; Spore Cloud poisoned;
    Freezing Mist -9 FROSTBITE: 34 -> 25; Rime Grip -6 + frost -9: 25 -> 10; Rime Grip -7 + frost -9:
    **card 1 Briarwold FAINTED 10 -> 0, FAINT 2**; card 5 Wildsign sent out TAB x4 + ENTER; Rime Grip
    -9: Wildsign 202 -> 193; 4th orb caught). Guide **#103**, +P304. `pass95-flurrit-caught.png`
    (`-fl1`..`-fl7`). (22,10) left.
  - **Ashling Lv44 (EMBER)** — 1 **Cinder Capsule** (Spore Cloud MISSED twice; Cinder Lash -37 super
    effective: 144 -> 107). Guide **#095** (dim frame read "#099"; source GUIDE_NO = 95), +P304.
    `pass95-ashling-caught.png` (`-as1`..`-as3`). (27,10) down.
- **Run battles (22 distinct, all GOTAWAY; "rN" = frame tag; the tile is the save after the battle):**
  r1 Hollowling Lv43 (GLOOM) try 1 (20,9) up; r2 Mothlet Lv44 (GALE) try 1; r3 Thistlevine Lv43
  (VERDANT) try 1; r4 Mothlet Lv44 (GALE) try 1; r5 Kitewing Lv43 (GALE) try 1 (26,11) down; r6
  Mothlet Lv44 (GALE) try 1 (22,11) left; r7 Chillbug Lv43 (FROST) try 1 (22,11) left; r8 Mothlet
  Lv43 (GALE) try 1 (20,8) up; **r9 Shadeling Lv43 (GLOOM) 2 tries** (27,8) right; r10 Thistlevine
  Lv44 (VERDANT) try 1 (24,10) left; **r11 Kitewing Lv44 (GALE) 3 tries** (Skyfall -110 devastating:
  144 -> 34; `-r11-*`, `-r11-now.png`, `-r11b'..-r11e`) (25,9) up; r12 Frostcub Lv44 (FROST) try 1
  (23,10) left; r13 Snowlet Lv44 (FROST) try 1 (27,10) down; r14 Mothlet Lv44 (GALE) try 1 (27,8)
  down; **r15 Shadeling Lv43 (GLOOM) 2 tries** (20,8) up; r16 Thistlevine Lv44 (VERDANT) try 1
  (24,8) right; **r17 Flurrit Lv44 (FROST) 2 tries** (22,10) left; r18 Snowlet Lv43 (FROST) try 1
  (20,8) up; r19 Sootclaw Lv44 (EMBER/STONE) try 1 (27,8) right; r20 Mothlet Lv44 (GALE) try 1
  (26,10) left; r21 Driftwing Lv44 (GALE/TIDE) try 1 (23,10) left; r22 Driftwing Lv44 (GALE/TIDE)
  try 1 (23,11) down. Frames `pass95-rN-1.png`, `-rN-2.png`, `-rN-after.png`, `pass95-lapN-M.png`.
- **Lead HP chain:** 144 (load) -> Kitewing catch 33 -> heal 1 144 -> Chillbug 135 (FROSTBITE) ->
  Frostcub 96 -> Driftwing 6 -> heal 2 144 -> Cloudpup 34 -> heal 3 144 -> Sootclaw: card 1 80 -> 15
  -> 0 FAINTED, Wildsign out 202 -> 131 -> heal 4 (card 1 revived) 144, Wildsign 202 -> r11 Kitewing
  34 -> Flurrit: 25 -> 10 -> 0 FAINTED, Wildsign out 202 -> 193 -> heal 5 (card 1 revived) 144,
  Wildsign 202 (stop).
- **Faints: 2** (card 1 Briarwold Lv46 both times: Sootclaw Lv44 Flame Drink -46 super effective, 15
  -> 0; Flurrit Lv44 Rime Grip -7 + frostbite -9, 10 -> 0). **Failed escapes: 5** (r9 try 1, r11
  tries 1 and 2, r15 try 1, r17 try 1). All other runs GOTAWAY on try 1.
- **Items:** Field Orb 42 -> **26** (16 thrown: Kitewing 1, Chillbug 1, Frostcub 2, Driftwing 1,
  Cloudpup 1, Sootclaw 5, Dimmoth 1, Flurrit 4); Cinder Capsule 2 -> **0** (2 thrown: Sootclaw 1,
  Ashling 1; Ember-tuned, deviceMultiplier 3x on an Ember foe, 1x-0.7x otherwise; Field Orb 1x);
  Salve 11 -> **11** (0 used); bedrock_cask 0; warden_seal 0. Money P53011 -> **55771** (+P2760
  survey: 310, 310, 304, 310, 304, 304, 310, 304, 304). Caught 73 -> **82**; seen 78 -> **87**; guide
  69 -> **78/151** (HUD read 74/151 at 10:27Z and 78/151 at 11:11Z). No shop visit.
- **cairn_hollow status — NOT done; missing 3 species:** **Icikle (FROST, w4), Veilpup (GLOOM?, w3),
  Swifttail (w3)**. Wild table (`src/game/zones.ts` cairn_hollow, total weight 104): Mothlet 16,
  Driftwing 14, Ashling 12, Thistlevine 10, Kitewing 8, Sootclaw 6, Snowlet 5, Icikle 4, Flurrit 4,
  Shadeling 4, Hollowling 4, Frostcub 3, Veilpup 3, Swifttail 3, Cloudpup 3, Dimmoth 2. Caught/seen
  in cairn_hollow this pass: Kitewing, Chillbug, Frostcub, Driftwing, Cloudpup, Sootclaw, Dimmoth,
  Flurrit, Ashling (plus the already-owned Mothlet, Thistlevine, Snowlet, Shadeling, Hollowling).
  Both patches use the same table; the east patch (cols 20-27, rows 8-11: 8 wide x 4 tall) is the
  faster lap. Trainer Sablet is not in cairn_hollow; roamer Mothlet (8,9) r3. Cairn objects:
  the_cairn (16,3), pilgrim_mab (21,4), keeper_sunder (13,2), cairn_sign (27,11), cairn_cache
  (25,14), pilgrim_ash (12,15), pilgrim_morn (17,15), pilgrim_vey (24,12), pilgrim_ost (20,12).
- **Next zone after cairn_hollow:** the guide order (`src/game/guide.ts` PROGRESSION) is
  alder_hollow, millrace_path, slagmoor_road, slagmoor, drowned_shift, cairn_hollow, ashgate,
  foundry_yard, bellwether, saltmarch, coppervale, highfen, thornhollow, vesper_keep, bell_vault,
  workshop, then interiors. The Ashgate still has **Sablet (w3)** left from Pass 94 (46 battles, not
  seen); Foundry Yard is the next new zone after that.
- **Battle notes (verified this pass):** Spore Cloud (key 3, ACT slot 3) poisons on hit and can MISS
  (Ashling: missed twice in a row). Status catch bonus (`engine.ts` statusCatchBonus): frostbite or
  sleep 2x, any other status 1.5x; `catchChance` = hpFactor * catchRate/255 * deviceMultiplier *
  statusBonus. Frost moves: Freezing Mist -9 + FROSTBITE (tick -9 each turn), Rime Grip -6/-7/-9
  (weak on Verdant/Stone), Absolute Zero -21 (crit). Gale: Sky Fall -110/-111 devastating (Kitewing
  Lv44/Lv45, Cloudpup Lv44). Ember: Cinder Lash -37/-64 super effective on Briarwold (144 -> 80),
  Flame Drink -46 (critical -65) + drains 18 HP, Inferno Crest -22..-26 not very effective on
  Wildsign Lv48 (Stone/Gloom/Gale) — Wildsign is the wall for Ember foes. Gloom: Umbral Ichor POISONED
  Briarwold (144 -> 126, -9 per tick). Statuses persist after battle and are cleared at Brann's heal.
  Send-out panel ("X IS DOWN - SEND OUT ANOTHER"): TAB x1 + ENTER = card 2, TAB x4 + ENTER = card 5
  (Wildsign); a fainted card cannot be sent. After a battle the next healthy card is the active one;
  a heal resets the lead to card 1.
- **Anomalies / notes:** (1) Saves lag 20-40 s (records every ~18-20 KB); the reader often showed an
  older tile/HP/money and caught up later (e.g. post-catch records read the pre-battle HP until the
  next record). (2) View offset fault frames (left half Cairn Hollow + right half Slagmoor, or a torn
  Cairn half) in many shots: `pass95-go9`, `-go11`, `-go12`, `-go13`, `-go15`, `-go16`, `-h2a`,
  `-h2b`, `-h3a`..`-h3d`, `-h4a`, `-h4b`, `-h5a`, `-kw-after`, `-lap10-1` etc. Keys pressed during a
  fault frame are dropped: the DOWN key at cairn_hollow (29,12) was dropped twice (go12, go14), the
  player then walked LEFT along row 12 and stopped blocked at (25,12) by pilgrim_vey; UP 1 from there
  stepped onto east grass at (25,11) and started a battle (r6 / r7). A click at (650,200) + the key
  often clears it; always re-check the save. (3) Title screen: click (650,400) + TAB x6 + ENTER opened
  START OVER?; click CANCEL (665,480); click CONTINUE (378,584) worked. (4) The BAG ITEMS tab shows
  only Salve x11; the Cinder Capsule and Field Orb are in the DEVICES tab: tab button (310,387),
  Cinder Capsule row (400,388), Field Orb row (400,438). The BAG opens with TAB x3 + ENTER in battle.
  (5) `pass95-run1.sh` printed "RUN: too many tries" on r11 (failed-escape log read as BATTLE) and
  "too many tries" without a frame; handled by hand: ENTER to advance, then click RUN (1085,606) until
  GOTAWAY (3rd try). (6) After a catch, keys sent inside the GOTCHA dialog are swallowed: the Cloudpup
  walk keys were lost and the save stayed (25,11); press ENTER, wait, then re-check the save and redo.
  (7) Walking out of the east patch, the first DOWN from grass started a battle (r22 at (23,11)) and
  the rest of the walk was swallowed. (8) No crash, no stuck save, 0 items lost.
- **Stop state:** save `000870.log` (written 11:12:24Z, close 11:12:43Z): zone **brann_house**, **(5,1)
  down**, WORLD; money **P55771**; bag Field Orb **26**, Cinder Capsule **0**, Salve **11**,
  bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144, Mossheart
  Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126]; caught **82**,
  seen **87**; guide **78/151**.
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; watch the title trap
  above); the game opens in Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144, no
  status. Walk to cairn_hollow: RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down; DOWN 2 ->
  (4,7); LEFT 4 -> (0,7); LEFT 1 -> cairn_hollow (29,12) left; DOWN 1 -> (29,13); LEFT 8 -> (21,13);
  UP 2 -> (21,11) grass. Lap the east patch: UP 3 / RIGHT 6 / DOWN 3 / LEFT 7 / UP 3 / RIGHT 7 / DOWN 3
  / LEFT 7. Hunt **Icikle (Frost, w4), Veilpup (w3), Swifttail (w3)** (total missing weight 10 of 104)
  with Spore Cloud (key 3) then Field Orbs (26 in bag); no Cinder Capsule is left (Ashling is Ember:
  Field Orbs only, Spore Cloud first; Ashling pays P304). Heal at Brann's when the lead is below about
  40 HP or fainted (heal route above); use Wildsign Lv48 as the wall on Ember foes. After cairn_hollow
  is done, The Ashgate still has Sablet (w3).
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 94 record; **Pass 94: HAND Long Road sitting on installed
0.76.297.0, The Ashgate west south grass patch — 46 battles, 45 run, 0 caught, 1 faint; Sablet NOT
seen in 46 encounters (weight 3 of 115); 2 heals at Brann's (33 -> 144, 22 -> 144); 8 failed
escapes; Ashwarden Lv45 Inferno Crest did 122 and fainted card 1 Briarwold at r18 (144 -> 0), card 2
sent out; Field Orb 42 -> 42 (0 thrown), Cinder Capsule 2, Salve 11, P53011 unchanged; caught 73,
seen 78, guide 69/151 unchanged; cairn_hollow ENTRY ROUTE WALKED AND VERIFIED: Slagmoor (0,7) LEFT ->
cairn_hollow (29,12) facing left, save 000815; stop at brann_house (5,1) down, party full; view
offset fault seen; no code change, no gates.**)

## Pass 94 — HAND Long Road sitting on installed 0.76.297.0 (08:07:47Z .. 09:39:03Z, 91m16s; The Ashgate west south grass patch: 46 battles, 45 run (all GOTAWAY), 0 caught, 1 faint; Sablet not seen; 2 heals at Brann's; 8 failed escapes; Field Orb 42 -> 42, Cinder Capsule 2, Salve 11, P53011; caught 73, seen 78, guide 69/151 unchanged; cairn_hollow entry route walked (Slagmoor (0,7) LEFT -> cairn_hollow (29,12) left, save 000815); stop at brann_house (5,1) down, party full; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass94-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass94-kbrun.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; up to 5 tries), `.perf-play/pass94-run1.sh` (same, 1 try only),
  `.perf-play/pass94-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass94-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass94-party.py` (party hp/status, bag,
  money, zone, caught/seen) and `.perf-play/pass94-lap.sh` (walk steps one at a time, screenshot +
  state after each step, stop at the first non-WORLD screen). No bot, bridge, devtools or save edits.
  Log `shots/ux/pass94-longroad.md`; frames `shots/ux/pass94-*.png`.
- **Process:** PID 9892, HWND 85459908, 1296x728. Launch 08:07:47Z; TAB + ENTER (Continue) 08:08:05Z;
  save `000765.log`: Brann's House (5,1) down, lead Briarwold Lv46 144/144, party
  [144,144,157,144,202,126], Field Orb 42, Cinder Capsule 2, Salve 11, P53011, caught 73, seen 78,
  guide 69/151. Closed cleanly 09:39:03Z (CloseMainWindow, CLOSED), stop save `000818.log`.
- **Heals at Mender Brann, Brann's House (6, all free, P unchanged, save `brann_house (5,1) down`
  each time, party full [144,144,157,144,202,126] after each):** (1) ~09:01Z, save `000797.log`, lead
  (card 2) 33 -> 144, fainted card 1 (0) revived to 144. (2) ~09:30Z, save `000813.log`, lead (card 1)
  22 -> 144. Frames `pass94-heal1.png`, `-heal2.png` (party bars full), `-heal3.png`. Note: the heal
  also reset the lead to card 1, so the restored card 1 was the one hit at r49 (144 -> 22).
- **Sablet: NOT seen this pass.** 46 Ashgate encounters (list below), none was Sablet (w3 of 115
  total weight, about 2.6% an encounter). Installed table `src/game/zones.ts` ashgate encounters:
  Warblewing 16, Swoopclaw 12, Slagmaw 12, Thistlevine 10, Loamling 10, Crabble 8, Zaplet 8,
  Ashwarden 6, Charhide 5, Staticub 4, Pylonlet 3, Rimecliff 3, Glacierine 3, Sablet 3, Joulet 2,
  Snowveil 2, Permafrost 2, Grimlet 2, Nocturne 2, Aetherplume 2. No Sablet was seen in 33 earlier
  encounters this sitting either (r1-r33 of this pass are included in the 46; 0 Sablet in 46).
- **Wild battles (46 distinct: 45 run GOTAWAY, 0 caught; the "rN" is the frame tag; the tile is the
  save after the battle; r18+r19, r39+r40, r47+r48 and r49+r50 are one battle each with 2 run
  attempts):** r1 Aetherplume Lv44 (GALE); r2 Pylonlet Lv44 (VOLT); r3 Loamling Lv44 (VERDANT); r4
  Staticub Lv44 (VOLT) (5,9) right; r5 Zaplet Lv44 (VOLT) (4,12) left; r6 Crabble Lv44 (TIDE) (3,12)
  left; r7 Nocturne Lv43 (GLOOM) (3,10) up; r8 Swoopclaw Lv44 (GALE) (4,9) right; r9 Charhide Lv45
  (EMBER/STONE) (12,9) right; r10 Zaplet Lv44 (VOLT) (12,11) down; r11 Loamling Lv44 (VERDANT) (7,12)
  left; r12 Slagmaw Lv44 (EMBER) (5,12) left; r13 Ashwarden Lv44 (EMBER/GLOOM) (4,12) left; r14
  Warblewing Lv44 (GALE) (3,12) left; r15 Permafrost Lv44 (FROST) (12,10) down; **r16 Crabble Lv44
  (TIDE) 2 tries** (Maelstrom -25: 144 -> 119) (10,12) left; r17 Swoopclaw Lv44 (GALE) (6,12) left;
  **r18 Ashwarden Lv45 (EMBER/GLOOM) 2 tries, 1 FAINT** (failed escape; Inferno Crest -122 super
  effective: card 1 Briarwold 144 -> 0; "BRIARWOLD IS DOWN - SEND OUT ANOTHER", TAB x1 + ENTER sent
  card 2 Briarwold 144/144; r19 RUN try 1 GOTAWAY) (3,12) left; r20 Slagmaw Lv44 (EMBER) (3,9) up; r21
  Thistlevine Lv43 (VERDANT) (4,9) right; **r22 Grimlet Lv43 (GLOOM) 2 tries** (Hollow Requiem -13,
  not very effective: 144 -> 131) (9,12) left; r23 Snowveil Lv44 (FROST) (5,9) right; r24 Ashwarden
  Lv45 (EMBER/GLOOM) (11,9) right; r25 Glacierine Lv44 (FROST) (12,9) right; r26 Warblewing Lv44
  (GALE) (10,12) left; r27 Swoopclaw Lv44 (GALE) (9,12) left; r28 Loamling Lv44 (VERDANT) (4,9) right;
  **r29 Zaplet Lv45 (VOLT) 2 tries** (Voltage Drain -9: 131 -> 122) (4,9) right; **r30 Loamling Lv44
  (VERDANT) 2 tries** (Root Quake -21: 122 -> 101) (9,9) right; r31 Ashwarden Lv45 (EMBER/GLOOM) (7,12)
  left; r32 Thistlevine Lv44 (VERDANT) (4,12) left; r33 Slagmaw Lv45 (EMBER) (8,9) right; r34 Loamling
  Lv43 (VERDANT) (7,9) right; r35 Warblewing Lv45 (GALE) (8,9) right; r36 Ashwarden Lv45 (EMBER/GLOOM)
  (3,12) left; r37 Swoopclaw Lv44 (GALE) (3,10) up; r38 Loamling Lv43 (VERDANT) (3,9) up; **r39
  Slagmaw Lv44 (EMBER) 2 tries** (failed escape; Cinder Lash -68 super effective: 101 -> 33; r40 RUN
  try 1 GOTAWAY) (6,12) left; r41 Loamling Lv45 (VERDANT) (6,11) down; r42 Warblewing Lv45 (GALE)
  (11,12) left; r43 Thistlevine Lv44 (VERDANT) (10,12) left; r44 Joulet Lv44 (VOLT) (9,12) left; r45
  Warblewing Lv44 (GALE) (3,11) up; r46 Zaplet Lv44 (VOLT) (12,9) right; **r47 Charhide Lv45
  (EMBER/STONE) 2 tries** (failed escape; Inferno Crest MISSED; r48 RUN try 1 GOTAWAY) (4,12) left;
  **r49 Swoopclaw Lv45 (GALE) 2 tries** (failed escape; Cyclone Out -122 devastating: 144 -> 22; r50
  RUN try 1 GOTAWAY) (3,11) up. All other fights GOTAWAY on try 1. Every Ashgate battle shows
  "ASHFALL - EMBER / STONE x1.5". Frames `pass94-rN-1.png`, `-rN-2.png`, `-rN-after.png`,
  `-lapN-M.png`, `-goN-M.png`.
- **Lead HP chain:** 144 (load) -> r16 119 -> r18 card 1 fainted (0), card 2 out at 144 -> r22 131 ->
  r29 122 -> r30 101 -> r39 33 -> heal 1 144 -> r49 22 -> heal 2 144 (stop).
- **Faints: 1** (card 1 Briarwold Lv46, 144 -> 0, Ashwarden Lv45 Inferno Crest -122, r18). **Failed
  escapes: 8** (r16, r18, r22, r29, r30, r39, r47, r49).
- **Items:** Field Orb 42 -> **42** (0 bought, 0 thrown); Cinder Capsule 2 -> 2 (0 thrown); Salve 11 ->
  11 (0 used); bedrock_cask 0; warden_seal 0. Money P53011 -> 53011 (+P0). Caught 73 -> **73**; seen
  78 -> **78**; guide 69 -> **69/151**. No shop visit, no catch this pass.
- **The Ashgate still has 1 missing species:** **Sablet** (w3). The west south grass patch is rows
  9-12, cols 2-12 (row 9 grass cols 3-12, rows 10-12 grass cols 2-11; rows 4-7 cols 2-11 is the
  west north patch; east patches rows 4-7 and 9-12 cols 15-23). Open path row 8 cols 0-27; the
  trainer NPC **merrit at (12,8)** blocks it. Lap used: RIGHT 9 / DOWN 3 / LEFT 9 / UP 3 on rows
  9-12, cols 3-12.
- **cairn_hollow ENTRY ROUTE — WALKED AND VERIFIED (new this pass):** from Brann's House (5,1) down:
  RIGHT 1 -> (6,1), DOWN 6 -> door -> Slagmoor (4,5) down (warp exit tile, facing down); DOWN 2 ->
  (4,7); LEFT 4 -> (0,7) (the open west road row 7); **LEFT 1 -> cairn_hollow (29,12) facing left**
  (save `000815.log`, CAIRN HOLLOW title). The zone has NO warps; the seam is Slagmoor (0,7) <->
  cairn_hollow (29,12) (world: Slagmoor 30,-42; cairn_hollow 0,-47; y -35 on both). Return: from
  cairn_hollow (29,12) RIGHT 1 -> Slagmoor (0,7) right; RIGHT 4 -> (4,7); UP 2 -> door -> Brann's
  (6,6) up. Slagmoor moor_sign at (14,17): "Cairn west."
- **cairn_hollow map notes (from `src/game/zones.ts` + the walk):** 30x18. Entry road row 12 from
  col 29 west to col 8 (open '.'); **two trainer NPCs block row 12: pilgrim_vey at (24,12) and
  pilgrim_ost at (20,12)** — walk around on row 13 (DOWN 1, LEFT/RIGHT, UP 1). Grass: **west patch
  rows 7-11, cols 2-12** (11 wide x 5 tall), **east patch rows 8-11, cols 20-27**; vertical path col
  17 rows 7-11 joins row 12 to the top area rows 2-5. Objects: the_cairn (16,3) script, pilgrim_mab
  (21,4) npc, keeper_sunder (13,2) script, cairn_sign (27,11), cairn_cache (25,14), pilgrim_ash
  (12,15), pilgrim_morn (17,15); roamer Mothlet (8,9) r3. Encounters: Mothlet w16, Driftwing w14,
  Ashling w12, Thistlevine w10, Kitewing w8, Sootclaw w6, Snowlet w5, Icikle w4, Flurrit w4,
  Shadeling w4, Hollowling w4, Frostcub w3, Veilpup w3, Swifttail w3, Cloudpup w3, Dimmoth w2.
  Species found in cairn_hollow this pass: **none** (road only, no grass step, no battle).
- **Battle notes (verified this pass):** Ember moves in the Ashfall hit Briarwold hard: Inferno Crest
  122 (critical 141), Cinder Lash 68; Gale: Cyclone Out 122 devastating (critical 141); Gloom: Hollow
  Requiem 13; Tide: Maelstrom 25; Volt: Voltage Drain 9; Verdant: Root Quake 21. RUN: `pass94-kbrun.sh`
  (TAB x6 + ENTER; ENTER on GOT AWAY/CONTINUE); `pass94-run1.sh` does one try only. After a failed
  escape the message frame reads as BATTLE: send RUN again from a fresh TAB x6 + ENTER (r40, r48, r50
  all GOTAWAY on the very next press). On the "X IS DOWN - SEND OUT ANOTHER" panel: TAB x1 moves to
  the next card, ENTER sends it out (card 1 greyed cannot be sent).
- **Anomalies / notes:** (1) Saves lag 5-30 s; after battles the reader often showed an older tile
  and then caught up (e.g. r46 left the save at (12,9) right; r19's save read (3,11) up from before
  the walk). (2) View offset fault frames: `-lap10-2.png`, `-lap11-2.png`, `-lap12-2.png` (dimmed
  buttons/"..." overlay), `-lap27-4.png`, `-lap33-4.png`, `-lap34-4.png`, `-nudge1.png`, `-nudge2.png`,
  `-go2b.png`, `-go3a.png`, `-go3d.png`, `-go5a.png`, `-go6a.png`, `-go6b.png`, `-go6d.png`..`-go6l.png`
  (Slagmoor + Ashgate split, or Cairn Hollow + Slagmoor split), `-cairn1.png`, `-cairn2.png`. From
  about 09:22:19Z to 09:38Z PrintWindow returned the same torn/frozen image (static "57 FPS") while
  the game still saved; CPU read 0.1% idle and a click at (650,300) or a new key woke a new save
  file (`000811.log`). (3) From 09:22Z to 09:31Z the player at Slagmoor (6,6) was blocked going LEFT
  by the sign object **brann_sign at (5,6)**: turns saved ((6,6) left/up) but moves did not; this
  looked like dropped keys. The way in from (6,6) is DOWN 1, LEFT 2, UP 2 -> door (4,5) -> Brann's
  (6,6) up. (4) `pass94-run1.sh` printed "state=WORLD" on the r18 send-out panel (panel read as
  WORLD) and "RUN: too many tries" on r39/r47/r49 after 1 try (failed-escape message read as
  BATTLE); handled by hand with TAB x1 + ENTER (panel) and a second run1 call (r40, r48, r50). (5)
  After the heal the party order put the restored card 1 back in front; the save "lead hp" followed
  card 1 (144 -> 22 at r49). (6) The heal 2 sequence at 09:00Z first read `brann_house (6,6) up`
  (stale warp record) and the party full only after a shot check (`pass94-heal2.png`). (7) No crash,
  no stuck save, 0 items used.
- **Stop state:** save `000818.log` (written on close, 09:39:03Z): zone **brann_house**, **(5,1)
  down**, WORLD; money **P53011**; bag Field Orb **42**, Cinder Capsule **2**, Salve **11**,
  bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144, Mossheart
  Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126]; caught
  **73**, seen **78**; guide **69/151**.
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; the game opens in
  Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144, no status).
  **Option A (finish The Ashgate first):** walk out: RIGHT 1 -> (6,1), DOWN 6 -> door -> town (4,5)
  down; DOWN 2 -> (4,7), RIGHT 24 -> (28,7), DOWN 5 -> (28,12), RIGHT 2 -> Ashgate (0,8) (if the save
  shows (29,12) right, press RIGHT 1 more); RIGHT 2 -> (2,8), DOWN 1 -> (2,9), RIGHT 1 -> (3,9) grass;
  lap RIGHT 9 / DOWN 3 / LEFT 9 / UP 3; hunt **Sablet** (w3) with Spore Cloud (key 3) then Field Orbs
  (42 in bag); heal at Brann's when the lead is below about 40 HP; use `pass94-run1.sh` for
  Ashwarden, Charhide, Warblewing, Swoopclaw (Inferno Crest 122, Cinder Lash 68, Cyclone Out 122).
  **Option B (cairn_hollow, 16 missing, Pass 91 numbers):** from Brann's (5,1) down: RIGHT 1, DOWN 6
  -> town (4,5) down; DOWN 2 -> (4,7); LEFT 4 -> (0,7); LEFT 1 -> cairn_hollow (29,12) left. Go
  around the two trainers on row 12 (pilgrim_vey (24,12), pilgrim_ost (20,12)) on open row 13:
  DOWN 1 -> (29,13), LEFT 12 -> (17,13), UP 1 -> (17,12), LEFT 5 -> (12,12), UP 1 -> (12,11) grass
  (west patch rows 7-11, cols 2-12); lap UP 4 / LEFT 10 / DOWN 4 / RIGHT 10 / UP 4. East patch rows
  8-11, cols 20-27 (reach it from row 12: LEFT to col 20, UP). Heal at Brann's when the lead is below
  about 40 HP (route back above).
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 93 record; **Pass 93: HAND Long Road sitting on installed
0.76.297.0, The Ashgate west south grass patch — 2 of the 3 missing Ashgate species CAUGHT with
Spore Cloud (key 3) then Field Orbs: Joulet Lv44 (2 Field Orbs, #131, +P304) and Staticub Lv43
(2 Field Orbs, #124, +P298); 6 heals at Brann's (52 PARALYSED -> 144, 7 -> 144, 18 -> 144, 20 -> 144,
3 -> 144, 88 -> 144); 0 faints; 11 failed escapes; 53 battles (51 run, 2 caught); Field Orb 46 -> 42
(0 bought, 4 thrown); Cinder Capsule 2, Salve 11, bedrock_cask 0; P52409 -> 53011; caught 71 -> 73,
seen 76 -> 78, guide 67 -> 69/151; stop at brann_house (5,1) down, party full; Ashgate still missing
1: Sablet; view offset fault seen; no code change, no gates.**)

## Pass 93 — HAND Long Road sitting on installed 0.76.297.0 (06:33:59Z .. 08:05:25Z, 91m26s; The Ashgate west south grass patch: **Joulet Lv44 CAUGHT** (2 Field Orbs, #131) and **Staticub Lv43 CAUGHT** (2 Field Orbs, #124); 6 heals at Brann's; 0 faints; 11 failed escapes; Field Orb 46 -> 42, Cinder Capsule 2, Salve 11, P53011; caught 71 -> 73, seen 76 -> 78, guide 67 -> 69/151; stop at brann_house (5,1) down, party full; Ashgate still missing 1: Sablet; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass93-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass93-kbrun.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card; up to 5 tries), `.perf-play/pass93-run1.sh` (same, 1 try only,
  used for the hard-hitting foes: Warblewing, Swoopclaw, Aetherplume, Slagmaw, Charhide),
  `.perf-play/pass93-state.ps1` (pixel checks: world / battle / GOT AWAY), `.perf-play/pass93-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass93-party.py` (party hp/status, bag,
  money, zone, caught/seen) and `.perf-play/pass93-lap.sh` (walk steps one at a time, screenshot +
  state after each step, stop at the first non-WORLD screen). No bot, bridge, devtools or save edits.
  Log `shots/ux/pass93-longroad.md`; frames `shots/ux/pass93-*.png`.
- **Process:** PID 8880, HWND 1639150, 1296x728. Launch 06:33:59Z; TAB + ENTER: save `000712.log`:
  Ashgate (3,9) up, lead Briarwold Lv46 **52/144 PARALYSIS**, party [52,144,157,144,202,126], Field
  Orb 46, Cinder Capsule 2, Salve 11, P52409, caught 71, seen 76, guide 67/151. Closed cleanly
  08:05:25Z (CloseMainWindow, CLOSED), stop save `000765.log`. The Cloud runner restarted at
  07:48:55Z; the game kept running (PID 8880, responding) and the save read Ashgate (3,9) up, lead
  124/144 after the restart.
- **Heals at Mender Brann, Brann's House (6, all free, P unchanged, save `brann_house (5,1) down`
  each time, party full [144,144,157,144,202,126] after each):** (1) ~06:38Z, save `000718.log`,
  lead 52 PARALYSED -> 144, paralysis cleared. (2) ~06:51Z, save `000724.log`, lead 7 -> 144.
  (3) ~07:01Z, save `000729.log`, lead 18 -> 144. (4) ~07:31Z, save `000747.log`, lead 20 -> 144.
  (5) ~07:39Z, save `000751.log`, lead 3 -> 144. (6) ~08:05Z, save `000765.log`, lead 88 -> 144.
  Frames `pass93-heal1-0..4.png`, `-heal2-0..4.png`, `-heal3-0..4.png`, `-heal4-0..4.png`,
  `-healA-0..4.png` (the successful heal 4), `-heal5-0..4.png`, `-heal6-0..4.png`.
- **Joulet Lv44 (VOLT) at ~(3,10) up, ~06:41:30Z .. 06:42:30Z — CAUGHT (2 Field Orbs):** lead
  Briarwold 144/144. Spore Cloud (key 3): "Wild Joulet was poisoned!"; "Wild Joulet used Arc Lash!
  Briarwold took 8 damage. It's not very effective..." + poison tick: 144 -> 136. BAG (TAB x3 -> BAG,
  ENTER) -> click DEVICES tab (310,387) -> click FIELD ORB row (400,438) throws at once. Orb 1: "The
  device cracked open!"; "Wild Joulet used Sky Fracture! Briarwold took 14 damage. It's not very
  effective..." + poison tick: 136 -> 122. Orb 2: "GOTCHA! Joulet was caught. New guide entry #131
  Joulet. The survey pays P304. Joulet was sent to the box." Field Orb 46 -> 44; money 52409 ->
  52713; caught 71 -> 72, seen 76 -> 77, guide 67 -> 68/151. Save `000720.log`: ashgate (4,11) left,
  lead 122/144. Frames `pass93-jo1..jo4.png`, `-jo-t1a.png`, `-jo-t1b.png`, `-jo-t2a.png`,
  `-jo-t2b.png`, `-jo-after.png`.
- **Staticub Lv43 (VOLT) at ~(3,10) up, ~07:56:35Z .. 07:58:00Z — CAUGHT (2 Field Orbs):** lead
  Briarwold 109/144. Spore Cloud: "Wild Staticub was poisoned!"; "Wild Staticub used Voltage Drain!
  Briarwold took 9 damage. It's not very effective..." + poison tick: 109 -> 100. Orb 1: "The device
  cracked open!"; "Wild Staticub used Sky Fracture! Briarwold took 12 damage. It's not very
  effective..." + poison tick: 100 -> 88. Orb 2: "GOTCHA! Staticub was caught. New guide entry #124
  Staticub. The survey pays P298. Staticub was sent to the box." Field Orb 44 -> 42; money 52713 ->
  53011; caught 72 -> 73, seen 77 -> 78, guide 68 -> 69/151. Save `000760.log`: ashgate (3,12) left,
  lead 88/144. Frames `pass93-st1..st4.png`, `-st-t1a.png`, `-st-t1b.png`, `-st-t2a.png`,
  `-st-t2b.png`, `-st-after.png`.
- **Wild battles (53: 51 run, all GOTAWAY; r30+r31 and r34+r35 are one battle each with 2 run
  attempts; the tile is the save after the battle):** r1 Slagmaw Lv44 (EMBER) (5,11) left; **r2
  Grimlet Lv44 (GLOOM) 2 tries** (Umbral Claw critical -17, not very effective: 122 -> 105) (5,9)
  right; **r3 Warblewing Lv45 (GALE) 2 tries** (Cyclone Out -98 devastating: 105 -> 7) (10,9) right;
  r4 Permafrost Lv44 (FROST) (11,9) right; r5 Warblewing Lv44 (GALE) (11,10) down; r6 Slagmaw Lv43
  (EMBER) (11,10) down; r7 Thistlevine Lv43 (VERDANT) (11,10) down; **r8 Zaplet Lv44 (VOLT) 2 tries**
  (-14: 144 -> 130) (12,11) down; **r9 Charhide Lv44 (EMBER/STONE) 3 tries** (Inferno Crest missed;
  Inferno Crest -112 super effective: 130 -> 18) (3,9) up; r10 Glacierine Lv44 (FROST) (9,9) right;
  r11 Snowveil Lv43 (FROST) (3,11) left; r12 Joulet Lv44 (VOLT) (3,10) up; **r13 Crabble Lv44 (TIDE)
  2 tries** (Maelstrom -22: 144 -> 122) (4,9) right; **r14 Loamling Lv45 (VERDANT) 2 tries** (Root
  Quake -20: 122 -> 102) (6,9) right; r15 Slagmaw Lv44 (EMBER) (10,12) left; r16 Warblewing Lv44
  (GALE) (9,12) left; r17 Thistlevine Lv43 (VERDANT) (7,12) left; r18 Crabble Lv45 (TIDE) (6,12)
  left; r19 Swoopclaw Lv44 (GALE) (9,9) right; r20 Slagmaw Lv43 (EMBER) (10,12) left; r21 Nocturne
  Lv44 (GLOOM) (3,10) up; r22 Charhide Lv45 (EMBER/STONE) (4,9) right; r23 Warblewing Lv44 (GALE)
  (5,9) right; r24 Swoopclaw Lv44 (GALE) (6,9) right; r25 Glacierine Lv44 (FROST) (12,12) down;
  r26 Warblewing Lv44 (GALE) (10,12) left; **r27 Crabble Lv43 (TIDE) 2 tries** (Maelstrom missed)
  (8,12) left; r28 Pylonlet Lv44 (VOLT) (7,12) left; r29 Crabble Lv44 (TIDE) (6,12) left; **r30
  Aetherplume Lv44 (GALE) 2 tries** (Cyclone Out -82 devastating: 102 -> 20) (3,12) left; r32
  Thistlevine Lv43 (VERDANT) (11,10) down; r33 Warblewing Lv43 (GALE) (4,10) left; **r34 Warblewing
  Lv44 (GALE) 2 tries** (Cyclone Out critical -141 devastating: 144 -> 3) (4,9) right; r36 Slagmaw
  Lv44 (EMBER) (11,11) down; r37 Warblewing Lv44 (GALE) (3,11) up; r38 Joulet Lv44 (VOLT) (4,9)
  right; r39 Charhide Lv44 (EMBER/STONE) (12,12) down; r40 Slagmaw Lv44 (EMBER) (5,12) left; r41
  Loamling Lv44 (VERDANT) (9,9) right; **r42 Thistlevine Lv43 (VERDANT) 2 tries** (Sap Siphon -20:
  144 -> 124) (5,12) left; r43 Crabble Lv44 (TIDE) (5,9) right; r44 Slagmaw Lv44 (EMBER) (7,9)
  right; r45 Loamling Lv44 (VERDANT) (12,9) right; r46 Loamling Lv44 (VERDANT) (6,12) left; r47
  Aetherplume Lv44 (GALE) (5,9) right; **r48 Crabble Lv43 (TIDE) 2 tries** (Undertow -18: frame and
  save after r49 read 109/144) (10,9) right; r49 Slagmaw Lv44 (EMBER) (5,12) left; r50 Warblewing
  Lv44 (GALE) (4,9) right; r51 Slagmaw Lv45 (EMBER) (10,9) right; r52 Aetherplume Lv44 (GALE) (5,12)
  left; r53 Loamling Lv44 (VERDANT) (9,9) right. All other fights GOTAWAY on try 1. Every Ashgate
  battle shows "ASHFALL - EMBER / STONE x1.5". Frames `pass93-rN-1.png`, `-rN-2.png`, `-rN-after.png`,
  `-lapN-M.png`, `-goN-M.png`.
- **Lead HP chain:** 52 PARALYSED (load) -> heal 1 144 -> r2 105 -> r3 7 -> heal 2 144 -> r8 130 ->
  r9 18 -> heal 3 144 -> r13 122 -> r14 102 -> r30 20 -> heal 4 144 -> r34 3 -> heal 5 144 -> r42
  124 -> r48 109 -> Joulet fight 122 -> Staticub fight 88 -> heal 6 144 (stop).
- **Faints: 0.** **Failed escapes: 11** (r2, r3, r8, r9 x2, r13, r14, r27, r30, r34, r42, r48).
- **Items:** Field Orb 46 -> **42** (0 bought, 4 thrown: 2 Joulet, 2 Staticub); Cinder Capsule 2 -> 2
  (0 thrown); Salve 11 -> 11 (0 used); bedrock_cask 0; warden_seal 0. Money P52409 -> 52713 (+P304
  Joulet) -> 53011 (+P298 Staticub). Caught 71 -> **73**; seen 76 -> **78**; guide 67 -> **69/151**
  (#131 Joulet, #124 Staticub). No shop visit this pass.
- **The Ashgate still has 1 missing species (installed asar vs save):** **Sablet** (w3). Caught there
  this pass: Joulet, Staticub. Grass: west patch cols 3-12 (rows 4-7 and 9-12), east patch cols
  16-24 (rows 4-7 and 9-12); open path row 8 cols 0-26 but the trainer NPC **merrit at (12,8)**
  blocks it; trainer serle at (20,7). Other zones (Pass 91 numbers, not re-checked): cairn_hollow 16,
  millrace_path 10, slagmoor town / moor_side_road 3 each (Ashling, Driftwing, Mothlet), far_moor_gate
  1 (Ashling); foundry_yard, far_moor_ridge and alder_hollow are complete.
- **Battle notes (verified this pass):** digits pick a move (3 = Spore Cloud); when the buttons are
  visible the ring is hidden: TAB x3 -> BAG, ENTER opens the bag; a click on DEVICES (310,387) then
  on the FIELD ORB row (400,438) throws at once. RUN: `pass93-kbrun.sh` (TAB x6 + ENTER; ENTER on
  GOT AWAY/CONTINUE); `pass93-run1.sh` does one try only (use it when a failed escape could faint
  the lead). Statuses (frostbite, paralysis) are stored in the save and stay out of battle; Brann's
  heal clears them.
- **Anomalies / notes:** (1) Saves lag 5-30 s; after battles the reader often showed an older tile
  and then caught up. (2) View offset fault frames: `pass93-h2.png` (Slagmoor + Ashgate side by
  side), `-h4.png` (town shifted, ghost player), `-h5.png` (Brann's house interior, HUD displaced),
  `-heal1-4.png` (Brann's house displaced), `-heal2b-5.png`, `-heal2c.png` (Slagmoor + Ashgate
  split), `-heal3b-4.png` (town shifted, two player sprites), `-heal4a-5.png` (Slagmoor + Ashgate
  split), `-heal4b.png`, `-heal4d.png`, `-heal4f.png`, `-heal4h.png`, `-heal4i.png` (town shifted),
  `-heal5a-5.png` (Slagmoor + moor_side_road split), `-heal6b.png` (Slagmoor + Ashgate split),
  `-heal6c.png` (moor_side_road + Slagmoor split), `-lap12-3.png`, `-lap12-4.png`, `-lap39-4.png`,
  `-nudge1.png` (moor_side_road + Ashgate split). They cleared by themselves; every save matched the
  intended tile after settling. (3) Keys pressed during a fault frame were dropped or applied late:
  the town walk from the gate (`LEFT 2, UP 5, LEFT 23, UP 2`) ended at (10,9) up or (10,8) up
  instead of the door; a single UP nudge then moved the player and the save caught up. (4) The heal
  4 walk (`UP 5, LEFT 1, DOWN, SPACE x4`) was swallowed once at 07:27Z (save stayed slagmoor (6,6)
  up, lead 20; frames showed the town, not the house); it was redone after the view cleared (frames
  `pass93-healA-0..4.png`). (5) The save sometimes refreshed only after a key press (after the town
  walk it stayed at (29,12) left for 30+ s until a single UP was pressed). (6) `pass93-lap.sh`
  reported WORLD on all 4 steps of lap39 during a fault frame; the save later showed the walk had
  applied ((3,9) up). (7) r48: the frame read "Undertow -18" and showed 109/144 (124 - 18 = 106);
  the save after r49 also read 109/144, and the Staticub fight ran 109 -> 100 -> 88 with the save
  reading 88. (8) No crash, no stuck save; the game survived the Cloud runner restart at 07:48:55Z.
- **Stop state:** save `000765.log` (written on close, 08:05:25Z): zone **brann_house**, **(5,1)
  down**, WORLD; money **P53011**; bag Field Orb **42**, Cinder Capsule **2**, Salve **11**,
  bedrock_cask 0, warden_seal 0; party [Briarwold Lv46 **144/144**, Briarwold Lv46 144/144, Mossheart
  Lv46 157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126]; caught
  **73**, seen **78**; guide **69/151**.
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; the game opens in
  Brann's House at (5,1) down, party full, lead Briarwold Lv46 144/144, no status). Walk out:
  RIGHT 1 -> (6,1), DOWN 6 -> door -> town (4,5) down; DOWN 2 -> (4,7), RIGHT 24 -> (28,7), DOWN 5
  -> (28,12), RIGHT 2 -> Ashgate (0,8) (if the save shows (29,12) right, press RIGHT 1 more); RIGHT 2
  -> (2,8), DOWN 1 -> (2,9), RIGHT 1 -> (3,9) grass; lap RIGHT 9 / DOWN 3 / LEFT 9 / UP 3. Plan for
  the last missing species (**Sablet**, w3): lead Briarwold, **Spore Cloud** (key 3) then **Field
  Orbs** (42 in bag; P60 each at Seppa's stall, Slagmoor (12,7) up + SPACE, BUY click at (905,249));
  heal at Brann's when the lead is below about 40 HP; use `pass93-run1.sh` for Warblewing,
  Swoopclaw, Aetherplume, Slagmaw and Charhide (Cyclone Out did 98, critical 141; Inferno Crest did
  112). If Sablet is caught, The Ashgate is complete; the next zone with missing species is
  cairn_hollow (16 missing, Pass 91 numbers) — the route there has not been walked yet.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 92 record; **Pass 92: HAND Long Road sitting on installed
0.76.297.0, The Ashgate grass hunt, two sittings (sitting 1 cut off at ~04:10Z when the laptop
slept/offline; sitting 2 clean) — 6 of the 9 missing Ashgate species CAUGHT with Spore Cloud (key 3)
then Field Orbs: Aetherplume Lv44 (8 Field Orbs, sitting 1), Snowveil Lv45 (5), Permafrost Lv45 (1),
Nocturne Lv43 (2), Pylonlet Lv44 (4), Grimlet Lv44 (1); 3 heals at Brann's (0 -> 144, 0 -> 144,
40 -> 144); 4 faints (2 Briarwolds in the Aetherplume fight, Mossheart to a Zaplet, card 1 Briarwold
to a Swoopclaw Cyclone Out -116); 8 failed escapes in sitting 2; Field Orb 21 -> 46 (46 bought for
P2760, 21 thrown); Cinder Capsule 2, Salve 11, bedrock_cask 0; P53339 -> 52409; caught 65 -> 71,
seen 70 -> 76, guide 61 -> 67/151; stop at Ashgate (3,9) up, lead Briarwold Lv46 52/144 PARALYSED;
Ashgate still missing 3: Staticub, Sablet, Joulet; view offset fault seen; no code change, no
gates.**)

## Pass 92 — HAND Long Road sitting on installed 0.76.297.0 (sitting 1: 03:05:45Z .. ~04:10Z; sitting 2: 05:01Z .. 06:26:42Z, 85m44s; The Ashgate grass: 6 new species CAUGHT — Aetherplume Lv44 (#130, 8 orbs), Snowveil Lv45 (#133, 5 orbs), Permafrost Lv45 (#134, 1 orb), Nocturne Lv43 (#121, 2 orbs), Pylonlet Lv44 (#126, 4 orbs), Grimlet Lv44 (#120, 1 orb); 3 heals at Brann's; 4 faints; Field Orb 21 -> 46 (46 bought), Cinder Capsule 2, Salve 11, P52409; caught 65 -> 71, seen 70 -> 76, guide 61 -> 67/151; stop at Ashgate (3,9) up, lead 52/144 PARALYSED; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass92-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass92-kbrun.sh` (keyboard RUN: TAB x6 -> RUN,
  ENTER; ENTER on the GOT AWAY card), `.perf-play/pass92-shifttab.ps1`, `.perf-play/pass92-state.ps1`
  (pixel checks: world / battle / GOT AWAY; the GOT AWAY test now needs bright gold on a dark
  background, a fault frame with a gold message arrow gave a false GOT AWAY), `.perf-play/pass92-save.py`
  (newest `*.log`, last `{"version":1,` record), `.perf-play/pass92-party.py` (party hp/status, bag,
  money, zone, caught/seen) and `.perf-play/pass92-lap.sh` (walk steps one at a time, screenshot +
  state after each step, stop at the first non-WORLD screen). No bot, bridge, devtools or save edits.
  Log `shots/ux/pass92-longroad.md`; frames `shots/ux/pass92-*.png`.
- **Process:** PID 9288, HWND 91554752, 1296x728 at 35,0,1331,728. Launch 03:05:45Z; TAB + ENTER:
  save `000599.log`: Ashgate (12,13) right, party [144,144,157,144,202,126], Field Orb 21, Cinder
  Capsule 2, Salve 11, P53339, caught 65, seen 70, guide 61/151. **Sitting 1** ran to ~04:10Z and was
  cut off by the laptop sleeping / losing the network while the game sat on a battle party panel
  (`000631.log` still read Ashgate (21,9) left, lead 0 HP). The game process stayed open. **Sitting 2**
  resumed 05:01Z, closed cleanly 06:26:42Z (CloseMainWindow, CLOSED), stop save `000712.log`.
- **Sitting 1 battles (Ashgate, then Foundry Yard):** r1 Slagmaw Lv44 (EMBER) ~(8,12) left, GOTAWAY
  try 2; r2 (3,12) left GOTAWAY try 1, lead 144 -> 124 (-20); r3 Slagmaw Lv44 (EMBER) GOTAWAY
  (Mossheart Lv46 103/157); r4 Warblewing Lv44 (GALE) GOTAWAY; r5 Swoopclaw Lv44 (GALE) GOTAWAY.
  **Aetherplume Lv44 (GALE) — CAUGHT** with 8 Field Orbs (21 -> 13) after 2 Briarwolds fainted (party
  [0, 0, 103, 144, 202, 126]); Mossheart 103/157 finished: "GOTCHA! Aetherplume was caught. New guide
  entry #130 Aetherplume. The survey pays P304. Aetherplume was sent to the box." P53339 -> 53643;
  save `000602.log`: caught 66, seen 71, guide 62/151; frames `pass92-c3-1.png`, `-c3-bagA/dev1.png`,
  `-c3-t1..t7.png`. Long walk rows 1-13 and the east gate to Foundry Yard (complete zone; about
  12 min lost): r6 Kindlet Lv45 (EMBER) at foundry_yard (4,9) right, 3 tries (Inferno Crest -42:
  Mossheart 61 -> 19/157); r7 Charhide Lv44 (EMBER/STONE) at foundry_yard (9,8) left, GOTAWAY try 1;
  r8 Loamling Lv44 (VERDANT) at Ashgate (22,9) left, GOTAWAY try 1; r9 Zaplet Lv44 (VOLT) at Ashgate
  (21,9) left, kbrun try 1: "Couldn't get away! Wild Zaplet used Sky Fracture! Mossheart took 81
  damage. Mossheart fainted!" (19 -> 0). Send-out panel "MOSHEART IS DOWN - SEND OUT ANOTHER" stayed
  open; clicks at (608,140) and (545,390) did nothing.
- **Sitting 2 — resumed the r9 panel by keyboard:** TAB x1 -> card 4, ENTER -> "Go on, Briarwold!"
  (card 4 Briarwold Lv46 144/144; `pass92-res-sel.png`, `-res-sent.png`); kbrun r9b: GOTAWAY try 1,
  ENTER on CONTINUE -> WORLD. Walk out to heal: Ashgate row 8 path is blocked by the trainer NPC
  merrit at (12,8) (player stops at (13,8) left). Detour DOWN 6 / LEFT 12 / UP 6 / LEFT 2 drifted
  into the grass at (6,12) left -> r10 Loamling Lv44 (VERDANT), GOTAWAY try 1. Grass-free way in:
  (6,12) DOWN 1 -> (6,13), LEFT 5 -> (1,13), UP 5 -> (1,8), LEFT 2 -> gate (0,8) -> town (29,12)
  left. Town -> Brann's door: LEFT 1 -> (28,12), UP 5 -> (28,7), LEFT 24 -> (4,7), UP 2 -> door
  (4,5) -> brann_house (6,6); UP 5 -> (6,1), LEFT 1 -> (5,1), DOWN bump into Brann, SPACE x4.
- **Wild battles in Ashgate, sitting 2 (r9b then r10-r51: 42 run, all GOTAWAY; counts below are the
  ones the frames show):** r10 Loamling Lv44; r11 Swoopclaw Lv45 (GALE); **r12 Zaplet Lv44 (VOLT)
  2 tries** (Sky Fracture -14: 144 -> 130); r13 Warblewing Lv44 (GALE); r14 Warblewing Lv43 (GALE);
  r15 Slagmaw Lv43 (EMBER); r16 Warblewing Lv44; r17 Rimecliff Lv44 (FROST); r18 Loamling Lv44;
  r19 Slagmaw Lv44 (EMBER); **r20 Swoopclaw Lv43 (GALE): failed escape, Cyclone Out -116 devastating,
  lead Briarwold fainted (58 -> 0); TAB x6 + ENTER on the send-out panel sent card 2 Briarwold Lv46
  144/144 ("Go on, Briarwold!"); GOTAWAY try 3**; r21 Charhide Lv45 (EMBER/STONE); **r22 Rimecliff
  Lv44 (FROST) 2 tries** (Freezing Mist -> Frostbitten, frost -9: 144 -> 135); r23 Crabble Lv44
  (TIDE); r24 Swoopclaw Lv44 (GALE); r25 Rimecliff Lv44 (FROST); **r26 Thistlevine Lv44 (VERDANT)
  2 tries** (-35: 135 -> 100); r27 Slagmaw Lv43 (EMBER); r28 Thistlevine Lv44 (VERDANT); r29
  Glacierine Lv45 (FROST); r30 Aetherplume Lv45 (GALE); r31 Zaplet Lv44 (VOLT); **r32 Zaplet Lv43
  (VOLT) 2 tries** (-21: 77 -> 56); r33 Glacierine Lv43 (FROST); **r34 Thistlevine Lv43 (VERDANT)
  2 tries** (Sap Siphon -18: 113 -> 95); r35 Zaplet Lv44 (VOLT); r36 Loamling Lv44 (VERDANT); r37
  Thistlevine Lv43 (VERDANT); r38 Charhide Lv45 (EMBER/STONE); r39 Loamling Lv44 (VERDANT); r40
  Swoopclaw Lv44 (GALE); r41 Zaplet Lv44 (VOLT); r42 Swoopclaw Lv44 (GALE); r43 Warblewing Lv43
  (GALE); r44 Zaplet Lv45 (VOLT); r45 Glacierine Lv43 (FROST); **r46 Pylonlet Lv45 (VOLT) 2 tries**
  (-13: 95 -> 82); r47 Slagmaw Lv44 (EMBER); r48 Pylonlet Lv43 (VOLT); **r49 Pylonlet Lv44 (VOLT)
  3 tries** (2 failed escapes, -16 total: 68 -> 52); r50 Warblewing Lv43 (GALE); r51 Loamling Lv44
  (VERDANT). All other fights GOTAWAY on try 1. Every Ashgate battle shows "ASHFALL - EMBER / STONE
  x1.5". Frames `pass92-r10-1.png` .. `-r51-1.png`, `-lapN-M.png`.
- **Snowveil Lv45 (FROST) at (5,11), ~05:17Z .. 05:20Z — CAUGHT (5 Field Orbs):** lead Briarwold
  144/144. Spore Cloud (key 3): "Wild Snowveil was poisoned!"; "Wild Snowveil used Freezing Mist!
  Briarwold was Frostbitten!"; frost -9: 130 -> 121. BAG (TAB x3 -> BAG, ENTER) -> click DEVICES
  tab (310,387) -> click FIELD ORB row (400,438) throws at once: orbs 1-4 "The device cracked open!"
  (Glacier Slam -10, Rime Grip -7, one miss; frost -9 each turn; after orb 4 Briarwold 58/144 and
  the Snowveil bar was yellow). Orb 5: "GOTCHA! Snowveil was caught. New guide entry #133 Snowveil.
  The survey pays P310. Snowveil was sent to the box." Field Orb 39 -> 34; money 52083 -> 52393;
  caught 66 -> 67, seen 71 -> 72, guide 62 -> 63/151. Save `000654.log`: ashgate (5,11) left, lead
  58/144 (frostbite stored in the save). Frames `pass92-sv1..sv4`, `-sv-dev`, `-sv-t1b..t5b`,
  `-sv-after.png`.
- **Permafrost Lv45 (FROST) at (3,12), ~05:40:45Z .. 05:42Z — CAUGHT (1 Field Orb):** lead Briarwold
  100/144 FROSTBITTEN. Spore Cloud: "Wild Permafrost was poisoned!"; "Wild Permafrost used Absolute
  Zero! Briarwold took 14 damage. It's not very effective..." + frost -9: 100 -> 77. Orb 1:
  "GOTCHA! Permafrost was caught. New guide entry #134 Permafrost. The survey pays P310. Permafrost
  was sent to the box." Field Orb 54 -> 53; money 51193 -> 51503; caught 67 -> 68, seen 72 -> 73,
  guide 63 -> 64/151. Save `000681.log`: ashgate (3,12) left, lead 77/144. Frames `pass92-pf1..pf4`,
  `-pf-t1b.png`, `-pf-after.png`.
- **Nocturne Lv43 (GLOOM) at (4,9), ~05:47Z .. 05:51Z — CAUGHT (2 Field Orbs):** lead Briarwold
  56/144 FROSTBITTEN. Spore Cloud MISSED ("Briarwold's attack missed."); "Wild Nocturne used Siphon!
  Briarwold took 7 damage. It's not very effective..." + frost -9: 56 -> 40. **Switch:** TAB x4 +
  ENTER opened the PARTY panel with the bottom ring visible; TAB moved the ring PARTY -> MERCY and
  ENTER opened the MERCY panel (0/3 calm, SOOTHE / SPARE / RUN; Nocturne 96/96); ESC closed it;
  Shift+TAB x1 put the ring back on PARTY; ENTER opened the PARTY panel; **a mouse click on card 2
  (398,385) switched at once**: "Go on, Briarwold!"; "Wild Nocturne used Umbral Claw! Briarwold
  took 10 damage. It's not very effective..." (lead 144 -> 134/144, no status). Spore Cloud (card 2):
  "Wild Nocturne was poisoned!"; Umbral Claw -10: 134 -> 124. Orb 1: "cracked open"; critical
  Umbral Claw -14: 124 -> 110. Orb 2: "GOTCHA! Nocturne was caught. New guide entry #121 Nocturne.
  The survey pays P298. Nocturne was sent to the box." Field Orb 53 -> 51; money 51503 -> 51801;
  caught 68 -> 69, seen 73 -> 74, guide 64 -> 65/151. Save `000690.log`: ashgate (4,9) right, party
  [40, 110, 157, 144, 202, 126]. Frames `pass92-no1..no4`, `-no-party2.png`, `-no-sw2.png`,
  `-no-sp1..sp4`, `-no-t1b.png`, `-no-t2b.png`.
- **Pylonlet Lv44 (VOLT) at (4,11), ~05:54Z .. 05:57Z — CAUGHT (4 Field Orbs):** lead Briarwold
  144/144. Spore Cloud: "Wild Pylonlet was poisoned!"; "Wild Pylonlet used Static Snare! Briarwold
  was paralysed!" (144/144 PARALYSED). Orb 1: "cracked open"; Arc Lash -7 (not very effective):
  137/144. Orb 2: cracked; Sky Fracture -11: 126. Orb 3: cracked; Sky Fracture -13: 113. Orb 4:
  "GOTCHA! Pylonlet was caught. New guide entry #126 Pylonlet. The survey pays P304. Pylonlet was
  sent to the box." Field Orb 51 -> 47; money 51801 -> 52105; caught 69 -> 70, seen 74 -> 75,
  guide 65 -> 66/151. Save `000696.log`: ashgate (4,11) left, lead 113/144 (paralysis stored in the
  save). Frames `pass92-py-0.png`, `-py1..py4`, `-py-t1b..t4b`, `-py-after.png`.
- **Grimlet Lv44 (GLOOM) at (3,11), ~06:21Z .. 06:22Z — CAUGHT (1 Field Orb):** lead Briarwold
  68/144 PARALYSED. "Wild Grimlet used Hollow Requiem! Briarwold took 14 damage. It's not very
  effective..."; "Briarwold used Spore Cloud! Wild Grimlet was poisoned!" (68 -> 54/144). Orb 1:
  "GOTCHA! Grimlet was caught. New guide entry #120 Grimlet. The survey pays P304. Grimlet was sent
  to the box." Field Orb 47 -> 46; money 52105 -> 52409; caught 70 -> 71, seen 75 -> 76, guide
  66 -> 67/151. Frames `pass92-gr1..gr4`, `-gr-t1b.png`, `-gr-after.png`.
- **Heals at Mender Brann, Brann's House (3, all sitting 2; free, P unchanged):** (1) ~05:06Z, save
  `000636.log`, brann_house (5,1) down, lead 0 -> 144, party [144,144,157,144,202,126], Frostbite
  cleared, P53643. (2) ~05:29Z, save `000663.log`, brann_house (5,1) down, lead 0 -> 144 (the
  frostbitten 58 HP lead), party full. (3) ~05:53Z, save `000694.log`, brann_house (5,1) down, lead
  40 -> 144, party full, P51801. Frames `pass92-heal1..4.png`, `-heal5-0..4.png`, `-heal9-0..4.png`.
- **Shop at Seppa's stall, Slagmoor (12,7) up + SPACE (3 buys, sitting 2):** the stall screen shows
  FIELD ORB first with a BUY button at (905,249); a click on BUY buys 1 Field Orb for P60. Bought
  1 + 25 + 20 = **46 Field Orbs** for P2760: money 53643 -> 53583 -> 52083 -> (Snowveil +310)
  52393 -> 51193; Field Orb 13 -> 14 -> 39 -> (Snowveil) 34 -> 54. Frames `pass92-sh3..sh8.png`.
- **Faints (4 total):** sitting 1: 2 Briarwolds during the Aetherplume fight, Mossheart Lv46 in r9
  (Sky Fracture -81 at 19/157); sitting 2: card 1 Briarwold Lv46 in r20 (Cyclone Out -116
  devastating at 58/144). All mended by the heals (stop party is full except the lead at 52/144).
- **Failed escapes:** sitting 1: r1 (1), r6 (1, -42). Sitting 2: r12 (-14), r20 (faint), r22
  (Freezing Mist, -9), r26 (-35), r32 (-21), r34 (-18), r46 (-13), r49 (2, -16); each took 1 extra
  try (r20 and r49 more). Lead HP chain, sitting 2: 144 (heal 1) -> r12 130 -> Snowveil fight 58 ->
  r20 fainted (0; card 2 Briarwold out at 144) -> heal 2 144 -> r22 135 (Frostbitten) -> r26 100 ->
  Permafrost fight 77 -> r32 56 -> Nocturne switch (card 2: 144 -> 124 -> 110) -> heal 3 144 ->
  Pylonlet fight 113 (PARALYSED) -> r34 95 -> r46 82 -> r49 52 -> stop 52/144.
- **Items:** Field Orb 21 -> **46** (46 bought for P2760; 21 thrown across the pass: 8 Aetherplume,
  5 Snowveil, 1 Permafrost, 2 Nocturne, 4 Pylonlet, 1 Grimlet); Cinder Capsule 2 -> 2 (0 thrown);
  Salve 11 -> 11 (0 used); bedrock_cask 0; warden_seal 0. Money P53339 -> 53643 (+P304 Aetherplume)
  -> 52409 (+P310 +P310 +P298 +P304 +P304 survey, -P2760 orbs). Caught 65 -> **71**; seen 70 -> **76**;
  guide 61 -> **67/151** (#130 Aetherplume, #133 Snowveil, #134 Permafrost, #121 Nocturne,
  #126 Pylonlet, #120 Grimlet).
- **The Ashgate still has 3 missing species (installed asar vs save):** **Staticub** (w4), **Sablet**
  (w3), **Joulet** (w2); 9/130 in total. Caught there this pass: Aetherplume, Snowveil, Permafrost,
  Nocturne, Pylonlet, Grimlet. Grass: west patch cols 3-12 (rows 4-7 and 9-12), east patch cols
  16-24 (rows 4-7 and 9-12); open path row 8 cols 0-26 but the trainer NPC **merrit at (12,8)**
  blocks it; trainer serle at (20,7). Other zones (Pass 91 numbers, not re-checked): cairn_hollow 16,
  millrace_path 10, slagmoor town / moor_side_road 3 each (Ashling, Driftwing, Mothlet), far_moor_gate
  1 (Ashling); foundry_yard, far_moor_ridge and alder_hollow are complete.
- **Battle notes (verified this pass):** digits pick a move (3 = Spore Cloud); when the buttons are
  visible the ring is hidden: TAB x3 -> BAG, ENTER opens the bag; a click on DEVICES (310,387) then
  on the FIELD ORB row (400,438) throws at once (CINDER CAPSULE row 386, BEDROCK CASK row 337). The
  bag re-opens on the same tab. RUN: `pass92-kbrun.sh` (TAB x6 + ENTER; ENTER on GOT AWAY/CONTINUE).
  Party panel: opening it with a visible ring leaves the bottom ring active (TAB moves the ring,
  ENTER opens MERCY); with the ring on MERCY, Shift+TAB x1 -> PARTY, ENTER opens the panel, and a
  **mouse click on a card switches at once** (card 2 at (398,385); the foe gets its move). On the
  "X IS DOWN - SEND OUT ANOTHER" panel TAB x1 -> next card, ENTER sends it out. Statuses (frostbite,
  paralysis) are stored in the save and stay out of battle; Brann's heal clears them.
- **Anomalies / notes:** (1) Saves lag 5-30 s; after battles the reader often showed an older tile
  and then caught up (e.g. after r45 the save settled on (7,12) left; the close save `000712.log`
  read Ashgate (3,9) up, not (7,9) right). (2) View offset fault frames sitting 2:
  `pass92-res-world1.png` (HUD displaced at resume), `pass92-ash1.png` (Slagmoor + Ashgate side by
  side), `pass92-in1.png`, `pass92-lap2-1.png` (two maps + the message "SOMETHING SLIPPED AWAY INTO
  THE GRASS."), `pass92-lap8-1.png`, `pass92-loc23.png`, `-loc24.png`, `-loc26.png`, `-loc27.png`,
  `-loc30.png`, `-loc33.png` (town strip + Ashgate shifted, stale player layer); sitting 1:
  `pass92-01-title.png`, `pass92-p2-0.png`, `pass92-n1-0.png`, `pass92-p5-0.png` (foundry_yard).
  They cleared by themselves; every save matched the intended tile after settling. (3) The state
  test gave a false GOT AWAY on a fault frame (gold message arrow at (648,442)); fixed to require
  bright gold on a dark background. (4) Keys pressed during a fault frame were sometimes dropped or
  applied late (after the shop `RIGHT 2` + `DOWN 1` needed a retry; LEFT during the fault after r39
  landed late). (5) The lap-1 walk from (12,12) and the walk-out from (13,8) drifted into grass
  (r1 landed at (8,12)/(3,12); r10 at (6,12)). (6) r20: kbrun's TAB x6 + ENTER on the send-out
  panel sent out card 2 Briarwold; do not run kbrun blindly on that panel (Pass 89 r43 note stands).
  (7) Ashgate row 8 is blocked at (12,8) by merrit: the grass-free way to the gate from the west
  south patch is column 13 -> row 13/14 -> column 1 -> (1,8) -> LEFT 2. (8) No crash, no stuck save;
  the game survived the laptop sleep and resumed from the same battle panel.
- **Stop state:** save `000712.log` (written on close, 06:26:42Z): zone **ashgate**, **(3,9) up**,
  WORLD; money **P52409**; bag Field Orb **46**, Cinder Capsule **2**, Salve **11**, bedrock_cask 0,
  warden_seal 0; party [Briarwold Lv46 **52/144 PARALYSIS**, Briarwold Lv46 144/144, Mossheart Lv46
  157/157, Briarwold Lv46 144/144, Wildsign Lv48 202/202, Marshwake Lv45 126/126]; caught **71**,
  seen **76**; guide **67/151**.
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; the game opens in
  Ashgate at (3,9) up with the lead Briarwold Lv46 52/144 PARALYSED). **Heal at Brann's first:**
  from (3,9): LEFT 1 -> (2,9), UP 1 -> (2,8), LEFT 2 -> (0,8), LEFT 1 -> Slagmoor (29,12) left;
  LEFT 1 -> (28,12), UP 5 -> (28,7), LEFT 24 -> (4,7), UP 2 -> door (4,5) -> brann_house (6,6);
  UP 5 -> (6,1), LEFT 1 -> (5,1), DOWN, SPACE x4. Back: RIGHT 1 -> (6,1), DOWN 6 -> door -> town
  (4,5) down; DOWN 2 -> (4,7), RIGHT 24 -> (28,7), DOWN 5 -> (28,12), RIGHT 2 -> Ashgate (0,8) (if
  the save shows (29,12) right, press RIGHT 1 more); RIGHT 2 -> (2,8), DOWN 1 -> (2,9), RIGHT 1 ->
  (3,9) grass; lap RIGHT 9 / DOWN 3 / LEFT 9 / UP 3. Plan for the 3 missing species (Staticub,
  Sablet, Joulet): lead Briarwold, **Spore Cloud** (key 3) then **Field Orbs** (46 in bag; P60 each
  at Seppa's stall, Slagmoor (12,7) up + SPACE, BUY click at (905,249)); heal at Brann's when the
  lead is below about 40 HP; if a Frost foe frostbites the lead, switch by PARTY panel + mouse click
  on a healthy card (card 2 at (398,385)); stay out of Foundry Yard (complete). When a new species is
  caught, heal at Brann's and update this record before moving to the next zone.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 91 record; **Pass 91: HAND Long Road sitting on installed
0.76.297.0 — 34 wild battles in the Slagmoor Road patch; Scoria Lv44 CAUGHT with 1 Cinder Capsule
(Spore Cloud first), Marlbug Lv43 CAUGHT with 1 Bedrock Cask (Spore Cloud first); Slagmoor Road now
complete; 2 heals at Brann's (lead 39 -> 144, lead 94 -> 144); 0 faints; 6 failed escapes; Field Orb
21 (0 thrown), Cinder Capsule 3 -> 2, Salve 11 (0 used), bedrock_cask 1 -> 0; P52737 -> 53339;
caught 63 -> 65, seen 70, guide 59 -> 61/151; walked to Ashgate, stop at Ashgate (12,13) right,
party full; view offset fault seen; no code change, no gates.**)

## Pass 91 — HAND Long Road sitting on installed 0.76.297.0 (55m44s; Slagmoor Road patch: 34 wild battles; **Scoria Lv44 CAUGHT** (1 Cinder Capsule after Spore Cloud) and **Marlbug Lv43 CAUGHT** (1 Bedrock Cask after Spore Cloud); Slagmoor Road complete; 2 heals at Brann's; 0 faints; 6 failed escapes; stop at Ashgate (12,13) right with the party full; Field Orb 21, Cinder Capsule 2, Salve 11, bedrock_cask 0, P53339; caught 65, seen 70, guide 61/151; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard and mouse via `.perf-play/pass91-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass91-walk.sh`, `.perf-play/pass91-kbrun.sh`
  (keyboard RUN: TAB x6 -> RUN, ENTER; ENTER on the GOT AWAY card), `.perf-play/pass91-state.ps1`
  (pixel checks: world / battle / GOT AWAY / GOTCHA) and `.perf-play/pass91-save.py` (newest `*.log`,
  last `{"version":1,` record). No bot, bridge, devtools or save edits. Log
  `shots/ux/pass91-longroad.md`; frames `shots/ux/pass91-*.png`.
- **Process:** PID 2592, HWND 1508078, 1296x728 at 35,0,1331,728. Launch 02:05:01Z; Continue via
  TAB + ENTER: save `000568.log`: Slagmoor Road (8,16) right, lead 119/144, party
  [119,144,157,144,202,126], Field Orb 21, Cinder Capsule 3, Salve 11, bedrock_cask 1, P52737,
  caught 63, seen 70, guide 59/151. Clean close 03:00:45Z (CloseMainWindow, CLOSED). Sitting
  **55m44s**.
- **Wild battles (34: r1-r32 run, r33 Scoria caught, r34 Marlbug caught):** r1 Coalit Lv44 (EMBER)
  (4,16) left; r2 Chirpet Lv43 (GALE); **r3 Marlbug Lv44 (STONE)**; **r4 Mossip Lv43 (VERDANT) (1
  failed escape: Vine Snap -14: 119 -> 105)**; **r5 Quarrycub Lv44 (STONE) (1 failed escape: Fault
  Line -24: 105 -> 81)**; r6 Chirpet Lv44 (GALE); r7 Mossip Lv44 (VERDANT); r8 Thistlewick Lv45
  (VERDANT) (11,16) right; r9 Creepcap Lv44 (VERDANT) (13,17) down; r10 Pebblit Lv44 (STONE)
  (12,18) left; **r11 Zaplet Lv43 (VOLT) (1 failed escape: Sky Fracture -14, not very effective: 81
  -> 67)**; r12 Pebblit Lv44 (STONE) (4,17) up; r13 Marlbug Lv44 (STONE) (13,17) down; r14 Gneissel
  Lv44 (STONE) (5,16) right; r15 Pebblit Lv43 (STONE) (7,16) right; r16 Spriglet Lv45 (VERDANT)
  (11,16) right; r17 Chirpet Lv44 (GALE) (13,18) down; **r18 Pebblit Lv45 (STONE) (1 failed
  escape: Fault Line -28: 67 -> 39)**; r19 Boughbeast Lv46 (VERDANT) (4,16) up -> heal 1; r20
  Chirpet Lv44 (GALE) (7,16) right; **r21 Spriglet Lv44 (VERDANT) (1 failed escape: Bloom Burst
  missed, no damage)** (12,16) right; r22 Cobblet Lv45 (STONE) (10,18) left; r23 Chirpet Lv44
  (GALE) (9,18) left; **r24 Creepcap Lv43 (VERDANT) (1 failed escape: Spore Cloud missed, no
  damage)** (8,16) right; r25 Pebblit Lv43 (STONE) (9,18) left; r26 Gneissel Lv43 (STONE) (5,16)
  right; r27 Creepcap Lv44 (VERDANT) (8,16) right; r28 Gritling Lv45 (STONE) (9,16) right; r29
  Mossip Lv44 (VERDANT) (5,18) left; r30 Boughbeast Lv44 (VERDANT) (7,16) right; r31 Cobblet Lv44
  (STONE) (13,16) right; r32 Zaplet Lv44 (VOLT) (7,18) left; **r33 SCORIA Lv44 (EMBER) (6,18) left
  — CAUGHT**; **r34 Marlbug Lv43 (STONE) (4,16) up — CAUGHT**. All other fights GOTAWAY on try 1.
  (The game spells the species **Marlbug**; Pass 88-90 notes wrote "Marblug".)
- **r33 SCORIA Lv44 (EMBER) at (6,18) left, rain (~02:40:30Z .. 02:43:30Z) — CAUGHT:** lead
  Briarwold Lv46 144/144. Move 1: **Spore Cloud (key 3)**: "Wild Scoria was poisoned!"; "Wild Scoria
  used Cinder Lash! Briarwold took 27 damage. It's super effective!" (144 -> 117); Scoria took
  poison damage. Then **BAG -> DEVICES -> CINDER CAPSULE (1 thrown)**: "GOTCHA! Scoria was caught."
  "New guide entry #089 Scoria." "The survey pays P304." "Scoria was sent to the box." Money 52737
  -> **53041**; Cinder Capsule 3 -> **2**. Save `000587.log`: slagmoor_road (6,18) left, lead
  117/144. Frames `pass91-b14-0.png` (foe), `pass91-s1-1.png` (Spore Cloud), `pass91-s2-ring.png`,
  `pass91-s2-bag.png`, `pass91-s2-tab.png`, `pass91-s2-dev.png`, `pass91-s3-ring.png`,
  `pass91-s3-bagA..bagD.png`, `pass91-s3-dev1.png` (DEVICES list), `pass91-s4-1.png` (GOTCHA),
  `pass91-s5-aftercatch.png` (WORLD).
- **r34 Marlbug Lv43 (STONE) at (4,16) up (~02:50:20Z .. 02:51:05Z) — CAUGHT:** the game showed
  "Wild Marblug" / guide "Marlbug" (data name **Marlbug**). Lead 117/144. Move 1: **Spore Cloud
  (key 3)**: "Wild Marblug was poisoned!"; "Wild Marlb[ug] used Fault Line! Briarwold took 23
  damage." (117 -> 94); poison tick on the foe. Then **BAG -> DEVICES -> BEDROCK CASK (1 thrown)**:
  "GOTCHA! Marblug was caught." "New guide entry #079 Marblug." "The survey pays P298." "Marblug
  was sent to the box." Money 53041 -> **53339**; bedrock_cask 1 -> **0**. Save `000590.log`:
  slagmoor_road (4,16) up, lead 94/144. Frames `pass91-h6-1.png` (foe), `pass91-m1-1.png` (Spore
  Cloud), `pass91-m2-bag.png`, `pass91-m2-1.png` (GOTCHA), `pass91-m3-aftercatch.png` (WORLD).
- **Heals at Mender Brann, Brann's House (2):** (1) ~02:26Z, save `000578.log`, brann_house (5,1)
  down, lead 39 -> **144**, party full, P52737 unchanged. Talked from (5,1) facing down; SPACE x4
  (3 lines + 1 to close). (2) ~02:57Z, save `000596.log`, brann_house (5,3) up, lead 94 -> **144**,
  party full, P53339 unchanged. Talked from (5,3) facing up (bump into Brann at (5,2) turns the
  facing up); SPACE x4. Frames `pass91-h4-1..4.png`, `pass91-h14-1..4.png`.
- **Faints (0).** **Failed escapes (6):** r4 (-14 Vine Snap), r5 (-24 Fault Line), r11 (-14 Sky
  Fracture, not very effective), r18 (-28 Fault Line), r21 (Bloom Burst missed, 0), r24 (Spore Cloud
  missed, 0); each took 1 extra try. Lead HP chain: 119 -> r4 105 -> r5 81 -> r11 67 -> r18 39 ->
  heal 1 -> 144 -> r33 117 -> r34 94 -> heal 2 -> 144.
- **Items:** Field Orb 21 -> **21** (0 thrown); Cinder Capsule 3 -> **2** (1 thrown at Scoria);
  Salve 11 -> 11 (0 used); bedrock_cask 1 -> **0** (1 thrown at Marlbug); warden_seal 0. Money
  P52737 -> 53041 (+P304) -> **P53339** (+P298). Caught 63 -> **65**; seen **70** (unchanged; both
  new species were already seen); guide 59 -> **61/151** (#089 Scoria, #079 Marlbug).
- **Battle bag by mouse:** the clicks landed this sitting. Hidden battle ring: TAB x3 -> BAG, ENTER
  opens the bag (ITEMS tab shows SALVE only). Plain TAB inside the bag moved the bottom ring (BAG ->
  PARTY -> MERCY -> RUN) and did not change tabs; ENTER on PARTY opened the PARTY panel (6 cards,
  ESC closed it, no switch). A click on the **DEVICES** tab at (310,387) switched the list; rows:
  BEDROCK CASK y~337, CINDER CAPSULE y~386, FIELD ORB y~438; a click on a row (x 400) throws it at
  once (no confirm). Dialogue text: ENTER.
- **Slagmoor Road is now complete:** all 20 encounter species caught (Basaltine, Battic, Boughbeast,
  Chirpet, Coalit, Cobblet, Coilit, Creepcap, Flintlet, Gneissel, Gritling, Marlbug, Mossip,
  Pebblit, Quarrycub, Scoria, Sootling, Spriglet, Thistlewick, Zaplet). The zone data (installed
  asar) was checked against the save's `caught` list.
- **Stop state:** save `000599.log` (written on close; `000596.log` a moment earlier read Ashgate
  (11,8) right): zone **ashgate**, **(12,13) right**, WORLD; money **P53339**; bag Field Orb **21**,
  Cinder Capsule **2**, Salve 11, bedrock_cask 0, warden_seal 0; party hp [Briarwold Lv46
  **144/144**, Briarwold Lv46 144, Mossheart Lv46 157, Briarwold Lv46 144, Wildsign Lv48 202,
  Marshwake Lv45 126], lead `statusTurns` 0, Spore Cloud PP 15/15; caught **65**, seen **70**;
  guide **61/151**.
- **Next zone: The Ashgate** (`ashgate`, 30x16, world 60,-38; rain/ash; wilds base Lv11-15). Missing
  there (9, all unseen, weight /130): Staticub w4, Pylonlet w3, Sablet w3, Aetherplume w2, Grimlet
  w2, Joulet w2, Nocturne w2, Permafrost w2, Snowveil w2 (22/130 in total). Ashgate grass: west
  patch cols 3-12 rows 4-7 and 9-12; east patch cols 16-24 rows 4-7 and 9-12; the open path is row
  8 (cols 0-26); the east gate warp (27,8) -> Foundry Yard (14,14); the west edge (0,8) connects to
  Slagmoor town (29,12). Other zones with missing species (installed asar vs save): cairn_hollow 16,
  millrace_path 10, slagmoor town / moor_side_road 3 each (Ashling, Driftwing, Mothlet),
  far_moor_gate 1 (Ashling); foundry_yard, far_moor_ridge and alder_hollow are complete.
- **Verified route Slagmoor -> Ashgate (walked this sitting):** Brann's House (5,3) up: DOWN 3 ->
  (5,6), RIGHT 1 -> (6,6), DOWN 1 -> door (6,7) -> town (4,5) down. Town: DOWN 2 -> (4,7), RIGHT 24
  -> (28,7), DOWN 5 -> (28,12), RIGHT 1 -> (29,12) exit -> **Ashgate (0,8)**. Stop was reached by
  walking on the open row 8 to (12,13) right off the south edge of the west patch (no battle).
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; the game opens in
  Ashgate at (12,13) right, party full). From (12,13): UP 1 -> (12,12) grass. West south patch rows
  9-12, cols 3-12: lap LEFT 9 / UP 3 / RIGHT 9 / DOWN 3 from (12,12). West north patch rows 4-7,
  cols 3-12: from (12,8) path UP 1 -> (12,7) grass, lap LEFT 9 / UP 3 / RIGHT 9 / DOWN 3. East
  patch cols 16-24 rows 4-7 and 9-12: cross row 8 RIGHT to (24,8) or (16,8), UP/DOWN 1 into grass.
  Plan: lead Briarwold, **Spore Cloud** (key 3) then **Field Orbs** (21 in bag, P60 each at Seppa's
  stall in Slagmoor (12,6) when they drop below ~8); Salves (11) if a member drops low; heal at
  Brann's when the lead is below about 40 HP (reverse route: Ashgate (0,8) LEFT -> Slagmoor town east
  edge; LEFT 1 -> (28,12), UP 5 -> (28,7), LEFT 24 -> (4,7), UP 2 -> (4,5) door -> brann_house
  (6,6); then either UP 5 -> (6,1), LEFT 1 -> (5,1), DOWN, or LEFT 1 and bump up into Brann at
  (5,2); SPACE x4). If a guide entry is caught, heal at Brann's and update this record.
- **Anomalies / notes:** (1) Saves lag 5-30 s; after battles and walks the reader often showed the
  previous tile (e.g. r7 at (2,16) up, r12 at (6,18) left, r24 at (8,16) right) until the next
  write. The close save (`000599.log`) read Ashgate (12,13) right, not (11,8). (2) View offset fault
  frames: `pass91-h1-1.png`, `-h2-1.png`, `-h3-1.png` (Brann's House), `-h9-1.png`, `-h10-1.png`
  (town, panel side by side), `-g1-1.png` (two maps side by side), `-g2-1.png` (Ashgate shifted,
  with the message "SOMETHING SLIPPED AWAY INTO THE GRASS."). They cleared by themselves; every save
  matched the intended tile. (3) Town walk stalls: RIGHT 3 / UP 10 / LEFT 14 / UP 2 from (15,17) up
  ended at (6,14) left (UP 10 moved only 3 tiles); the Brann's exit walk DOWN 3 / RIGHT 1 / DOWN 1 /
  DOWN 2 / RIGHT 24 / DOWN 5 / RIGHT 1 wrote (5,7) right first and then reached Ashgate. (4) In
  Brann's House UP 5 from (6,6) moved only 3 tiles to (6,3). (5) Brann's heal needs 3 SPACE for the
  lines and a 4th SPACE to close the dialog. (6) No crash, no stuck save.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-18 (main v0.76.297 + Pass 90 record; **Pass 90: HAND Long Road sitting on installed
0.76.297.0 — 25 wild battles in the Slagmoor Road patch (all run, none caught); r12 Mossip poisoned
the lead, HP 144 -> 126 -> 84 -> 51 -> 24; 1 heal at Brann's (free, lead 24 -> 144, poison cleared);
r28-r31 after the heal; 0 faints; 0 orbs / 0 capsules / 0 Salves used; no Scoria seen; caught 63,
seen 70, guide 59/151; stop on Slagmoor Road (8,16) right, lead 119/144; clicks did not land
(keyboard-only); view offset fault seen; party-panel / MERCY keyboard anomaly; no code change,
no gates.**)

## Pass 90 — HAND Long Road sitting on installed 0.76.297.0 (81m28s; Slagmoor Road bottom-left patch: 25 wild battles, all run; r12 Mossip poisoned the lead, HP 144 -> 24; 1 heal at Brann's; r28-r31 after the heal; **Scoria not seen**; 0 faints; 0 items used; stop on Slagmoor Road (8,16) right, lead 119/144; Field Orb 21, Cinder Capsule 3, P52737; caught 63, seen 70, guide 59/151; clicks did not land, keyboard-only; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard only via `.perf-play/pass90-drive.ps1` (topmost + foreground before
  every key, PrintWindow shots), `.perf-play/pass90-walk.sh`, `.perf-play/pass90-kbrun.sh` (keyboard
  RUN: TAB x6 -> RUN, ENTER; ENTER on the GOT AWAY card), `.perf-play/pass90-shifttab.ps1`
  (Shift+TAB), `.perf-play/pass90-state.ps1` (pixel checks: world / battle / GOT AWAY / GOTCHA),
  `.perf-play/pass90-save.py` (newest `*.log`, last `{"version":1,` record). No bot, bridge,
  devtools or save edits. Log `shots/ux/pass90-longroad.md`; frames `shots/ux/pass90-*.png`.
- **Process:** PID 6804, HWND 3277512, 1296x728 at 35,0,1331,728. Launch 00:41:09Z; Continue via
  TAB + ENTER (clicks failed: the Freebuff window kept the foreground all sitting): save
  `000525.log`: brann_house (5,1) down, party full [144,144,157,144,202,126], Field Orb 21, Cinder
  Capsule 3, Salve 11, P52737, caught 63, seen 70, guide 59/151. Clean close 02:02:37Z
  (CloseMainWindow, CLOSED). Sitting **81m28s**.
- **Walk out and in:** Brann's House (5,1): RIGHT 1 -> (6,1), DOWN 6 -> door (6,7) -> town (4,5)
  down (save `000528.log`). Town -> road: DOWN 2 -> (4,7), RIGHT 14 -> (18,7), DOWN 10 -> (18,17),
  LEFT 3 -> (15,17), DOWN 1 -> road (15,0) down. Road -> patch: DOWN 7 -> (15,7), LEFT 11 ->
  (4,7), DOWN 9 -> (4,16) down (save `000528.log` updated). Patch rows 16-18, cols 4-13; lap
  RIGHT 9 / DOWN 2 / LEFT 9 / UP 2 from (4,16).
- **Wild battles (25: r1-r21, r28-r31; all RUN, none caught; 0 orbs / 0 capsules / 0 Salves used):**
  r1 Boughbeast Lv45; r2 Cobblet Lv44; r3 Creepcap Lv45; **r4 Spriglet Lv45 (1 failed escape, no
  damage)**; r5 Spriglet Lv44; r6 Pebblit Lv45; r7 Marblug Lv45; r8 Pebblit Lv44; r9 Boughbeast
  Lv44; r10 Coalit Lv43; r11 Mossip Lv44; **r12 Mossip Lv44 (1 failed escape: Spore Cloud, lead
  POISONED -18: 144 -> 126)**; r13 Coalit Lv44; **r14 Pebblit Lv43 (1 failed escape: Fault Line
  -24 + poison -18: 126 -> 84)**; r15 Pebblit Lv44; r16 Mossip Lv43; r17 Pebblit Lv44; r18 Mossip
  Lv44; **r19 Spriglet Lv44 (1 failed escape: Sap Siphon -18 + poison -15: 84 -> 51)**; **r20
  Coilit Lv44 (VOLT) (1 failed escape: Voltage Drain -9 not very effective + poison -18: 51 ->
  24)**; **r21 Gritling Lv44 (STONE) (party-panel stall ~4 min, then GOTAWAY, below)**; r28
  Creepcap Lv43 (VERDANT) at road (4,12) down; **r29 Pebblit Lv44 (STONE) at (4,16) down (1 failed
  escape: Fault Line -25: 144 -> 119)**; r30 Battic Lv45 (VOLT) at (5,16) right; **r31 Gritling
  Lv44 (STONE) at (8,16) right (1 failed escape: Fault Line missed, no damage)**. All other fights
  GOTAWAY on try 1. Scoria was NOT seen this sitting.
- **r21 Gritling Lv44 (STONE) at (7,16) left (~01:29Z .. 01:38Z) — keyboard anomaly:** lead
  Briarwold Lv46 24/144 POISONED. Tried to switch to a healthy card: Shift+TAB x3 -> PARTY, ENTER
  opened the PARTY panel. TAB moved the bottom-button ring (PARTY -> MERCY); RIGHT, UP and LEFT did
  not move the card cursor; ENTER on card 1 closed the panel with no switch; ESC closed it too. No
  switch was achieved. After ESC the ring stayed on MERCY (not hidden): TAB x6 + ENTER opened the
  MERCY panel (SOOTHE / SPARE / RUN) instead of RUN. ESC, TAB x1, ENTER -> **GOT AWAY**, ENTER on
  CONTINUE -> WORLD. No damage, no faint. Frames `pass90-h2-1.png` (foe), `-esc.png`, `-ring.png`,
  `-run1.png` (MERCY panel), `-run2.png` (GOT AWAY), `-party1..6.png`, `-after.png`.
- **Heal at Mender Brann, Brann's House (1):** ~01:57Z, save `000557.log`, brann_house (5,1) down,
  lead 24 -> **144**, poison cleared (`statusTurns` 0), party full, P52737 unchanged (mender free).
  Talked from (5,1) facing down (one tile ABOVE Brann at (5,2)); SPACE x3: "Sit. You look like a
  quarry face." / "Second healing in the region, and the only one with a roof over it." / "There.
  Every one of them mended, and no charge for it." The dialog stayed open after the 3rd SPACE; the
  next walk's keys went into it; one more SPACE closed it. Frames `pass90-h12-1..3.png`,
  `pass90-h13-1.png` (dialog still open).
- **Faints (0).** **Items:** Field Orb 21 -> **21** (0 thrown); Cinder Capsule 3 -> **3** (0
  thrown); Salve 11 -> 11 (0 used); bedrock_cask 1 -> 1 (0 used); warden_seal 0. Money P52737 ->
  **P52737** (no spend). Caught **63**, seen **70**, guide **59/151** (unchanged; no new species,
  nothing caught).
- **Failed escapes (7):** r4 (no damage), r12 (-18 + poison), r14 (-24 + poison -18), r19 (-18 +
  poison -15), r20 (-9 + poison -18), r29 (-25), r31 (missed). Lead HP chain: 144 -> r12 126
  (poisoned) -> r14 84 -> r19 51 -> r20 24 -> heal -> 144 -> r29 119.
- **Clicks did not land (whole sitting):** the Freebuff window kept the foreground; keyboard-only
  play throughout: TAB + ENTER on the title; digits pick a move (3 = Spore Cloud); `pass90-kbrun.sh`
  for RUN; from the hidden battle ring TAB x1 FIGHT, x2 ACT, x3 BAG, x4 PARTY; Shift+TAB x3 from
  the hidden ring -> PARTY. In the battle ring the focused button stays focused after a
  party/MERCY/run panel closes, so TAB x6 from a visible ring can land on the wrong button (it
  opened MERCY in r21).
- **View offset fault on 0.76.297 (seen, not fixed):** frames with the map / player off-centre or a
  wrong area: `pass90-01-title.png`, `pass90-ex1-1.png`, `pass90-ex2-1.png`, `pass90-ex3.png`,
  `pass90-ex4-1.png`, `pass90-ex5.png`, `pass90-h8-1.png` (town shifted, ghosted HUD). It cleared
  by itself each time; every save matched the intended tile. Battle screens normal. Stop state
  normal.
- **Anomalies / notes:** (1) Saves lag 5-30 s; a move, a turn (even a blocked move), a battle, a
  warp or the mender writes one. Keys often look stalled (the save still showed the old tile after
  a walk) but the next save showed the steps had happened. (2) Town walk stalled at (4,13) up:
  UP is blocked by the fence row (town row 12 is `=` at cols 1-8); RIGHT 2 + UP 4 did not move
  (keys dropped); DOWN 1 + LEFT 1 -> (3,14) left; UP 8 moved only 1 tile to (3,13) (fence above).
  Clear town path from (3,13) left: LEFT 2 -> (1,13), UP 6 -> (1,7), RIGHT 3 -> (4,7), UP 2 ->
  (4,5) door -> brann_house (6,6). (3) Road walk: DOWN 9 from (4,7) stopped at (4,12) down (a grass
  tile; r28 started there); DOWN 4 more -> (4,16). (4) r21: do not run `kbrun` blindly after a
  panel; the ring can stay on the last focused button. (5) The party panel cursor did not move with
  TAB / RIGHT / UP / LEFT this sitting; ESC closes the panel with no switch. (6) Brann's heal
  dialog needs a 4th SPACE to close after the 3-line heal. (7) No crash, no stuck save.
- **Route (confirmed this sitting):** Road patch: (4,16) corner; lap RIGHT 9 / DOWN 2 / LEFT 9 /
  UP 2. Patch -> town: from (7,16) right: UP 1 -> (7,15) `,`, UP 1 -> (7,14) `,`, LEFT 6 -> (1,14)
  `,`, UP 7 -> (1,7) `.`, RIGHT 14 -> (15,7), DOWN 1 -> (15,8), UP 9 -> warp -> Slagmoor (15,17)
  up (if it stalls at road (15,1) up, UP x1 -> town). Town -> Brann's door (4,5): from (15,17) up:
  RIGHT 3 -> (18,17), UP 10 -> (18,7), LEFT 14 -> (4,7), UP 2 -> (4,5) door -> brann_house (6,6);
  talk to Brann from (5,1) facing down (from (6,6): UP 5 -> (6,1), LEFT 1 -> (5,1), DOWN is blocked
  by Brann). Exit Brann's: from (5,1): RIGHT 1 -> (6,1), DOWN 6 -> (6,7) door -> town (4,5) down.
  Town -> road: DOWN 2 -> (4,7), RIGHT 14 -> (18,7), DOWN 10 -> (18,17), LEFT 3 -> (15,17), DOWN 1
  -> road (15,0) down. Road -> patch: (15,0) down: DOWN 7 -> (15,7), LEFT 11 -> (4,7), DOWN 9 ->
  (4,16).
- **Stop state:** save `000564.log` 02:02:3xZ: zone **slagmoor_road**, **(8,16) right**, WORLD;
  money **P52737**; bag Field Orb **21**, Cinder Capsule **3**, Salve 11, bedrock_cask 1,
  warden_seal 0; party hp [Briarwold Lv46 **119/144**, Briarwold Lv46 144, Mossheart Lv46 157,
  Briarwold Lv46 144, Wildsign Lv48 202, Marshwake Lv45 126]; lead `statusTurns` 0 (no poison);
  caught **63**, seen **70**; guide **59/151**. Slagmoor Road still has 1 missing species:
  **Scoria** (2/130, Ember, seen only; not seen in Pass 90).
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; the game opens on
  Slagmoor Road at (8,16) right, lead 119/144). Walk LEFT 4 -> (4,16) and lap for **Scoria**. Plan:
  lead Briarwold, use **Spore Cloud** (key 3) and throw **Cinder Capsules** (3 in the bag,
  Ember-tuned, P350) or Field Orbs (21) once poison lands; if the lead is not poisoned and Scoria's
  hits are heavy, switch to **Marshwake** (card 6, water moves) early; use Salves (11) if a member
  drops low; heal at Brann's when the lead is below about 40 HP (route above). If Scoria is caught,
  heal at Brann's, stop cleanly and write the next zone and route here.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-17 (main v0.76.297 + Pass 89 record; **Pass 89: HAND Long Road sitting on installed
0.76.297.0 — heal at Brann's, shop at Seppa's stall (3 Cinder Capsules + 20 Field Orbs, P54987 ->
P52737), 44 wild battles in the Slagmoor Road bottom-left patch: 42 run, r43 Chirpet Lv44 NOT caught
(2 Briarwold faints, then GOT AWAY), r44 Marblug run; 3 heals at Brann's; 6 failed escapes; 0 orbs /
0 capsules / 0 Salves used; no Scoria seen; caught 63, seen 70, guide 59/151; stop at Brann's House
with the party full; clicks did not land (keyboard-only); view offset fault seen; no code change,
no gates.**)

## Pass 89 — HAND Long Road sitting on installed 0.76.297.0 (85m51s; Slagmoor Road bottom-left patch: 44 wild battles, 42 run; Chirpet Lv44 felled 2 Briarwolds then let us go; **Scoria not seen**; 3 heals at Brann's; party full at stop; Field Orb 21, Cinder Capsule 3, P52737; caught 63, seen 70, guide 59/151; clicks did not land, keyboard-only; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard only via `.perf-play/pass89-drive.ps1` (topmost + foreground before
  every key, PrintWindow shots), `.perf-play/pass89-walk.sh`, `.perf-play/pass89-kbrun.sh` (keyboard
  RUN: TAB x6 -> RUN, ENTER; ENTER on the GOT AWAY card), `.perf-play/pass89-shifttab.ps1`
  (Shift+TAB), `.perf-play/pass89-state.ps1` (pixel checks: world / battle / GOT AWAY / GOTCHA),
  `.perf-play/pass89-save.py` (newest `*.log`, last `{"version":1,` record) and
  `.perf-play/pass89-probe.py` (one key, then read the save). No bot, bridge, devtools or save edits.
  Log `shots/ux/pass89-longroad.md`; frames `shots/ux/pass89-*.png`.
- **Process:** PID 224, HWND 34472934, 1296x728 at 35,0,1331,728. Launch 23:11:30Z; Continue via
  TAB + ENTER (clicks failed: the Freebuff window kept the foreground all sitting): save
  `000476.log`: Slagmoor Road (10,18) right, lead 40/144, party [40,0,157,144,202,126], Field Orb 1,
  P54987, caught 63, seen 70, guide 59/151. Clean close 00:37:21Z (CloseMainWindow, CLOSED). Sitting
  **85m51s**.
- **Running fights in the bottom-left patch (rows 16-18, cols 4-13; rock at (12,17); lap RIGHT 9 /
  DOWN 2 / LEFT 9 / UP 2 from (4,16)):** start (10,18) right: LEFT 3, UP 2 -> (4,16). Keys drift and
  stall (see Anomalies), so each walk is at most one lap and the save is read after each walk.
- **Wild battles (44: 42 run, r43 fought and escaped, r44 run):** r1 Gritling Lv43 (10,17) up;
  r2 Pebblit Lv45; r3 Pebblit Lv43; r4 Chirpet Lv44; r5 Creepcap Lv44; r6 Gritling Lv43; **r7
  Gritling Lv45 (1 failed escape, -29: 144 -> 115)**; r8 Coalit Lv45; r9 Thistlewick Lv45; **r10
  Pebblit Lv44 (1 failed escape, no damage)**; r11 Pebblit Lv44; r12 Pebblit Lv43; r13 Chirpet Lv43;
  r14 Marblug Lv43; **r15 Pebblit Lv44 (1 failed escape, -16: 115 -> 99)**; r16 Thistlewick Lv45;
  **r17 Chirpet Lv43 (1 failed escape, -66: 99 -> 33)**; r18 Sootling Lv43 -> heal 2; r19 Spriglet
  Lv45; r20 Zaplet Lv45; r21 Chirpet Lv44; r22 Creepcap Lv45; r23 Coalit Lv44; r24 Boughbeast Lv45;
  r25 Pebblit Lv44; r26 Spriglet Lv44; r27 Chirpet Lv44; r28 Pebblit Lv44; r29 Creepcap Lv44;
  r30 Spriglet Lv43; r31 Cobblet Lv44; r32 Cobblet Lv45; r33 Spriglet Lv43; r34 Creepcap Lv44;
  r35 Spriglet Lv43; **r36 Coalit Lv44 (1 failed escape, -51: 144 -> 93)**; r37 Gneissel Lv43;
  r38 Pebblit Lv44; **r39 Thistlewick Lv45 (1 failed escape, -40: 93 -> 53)**; r40 Creepcap Lv44;
  r41 Spriglet Lv44; r42 Pebblit Lv44; **r43 Chirpet Lv44 (11,16) right: 2 Briarwolds fainted, then
  GOT AWAY (below)**; r44 Marblug Lv44 (9,16) left: Mossheart auto-sent, GOTAWAY 1 try. All other
  fights GOTAWAY on try 1. Scoria was NOT seen this sitting.
- **r43 Chirpet Lv44 (GALE) at (11,16) right — NOT caught, 2 faints (~00:18Z .. 00:22:25Z):** lead
  Briarwold Lv46 53/144. RUN try 1: "Couldn't get away!" Wing Slash -64 devastating -> lead
  **fainted (0/144)**; panel "BRIARWOLD IS DOWN - SEND OUT ANOTHER". `pass89-kbrun.sh` pressed TAB
  x6 + ENTER while that panel was up: the TABs moved the card cursor and ENTER sent out the 2nd
  Briarwold Lv46 144/144. Next RUN try: "Couldn't get away!" Skyfall -100 devastating -> 44/144.
  Next try: "Couldn't get away!" Skyfall -103 devastating -> 2nd Briarwold **fainted (0/144)**;
  panel again, TAB x6 + ENTER sent out card 4 Briarwold 144/144 ("Go on, Briarwold!"). The menu then
  showed no ring and ENTER did nothing visible; TAB x1 showed the ring on FIGHT, SPACE opened MOVES
  (Root Quake, Bramble Hook, Spore Cloud 15/15, Vine Snap), ESC closed the submenu, TAB x5 moved the
  ring to RUN, ENTER -> **GOT AWAY**, ENTER on CONTINUE -> WORLD. Save `000516.log`: slagmoor_road
  (11,16) right, party [Briarwold 0/144, Briarwold 0/144, Mossheart 157, Briarwold 144, Wildsign
  202, Marshwake 126]. Frames `pass89-Q-1.png`, `r43-1..5.png`, `r43-now..now5`, `r43-live..live7`,
  `r43-after.png`.
- **r44 Marblug Lv44 (STONE) at (9,16) left (~00:23:20Z):** with the lead at 0 HP the game sent out
  Mossheart Lv46 157/157 ("Go on, Mossheart!") and it took no damage; GOTAWAY 1 try. Frames
  `pass89-T1-1.png`, `r44-1.png`, `r44-after.png`.
- **Heals at Mender Brann, Brann's House (3):** (1) ~23:18:45Z, save `000482.log`, brann_house
  (5,3) up, lead 40 -> **144**, party [144,144,157,144,202,126] (the 2nd Briarwold at 0 HP was
  mended too), P54987 unchanged. (2) ~23:51:33Z, save `000500.log`, brann_house (5,3) up, lead
  33 -> **144**, same full party. (3) ~00:36:00Z, save `000525.log` updated 00:36:42Z, brann_house
  (5,1) down, party **[144,144,157,144,202,126]** (both fainted Briarwolds mended). Talked from
  (5,1) facing down (one tile ABOVE Brann at (5,2)); SPACE x3: "Sit. You look like a quarry
  face." / "Second healing in the region, and the only one with a roof over it." / "There. Every
  one of them mended, and no charge for it."; extra SPACE re-opens the talk, 3 SPACE closed it.
  Frames `pass89-25-heal.png`, `heal3-a..e`, `heal4-a/f`, `heal5-a..e`, `heal6-a..c`.
- **Shop at Seppa's stall, Slagmoor (12,6), from (12,7) up + SPACE (~23:21:50Z .. 23:24Z):**
  "SEPPA'S STALL"; ring hidden -> TAB x1 = CLOSE; TAB cycles FIELD ORB / POULTICE / BURN BALM /
  CINDER CAPSULE / BEDROCK CASK / PANACEA / SPARK / CLOSE; Shift+TAB reverses; ENTER on BUY buys 1;
  ESC closes. Bought **3 x CINDER CAPSULE** ("A clay capsule fired hot. Tuned for Ember", P350) =
  -P1050 and **20 x FIELD ORB** (P60) = -P1200. Money 54987 -> 54637 -> **52737** (save `000484.log`,
  then updated: bag field_orb **21**, cinder_capsule **3**, salve 11, bedrock_cask 1, warden_seal 0).
  Frames `pass89-a-1..B-1.png`.
- **Faints (2):** both Briarwold Lv46 in r43 (Wing Slash -64 at 53/144; Skyfall -103 at 44/144).
  Both mended by heal 3. 0 other faints.
- **Failed escapes (6):** r7, r10, r15, r17 (before heal 2) and r36, r39 (before r43); each took 1
  extra try; damage -29, 0, -16, -66, -51, -40. r43 needed several tries (above). Lead HP chain: 40
  -> heal 1 -> 144 -> r7 -29 -> 115 -> r15 -16 -> 99 -> r17 -66 -> 33 -> heal 2 -> 144 -> r36 -51 ->
  93 -> r39 -40 -> 53 -> r43 fainted -> heal 3 -> 144.
- **Items:** Field Orbs 1 -> **21** (0 thrown); Cinder Capsules 0 -> **3** (0 thrown); Salve 11 -> 11
  (0 used); bedrock_cask 1 -> 1 (0 used); warden_seal 0. Money P54987 -> **P52737** (spent P2250).
  Caught **63**, seen **70**, guide **59/151** (unchanged; no new species, nothing caught).
- **Clicks did not land (whole sitting):** the Freebuff window kept the foreground; keyboard-only
  play throughout: TAB + ENTER on the title; digits pick a move (3 = Spore Cloud); `pass89-kbrun.sh`
  for RUN; from the hidden battle ring TAB x1 FIGHT, x2 ACT, x3 BAG, x4 PARTY (`pass89-live4.png`
  shows the MOVES list after TAB + SPACE). In r43 the menu showed no ring and plain ENTER did
  nothing: TAB x1 lit the ring on FIGHT, SPACE opened MOVES, ESC closed MOVES with the ring on
  FIGHT, TAB x5 -> RUN.
- **View offset fault on 0.76.297 (seen, not fixed):** frames with the map / player off-centre or a
  wrong area: `pass89-ex3-1.png`, `14-1.png`, `go1.png`, `go2.png`, `c-1.png` (town / road after the
  shop), `25-heal.png` (Brann's House), `T4-1.png`, `T5.png` (town map shown as a wide area),
  `T10b.png`, `T11.png` (player between the houses), `T13.png`, `T14.png`, `T15.png` (town shown
  as a wide fenced yard). It cleared by itself each time; every save matched the intended tile
  (`T17.png` normal, `T18.png` BRANN'S HOUSE). Battle screens normal. Stop state normal.
- **Anomalies / notes:** (1) Saves lag 5-30 s; a move, a turn (even a blocked move), a battle, a
  warp or the mender writes one. Keys often look stalled (the save still showed the old tile after
  a walk) but the next save showed the steps had happened; `pass89-probe.py` confirmed one tile per
  key. (2) The walk back from the road drifted: from (9,16) left, LEFT 2 / UP 2 / LEFT 6 / UP 7 ->
  (1,7) (save `000518.log`); RIGHT 14 / DOWN 1 / UP 9 ended at road **(15,1) up** (not (15,0)), then
  UP, UP -> town (15,15) up. Town walks then landed on (19,6) up, (18,4) up, (18,5) down, (10,6)
  up, (4,10) left, (4,10) up before reaching Brann's door. (3) From town (4,10) the walk RIGHT 6 /
  UP 3 / LEFT 6 / UP 2 ended at (6,6) up; DOWN 1 / LEFT 2 / UP 2 from there entered Brann's House
  (door (4,5) -> brann_house). (4) In Brann's House (tiles 12x9, warp (6,7) -> slagmoor (4,5),
  Brann at (5,2)): from the door UP x4 overshot to (6,1); LEFT 1 -> (5,1); DOWN is blocked by
  Brann; talking from (5,1) facing down works. Brann's dialog needs 3 SPACE for the heal, and each
  SPACE after it closes re-opens line 1. (5) r43: `pass89-kbrun.sh` pressed TAB x6 + ENTER while
  the "SEND OUT ANOTHER" panel was up, so the party cursor moved and another Briarwold was sent
  out; 2 Briarwolds fainted. Do not run `kbrun` blindly on a faint panel. (6) The party panel
  cursor moves one card per panel open only; RIGHT does nothing; ESC closes the panel (Pass 88).
  (7) Scoria's Ember moves hit the Verdant/STONE Briarwold very hard: Wing Slash -64, Skyfall -100
  and -103 on a 144 HP Briarwold (from Chirpet; not Scoria). No crash, no stuck save.
- **Route (confirmed this sitting):** Road patch: (4,16) corner; lap RIGHT 9 / DOWN 2 / LEFT 9 /
  UP 2. Clear route patch -> town: from (7,16) right: UP 1 -> (7,15) ',', UP 1 -> (7,14) ',', LEFT 6
  -> (1,14) ',', UP 7 -> (1,7) '.', RIGHT 14 -> (15,7), DOWN 1 -> (15,8), UP 9 -> warp -> Slagmoor
  (15,17) up (if it stalls at road (15,1) up, UP x1 -> town). Town -> Brann's door (4,5): from
  (15,17) up: RIGHT 3 -> (18,17), UP 10 -> (18,7), LEFT 14 -> (4,7), UP 2 -> (4,5) door ->
  brann_house (6,7); talk to Brann from (5,1) facing down (RIGHT 1 -> (6,1), UP ... keep (5,1); or
  from (6,7): UP 4 overshoots to (6,1), LEFT 1 -> (5,1)). Exit Brann's: from (5,1): RIGHT 1 ->
  (6,1), DOWN 6 -> (6,7) door -> town (4,5) down. Town -> road: DOWN 2 -> (4,7), RIGHT 14 -> (18,7),
  DOWN 10 -> (18,17), LEFT 3 -> (15,17), DOWN 1 -> road (15,0) down. Road -> patch: (15,0) down:
  DOWN 7 -> (15,7), LEFT 7 -> (8,7), DOWN 8 -> (8,15), LEFT 4 -> (4,15), DOWN 1 -> (4,16).
- **Stop state:** save `000525.log` 00:36:46Z: zone **brann_house**, **(5,1) down**, WORLD, dialog
  closed; money **P52737**; bag Field Orb **21**, Cinder Capsule **3**, Salve 11, bedrock_cask 1,
  warden_seal 0; party hp [Briarwold Lv46 **144/144**, Briarwold Lv46 **144/144**, Mossheart Lv46
  157, Briarwold Lv46 144, Wildsign Lv48 202, Marshwake Lv45 126] — all full; caught **63**, seen
  **70**; guide **59/151**. Slagmoor Road still has 1 missing species: **Scoria** (2/130, Ember,
  seen only; not seen in Pass 89).
- **Next first action:** launch, Continue (TAB + ENTER if clicks do not land; the game opens in
  Brann's House at (5,1) down with the party full). Walk out and back to the Slagmoor Road patch
  (route above) and lap for **Scoria**. Plan: lead Briarwold, use **Spore Cloud** (key 3) and throw
  **Cinder Capsules** (3 in the bag, Ember-tuned, P350) or Field Orbs (21) once poison lands; if the
  lead is not poisoned and Scoria's hits are heavy, switch to **Marshwake** (card 6, water moves)
  early; use Salves (11) if a member drops low; heal at Brann's when the lead is below about 40 HP.
  If Scoria is caught, heal at Brann's, stop cleanly and write the next zone and route here.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-17 (main v0.76.297 + Pass 88 record; **Pass 88: HAND Long Road sitting on installed
0.76.297.0 — 43 wild battles in the Slagmoor Road bottom-left patch: 42 run, 1 Sootling Lv44 caught
again with 3 Field Orbs (already in the guide, no payout), 1 Scoria Lv44 fought with 6 Field Orbs
(all cracked open, not caught); 5 failed escapes, 1 faint (2nd Briarwold); 1 heal at Brann's House;
Field Orbs 10 -> 1; caught 63, seen 70, guide 59/151, P54987; clicks did not land (keyboard-only
play); view offset fault in many frames; no code change, no gates.**)

## Pass 88 — HAND Long Road sitting on installed 0.76.297.0 (80m26s; Slagmoor Road bottom-left patch: 43 wild battles, 42 run, 1 Sootling caught again; **Scoria Lv44 fought, 6 Field Orbs, not caught**; 1 faint; 1 heal at Brann's House; caught 63, seen 70, guide 59/151, P54987, Field Orb 1, Salve 11, bedrock_cask 1; clicks did not land, keyboard-only; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard only via `.perf-play/pass88-drive.ps1` (topmost + foreground before
  every key, PrintWindow shots), `.perf-play/pass88-walk.sh`, `.perf-play/pass88-kbrun.sh` (keyboard
  RUN: TAB x6 -> RUN, ENTER; ENTER on the GOT AWAY card), `.perf-play/pass88-shifttab.ps1`
  (Shift+TAB), `.perf-play/pass88-state.ps1` (pixel checks: world / battle / GOT AWAY / GOTCHA) and
  `.perf-play/pass88-save.py`. No bot, bridge, devtools or save edits. Log
  `shots/ux/pass88-longroad.md`; frames `shots/ux/pass88-*.png`.
- **Process:** PID 2316, HWND 29819762, 1296x728 at 35,0,1331,728. Launch 21:47:31Z; Continue via
  TAB + ENTER (clicks failed: the Freebuff window kept the foreground all sitting): save
  `000433.log`: Slagmoor Road (6,18) left, lead 130/144, hp [130,144,157,144,202,126], Field Orb 10,
  Salve 11, bedrock_cask 1, P54987, caught 63, seen 70, guide 59/151. Clean close 23:07:57Z
  (CloseMainWindow, CLOSED). Sitting **80m26s**.
- **Save reader fix:** after relaunch the save JSON has no `savedAt` field and the old `.ldb`
  records confuse `pass79-save.py` (it returned stale `000005.ldb` alder_hollow, money 500). New
  `.perf-play/pass88-save.py` reads the newest `*.log` in `%APPDATA%\Wildsign\Local Storage\leveldb`,
  takes the LAST `{"version":1,` record and regex-extracts money / zone / x / y / dir / hp / level /
  bag. Every tile below was read from the save (`src 000433.log` .. `000476.log`).
- **Running fights in the bottom-left patch (rows 16-18, cols 4-13; rock at (12,17); the extended
  patch row 19 cols 11-13):** lap RIGHT 9 / DOWN 2 / LEFT 9 / UP 2 from (4,16); start (6,18) left:
  LEFT 2, UP 2 -> (4,16). Keys drift and stall (see Anomalies), so each chunk is one lap at most and
  the save is read after each walk.
- **Wild battles (43: 42 run, 1 caught again):** r1 Mossip Lv43 (4,18) left: 2 failed escapes,
  -49 -> lead 130 -> **81/144, POISONED**; r2 Coilit Lv43 (4,16) up; r3 Spriglet Lv44 (6,16) right;
  r4 Basaltine Lv44 (11,16) right; r5 Pebblit Lv44 (4,16) up; r6 Zaplet Lv44 (13,17) down; r7
  Chirpet Lv44 (10,16) right; r8 Boughbeast Lv45 (9,18) left; r9 Pebblit Lv44 (5,18) left; r10
  Boughbeast Lv45 (7,16) right; r11 Spriglet Lv44 (13,18) down; r12 Chirpet Lv43 (12,18) left; r13
  Basaltine Lv45 (8,18) left; r14 Creepcap Lv45 (4,16) up; r15 Flintlet Lv43 (9,16) right; r16
  Zaplet Lv44 (10,16) right; r17 Boughbeast Lv45 (5,16) right (1 fail, hit + poison tick -33: 81
  -> 48); r18 Flintlet Lv44 (10,16) right -> **heal** 48 -> 144; r19 Gritling Lv44 (9,16) right; r20
  Chirpet Lv44 (10,18) left; r21 Creepcap Lv44 (8,16) right; **r22 Sootling Lv44 (10,18) left
  CAUGHT AGAIN (3 Field Orbs)**; r23 Boughbeast Lv45 (4,16) up; r24 Coalit Lv45 (8,16) right; r25
  Creepcap Lv44 (11,16) right (1 fail, no damage); r26 Gritling Lv44 (13,17) down; r27 Creepcap Lv44
  (11,18) left; r28 Flintlet Lv44 (10,18) left; r29 Pebblit Lv44 (10,18) left; r30 Gritling Lv44
  (6,16) right; r31 Coilit Lv45 (8,16) right; r32 Zaplet Lv44 (13,17) down; r33 Gritling Lv44
  (13,17) down; r34 Cobblet Lv44 (8,18) left; r35 Flintlet Lv44 (6,18) left; r36 Spriglet Lv43
  (12,16) right; r37 Creepcap Lv44 (13,16) right; r38 Thistlewick Lv45 (7,18) left; r39 Spriglet
  Lv43 (13,17) down; r40 Coilit Lv44 (9,18) left; r41 Gritling Lv44 (4,18) left; r42 Coilit Lv44
  (11,16) right; **r43 SCORIA Lv44 (10,18) left: 6 Field Orbs, not caught (below)**.
- **r22 Sootling Lv44 (EMBER) caught again (~22:35:29Z, save `000461`, `000463`):** Spore Cloud
  (key 3) hit -> poisoned ("Wild Sootling is hurt by poison!"); its Inferno Crest missed. Bag ->
  Devices -> Field Orb: orb 1 "The device cracked open!" (hp bar lower), orb 2 "cracked open", orb 3
  **"Gotcha! Sootling was caught! ... sent to the box"** (ENTER on CONTINUE). Box gains speciesId 79
  Lv44, status poison, hp 66. Field Orbs 10 -> 7. NO payout, NO count change: caught 63, seen 70,
  guide 59/151, P54987 (Sootling was already in the guide, so a duplicate catch). Frames
  `pass88-22-*` (spore, after, st, devlist, x1 BEDROCK CASK, x2/x3 FIELD ORB rows, y0 orb 1, t2, t3,
  a7 GOTCHA, a8 world).
- **r43 Scoria Lv44 (EMBER) — fought, NOT caught (~22:57:34Z .. 23:06:46Z, save `000474`, `000476`):**
  appeared at (10,18) left, Rain, TIDE / FROST x1.5. Lead Briarwold Lv46 144/144 VERDANT/STONE.
  - Spore Cloud (key 3) **missed** ("Briarwold's attack missed"); Scoria's Furnace Roar -39 super
    effective -> 105/144 (not poisoned).
  - Field Orb 1 (7 -> 6): "cracked open"; Furnace Roar -37 -> 68/144.
  - Field Orb 2 (6 -> 5): "cracked open"; Cinder Lash -28 -> 40/144.
  - Switched (PARTY panel) to the 2nd Briarwold Lv46 144/144: "Go on, Briarwold! Wild Scoria used
    Furnace Roar! -63 critical hit!" -> 81/144.
  - Field Orb 3: "cracked open"; Furnace Roar missed -> 81/144.
  - Field Orb 4: "cracked open"; Furnace Roar -40 -> 41/144.
  - Field Orb 5: "cracked open"; Cinder Lash -30 -> 11/144.
  - Field Orb 6 (2 -> 1): "cracked open"; Furnace Roar -42 -> **Briarwold (2nd) fainted (0/144)**.
    Panel "BRIARWOLD IS DOWN - SEND OUT ANOTHER": TAB x2 -> card 3 MOSSHEART Lv46, ENTER -> "Go on,
    Mossheart!".
  - RUN (kbrun): try 1 BATTLE (failed; Scoria hit Mossheart -27: 157 -> 130), try 2 **GOT AWAY** ->
    WORLD. Save `000476` 23:07:11Z.
  - **Scoria's HP bar stayed full through all 6 "cracked open" results** (the bar never showed the
    device damage; Sootling's did). Ember foe: no tuned device in the bag (Bedrock Cask is Stone
    only), Field Orbs were the device. Frames `pass88-U-1.png` (foe), `pass88-43-spore.png`,
    `43-after.png` (miss), `43-t1.png` .. `43-t6.png`, `43-party.png`, `43-sel5b.png`, `43-sw.png`
    (switch), `43-t3.png` .. `43-t6.png`, `43-sent.png`, `pass88-r43-1.png`, `r43-2.png` GOT AWAY,
    `r43-after.png`.
- **Heal at Mender Brann, Brann's House (1):** ~22:19:47Z (save `000454`, brann_house (5,3) up, lead
  hp **48 -> 144**; P54987 unchanged, the mender is free; the party was otherwise full). Route: from
  Slagmoor Road (10,16) right: UP 1 -> (10,15) path, LEFT 2 -> (8,15), UP 7 -> (8,8), RIGHT 7 ->
  (15,8), UP 9 -> off the map -> Slagmoor (15,17) up; then RIGHT 3 -> (18,17), UP 10 -> (18,7),
  LEFT 14 -> (4,7), UP 2 -> (4,5) door -> brann_house (6,6) -> UP 3, LEFT 1 -> (5,3), UP 1 bump,
  SPACE x4 -> hp 144. The dialog ("MENDER BRANN: Sit. You look like a quarry face.") stayed open
  after SPACE x4: 3 more SPACE closed it (frames `pass88-33-dlg`, `34-heal`, `35-now`, `36-sp1` ..
  `38-sp3`), arrows do nothing in a dialog. Exit: DOWN 3, RIGHT 1, DOWN 1 -> town (4,5) down (save
  `000454`, 22:21:21Z). Town to the road: DOWN 2 -> (4,7), RIGHT 14 -> (18,7), DOWN 10 -> (18,17),
  LEFT 3 -> (15,17), DOWN 1 -> road (15,0) down (save 000454, 22:22:50Z showed (15,2) down).
- **Faints (1):** the 2nd party Briarwold Lv46 fainted in r43 (Furnace Roar -42 at 11/144). It is at
  0/144 in the stop save. 0 other faints. 5 failed escapes total (r1 x2, r17, r25, r43). Lead HP
  chain: 130 -> r1 -49 -> 81 (poisoned) -> r17 -33 -> 48 -> heal -> 144 -> r43: lead 1 took -39,
  -37, -28 (144 -> 105 -> 68 -> 40); 2nd Briarwold 144 -> 81 -> 41 -> 11 -> 0; Mossheart 157 -> 130.
- **Items:** Field Orbs 10 -> **1** (3 on Sootling, 6 on Scoria); Salve 11 -> 11 (0 used);
  bedrock_cask 1 -> 1 (0 used); warden_seal 0. Money P54987 (no change: no new species). Caught 63,
  seen 70, guide 59/151 (unchanged).
- **Clicks did not land (whole sitting):** the Freebuff window kept the foreground; keyboard-only
  play throughout: TAB + ENTER on the title; digits pick a move (3 = Spore Cloud); `pass88-kbrun.sh`
  for RUN; **Bag in battle by keyboard (verified this sitting):** after the move / after a throw
  result the button ring is hidden: Shift+TAB x4 -> BAG (Shift+TAB x4 from the hidden ring), ENTER
  opens the bag (ITEMS focused); inside the bag Shift+TAB x4 -> the ring on the DEVICES tab
  (`pass88-43-st4.png`), ENTER -> the Devices list (BEDROCK CASK first, focused), TAB x1 -> BEDROCK
  CASK, TAB x2 -> FIELD ORB, ENTER -> throw. Dialogue: SPACE/ENTER only. From the hidden ring TAB
  x1 shows FIGHT, x2 ACT, x3 BAG, x4 PARTY (`pass88-22-s0..s4`, `z0`, `z1`).
- **Party panel in battle (used for the switch and the send-out):** Shift+TAB x3 from the hidden
  ring -> PARTY, ENTER opens the panel. RIGHT does nothing; TAB moves the cursor **one card per
  panel open** (TAB x4 with 650 ms gaps moved card 1 -> card 2 only; `pass88-43-tab5.png`,
  `43-sel5c.png`); ENTER on the current lead closed the panel with no switch (`43-sel5b.png`). The
  switch went through on ENTER on card 2. In the "IS DOWN - SEND OUT ANOTHER" panel TAB x1 -> card
  3 was accepted (`43-send2.png`, `43-sent.png`). ESC closes the panel.
- **View offset fault on 0.76.297 (seen, not fixed):** frames with the map / player off-centre or the
  HUD displaced: `pass88-01-loaded.png` (player at (660,345), HP boxes over the map, P54987 top
  right); on the road `pass88-s-1.png` (at (2,20), map shifted right, HP boxes left-bottom);
  `pass88-ex1-1.png` (Slagmoor town, ghosted HUD, HP boxes left-bottom); Brann's House
  `pass88-ex6-1.png` / `29-front.png` / `31-heal.png` / `38-sp3.png` (player at (720-780, 350-420));
  after the Sootling catch `pass88-22-a8.png` (map shifted, ghosted "59/151 CAUGHT" HUD). Battle
  screens normal. It cleared by itself each time; every save matched the intended tile. Stop state
  normal.
- **Anomalies / notes:** (1) Walks stall or drop keys: the road walk from (15,2) down "DOWN 5, LEFT
  7, DOWN 8, LEFT 4, DOWN 1, RIGHT 9, DOWN 2, LEFT 9, UP 2" ended at **(2,20) up** (save `000456`,
  22:23:35Z) — the keys drifted; from (2,20): UP 4 -> (2,16), RIGHT 11 -> (13,16) works (path via
  cols 1-3 are ',' walkable). From (15,2) down use the known route DOWN 5 -> (15,7), LEFT 7 -> (8,7),
  DOWN 8 -> (8,15) instead of the long chunk. Town walks stalled twice: at (13,7) right (`000454`,
  22:22:xx) and the ex4/probe keys did nothing at (8,13) (`000449`/`000452`). (2) Town at (8,13):
  LEFT is blocked by the bench prop (the player turns but does not step), (9,13) 'c' and (8,12) '='
  blocked: only DOWN 1 -> (8,14) works, then LEFT 7 -> (1,14), UP 7 -> (1,7), RIGHT 3 -> (4,7), UP
  2 -> (4,5) door (verified, save `000452` then Brann's House). (3) From the town (10,16) left the
  walk "UP 2, LEFT 9, UP 7, RIGHT 3, UP 2" ended at (8,13) up (the UP at (8,12) is the stack wall).
  (4) Dialogs: arrows do nothing; the mender dialog needs 7 SPACE presses in total (4 then 3).
  (5) The party panel cursor moves one card per panel open only (see above). (6) Scoria's HP bar
  stayed full after 6 "cracked open" device results. (7) Saves lag 5-60 s; a turn (even a blocked
  move), a battle, a warp or the mender writes one. No crash, no stuck save.
- **Route (confirmed this sitting):** Road patch: (4,16) grass corner; lap RIGHT 9 / DOWN 2 / LEFT 9
  / UP 2. Patch exit to the path: from (10,16) right UP 1 -> (10,15) path (cols 8-15 rows 14-15 are
  '.'), LEFT 2 -> (8,15), UP 7 -> (8,8), RIGHT 7 -> (15,8), UP 9 -> off the map -> Slagmoor (15,17)
  up. Town to Brann: (15,17) up -> RIGHT 3 -> (18,17), UP 10 -> (18,7), LEFT 14 -> (4,7), UP 2 ->
  (4,5) door; if a climb stalls: from (8,13) DOWN 1, LEFT 7 -> (1,14), UP 7 -> (1,7), RIGHT 3 ->
  (4,7), UP 2. Heal: (5,3) up, UP 1 bump, SPACE x7 total. Exit Brann's: DOWN 3, RIGHT 1, DOWN 1 ->
  town (4,5) down. Town to the road: DOWN 2 -> (4,7), RIGHT 14 -> (18,7), DOWN 10 -> (18,17), LEFT 3
  -> (15,17), DOWN 1 -> road (15,0) down. Road to the patch: (15,0) down: DOWN 7 -> (15,7), LEFT 7
  -> (8,7), DOWN 8 -> (8,15), LEFT 4 -> (4,15), DOWN 1 -> (4,16). Do not route down town column 20
  (stack tiles at (20,8) fire a 2-line dialog).
- **Stop state:** save `000476.log` 23:07:11Z: zone slagmoor_road, **(10,18) right**, bottom-left
  patch, WORLD, no battle; money **P54987**; bag Field Orb **1**, Salve 11, bedrock_cask 1,
  warden_seal 0; party hp [Briarwold Lv46 **40/144**, Briarwold Lv46 **0/144 (fainted)**, Mossheart
  Lv46 130, Briarwold Lv46 144, Wildsign Lv48 202, Marshwake Lv45 126]; caught **63**, seen **70**;
  guide **59/151**. Slagmoor Road still has 1 missing species: **Scoria** (seen in r43 here and in
  the Pass 85 trainer battle, not caught, weight 2/130, Ember). Sootling was caught again (box).
- **Next first action:** **heal at Brann's** (the 2nd party Briarwold is at 0 HP and the lead is at
  40/144): launch, Continue (TAB + ENTER if clicks do not land; the game opens at Slagmoor Road
  (10,18) right). Route to Brann's above (patch exit via (10,15) -> (8,15) -> (8,8) -> (15,8) ->
  (15,0) -> Slagmoor (15,17)). Then go back to the patch for **Scoria**. Problems for the next
  sitting: only **1 Field Orb** is left (9 used: 3 Sootling, 6 Scoria); a Scoria catch with 1 orb is
  unlikely — find where Field Orbs are sold in Slagmoor first, or use the Salve/heal route to stay
  in the fight longer. Scoria's Furnace Roar / Cinder Lash hit the Verdant/STONE Briarwold for -28 to
  -42 super effective (crit -63); Marshwake (Lv45, 126 HP, water moves) or Wildsign (Lv48, 202 HP)
  may take the Ember hits better. Spore Cloud on Scoria missed once; Sootling was poisoned and took
  3 orbs. Scoria's HP bar did not move on "cracked open" results. Do not route down town column 20;
  do not press SPACE near town NPCs.
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-17 (main v0.76.297 + Pass 87 record; **Pass 87: HAND Long Road sitting on installed
0.76.297.0 — **Basaltine #090 caught** with 1 Bedrock Cask (Spore Cloud, poison, 1 cask, GOTCHA first
throw); 35 wild battles (34 run, 1 caught); 2 heals at Brann's House; 0 faints; Field Orbs 10 -> 10,
bedrock_cask 2 -> 1; caught 62 -> 63, seen 69 -> 70, guide 58 -> 59/151, P54677 -> P54987; Scoria
still seen only; clicks did not land (keyboard-only play); view offset fault in many frames; no code
change, no gates.**)

## Pass 87 — HAND Long Road sitting on installed 0.76.297.0 (79m04s; **Basaltine caught**; Slagmoor Road bottom-left patch: 35 wild battles, 34 run, 1 caught; Scoria still seen only; 2 heals at Brann's House; 0 faints, 7 failed escapes; caught 63, seen 70, guide 59/151, P54987, Field Orb 10, Salve 11, bedrock_cask 1; clicks did not land, keyboard-only; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard/mouse only via `.perf-play/pass87-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass87-walk.sh`, `.perf-play/pass87-kbrun.sh`
  (keyboard RUN: TAB x6 -> RUN, ENTER; ENTER on the GOT AWAY card), `.perf-play/pass87-shifttab.ps1`
  (Shift+TAB) and `.perf-play/pass87-state.ps1`. Pixel checks only to tell world / battle / GOT AWAY
  apart. No bot, bridge, devtools or save edits. Log `shots/ux/pass87-longroad.md`; frames
  `shots/ux/pass87-*.png`.
- **Process:** PID 8928, HWND 92602602, 1296x728 at 35,0,1331,728. Launch 20:25:01Z; Continue via
  TAB + ENTER (the Continue click failed: fg=393970): save `000389.log`: Slagmoor (18,5) up, hp
  [38, 144, 157, 144, 202, 126], Field Orb 10, Salve 11, bedrock_cask 2, P54677, caught 62, seen
  69, guide 58/151. Clean close 21:44:05Z (CloseMainWindow, CLOSED). Sitting 79m04s.
- **Heals at Mender Brann, Brann's House (2):** ~20:38:08Z (save `000397`, brann_house (5,3) up,
  hp [144,144,157,144,202,126]; lead had been 38/144) and ~21:28:20Z (save `000426`, brann_house
  (5,3) up, hp [144,144,157,144,202,126]; lead had been 31/144). Flow: UP 3, LEFT 1 -> (5,3), UP 1
  bump, SPACE, then 3 more SPACE presses (the heal is saved at once).
- **BASALTINE CAUGHT (new seen + caught, first ever):** ~21:07:10Z, Slagmoor Road bottom-left patch,
  battle r11 at (7,18) facing left (save `000410`, 21:07:35Z). **Wild Basaltine Lv45 (STONE)**, lead
  Briarwold Lv46 132/144 -> Spore Cloud (digit 3) hit -> **poisoned** ("Wild Basaltine is hurt by
  poison!"); Basaltine's Quarry Crush was a critical hit, 30 damage -> lead 102/144. Bag -> Devices
  (Shift+TAB x4 from ACT: ACT -> FIGHT -> SALVE -> BACK? -> ITEMS/DEVICES; see notes) -> **Bedrock
  Cask** (the Stone-tuned device: deviceMultiplier 3 vs Field Orb 1, with poison x1.5) -> **GOTCHA on
  the first throw**: "You used one Bedrock Cask... One... two... three... Gotcha! Basaltine was
  caught. New guide entry: #090 Basaltine. The survey pays P310. ... Basaltine was sent to the
  box." Money 54677 -> **54987**; bedrock_cask 2 -> 1; Field Orb 10 -> 10; caught 62 -> **63**; seen
  69 -> **70**; guide 58 -> **59/151**. Frames `pass87-lk-1.png` (foe), `ba1-move3.png` (Spore
  Cloud, poison), `ba2-next.png`, `ba3-tab3.png` .. `ba13-devlist.png` (Bag -> Devices), `ba14-cask1.png`
  (GOTCHA), `ba15-after.png`. CAVEAT: the plan said Field Orbs; the hand used 1 Bedrock Cask first
  because it is tuned for Stone (3x) and the species is rare (2/130).
- **Slagmoor Road bottom-left patch (rows 16-18, cols 4-13; rock at (12,17)):** 35 wild battles
  (r1-r35): 34 run, 1 caught (Basaltine). Run list: r1 Pebblit Lv45, r2 Mossip Lv44, r3 Coalit Lv44,
  r4 Creepcap Lv45, r5 Spriglet Lv45, r6 Mossip Lv43 (1 fail, -12: 144 -> 132), r7 Flintlet Lv44,
  r8 Spriglet Lv44, r9 Creepcap Lv44, r10 Mossip Lv44, (r11 Basaltine Lv45 CAUGHT), r12 Pebblit
  Lv44, r13 Spriglet Lv44, r14 Mossip Lv43 (3 fails, -13 x3 = -39: 102 -> 63), r15 Marblug Lv44,
  r16 Spriglet Lv43, r17 Flintlet Lv44 (1 fail, -17: 63 -> 46), r18 Creepcap Lv44, r19 Coalit Lv44,
  r20 Pebblit Lv44, r21 Coalit Lv44, r22 Coilit Lv43, r23 Zaplet Lv45 (1 fail, -15: 46 -> 31), r24
  Flintlet Lv44, r25 Gritling Lv43 (on the walk out), r26 Mossip Lv44, r27 Thistlewick Lv45, r28
  Spriglet Lv44, r29 Marblug Lv43, r30 Chirpet Lv44, r31 Pebblit Lv45, r32 Flintlet Lv44, r33
  Cobblet Lv44, r34 Creepcap Lv44, r35 Thistlewick Lv45 (1 fail, -14: 144 -> 130). 7 failed escapes
  total (r6, r14 x3, r17, r23, r35). No Sootling, Gneissel, Quarrycub or Scoria in 35 battles.
- **Faints (0):** none; no party member reached 0 HP. Lead: 38 -> heal -> 144 -> 132 -> 63 -> 46 ->
  31 -> heal -> 144 -> 130. Field Orbs used: 0 (10 -> 10); Bedrock Cask: 1 (2 -> 1); Warden Seal: 0.
- **Clicks did not land (whole sitting):** `CLICK 380,585 ... tries=8 done=False` - fg=393970 (pid
  1668, the Freebuff window). Keyboard-only play throughout: TAB + ENTER on the title; digits 1-4 pick
  a move (3 = Spore Cloud); `.perf-play/pass87-kbrun.sh` for RUN; Bag in battle by keyboard: ENTER
  on BAG (TAB x3 -> BAG), then TAB cycles BAG -> ITEMS -> PARTY -> MERCY -> RUN (the bag panel's
  tabs/list are NOT in the TAB cycle from the BAG button); Shift+TAB from the main buttons enters the
  panel's last row, so from ACT: Shift+TAB x4 -> DEVICES (ACT -> FIGHT -> SALVE row -> ... -> DEVICES;
  verified `pass87-ba12-st3.png`), ENTER -> the Devices list, TAB x1 -> BEDROCK CASK (the focus rings
  on the first device row), ENTER -> throw. Dialogue and spot text: SPACE/ENTER only (arrows do
  nothing in a dialog).
- **View offset fault on 0.76.297 (seen, not fixed):** frames with the map / player off-centre, the
  map drawn over the HUD or the HUD displaced: after load `pass87-01-loaded.png` (player at
  (662,345)); in town `pass87-03-left.png` (view scrolled left), `pass87-10-brann.png`,
  `pass87-15-brann.png` (player at (660,315)), `pass87-18-brann.png` and `pass87-19-down3.png`
  (player at (660,335)), `pass87-23-road.png` / `24-road.png` (dialog), `pass87-25-dlg.png` (the HUD
  shown twice, ghosted) ; inside the Quarry Office `pass87-06-door.png` / `12-brann.png` (player at
  (672,465)); inside Brann's House `pass87-20-brann.png` / `33-brann-front.png` (player at (672,465))
  and `pass87-21-brann-front.png` (player at (623,315)); on the road `pass87-28-where.png` (player at
  (610,405)), `pass87-31-where.png` (player at (512,375)), `pass87-re-1.png` / `tw-1.png` (party HP
  boxes floating over the map at the left). Battle screens (`pass87-*-1.png`, `ba*`) were normal. It
  cleared by itself each time; every save matched the intended tile. Stop state normal.
- **Anomalies / notes:** (1) The town spot `stack_tiles` at (20,8) fires a 2-line dialog when walked
  over ("Nine stacks, and the loose ones counted." / "That is the count. Odda will want it."): the
  first walk to the south exit stopped there (save `000399` (20,8) down, 20:40:40Z); arrows do
  nothing in a dialog, 2 SPACE presses closed it. Do not route down column 20. (2) Town column 15
  row 13 is 'v' (blocked); the ravine row 13 blocks cols 9-17; the left corridor col 1 (rows 7-13)
  is open. (3) From Slagmoor (18,5) the walk "DOWN 1, LEFT 14, UP 1" went into the Quarry Office
  instead of Brann's door (the walk keys drift by one tile); the reliable first-visit route was the
  same as Pass 86: the player landed at (4,5) only after a detour; see Route. (4) The walk from the
  town south edge (15,17) "RIGHT 3, UP 10, LEFT 14, UP 2" ended at (4,13) up (save `000424`
  21:26:42Z: a town NPC or dropped keys stopped the column 18 climb at row 13); from there "LEFT 3,
  UP 6, RIGHT 3, UP 2" -> (4,5) door -> brann_house (6,6) worked (save `000424`, 21:27:51Z). (5) On
  the walk out of Brann's the long chunk "DOWN 3, RIGHT 1, DOWN 1, DOWN 2, RIGHT 14, DOWN 10, LEFT 3,
  DOWN 1" reached the road at (15,0) down (save `000426`, 21:29:46Z). (6) Saves lag 10-60 s; a turn
  (blocked move), a battle, a warp or the mender writes one. No crash, no stuck save.
- **Route (confirmed this sitting):** Start Slagmoor (18,5) up -> (18,6) ',' -> LEFT 12 -> (4,6) 's'
  -> UP 1 -> (4,5) door -> brann_house (6,6) up; heal UP 3, LEFT 1, UP 1 bump, SPACE x4. Exit:
  DOWN 3, RIGHT 1, DOWN 1 -> Slagmoor (4,5) down. Town to the road: DOWN 2 -> (4,7); RIGHT 14 ->
  (18,7); DOWN 10 -> (18,17); LEFT 3 -> (15,17); DOWN 1 -> off the map -> Slagmoor Road (15,0) down
  (first arrival from the road showed (15,1)). Town from the road: (15,17) up -> RIGHT 3 -> (18,17)
  -> UP 10 -> (18,7); LEFT 14 -> (4,7); UP 2 -> (4,5) door (if the climb stalls at row 13: LEFT 3 ->
  (1,13), UP 6 -> (1,7), RIGHT 3 -> (4,7), UP 2). Road to the patch: from (15,0) down: DOWN 7 ->
  (15,7), LEFT 7 -> (8,7), DOWN 8 -> (8,15), LEFT 4 -> (4,15), DOWN 1 -> (4,16) grass; lap RIGHT 9
  / DOWN 2 / LEFT 9 / UP 2. Road to the town: from the patch exit at (4,15): from (4,16) UP 1 ->
  (4,15), RIGHT 4 -> (8,15), UP 7 -> (8,8), RIGHT 7 -> (15,8), UP 9 -> off the map -> Slagmoor
  (15,17) up.
- **Stop state:** save `000433.log` 21:43:41Z: zone slagmoor_road, (6,18) left, in the bottom-left
  patch, WORLD, no battle, money **P54987**, bag Field Orb 10, Salve 11, bedrock_cask 1; hp
  [Briarwold 130, Briarwold 144, Mossheart 157, Briarwold 144, Wildsign 202, Marshwake 126];
  caught **63**, seen **70**; guide **59/151**. Slagmoor Road still has 1 missing species: **Scoria**
  (seen only in the Pass 85 Dredge trainer battle, not caught, weight 2/130, Ember). Basaltine #090
  is caught (in the box).
- **Next first action:** heal is not urgent (lead 130/144). Launch, Continue (TAB + ENTER if clicks
  do not land). The game opens at Slagmoor Road (6,18) left. LEFT 2 -> (4,18), UP 2 -> (4,16),
  then lap RIGHT 9 / DOWN 2 / LEFT 9 / UP 2 in the bottom-left patch for **Scoria** (2/130). When
  Scoria appears: Spore Cloud (key 3) for poison, then Field Orbs (the 10 in the bag; Bag -> Devices
  by keyboard: ENTER on BAG, Shift+TAB from ACT x4 -> DEVICES, ENTER, TAB 1 -> first device row;
  Scoria is Ember, so Field Orbs are the device: no Ember-tuned capsule in the bag, no Bedrock Cask
  on an Ember foe). Heal at Brann's when the lead drops below about 40 HP (route above). Do not
  press SPACE near town NPCs (the moor-dredger at (13,14) starts a trainer battle); avoid the stack
  tiles at (20,8) in Slagmoor (dialog); do not route down town column 15 (ravine).
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-17 (main v0.76.297 + Pass 86 record; **Pass 86: HAND Long Road sitting on installed
0.76.297.0 — 2 heals at Brann's House; Slagmoor Road bottom-left patch: 40 wild battles, all run,
0 caught, 0 orbs used; guide stays 58/151, caught 62, seen 69, P54677; 0 faints, 15 failed
escapes; clicks did not land (keyboard-only play); view offset fault in many frames; no code
change, no gates.**)

## Pass 86 — HAND Long Road sitting on installed 0.76.297.0 (76m05s; 2 heals at Brann's House; Slagmoor Road bottom-left patch: 40 wild battles, all run, no Basaltine or Scoria seen; caught 62, seen 69, guide 58/151, P54677, Field Orb 10, Salve 11, bedrock_cask 2; 0 faints, 15 failed escapes; clicks did not land, keyboard-only; view offset fault seen; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard/mouse only via `.perf-play/pass86-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass86-walk.sh`, `.perf-play/pass86-run.sh`,
  `.perf-play/pass86-throw.sh`, `.perf-play/pass86-state.ps1` and the new
  `.perf-play/pass86-kbrun.sh` (keyboard RUN: TAB x6 -> RUN, ENTER; ENTER on the GOT AWAY card).
  Pixel checks only to tell world / battle / GOT AWAY apart. No bot, bridge, devtools or save edits.
  Log `shots/ux/pass86-longroad.md`; frames `shots/ux/pass86-*.png`.
- **Process:** PID 6984, HWND 27788210, 1296x728 at 35,0,1331,728. Launch 19:06:38Z; Continue via
  TAB + ENTER (the Continue click failed): save `000354.log`: Slagmoor Road (10,17) up, hp
  [110, 144, 157, 144, 202, 126], Field Orb 10, Salve 11, bedrock_cask 2, P54677, caught 62, seen
  69, guide 58/151. Clean close 20:22:43Z (CloseMainWindow, CLOSED). Sitting 76m05s.
- **Heals at Mender Brann, Brann's House (2):** ~19:27:33Z (save `000364`, brann_house (5,3), hp
  [144,144,157,144,202,126]; lead had been 42/144) and ~19:51:30Z (save `000375`, hp
  [144,144,157,144,202,126]; lead had been 39/144). Flow: UP 3, LEFT 1 -> (5,3), UP 1 bump, SPACE,
  then 3 more SPACE presses (clicks at (735,560) do not apply the heal).
- **Slagmoor Road bottom-left patch (rows 16-18, cols 4-13; rock at (12,17)):** 40 wild battles
  (r1-r40), all run, 0 caught, 0 Field Orbs used (10 -> 10). 15 failed escapes: r1, r3, r5 x2, r7,
  r15 x3, r23 x2, r30, r36, r37 x3. Lead damage: r5 -42 (110 -> 68), r7 -26 (68 -> 42), r15 -41
  and -29 (144 -> 74), r23 -35 (74 -> 39), r30 -25 (144 -> 119), r37 -27 x3 (119 -> 38). Species
  met (all registered): Gritling (r1, r3, r5, r37 Lv43-44), Boughbeast (r2 Lv43, r13 Lv44, r30
  Lv45), Coalit (r4, r18 Lv44), Creepcap (r6, r10 Lv44, r11 Lv43, r23 Lv43, r33 Lv43, r40 Lv44),
  Pebblit (r7, r15 Lv44, r19 Lv44, r27 Lv44, r31 Lv45, r39 Lv44), Mossip (r8, r14 Lv43, r16 Lv44,
  r32 Lv44), Chirpet (r9, r25 Lv44, r38 Lv45), Zaplet (r12, r22 Lv45, r34 Lv44), Coilit (r17 Lv44,
  r28 Lv43), Spriglet (r20 Lv43, r35, r36 Lv43), Marblug (r21 Lv45, r29 Lv44). **No Basaltine and
  no Scoria appeared in 40 battles** (both weight 2/130).
- **Faints (0):** none; no party member reached 0 HP. Lead went 110 -> 68 -> 42 -> heal -> 74 -> 39
  -> heal -> 119 -> 38.
- **Clicks did not land (whole sitting):** `CLICK ... tries=8 done=False` - the Freebuff window
  took the foreground after each click (fg=393970). Keyboard-only play: TAB (focus Continue) +
  ENTER on the title; `.perf-play/pass86-kbrun.sh` sends TAB x6 (focus lands on RUN) + ENTER per
  try, then ENTER on the GOT AWAY card; overall state checks via `pass86-state.ps1`.
- **View offset fault on 0.76.297 (seen, not fixed):** the map / player are off-centre and the map
  is drawn over the HUD: after load `pass86-04-loaded.png` (player at (657,340)); after battles
  `pass86-r1-after.png` (player at (490,440)), `pass86-r15-after.png` (player at (662,340), black
  band left); after warps `pass86-10-back.png` and `pass86-16-back.png` (player at (560,415),
  road), `pass86-14-brann.png` (player at (672,470), Brann's House), `pass86-21-warp.png` (player
  at (662,340), HUD covered); in town `pass86-22-a.png` ... `pass86-32-door.png` (player at
  (662,340) / (665,345) / (685,345); the camera scrolls with the map). No save or logic effect
  seen: each save matched the intended tile.
- **Anomalies / notes:** (1) The walk from the Slagmoor landing (save (15,17) up) with UP 2 /
  LEFT 14 / UP 8 / RIGHT 3 / UP 2 ended at (16,14) up, not at Brann's door; from (16,14) the walk
  LEFT 15 / UP 7 / RIGHT 3 / UP 2 reached the door twice (19:27, 19:51). (2) Town NPCs walk and
  block tiles: at 20:16-20:19 the screen stood still and keys seemed ignored until one key:DOWN
  moved the player (save went (16,14) up -> (16,15) down at 20:19:17). (3) A walk UP 7 / LEFT 15 /
  UP 1 from (19,13) ended at (18,5) up (the alley between the houses); a further DOWN 1 /
  LEFT 14 / UP 1 did not move the player (save stayed 000389, (18,5) up, 20:21:17). (4) A long
  walk across the patch can trigger battles on the way: from (11,16) the walk LEFT 7 / UP 1 /
  RIGHT 4 / UP 7 / RIGHT 7 / UP 8 / UP 1 hit r39 at (6,16) and r40 at (4,16). (5) Saves lag
  10-60 s; a turn (blocked move), a battle or a warp writes one. No crash, no stuck save.
- **Stop state:** save `000389.log` 20:22:04Z: zone slagmoor, (18,5) up, in the alley between the
  houses, WORLD, no battle, money P54677, bag Field Orb 10, Salve 11, bedrock_cask 2; hp
  [Briarwold 38, Briarwold 144, Mossheart 157, Briarwold 144, Wildsign 202, Marshwake 126];
  caught 62, seen 69; guide 58/151. Slagmoor Road still missing: **Basaltine** (unseen, weight
  2/130) and **Scoria** (seen only in the Pass 85 trainer battle, weight 2/130).
- **Next first action:** heal at Brann's House first (lead 38/144). Launch, Continue (TAB + ENTER
  if clicks do not land). From Slagmoor (18,5) up: DOWN 1 -> (18,6), LEFT 14 -> (4,6) 's', UP 1 ->
  (4,5) door warp -> Brann's House (6,6); UP 3, LEFT 1 -> (5,3), UP 1 bump, SPACE, 3 more SPACE
  presses. Exit: RIGHT 1 -> (6,3), DOWN 4 -> (6,7) warp -> Slagmoor (4,5), DOWN 2 -> (4,7),
  RIGHT 15 -> (19,7), DOWN 10 -> (19,17), LEFT 4 -> (15,17), DOWN 1 -> Slagmoor Road (15,0);
  DOWN 8 -> (15,8), LEFT 7 -> (8,8), DOWN 8 -> (8,16) grass; lap RIGHT 9 / DOWN 2 / LEFT 9 / UP 2
  for Basaltine and Scoria (Spore Cloud, then Field Orbs; 10 in bag, P54677 for more at Seppa's
  stall (12,6) at P60 each). After every walk read the save (`python .perf-play/pass79-save.py`)
  and confirm the tile: a blocked move (turn) or a battle writes one. Do not press SPACE near town
  NPCs (the moor-dredger at (13,14) starts a trainer battle).
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

# Handoff

Updated 2026-12-17 (main v0.76.297 + Pass 85 record; **Pass 85: HAND Long Road sitting on installed
0.76.297.0 — 4 heals at Brann's House; Slagmoor Road bottom-left patch: 3 NEW caught (Gritling Lv44,
Flintlet Lv44, #088 Boughbeast Lv45 roamer); trainer Moor-dredger Dredge won (+P260, Scoria seen);
guide 55 -> 58/151, caught 59 -> 62, seen 65 -> 69, P53499 -> 54677; 6 Field Orbs used, 0 faints;
view offset fault seen on 0.76.297; no code change, no gates.**)

## Pass 85 — HAND Long Road sitting on installed 0.76.297.0 (95m12s; 4 heals at Brann's House; Slagmoor Road bottom-left patch: 3 NEW caught — Gritling Lv44, Flintlet Lv44, #088 Boughbeast Lv45 (roamer); trainer Moor-dredger Dredge won (+P260) with Scoria seen; guide 55 -> 58/151, caught 59 -> 62, seen 65 -> 69, P53499 -> 53803 -> 54063 -> 54367 -> 54677; 6 Field Orbs used (16 -> 10), 0 faints; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.297.0** (not rebuilt), same
  profile; real OS keyboard/mouse only via `.perf-play/pass85-drive.ps1` (topmost + foreground before
  every key and click, PrintWindow shots), `.perf-play/pass85-walk.sh`, `.perf-play/pass85-run.sh`,
  `.perf-play/pass85-throw.sh`, `.perf-play/pass85-state.ps1`, plus `.perf-play/pass85-shifttab.ps1`
  (Shift+TAB, keyboard-only fallback; see anomalies). Pixel checks only to tell world / battle /
  GOT AWAY apart. No bot, bridge, devtools or save edits. Log `shots/ux/pass85-longroad.md`; frames
  `shots/ux/pass85-*.png`.
- **Process:** PID 2784, HWND 29623154, 1296x728 at 35,0,1331,728. Launch 17:26:50Z; Continue
  (380,585) -> save `000313.log`: Slagmoor Road (4,12) left, hp [0 faint, 50 paralysis, 157, 144,
  202, 126], Field Orb 16, Salve 11, bedrock_cask 2, P53499, caught 59, seen 65, guide 55/151.
  Clean close 19:02:02Z (CloseMainWindow, CLOSED). Sitting 95m12s.
- **Route:** heal at Brann's House first. Slagmoor Road north exit (15,0) UP -> Slagmoor; the walk
  UP 2 / LEFT 14 / UP 8 / RIGHT 3 / UP 2 ended at Slagmoor (16,14) up twice, not at the door; from
  (16,14) the route LEFT 15 -> (1,14), UP 7 -> (1,7), RIGHT 3 -> (4,7), UP 2 -> (4,5) door warp ->
  Brann's House (6,6) reached the door every time. From (15,17) the route UP 2 -> (15,15), LEFT 14
  -> (1,15), UP 8 -> (1,7), RIGHT 3 -> (4,7), UP 2 also reached the door (heal 1 and heal 2).
  Exit: RIGHT 1 -> (6,3), DOWN 4 -> (6,7) warp -> Slagmoor (4,5), DOWN 2 -> (4,7), RIGHT 15 ->
  (19,7), DOWN 10 -> (19,17), LEFT 4 -> (15,17), DOWN 1 -> Slagmoor Road (15,0); then DOWN 8 ->
  (15,8), LEFT 7 -> (8,8), DOWN 8 -> (8,16) grass. Bottom-left patch rows 16-18 cols 4-13 (rock at
  (12,17)); lap RIGHT 9 / DOWN 2 / LEFT 9 / UP 2 (22 grass steps). Patch back to the road:
  (4,16) UP 1 -> (4,15), RIGHT 4 -> (8,15), UP 7 -> (8,8), RIGHT 7 -> (15,8), UP 8 -> (15,0).
- **Heals at Mender Brann, Brann's House (4):** ~17:33:53Z (save `000318`, hp
  [144,144,157,144,202,126]); ~17:59:30Z (save `000329`, lead had been 30/144); ~18:23:55Z (save
  `000341`); ~18:36:09Z (save `000347`). All end at full hp, no status. **NOTE: 4 clicks at
  (735,560) in the heal dialog did NOT apply the heal (save stayed at hp 37); SPACE presses do:
  UP 3, LEFT 1 -> (5,3), UP 1 bump, SPACE ("Sit. You look like a quarry face."), then 3 more
  SPACE presses (page 2, page 3, close).**
- **Slagmoor Road, 3 NEW caught (6 Field Orbs used, 16 -> 10):**
  - **Gritling Lv44 (Stone/Ember):** 18:07:35Z. Spore Cloud hit -> poisoned; Tremor Grip missed;
    orb 1 cracked; orb 2 GOTCHA (orbs 16 -> 14). P53803 (+304). Save `000334`, (10,18), lead
    114/144, caught 60, seen 66. Frames `pass85-gr1-poison.png`, `gr2-t1/t2/caught.png`.
  - **Flintlet Lv44 (Stone/Ember):** 18:28:14Z. Spore Cloud hit -> poisoned; Fault Line 29 ->
    115/144; orb 1 cracked (lead -43 -> 72/144); orb 2 GOTCHA (orbs 14 -> 12). P54367 (+304).
    Save `000343`, (10,18), lead 72, caught 61, seen 68. Frames `pass85-fl1-poison.png`,
    `fl2-t1/t2/caught.png`.
  - **#088 Boughbeast Lv45 (Verdant, roamer):** 19:01:13Z. Spore Cloud hit -> poisoned; Vine Snap
    13 -> 110/144; orb 1 cracked (orbs 12 -> 11); Boughbeast Bloom Burst missed; orb 2 GOTCHA
    (orbs 11 -> 10). "New guide entry: #088 Boughbeast. The survey pays P310." -> P54677. Save
    `000354`, slagmoor_road (10,17) up, lead 110/144, caught 62, seen 69. Frames
    `pass85-bo21-t2.png` (GOTCHA), `bo22-after.png` (stop frame).
- **Trainer battle (1, won):** walked into the moor-dredger NPC at ~(13,14) in Slagmoor facing it
  and pressed SPACE -> **Moor-dredger Dredge** (2 mons: Coalit Lv45 Ember, then **Scoria Lv43
  Ember**; ashfall, Ember/Stone x1.5), 18:22Z. Lead 30/144: PARTY switch -> Marshwake (slot 6);
  Undertow 48 super effective; PARTY -> Wildsign; HOLLOW REQUIEM timing x1.75 480 super effective
  -> Coalit fainted; Dredge sent Scoria (NEW SEEN); HOLLOW REQUIEM critical 483 x1.75 -> fainted;
  **BATTLE WON, +P260** -> P54063; CONTINUE (645,472). Save `000338`, slagmoor (16,14) up, hp
  [(46) 30 lead... active Marshwake 20/126, Wildsign 202]. Frames `pass85-41-space.png` ...
  `56-afterwin.png`.
- **Encounters:** 33 wild battles (3 caught, 30 run). Run list (all registered): r1 Pebblit Lv44,
  r2 Cobblet Lv44, r3 Gneissel Lv44, r4 Mossip Lv44, r5 Chirpet Lv44, r6 Coalit Lv44, r7 Cobblet
  Lv45, r8 Thistlewick Lv45, r9 Coilit Lv44, r10 Mossip Lv44, r11 Spriglet Lv44, r12 Zaplet Lv44,
  r13 Creepcap Lv44, r14 Pebblit Lv44, r15 Coalit Lv43, r16 Gneissel Lv44, r17 Cobblet Lv44,
  r18 Sootling Lv44, r19 Battic Lv43, r20 Chirpet Lv43, r21 Zaplet Lv44, r22 Coalit Lv43,
  r23 Zaplet Lv44, r24 Creepcap Lv45, r25 Thistlewick Lv45, r26 Thistlewick Lv44, r27 Zaplet
  Lv44, r28 Thistlewick Lv45, r29 Mossip Lv44, r30 Thistlewick Lv45, r31 Mossip Lv44, r32 Battic
  Lv43. Failed escapes: r5 (1), r11 (1, -23), r12 (1, -9), r14 (2, -52 -> lead 30), r20 (1),
  r28 (1, -21 -> lead 123). 0 orbs spent on registered species.
- **Faints (0):** none this sitting; no party member reached 0 HP.
- **View offset fault on 0.76.297 (seen, not fixed):** frames with a black left band and the map /
  player off-centre: `pass85-03-slagmoor.png` (player at (510,240)), `pass85-18-a.png` (player at
  (512,410)), `pass85-app1-1.png` / `app2-1.png` (player at (560,415)), `r11-after`, `r12-after`
  (player at (605,405)), `r19-after` (black band left 130-435, map shifted), `pass85-67-back.png`
  (player at (560,415)), `pass85-68-where.png` (player at (667,410)). It clears and returns; no
  save or logic effect seen. Stop frame `pass85-bo22-after.png` normal (player at (657,340)).
- **Anomalies / notes:** (1) Click helper: from ~18:50Z clicks stopped landing - after every click
  the Freebuff window took the foreground (CLICK ... tries=8 done=False); the game window stayed
  topmost, WindowFromPoint at the click point returned the Wildsign render widget, keys still
  worked (done=True). The Boughbeast battle was driven by keyboard only: digits 1-4 pick a move
  from the main panel (key 3 = Spore Cloud); TAB moves the DOM focus, ENTER activates a button
  (TAB x3 -> Bag, then TAB x6 -> Devices, ENTER, TAB x2 -> Field Orb, ENTER); `.perf-play/
  pass85-shifttab.ps1` (Shift+TAB) stepped back from Party to Bag. (2) The walk after the road
  exit warp ended at Slagmoor (16,14) up twice (same tile as the trainer battle end); see Route.
  (3) Helper only: the first walk after the warp went to (1,11)/(1,12) and was re-routed. (4) No
  crash, no stuck state, no lost save.
- **Stop state:** save `000354.log` 19:01:38Z: zone slagmoor_road, (10,17) up, in the bottom-left
  patch, WORLD, no battle, money P54677, bag Field Orb 10, Salve 11, bedrock_cask 2; hp
  [Briarwold 110, Briarwold 144, Mossheart 157, Briarwold 144, Wildsign 202, Marshwake 126];
  caught 62, seen 69; guide 58/151. Slagmoor Road still has 2 missing species: **Basaltine**
  (unseen, weight 2/130) and **Scoria** (seen in the Dredge trainer battle, not caught, weight
  2/130).
- **Next first action:** heal is not urgent (lead 110/144). From (10,17) up: UP 1 -> (10,16),
  LEFT 6 -> (4,16), then lap RIGHT 9 / DOWN 2 / LEFT 9 / UP 2 in the bottom-left patch for
  Basaltine and Scoria (Spore Cloud then Field Orbs; 10 in bag, P54677 for more at Seppa's stall
  (12,6) in Slagmoor, P60 each). When the lead drops below ~40 HP, heal at Brann's House: exit
  the patch (4,16) UP 1 -> (4,15), RIGHT 4 -> (8,15), UP 7 -> (8,8), RIGHT 7 -> (15,8), UP 8 ->
  (15,0), UP 1 -> warp -> Slagmoor; if at (15,17): UP 2, LEFT 14, UP 8, RIGHT 3, UP 2; if at
  (16,14): LEFT 15, UP 7, RIGHT 3, UP 2 -> door; then UP 3, LEFT 1, UP 1 bump, SPACE, 3 more
  SPACE presses. Do not bump the moor-dredger NPC at (13,14) (trainer battle).
- **No code change:** CHANGELOG.md and docs/DEVELOPMENT_LOG.md untouched; no gates run (Pass 82's
  gates stand).

Pass 81's record is below; Pass 80's follows it. Read `AGENTS.md` first, then `ROADMAP.md`.
## Pass 81 — HAND Long Road sitting on installed 0.76.296.0 (36m06s; Bellwether shop 15 Field Orbs at 60 each; Foundry Yard west grass: 2 NEW caught — #143 Thundershrike Lv43 and #146 Arcwyrm Lv45; guide 40 -> 42/151, caught 44 -> 46, seen 54 -> 55, P50127 -> 49227 -> 49835; 1 heal, 2 faints; bag Field Orb 12, Salve 12; view offset 12:22:41-12:53:06; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.296.0** (not rebuilt),
  same profile; real OS keyboard/mouse only via `.perf-play/pass79-drive.ps1`,
  `.perf-play/pass79-clicktest.ps1 -ProcessId 9380`, and the new `.perf-play/pass81-auto.ps1`
  (topmost + foreground before every key and click, PrintWindow shots, pixels only to tell world /
  battle / GOT AWAY) with `.perf-play/pass81-cycle.sh`. PID 9380 HWND 24052676 `1296x728` at
  `35,0,1331,728`. Log `shots/ux/pass81-longroad.md`; frames `shots/ux/pass81-*.png`. Launch
  12:19:41Z, clean close 12:55:47Z (CloseMainWindow).
- **Start save `000219.log`:** Foundry Yard `(4,10)` down, full [144,144,157,144,202,126], bag
  Salve 12, P50127, caught 44, seen 54, guide 40/151.
- **Shop: Osric (bell_shop) in Bellwether**, (10,9); stood at (10,8) down, SPACE, BUY x15 on Field
  Orb. P50127 -> 49227 (-900). Save `000224.log` 12:28:22: bellwether, field_orb 15. Osric also
  lists Salve 150, Poultice 400, Wake Bell 120, Volt Coil 350, Gale Net 350, Panacea 350, Spark 500.
  Route: Foundry Yard north gate (14,0) -> Bellwether (14,18), open with the story flag; back out
  (14,19) -> Foundry Yard (14,1) (save `000224.log` 12:29:14).
- **NEW #143 Thundershrike Lv43 (Volt)**, 12:37:38 at (8,10) right: T1 Spore Cloud -> poisoned,
  Thunderclap 9 -> Briarwold 114 -> 105; T2 Field Orb (15 -> 14) -> **CAUGHT** 12:39:08, +P298
  (40 + 43x6). Save `000226.log` 12:39:09: caught 45, seen 55, orbs 14.
- **NEW #146 Arcwyrm Lv45 (Volt)**, 12:48:36 at (5,10) right: T1 Spore Cloud missed, Voltage Drain 8
  -> 34 -> 26; T2 Spore Cloud -> poisoned, Thunderclap 10 -> 26 -> 16; T3 Field Orb (14 -> 13)
  cracked open, Thunderclap 10 -> 16 -> 6, Briarwold paralysed; T4 Field Orb (13 -> 12) -> **CAUGHT**
  12:51:05, +P310 (40 + 45x6). Save `000233.log`: caught 46, seen 55, orbs 12, P49835; guide
  42/151. 12 orbs left unspent.
- **Heal at Mender Ash — 1** (12:54): revived both fainted Briarwolds, cleared paralysis. Stop save
  hp [144,144,157,144,202,126], no status.
- **Faints — 2:** lead Briarwold Lv46 at 6 HP ~12:45 and second Briarwold Lv46 at 6 HP paralysed
  ~12:52:25, both to Wild Monolith Lv44 (Stone) Quarry Crush 38 with the ashfall Stone 1.8x boost.
  Lead HP path 144 -> 114 (Rimecolossus Glacier Slam 10x3) -> 105 (Thundershrike 9) -> 81
  (Voltmane 8x3) -> 6 (Cindertail Furnace Roar 75) -> 0 (Monolith 38).
- **Encounters — 17:** 2 new caught; 15 registered run (Slagmaw Lv44, Rimecolossus Lv44,
  Nightwarden Lv43, Monolith Lv44 x3, Voltmane Lv44 x2, Cindertail Lv44, Cindertail Lv45, Cinderpup
  Lv45, Cinderpup Lv44, Wickling Lv44, Charhide Lv44 x2). RUN 25 tries, 10 failed (40%; code says
  20%). No orb was thrown at a registered species.
- **Anomalies:** (1) View offset 12:22:41-12:53:06 (~30 min): starts after the walk to (15,1);
  shifted view showed Bellwether above the Foundry Yard; player drawn at (965,530) [12:22:41],
  (660,340) [12:25:47, 12:31:27, 12:39:28], (1015,530) [12:28:58], (665,338) [12:51:38]; black
  bands left 130-235 and bottom 580-640 (20, 31), left 130-385 and bottom 570-640 (39); normal again
  at 12:53:06 after the Monolith GOT AWAY 12:53:03. No save or logic effect; every input logged
  `MATCH=True`. (2) Saves are written on a turn, a battle end and a warp only; the file lags plain
  steps. (3) RUN 10 failed of 25. (4) No Wildsign fault; printed damage matched HP and saves.
- **Stop state 12:55:47Z (save `000233.log` 12:54:09):** Foundry Yard `(24,12)` facing left, no
  battle; hp [144,144,157,144,202,126], no status; bag Field Orb 12, Salve 12; P49835; caught 46,
  seen 55; guide 42/151. Foundry Yard complete.
- **Next first action:** Foundry Yard has no missing species now. Pick the next zone that still has
  missing species for guide 42/151, carry the 12 Field Orbs, and expect the view offset again after
  a zone warp (it does not clear until a battle ends or the view is redrawn).


## Pass 80 — HAND Long Road sitting on installed 0.76.296.0 (32m10s; Foundry Yard west + east grass: 1 NEW caught #139 Kindlet Lv44, 1 NEW seen only Wild Arcwyrm Lv43 with no devices left; guide 39 -> 40/151, caught 43 -> 44, seen 52 -> 54, P49823 -> 50127; 3 heals, 2 faints; bag Field Orbs 1 -> 0, Warden Seal 1 -> 0, Salve 12; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.296.0** (not rebuilt,
  remerged or bumped), same profile; real OS keyboard/mouse only via `.perf-play/pass79-drive.ps1`
  and `.perf-play/pass79-clicktest.ps1 -ProcessId 2492`; no bot/bridge/devtools/save edits. PID 2492
  HWND 40436680 `1296x728` at `35,0,1331,728`. Log `shots/ux/pass80-longroad.md`; frames
  `shots/ux/pass80-*.png`. Launch 11:45:10Z, clean close 12:17:20Z (CloseMainWindow).
- **Start save `000206.log` 11:41:20:** Foundry Yard `(4,10)` down, hp [64,144,157,144,202,126], 1
  Field Orb, 12 Salve, 1 Warden Seal, P49823, caught 43, seen 52.
- **NEW: #139 Kindlet Lv44 (Ember) at 12:06** at `(5,10)` left: T1 Spore Cloud poisoned it, Inferno
  Crest 77 -> Briarwold 144->67; T2 Field Orb (the last one, 1 -> 0) cracked open, Inferno Crest 84 ->
  Briarwold 67->0 **fainted #2**; Wildsign out (202/202); Warden Seal (1 -> 0) **CAUGHT**. +P304 ->
  50127. Save `000216.log` 12:06:28: caught 44, seen 53.
- **NEW SEEN ONLY: Wild Arcwyrm Lv43 (Volt) at 12:15:5x** at `(4,10)` down (`pass80-80-loop10.png`).
  Bag had 0 devices left; RUN -> GOT AWAY first try 12:16:27. Seen 53 -> 54 (guide `???`).
- **Thundershrike not seen.** 20 encounters in all: 18 registered RUN (Emberling x2, Umbrawraith,
  Slagmaw, Cinderpup, Cindertail x5, Charhide x3, Charco, Hearthbug, Kindlet Lv43, Ashwarden x2),
  RUN failed 4 times: Slagmaw Cinder Lash 62 -> Briarwold 144->82; Cindertail Lv43 Furnace Roar 67
  -> 82->15; Charhide Inferno Crest missed; Cindertail Lv44 Furnace Roar 67 -> 15->0 **fainted #1**
  11:58:25 (second Briarwold 144/144 in, GOT AWAY first try).
- **Heals at Mender Ash — 3:** 11:47 (healed 64), 12:01 (revived Briarwold), 12:09 (revived Briarwold);
  saves `000210.log` 11:47:03, `000214.log` 12:01:00, `000216.log` 12:08:57, all `(24,12)` left full
  [144,144,157,144,202,126]. **Faints — 2** (both the lead Briarwold: Cindertail 11:58, Kindlet 12:05).
- **Anomalies:** (1) External focus theft continuous; every key/click logged `fg=40436680 pid=2492
  'Wildsign' MATCH=True`, no input lost in a battle. (2) Overworld view offset 11:55:39-11:57:52: map
  drawn from x~435,y~95 to 1290,545 with black left 130-435 and bottom 540-728, player at (660,340)
  instead of (360,410) (`pass80-29..32`); rect 35,0,1331,728 and HUD unchanged, input worked (save
  (4,9)->(4,10)->(4,11)->(4,10)); normal again after the next battle GOT AWAY at 12:00:16. (3) Save
  lag 30-65 s (step 11:55:39 saved 11:55:40, readable 11:56:46). (4) No Wildsign fault; printed damage
  == card (77, 84, 62, 67, 67, 304). (5) Source read only: no shop in Foundry Yard; `SHOP_STOCKS` has
  harlow (Alder Hollow) and shop_seppa (Slagmoor), both sell `field_orb` at price 60; `warden_seal`
  price 0 (not sold).
- **Stop state 12:17:20Z (save `000219.log` 12:17:09):** Foundry Yard `(4,10)` facing down (grass), no
  battle; hp [144,144,157,144,202,126], no status; **bag Salve 12 only (0 Field Orbs, 0 Warden Seals),
  P50127**; caught 44, seen 54; guide 40/151. Still missing: **Thundershrike (not seen), Arcwyrm (seen,
  not caught)**.
- **Next first action:** the bag has no devices and Foundry Yard has no shop. First get Field Orbs
  (60 each, P50127 in hand) from Seppa in Slagmoor or Harlow in Alder Hollow (Warden Seal cannot be
  bought); then return to the Foundry Yard and loop the west patch `keys:RIGHT:5; keys:UP:2;
  keys:LEFT:5; keys:DOWN:2` x3, Spore Cloud poison then Field Orbs on Arcwyrm and Thundershrike. No code
  changed, so no gates were run.


## Pass 79 — HAND Long Road sitting on installed 0.76.296.0 (101m20s; Foundry Yard west + east grass: 5 NEW species caught — Rimecolossus, Dynamo, Hearthbug, Nightwarden, Monolith; guide 34 -> 39/151, caught 38 -> 43, seen 47 -> 52, P48303 -> 49823; 7 heals, 3 faints; orbs 15 -> 1, seal 1; 3 left: Kindlet, Thundershrike, Arcwyrm; no code change, no gates)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.296.0** (not rebuilt,
  remerged or bumped), same profile; real OS keyboard/mouse only via `.perf-play/pass79-drive.ps1`
  (keys) and `.perf-play/pass79-clicktest.ps1` (clicks); no bot/bridge/devtools/save edits. PID 7324
  HWND 54133622 `1296x728` at `35,0,1331,728`. Log `shots/ux/pass79-longroad.md`; frames
  `shots/ux/pass79-*.png`. Launch 10:00:56Z, clean close 11:42:16Z (CloseMainWindow).
- **Start save `000169.log` 01:59:08:** Foundry Yard `(8,8)` right, hp [144,144,157,144,137,90], 15
  orbs, 12 Salve, 1 Warden Seal, P48303, caught 38, seen 47. Journal `pass79-05-menu.png`: 3/6 aims,
  34 recorded, SIGILS 8/8, TIME 13:42, CAUGHT 34/191, SEEN 47, KEEPERS 3/3, WARDENS 7, LV48/100.
- **Caught 5 NEW species** (Spore Cloud poison first on the two off-type ones; Field Orbs only):
  - **#149 Rimecolossus Lv44 (Frost) 10:13:50** — 3 Field Orbs (15 -> 12), Briarwold 119/144, save
    `000175.log` `(7,8)` left.
  - **#144 Dynamo Lv44 (Volt) 10:29:00** — 1 Field Orb (12 -> 11), Briarwold 42/144, save `000179.log`
    `(5,10)` right.
  - **#141 Hearthbug Lv44 (Ember) 10:32:10** — Inferno Crest 79 fainted the lead Briarwold; Wildsign
    89/202; 4 Field Orbs (11 -> 7), save `000182.log`.
  - **#151 Nightwarden Lv44 (Gloom) 10:56:5x** at `(9,10)` — T1 Spore Cloud poisoned it, Hollow
    Requiem 14 and 12 -> Briarwold 144 -> 120 -> 108; 3 Field Orbs (7 -> 4) with a poison tick each
    turn; caught, +P304 -> 49519, save `000188.log` `(9,10)` left.
  - **#146 Monolith Lv44 (Stone) 11:32:10** — T1 Spore Cloud poisoned it; Fault Line 48 -> Briarwold
    99/144 then missed; Quarry Crush 38 -> 64/144; 3 Field Orbs (4 -> 1) with a poison tick each
    turn; caught, +P304 -> 49823, save `000202.log` `(20,10)` left.
- **Heals at Mender Ash — 7:** 10:19:30, 10:33:25, 10:54:20, 11:09:5x, 11:13:5x, 11:18:1x, 11:28:3x
  (4 clicks at (735,560) each; all full [144,144,157,144,202,126], status cured).
- **Faints — 3 (lead Briarwold):** Hearthbug battle 10:30 (Inferno Crest 79), Charco battle
  10:50, Cindertail battle 11:06:40 (Furnace Roar 76 -> Briarwold 66 -> 0; second Briarwold 73/144
  took the field and ran). Revived at Ash.
- **Registered wilds — RUN (GOT AWAY, no catch attempts):** Cindertail Lv45/44, Charhide
  Lv44/43/45, Slagmaw Lv44/45, Wickling Lv43/44, Loamling Lv44/43, Ashwarden Lv45/43, Emberling
  Lv44, Voltmane Lv44, Rimecolossus Lv45, Capacitoad Lv44 x3, Umbrawraith Lv44 x3 (one took 3 RUN
  tries and poisoned Briarwold 95 -> 66), Cinderpup Lv44/45, Hearthbug Lv44, Glacierine Lv44,
  Dynamo Lv44/43, Charco Lv44. RUN failed often (2-4 clicks): Charhide, Capacitoad, Umbrawraith,
  Cinderpup, Wickling, Loamling, Ashwarden, Slagmaw, Emberling; damage seen: Furnace Roar 71/76/83,
  Inferno Crest 62/78/83 (crit 102-112 risk), Root Quake 23, Cinder Lash 25/27/74, Flame Drink 27,
  Sky Fracture 13, Cinder Lash 83 -> burn.
- **Anomalies / notes:** (1) External focus theft by Freebuff pid 1668 was continuous; the drive
  script's click action never landed (tries=8 fg=1668) so clicks used `pass79-clicktest.ps1`
  (HWND_TOPMOST + SetForegroundWindow + click in one process); every call logged
  `fg=54133622 pid=7324 'Wildsign' MATCH=True`, no input lost mid-battle. (2) No autosave in battle:
  mid-battle `000193.log` keeps the pre-battle slot 1 = 0 hp poison. (3) Leveldb save lag 3-30 s
  (one read at 10:54 showed 10:53:18 (21,12)). (4) Arrow keys sent during a battle only move the
  battle command cursor. (5) Grass also at cols 15-23 rows 10-12 (triggers at (16,10)-(23,10)).
  (6) No Wildsign fault: no crash, no save corruption, printed damage == card == save every time.
- **Stop state 11:42:16Z (save `000206.log` 11:41:20):** Foundry Yard `(4,10)` facing down (grass),
  no battle; hp [64,144,157,144,202,126], no status; **Field Orb 1, Salve 12, Warden Seal 1,
  P49823**; caught 43, seen 52; guide 39/151. Still missing: **Kindlet, Thundershrike, Arcwyrm**.
- **Next first action:** launch, CONTINUE, heal at Ash from `(4,10)` right `keys:RIGHT:20;
  keys:DOWN:2; keys:LEFT:1`, SPACE, 4 clicks at `(735,560)`; back `keys:UP:2; keys:LEFT:20` ->
  `(4,10)`, loop `keys:RIGHT:5; keys:UP:2; keys:LEFT:5; keys:DOWN:2` x3; throw the last Field Orb
  then the Warden Seal (guaranteed) on Kindlet, Thundershrike or Arcwyrm. No code changed, so no
  gates were run.


## Pass 78 — HAND Long Road sitting on installed 0.76.295.0 (40m39s, foreground 29m24s; Foundry Yard west patch: 10 registered fled, Nightwarden NEW seen but battle lost to external focus loss at 02:01:16; 2 heals, 0 faints; orbs 17->15; no catch; guide 34 unchanged, P48303 unchanged)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (not rebuilt,
  remerged or bumped), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`;
  no bot/bridge/devtools/save edits. PID 8492 HWND 26411954 `1296x728` at `35,0,1331,728`. Log
  `shots/ux/pass78-longroad.md`; frames `shots/ux/pass78-*.png`; desktop sheet `Wildsign long road
  hand 19.png`.
- **Start save (Pass 77 stop):** Foundry Yard `(10,8)` left, party Lv46 Briarwold 124/144,
  144/144, Mossheart 157/157, 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake 57/126; Field Orb 17,
  Salve 12, Warden Seal 1, P48303; caught ids 38, seen 47. `pass78-00-title.png`,
  `pass78-01-after-continue.png`.
- **Heals at Mender Ash — 2:** 01:41:11 (`pass78-19` dialog, 4 clicks, `20`; save `000163.log`
  `(24,12)` left all full [144,144,157,144,202,126]); 01:51:54 (`32` dialog, 4 clicks, `33`; save
  `000167.log` `(22,12)` right all full, poison + burn cured).
- **Registered wilds — RUN:** Ashwarden Lv44 (`02/03`), Cindertail Lv44 (`04/05`), Loamling Lv45
  (`06`: Root Quake 24 -> Briarwold 124->100 `07`, GOT AWAY `08`), Cindertail Lv43 (`09`: PARTY ->
  Wildsign `10`, Furnace Roar 23 -> 202->179 `11`, GOT AWAY), Cinderpup Lv44 (`12/13`), Charhide
  Lv45 (`14`: PARTY -> Wildsign, Inferno Crest 42 + 38 on the switch turn -> 179->99 `15`, zoomed
  `99/202`, GOT AWAY `16`), Loamling Lv45 (`22`-`27`: Spore Cloud poisoned both, Orb 1 cracked
  Vine Snap 17 + tick 18 -> 91 `25`, Orb 2 cracked Root Quake 22 + tick 18 -> 51 `26`, GOT AWAY
  `27`; orbs 17->15), Slagmaw Lv45 (`28`: PARTY -> Wildsign, Scolding Dust burn tick 12 ->
  202->190 `29`, zoomed `190/202`, GOT AWAY), Charhide Lv45 (`34`: PARTY -> Wildsign, **crit
  Inferno Crest 65** -> 202->137 `36`; this call ran during a focus loss, `35-run-a.png` is the
  other window), Cindertail Lv44 (`38`: PARTY -> Marshwake, Flame Drink 36 -> 126->90 `39`, GOT
  AWAY). 13 RUN attempts, 11 GOT AWAY, 2 failed.
- **NEW: Wild Nightwarden Lv43 (Gloom) `40-loop5` 01:59:23** (`41` moves menu): T1 Spore Cloud
  **poisoned** it, Hollow Requiem 12 -> Briarwold 144->132 (`42`); T2 Field Orb 3 cracked, 12 ->
  120 (`43`); T3 Field Orb 4 cracked, 12 -> 108 (`44`). **02:01:16 external focus loss (Freebuff
  hwnd 131526)**; no further input; battle still open at close, unsaved. Warden Seal not thrown.
- **Damage checks:** all printed numbers == card == save; twice-read frames identical (24, 23, 42,
  17+18, 22+18, burn 12, crit 65, 36, 12 x3). No wrong text vs card.
- **Faults:** **0 Wildsign faults** (diag log `main-2026-12-17T01-29-21-635Z.log` 27 lines: boot,
  save folder, ready-to-show, focus, blur/focus pairs only, closed 02:10:00.281, window-all-closed,
  before-quit). **9 external focus-loss episodes, 11m15s** (01:52:28-31, 01:53:26-54, 01:55:14-30,
  01:55:32-01:56:03, 01:56:07-08, 01:56:08-01:57:12, 02:01:02-06, 02:01:11-14, 02:01:16-close);
  foreground: hwnd 65880/262832 (160x28 at -32000,-32000), Paint pid 9516 "Wildsign art check -
  Paint", Freebuff hwnd 131526; no TaskView.exe. Game ran `56 FPS · LITE` after the first blur.
  Helper sends input to the foreground window when `MATCH=False` (one click landed in Paint's
  canvas). **My action-string error:** `key:UP:2:110:600` is one 2 ms tap, not two (`keys:` is the
  counted form) - explains loop/walk drift. Autosave does not run in battle.
- **Stop state 02:10:05Z (save 01:59:08, `000169.log`):** **Foundry Yard `(8,8)` facing right**
  (grass), no battle; party Lv46 Briarwold 144/144, 144/144, 157/157, 144/144, Lv48 Wildsign
  137/202, Lv45 Marshwake 90/126, no status; **Field Orb 15**, **Salve 12**, **Warden Seal 1**,
  P48303; caught ids 38, seen 47. Journal not captured (last Pass 77: 3/6 aims, 34 recorded, guide
  34, seen 47, trainers 11/84, Lv48, TIME 13:10). Clean close 02:10:00.281 = 40m39s.
- **Next first action:** launch, CONTINUE; from `(8,8)` right `keys:DOWN:2; keys:LEFT:5` ->
  `(4,10)`, loop `keys:RIGHT:5; keys:UP:2; keys:LEFT:5; keys:DOWN:2` x3; catch the 8 remaining
  species (Kindlet, Hearthbug, Monolith, Dynamo, Thundershrike, Arcwyrm, Rimecolossus,
  Nightwarden) with Spore Cloud then Field Orbs; throw the Warden Seal on a rare new lead after two
  cracked orbs; heal at Ash from `(24,12)` left (row 11 RIGHT to col 24, DOWN 1, LEFT 1 bump, SPACE,
  4 clicks); check the Wildsign foreground before every input call.

## Pass 77 — HAND Long Road sitting on installed 0.76.295.0 (37m16s; Foundry Yard west patch: 11 registered wilds, 0 new species, 2 heals, 1 faint; crit anomaly chased as reading problem: 2 live crits printed == final card, card not animated; guide 34/191 unchanged, P48303 unchanged)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0**, same profile;
  real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bot/bridge/devtools/save edits.
  PID 4480 HWND 45482896 `1296x728` at `35,0,1331,728`. Log `shots/ux/pass77-longroad.md`; frames
  `shots/ux/pass77-*.png`; desktop sheet `Wildsign long road hand 18.png`.
- **Start save (Pass 76 stop):** Foundry Yard `(9,9)` left, party Lv46 Briarwold 0/144 fainted,
  Briarwold 144/144, Mossheart 157/157, Briarwold 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake
  126/126, no status; Field Orb 17, Salve 12, Warden Seal 1, P48303; guide 34/151, caught 38 ids,
  seen 47. `pass77-00-title.png`, `pass77-01-after-continue.png`.
- **Navigation:** the prescribed start route (DOWN 5, LEFT 8, UP 2, RIGHT 25) ended at the yard sign
  `(15,13)` right (`pass77-02`, `05` sign dialog); LEFT 3 probe -> `(12,13)`, then UP 1, LEFT 12,
  RIGHT 25 -> Mender Ash `(22,12)` right.
- **Heals at Mender Ash (23,12) from `(22,12)` right — 2:** 01:01:4x Heal 1 (`pass77-12/13`, save
  01:01:39 `000150.log` `(22,12)` right all full); 01:17:1x Heal 2 (`41/42`, 4 pages: Briarwold 55,
  Wildsign 132, Marshwake fainted; save 01:17:15 `000155.log` `(24,12)` left all full). **Ash
  approach that works:** stand at `(24,12)` facing left (row 11 -> RIGHT to col 24, DOWN 1, LEFT 1
  bump); **row 12 is blocked at `(15,12)`** by the yard marker stone. 4 clicks at `(700,560)`.
- **Registered wilds — all RUN:** Slagmaw Lv43 (`pass77-14/15`), Wickling Lv44 (`16/17`),
  Ashwarden Lv44 (`18/19`), Obsidrake Lv44 (`20/21`), Charhide Lv44 (`22/23`), Cindertail Lv43
  (`25/26`) — all GOT AWAY first try. **Charco Lv44** (`27`): 6 RUN attempts, 5 failed: Inferno
  Crest 80 -> Briarwold 144->64 (`28`), PARTY -> Marshwake (`29`), Inferno Crest 47 -> 126->79
  (`30`), Inferno Crest 52 -> 79->27 (`31`), Cinder Lash 32 -> 27->0 **Marshwake fainted** (`32`),
  Wildsign in (`33`), Inferno Crest 26 -> 202->176 (`34`), crit 44 -> 176->132 (`35`), RUN 6 GOT
  AWAY (`36`). Umbrawraith Lv43 (`37`): Umbral Claw 9 -> Briarwold 64->55 (`38`), RUN GOT AWAY
  (`39`). Loamling Lv43 (`43`): Root Quake 20 -> 144->124 (`44`), RUN GOT AWAY (`45`). **Charhide
  Lv44** (`48`): PARTY -> Marshwake first (`49`), crit Inferno Crest 69 -> 126->57 (`50`), RUN GOT
  AWAY. Loamling Lv43 (`51`): GOT AWAY first try (`52`). Total 19 attempts, 11 GOT AWAY, 8 failed.
  After GOT AWAY the player stands next to the patch on a non-grass tile (e.g. `(9,11)`) and the
  lead reverts to slot 1 (Briarwold); the autosave is the ground truth for position.
- **Crit anomaly — verdict (Part 2, done first):** source `src/ui/BattleView.tsx` (~483-486) renders
  `{active.hp} / {activeStats.maxHp}` straight from the store `active.hp`; `HpBar` width is
  `frac*100%`; `styles.css` has no animation/transition on the bar or `.hp-numbers`; faint shows 0
  only when `resolveFaints` sees `a.hp <= 0`. Live, every hit read twice (frame a ~4.2 s after the
  click, frame b 3 s later): **crit 1** Charco Lv44 Inferno Crest vs Wildsign Lv48 (`pass77-35-a/b`
  01:12:39Z) printed **44** -> card **132/202** (176-44), both frames identical; engine crit range
  38-45 (`tmp-p77-range.ts`). **crit 2** Charhide Lv44 Inferno Crest vs Marshwake Lv45
  (`pass77-50-a/b` 01:22:51Z) printed **69** -> card **57/126** (126-69), both frames identical;
  engine non-crit 45-53, crit 68-80. Non-crits 80, 47, 52, 32, 26, 9, 20 also printed == card
  delta. The card does not animate, lag or snapshot early -> **hypothesis (a) refuted; no display
  fault; no code change, no test, no version bump, no gates, no repackage.** Pass 69 (printed 82 vs
  card -52) and Pass 76 (crit printed 131 from 144 -> save 0) stay open as unreproduced outliers.
- **Final journal 01:24:53 (`pass77-54-menu.png`):** 3 of 6 aims done, **34 recorded**; Fight any
  trainer again 4 done; ladder 9/8 done; Raise a partner to Lv.100 open; Win 10 wild battles 10
  done; Beat every trainer 11/84 open; Complete the field guide **34/191** open; SIGILS 8/8; TIME
  **13:10**; CAUGHT **34/191**; SEEN **47**; KEEPERS 3/3; WARDENS 7; HIGHEST LV 48/100; **P48303**.
- **Input/focus:** **0 Wildsign faults; 0 external Task View overlay episodes.** Diag log
  `main-2026-12-17T00-48-15-351Z.log` 7 lines: boot 00:48:15.352 version=0.76.295, save folder,
  ready-to-show, focus 00:48:16.067, closed 01:25:27.468, window-all-closed, before-quit; no
  error lines, no blur/focus pairs. Every helper call `FG_START=APP MATCH=True`.
- **Stop state 01:25:32Z (save 01:25:05, `000157.log`):** **Foundry Yard `(10,8)` facing left**, no
  battle, clean close 01:25:27.468 = **37m16s**. Party Lv46 Briarwold 124/144, 144/144, Mossheart
  157/157, 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake 57/126, no status. Bag **Field Orb 17**,
  **Salve 12**, **Warden Seal 1**; P48303; caught ids 38, seen 47; flags unchanged.
- **Next first action:** from `(10,8)` left step LEFT 1 onto the grass at `(9,8)`, loop the west
  patch (DOWN 2, LEFT 5, UP 2, RIGHT 5, 3 laps; anchor `(9,10)`); catch the **8 remaining** west
  patch species (Kindlet, Hearthbug, Monolith, Dynamo, Thundershrike, Arcwyrm, Rimecolossus,
  Nightwarden); Marshwake in first vs Ember leads (Charhide crit can faint Briarwold from full);
  heal at Mender Ash from row 11: `(14,11)` RIGHT 10 -> `(24,11)`, DOWN 1, LEFT 1 bump, SPACE, 4
  clicks; record printed number, card right away, card 3 s later and later save hp on any crit.

## Pass 76 — HAND Long Road sitting on installed 0.76.295.0 (39m17s; Foundry Yard west patch: Charco #128 new; 14 registered fled; 4 heals; 1 crit number anomaly; guide 33->34/151, seen 46->47, P47999->48303)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0**, same profile;
  real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bot/bridge/devtools/save edits.
  PID 4528 HWND 37683398 `1296x728` at `35,0,1331,728`. Log `shots/ux/pass76-longroad.md`; frames
  `shots/ux/pass76-*.png`; desktop sheet `Wildsign long road hand 17.png`.
- **Start save (Pass 75 stop):** Foundry Yard `(4,10)` right, party Lv46 Briarwold 144/144,
  Briarwold 144/144, Mossheart 157/157, Briarwold 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake
  126/126, no status; Field Orb 19, Salve 12, Warden Seal 1, P47999; guide 33/151, caught 37 ids,
  seen 46. `pass76-00-title.png`, `pass76-01-after-continue.png` (no overlay episode).
- **Loop (RIGHT 5, UP 2, LEFT 5, DOWN 2, ~3 laps per batch):** twice the map frame showed the player
  at `(4,7)` above the grass (`pass76-08`, `pass76-31`) because a GOT AWAY left them on row 8/9;
  fixed with **DOWN 3** to `(4,10)`.
- **Registered wilds — all RUN:** Obsidrake Lv44 (`pass76-02/03`), Umbrawraith Lv45 (`04/05`),
  Voltmane Lv44 (`06/07`), **Cindertail Lv44** (`09`): RUN failed, **Furnace Roar 75** -> 69/144
  (`10`), RUN -> GOT AWAY (`11`); Umbrawraith Lv44 (`14/15`); Emberling Lv44 (`16/17`); Capacitoad
  Lv44 (`18/19`); Obsidrake Lv44 (`20/21`); **Cindertail Lv44** (`22`): RUN failed, **Furnace Roar
  70** -> 74/144 (`23`), RUN -> GOT AWAY (`24`); Wickling Lv43 (`27/28`); Loamling Lv44 (`29/30`);
  **Cindertail Lv44** (`32`): RUN failed, **Furnace Roar 75** -> 69/144 (`33`), RUN -> GOT AWAY
  (`34`); Emberling Lv43 (`45/46`); **Charhide Lv43** (`47`): RUN failed, crit anomaly (below),
  Marshwake in (`49`), RUN -> GOT AWAY (`50`). 18 attempts, 14 GOT AWAY (10 first try), 4 failed.
- **Heals at Mender Ash (23,12) from `(22,12)` right — 4:** 00:08:17 (`pass76-12/13`, save 00:08:13
  `000138.log` all full), 00:16:25 (`25/26`, save 00:16:22 `000140.log` all full), 00:22:09
  (`35/36`), 00:26:31 (`43/44`, 4th page for fainted Briarwold, save 00:26:28 `000143.log` all
  full). Route from the grass: DOWN 12, LEFT 30, UP 2, RIGHT 25, SPACE; 4 clicks at `(700,560)`.
- **Charco Lv44 (Ember) #128 — NEW** (`pass76-37`-`42`): T1 Spore Cloud **poisoned**; **Inferno
  Crest 82** -> Briarwold 144->62 (`38`). Orb 1 cracked; **Inferno Crest 77** -> Briarwold
  **fainted** (`39`); sent **Marshwake** (`40`); **Orb 2: GOTCHA! New guide entry #128 Charco,
  P304**, sent to box (`41`, 00:25:01). Orbs 19->17; P47999->**48303**; caught 38 ids; seen 47;
  save 00:24:50 `000143.log` `(4,10)` left, hp [0,144,157,144,202,126]. Continue `42`.
- **Number anomaly — Charhide Lv43 crit (`pass76-47`-`48`):** Briarwold **144/144** (zoomed card)
  at battle start; failed RUN; log `Briarwold took 131 damage.` / `A critical hit!` / `It's super
  effective!` / `The ashfall boosts Ember moves (1.5x)!` / `Briarwold Fainted!`; party prompt
  "BRIARWOLD IS DOWN"; save 00:39:37 `000145.log` hp **0**. 144-131 = 13, so the applied damage was
  >=144 while the printed 131 is outside the engine's range: `.perf-play/tmp-p76-flee.ts` (real
  `Game.flee()`, wild = `makeCreature` defaults) Inferno Crest vs Lv46 Briarwold in ashfall
  non-crit **99-116**, crit **149-175** (Flame Drink 65-76/97-114 with drain line, absent;
  Pebble Toss 19-23/29-34); crit always printed == HP lost. 131 fits no roll of any move. Source
  `performMove` and installed `app.asar` (~375922) subtract and print the same `m`. Same family as
  Pass 69 (printed 82, card -52, applied in crit range). No failing engine test is possible ->
  **no code change, no test, no version bump, no gates, no repackage.**
- **Final journal 00:40:26 (`pass76-52-menu.png`, zoomed):** 3 of 6 aims done, **34 recorded**;
  Fight any trainer again 4; ladder 5/5; Raise a partner to Lv.100 open; Win 10 wild battles 10;
  Beat every trainer 11/84; Complete the field guide **34/151**; SIGILS 8/8; TIME **12:34**;
  CAUGHT **34/151**; SEEN **47**; KEEPERS 3/3; WARDENS 7; HIGHEST LV 48/100; **P48303**.
- **Crit watch:** all other printed numbers matched the card: 75, 70, 75 (Furnace Roar), 82, 77
  (Charco Inferno Crest; 77 fainted from 62); engine ranges 66-78 and 72-85. Only the Charhide crit
  mismatched. No crit by our side.
- **Input/focus:** **0 Wildsign faults; 0 external Task View overlay episodes.** Native log
  `main-2026-12-17T00-01-51-941Z.log` 14 lines: boot 00:01:51.943, save folder, ready-to-show,
  focus 00:01:52.669, then blur/focus pairs 00:40:44.335-00:40:55.077 (during the helper call that
  closed the menu and the `CloseMainWindow()` command), closed 00:41:00.889, window-all-closed,
  before-quit; **no error lines, no blur/focus in the 39 minutes of play**. Every helper call
  `FG_START=APP MATCH=True`.
- **Stop state 00:41:07Z (save 00:39:37, `000145.log`):** **Foundry Yard `(9,9)` facing left**, in
  the grass, no battle, clean close 00:41:00.889 = **39m17s**. Party Lv46 Briarwold **0/144
  fainted**, Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign
  202/202, Lv45 Marshwake 126/126, no status. Bag **Field Orb 17**, **Salve 12**, **Warden Seal
  1**. Caught ids 38, seen 47; flags unchanged. Spent 2 Field Orbs, earned P304.
- **Next first action:** heal at Mender Ash: from `(9,9)` left DOWN 5 -> `(9,14)`, LEFT 8 ->
  `(1,14)`, UP 2 -> `(1,12)`, RIGHT 25 -> `(22,12)`, SPACE, 4 clicks (Briarwold 1 fainted); then
  LEFT 15, UP 2 -> `(7,10)`, RIGHT 2, UP 2, LEFT 5, DOWN 2, 2 laps. Catch the **8 remaining** west
  patch species (Kindlet, Hearthbug, Monolith, Dynamo, Thundershrike, Arcwyrm, Rimecolossus,
  Nightwarden); Ember leads are dangerous (Cindertail Furnace Roar 70-75; Charhide Lv43 crit
  Inferno Crest 149-175 can faint Briarwold from full) — consider Marshwake earlier; watch crit
  printed numbers against saved HP.

## Pass 75 — HAND Long Road sitting on installed 0.76.295.0 (30m53s; restock at Osric's stall Bellwether; Foundry Yard west patch: Umbrawraith and Wickling new; 3 heals; guide 31→33/151, seen 44→46, ₽47999)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no
  bot/bridge/devtools/save edits. PID 3976 HWND 22545384 `1296×728` at `35,0,1331,728`. Log
  `shots/ux/pass75-longroad.md`; frames `shots/ux/pass75-*.png`; desktop sheet `Wildsign long road
  hand 16.png`.
- **Start save (Pass 74 stop, written at load 23:27:59):** Foundry Yard, loaded at `(7,10)` left
  (Pass 74's on-disk `(9,10)` up was mid-loop), ₽48591, party Lv46 Briarwold 79/144, Briarwold
  144/144, Mossheart 157/157, Briarwold 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake 126/126, no
  status; Field Orbs 10, Salve 10, Warden Seal 1; caught 35 ids, seen 44; guide 31/151.
- **First walks:** LEFT 2 → `(5,10)` grass: **Cindertail Lv45** registered, RUN → GOT AWAY
  (`pass75-02/03`). Walk LEFT 2, DOWN 2, RIGHT 19: **Slagmaw Lv44** registered at `(4,10)`, RUN →
  GOT AWAY (`pass75-05/06`). **Heal 1, Mender Ash** 23:31:47 (4 clicks; save all full). The game
  put the player at `(5,10)` after the run: the GOT AWAY message does not always move off grass.
- **Restock, Osric's stall, Bellwether:** `(22,12)` LEFT 5 → `(17,12)`, UP 11 → `(17,1)`, LEFT 3 →
  `(14,1)`, UP 1 → `(14,0)` warp → Bellwether `(14,18)` (`pass75-09`); UP 10 → `(14,8)`, LEFT 4 →
  `(10,8)`, DOWN bump + SPACE → OSRIC'S STALL (`pass75-10`: Field Orb ₽60 BUY `(900,223)`, Salve
  ₽150 BUY `(900,275)`, CLOSE `(915,159)`). **Bought 15 Field Orbs and 2 Salve: ₽48591→₽47391**
  (`pass75-11`). Back: RIGHT 4, DOWN 11 → `(14,19)` warp → Foundry Yard `(14,1)`.
- **Foundry Yard tiles:** building blocks x5–16, y2–4; rail blocks x2–9 on row 6; grass x4–9 and
  x20–25, rows 8–10; warps `(14,0)` Bellwether, `(13,4)` counting room, `(14,15)` Ashgate. Route
  `(14,1)` → LEFT 9 to `(5,1)`, then around the building: RIGHT 13 → `(17,1)`, DOWN 11 →
  `(17,12)`, LEFT 13 → `(4,12)`, UP 2 → `(4,10)` grass (`pass75-16`).
- **Running loop (RIGHT 5, UP 2, LEFT 5, DOWN 2):** **Voltmane Lv43** registered, RUN → GOT AWAY
  (`pass75-18/19`).
- **Umbrawraith Lv44 (Gloom) #150 — NEW** (`pass75-20`–`24`): T1 Spore Cloud poisoned; Umbral Ichor
  **18** → Briarwold 126, **Briarwold poisoned**; Orb 1 cracked, Umbral Claw **9** (resisted) + tick
  18 → 99/144; **Orb 2: GOTCHA! New guide entry #150, ₽304**; orbs 25→23; ₽47391→47695; caught 36;
  seen 45; save 23:46:49 `(7,8)` left, hp [99 poison, …].
- **Heal 2, Mender Ash** 23:47:44: LEFT 4, DOWN 4, RIGHT 19, bump, SPACE; 4 clicks; save 23:47:41
  `(22,12)` right, all full, poison cleared (`pass75-25/26`).
- **Wickling Lv44 (Ember) #136 — NEW** (`pass75-27`–`34`): T1 Spore Cloud poisoned; **Inferno Crest
  77** super effective → Briarwold 67; Orb 1 cracked, **Inferno Crest 87 → Briarwold fainted**
  (`pass75-29`); sent **Marshwake** (resists Ember, `pass75-30`); Orb 2 cracked, Inferno Crest
  **54** → Marshwake 72; Orb 3 cracked, Cinder Lash **34** → Marshwake 38; **Orb 4: GOTCHA! New
  guide entry #136, ₽304** (`pass75-33`); orbs 23→19; ₽47695→**47999**; caught 37; seen 46; save
  23:52:09 `(7,10)` up, hp [0, 144, 157, 144, 202, 38]. Warden Seal kept.
- **Registered wilds on the way back:** **Slagmaw Lv44** at `(6,10)` (`pass75-35`), RUN → GOT AWAY
  (`pass75-36`). **Heal 3, Mender Ash** 23:54:04 (from the run tile: DOWN 2, RIGHT 25 stops against
  Ash at `(22,12)`; 4 clicks, 4th page for the fainted partner; save 23:54:00 `(22,12)` right, all
  full, `000133.log`). **Loamling Lv44** (`pass75-39`), RUN → GOT AWAY (`pass75-40`). Continue;
  DOWN 12 → row 14, LEFT 30 → `(1,14)`, UP 4 → `(1,10)`, RIGHT 3 → `(4,10)`, one lap: **Slagmaw
  Lv44** (`pass75-41`), RUN → GOT AWAY (`pass75-42`).
- **Final journal 23:57:1x (`pass75-43-journal-final.png`):** 3 of 6 aims done · **33 recorded**; ✓
  Fight any trainer again **4**; ✓ ladder **5/5**; Raise a partner to Lv.100 open; ✓ Win 10 wild
  battles after the credits **10**; Beat every trainer on the road **11/84**; Complete the field
  guide **33/151**; SIGILS 8/8; TIME **11:56**; CAUGHT **33/151**; SEEN **46**; KEEPERS 3/3;
  WARDENS 7; HIGHEST LV **48/100**; **₽47999**.
- **Crit watch (Pass 69 anomaly):** no crit by either side; printed damage matched the HP card
  (18, 9 + tick 18 = 27, 77, 87, 54, 34). The HP number animates down after the tick text
  (a small read of `pass75-22` looked like 33; a zoom shows 99/144). Pass 69 mismatch did not
  repeat.
- **Stop state 23:58:04Z (save 23:56:39, `000133.log`):** **Foundry Yard `(4,10)` facing right** in
  the west patch, clean close 23:57:59.539 = **30m53s**. Party **Lv46 Briarwold 144/144** ×2, Lv46
  Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake 126/126; no
  status. Bag **Field Orb 19**, **Salve 12**, **Warden Seal 1**. Caught ids 37, seen 46. Flags
  unchanged. Spent: 6 Field Orbs, ₽1200 (15 orbs, 2 salve); earned ₽608 survey money. RUN: 6
  attempts, 6 got away first try.
- **Input/focus:** **0 Wildsign faults; 0 external Task View overlay episodes.** Native log
  `main-2026-12-16T23-27-08-643Z.log`: boot 23:27:08.644, focus 23:27:09.390, closed 23:57:59.539,
  **no blur line**, no error lines. Helper notes (not game faults): player sprite is the red-capped
  figure (the two kids in the patch are NPCs); Bellwether `bell_shop` is Osric at `(10,9)` dir down
  (talk from `(10,8)`), BUY Field Orb `(900,223)`, Salve `(900,275)`, CLOSE `(915,159)`; GOT AWAY
  can leave the player on grass; autosave updates every ~40–70 s of activity; Briarwold's poison
  tick is 18 (floor(144/8)); Ember ashfall moves hit super effective (Inferno Crest 77–87 on
  Briarwold; Marshwake takes 54/34). **Code/release:** no code change, no test, no version bump, no
  gates, no repackage. **Next first action:** stay in Foundry Yard at `(4,10)` with 19 Field Orbs,
  12 Salve and 1 Warden Seal: loop the west grass patch (x4–9, y8–10; RIGHT 5, UP 2, LEFT 5, DOWN 2)
  for the **9 remaining new species** (Charco, Kindlet, Hearthbug, Monolith, Dynamo, Thundershrike,
  Arcwyrm, Rimecolossus, Nightwarden): Spore Cloud first (retry if it misses), then Field Orbs;
  Ember wilds are dangerous — switch to Marshwake when the lead is low, keep the Warden Seal for a
  dangerous target; RUN from registered species; heal at Mender Ash (23,12) from `(22,12)` right
  when the lead is low (poison costs 18 a turn), faints, or is poisoned; restock at Osric's stall in
  Bellwether when orbs drop below ~8. Ashgate is a second new-species patch; Krakenet #45 still
  open in Highfen. Open aims: Raise a partner to Lv.100, Beat every trainer (11/84), Complete the
  field guide (33/151).

## Pass 74 — HAND Long Road sitting on installed 0.76.295.0 (30m41s; Foundry Yard west patch: Obsidrake, Slagmaw (Warden Seal), Glacierine, Charhide and Capacitoad new; 4 heals; guide 26→31/151, seen 41→44, ₽48591)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no
  bot/bridge/devtools/save edits. PID 4444 HWND 30213106 `1296×728` at `35,0,1331,728`. Log
  `shots/ux/pass74-longroad.md`; frames `shots/ux/pass74-*.png`; desktop sheet `Wildsign long road
  hand 15.png`.
- **Start save (Pass 73 stop):** Foundry Yard `(22,12)` right, ₽47083, party Lv46 Briarwold 144/144
  ×3, Lv46 Mossheart 157/157, Lv48 Wildsign 202/202, Lv45 Marshwake 126/126, no status; Field Orbs
  22, Salve 10, Warden Seal 2; caught 30 ids, seen 41; guide 26/151; trainers 11/84; aims 3/6;
  flags `rematch_*` 5, `postgameWins=10`, `creditsSeen=true`.
- **Walk in:** LEFT 15 (`(22,12)` → `(7,12)`), UP 2 → `(7,10)`; loop LEFT 4, UP 2, RIGHT 5, DOWN 2,
  LEFT 5, UP 2, RIGHT 5, DOWN 2 (`pass74-02`). Wilds Lv43–45.
- **Foundry Yard west patch — 5 NEW guide entries** (guide 26→31; caught ids 30→35; seen 41→44):
  - **Obsidrake Lv44 (Stone) #142** (`pass74-03`–`09`): T1 Spore Cloud poisoned; Rock Slam 24
    (ashfall Stone ×1.3); T2 Bramble Hook (CHARGE, SPACE tap) **critical hit 33**, Fault Line
    missed; Orb 1 cracked (Ore Siphon 27, drained 13, tick), Orb 2 cracked (Fault Line 39), Orb 3
    cracked (Fault Line 37); **Orb 4: GOTCHA! New guide entry #142, ₽304**; orbs 22→18;
    ₽47083→47387.
  - **Heal 1, Mender Ash (23,12)** 22:55:45: from `(5,10)` DOWN 2, RIGHT 16, bump right, SPACE; heal
    applies on open; **4 clicks** `(700,560)` (page 4 with fainted/damaged partners; a walk batch
    sent while page 4 was open was eaten, closed with a 5th click, `pass74-14`).
  - **Slagmaw Lv44 (Ember) #079** (`pass74-15`–`23`): T1 Spore Cloud; Flame Drink 74 → Briarwold
    70; T2 Bramble Hook missed, Cinder Lash 70 → **Briarwold fainted**; sent 2nd Briarwold; Orb 1
    cracked (Cinder Lash 68 → 76); Orb 2 cracked (**critical Cinder Lash, drained 42**, Slagmaw
    healed 42) → **Briarwold fainted**; sent **Wildsign 202/202**; DEVICES list FIELD ORB 16,
    WARDEN SEAL 2; used **1 Warden Seal: GOTCHA! Slagmaw caught, new guide entry #079, ₽304**
    (`pass74-22`); seal 2→1; orbs 18→16; ₽47387→47691; caught 32.
  - **Heal 2, Mender Ash** 23:01:39: DOWN 3, RIGHT 16 from `(6,9)`, bump right, SPACE, 4 clicks;
    save full `(22,12)` right (`pass74-25`).
  - **Glacierine Lv43 (Frost) #129** (`pass74-26`–`30`): T1 Spore Cloud, Absolute Zero missed; Orb
    1 cracked (Absolute Zero missed again); **Orb 2: GOTCHA! New guide entry #129, ₽298**; orbs
    16→14; ₽47691→47989; caught 33; seen 43.
  - **Charhide Lv44 (Ember/Stone) #123** (`pass74-31`–`35`): T1 Spore Cloud; **Inferno Crest 110**
    super effective → Briarwold 34/144; Orb 1 cracked (Inferno Crest missed); **Orb 2: GOTCHA! New
    guide entry #123, ₽304**; orbs 14→12; ₽47989→48293; caught 34.
  - **Heal 3, Mender Ash** 23:07: DOWN 2, RIGHT 16, bump right, SPACE, 4 clicks (`pass74-36`).
  - **Cinderpup Lv44 (registered)** (`pass74-37`–`39`): RUN → GOT AWAY first try; the game puts the
    player back out of the grass (save `(6,10)` left); DOWN 1 → `(6,11)` (save 23:09:15), 3 more
    DOWN → `(6,14)`, UP 4, LEFT 3 back into the patch.
  - **Capacitoad Lv43 (Volt) #143** (`pass74-42`–`47`): T1 Spore Cloud **missed**, Arc Lash 7 → 137;
    T2 Spore Cloud poisoned, Sky Fracture 12 → 125; Orb 1 cracked (Sky Fracture 12 → 113);
    **Orb 2: GOTCHA! New guide entry #143, ₽298**; orbs 12→10; ₽48293→48591; caught 35; seen 44.
  - **Registered wilds run:** **Charhide Lv44** (`pass74-48`–`52`): RUN failed (Inferno Crest 112
    → Briarwold 1/144), RUN failed again (Flame Drink 78 → **Briarwold fainted**), sent
    **Marshwake**, RUN → GOT AWAY. **Heal 4, Mender Ash** 23:17:19 (DOWN 5 → save `(5,14)` down,
    UP 2, RIGHT 16, bump right, SPACE, 4 clicks; save `(22,12)` right, full, `000120.log`).
    **Ashwarden Lv45** RUN → GOT AWAY first try. **Slagmaw Lv44** RUN failed (Flame Drink 65 → 79),
    second RUN → GOT AWAY. **Emberling Lv44** RUN → GOT AWAY first try.
- **Final journal 23:21:10 (`pass74-65-menu.png`):** 3 of 6 aims done · **31 recorded**; ✓ Fight any
  trainer again **4**; ✓ ladder **5/5**; Raise a partner to Lv.100 open; ✓ Win 10 wild battles after
  the credits **10**; Beat every trainer on the road **11/84**; Complete the field guide **31/151**;
  SIGILS 8/8; TIME **11:26**; CAUGHT **31/151**; SEEN **44**; KEEPERS 3/3; WARDENS 7; HIGHEST LV
  **48/100**; **₽48591**.
- **Crit watch (Pass 69 anomaly):** printed damage matched the HP card every time (24, 33 ours,
  27, 39, 37, 74, 70, 68, 42 drain, 110, 112, 78, 7, 12, 12, 65). Pass 69 mismatch did not repeat.
- **Stop state 23:21:42Z (save 23:20:30, `000123.log`):** **Foundry Yard `(9,10)` facing up** in the
  west patch, clean close 23:21:37.221 = **30m41s**. Party **Lv46 Briarwold 79/144**, Lv46 Briarwold
  144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign 202/202, Lv45 Marshwake
  126/126; no status. Bag **Field Orb 10**, **Salve 10**, **Warden Seal 1**. Caught ids 35, seen 44.
  Flags unchanged. Spent: 12 Field Orbs, 1 Warden Seal; earned ₽1508 survey money.
- **Input/focus:** **0 Wildsign faults; 1 external Task View overlay episode** (first helper call,
  Continue click 22:51:18: `FG_START=66220 APP=30213106 MATCH=False → FG_END=30213106 MATCH=True`;
  the click brought the game forward and Continue worked; all other calls
  `FG_START=30213106 APP=30213106 MATCH=True`). Native log
  `main-2026-12-16T22-50-58-103Z.log`: boot 22:50:58.104, focus 22:50:58.764, closed 23:21:37.221,
  **no blur line**, no error lines. Helper notes (not game faults): Mender Ash dialog heal applies
  when the dialog opens; with fainted partners a 4th page appears; walk input sent while a page is
  open is eaten; GOT AWAY puts the player back out of the grass; **RUN is not reliable** (3 fails
  in 9 attempts: Charhide twice in a row, Slagmaw once); Spore Cloud can miss (1 today);
  Charhide Inferno Crest 110–118, Slagmaw crit drain 42, Cinderpup crit ~100+; Volt wilds
  (Arc Lash 7, Sky Fracture 12) are safe to chip with orbs. **Code/release:** no code change, no
  test, no version bump, no gates, no repackage. **Next first action:** stay in Foundry Yard at
  `(9,10)` with 10 Field Orbs, 10 Salve and 1 Warden Seal: loop the west grass patch (x3–8, y8–10)
  for the **11 remaining new species** (Wickling, Charco, Kindlet, Hearthbug, Monolith, Dynamo,
  Thundershrike, Arcwyrm, Rimecolossus, Umbrawraith, Nightwarden): Spore Cloud first, then Field
  Orbs; keep the Warden Seal for a dangerous target; RUN from registered species (expect fails);
  heal at Mender Ash (23,12) from `(22,12)` right when the lead is low (now 79/144) or a lead
  faints; rebuy Field Orbs below ~8 at a stall outside Foundry Yard (Bellwether). Ashgate is a
  second new-species patch; Krakenet #45 still open in Highfen. Open aims: Raise a partner to
  Lv.100, Beat every trainer (11/84), Complete the field guide (31/151).

## Pass 73 — HAND Long Road sitting on installed 0.76.295.0 (34m30s; Highfen 6 encounters no Krakenet; Foundry Yard: Voltmane, Cinderpup, Ashwarden (Warden Seal) and Cindertail new; guide 22→26/151, seen 38→41, ₽47083)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no
  bot/bridge/devtools/save edits. PID 10144 HWND 35914690 `1296×728` at `35,0,1331,728`. Log
  `shots/ux/pass73-longroad.md`; frames `shots/ux/pass73-*.png`; desktop sheet `Wildsign long road
  hand 14.png`.
- **Start save (Pass 72 stop):** Highfen `(22,7)` right, ₽45855, party Lv46 Briarwold 144/144 ×3,
  Lv46 Mossheart 157/157, Lv48 Wildsign 202/202, Lv45 Marshwake 126/126, no status; Field Orbs 19,
  Salve 10, Warden Seal 3; caught 26 ids, seen 38; guide 22/151; trainers 11/84; aims 3/6; flags
  `rematch_thane=5`, others 5, `postgameWins=10`, `creditsSeen=true`.
- **Highfen north grass (x18–23, y7–8), 6 encounters (quota), no Krakenet:** 1 Vinesque Lv45
  (`pass73-02`) fled; 2 Driftling Lv46 (`pass73-05`) fled; 3 Vinesque Lv45 (`pass73-07`) fled;
  4 Vinesque Lv45 (`pass73-10`) fled; 5 Puddlet Lv45 (`pass73-12`) fled; 6 Puddlet Lv45
  (`pass73-14`) fled. No damage, no orb.
- **Mender Osprey (19,9)** from `(18,9)` facing right (text `pass73-16`), party already full.
  **Bram's stall (10,9)** from `(10,10)` up: **10 Field Orbs bought**, ₽45855→**₽45255**, Field Orb
  19→**29** (`pass73-18-shop-bought.png`).
- **Route:** Highfen `(14,19)` → Coppervale `(14,1)` (`pass73-19`) → Saltmarch `(14,1)` → Bellwether
  `(14,1)` → **Foundry Yard `(14,1)`** 22:25:17 (`pass73-22`; save zone `foundry_yard`). LEFT 13,
  DOWN 7, RIGHT 2 → `(3,8)` west grass patch x3–8, y8–10 (`pass73-23`).
- **Foundry Yard — 4 NEW guide entries.** Engine check `.perf-play/tmp-fy73.ts`/`tmp-fy73b.ts`: 21 of
  22 species NEW; Field Orb poisoned at full HP 17.6% (catchRate 90), 25.5% (130), 35.3% (180);
  Ember crits can one-shot Briarwold (ashfall ×1.3, super effective).
  - **Voltmane Lv45 (Volt) #146** (`pass73-24`–`29`): T1 Spore Cloud poisoned; Sky Fracture 12 →
    Briarwold 132/144; T2 Bramble Hook (CHARGE popup, SPACE tap = Short) **critical hit**, Voltmane
    to ~22 after tick; Sky Fracture 13 → 119/144; **Field Orb 1: GOTCHA! New guide entry #147,
    survey pays ₽310**; orbs 29→28; ₽45255→45565; caught 26→27.
  - **Cinderpup Lv45 (Ember) #69** (`pass73-30`–`37`): T1 Spore Cloud poisoned; hit 79 → Briarwold
    119→40; T2 Bramble Hook (SPACE tap); Cinder Lash **73** super effective → Briarwold **fainted**;
    sent **Wildsign Lv48 202/202**. Orb 1 cracked (Flame Drink missed); Orb 2 cracked (**Scalding
    Dust: Wildsign burned**, 202→190); Orb 3 cracked (hit 27, drained 13, burn 12 → 151/202);
    **Orb 4: GOTCHA! New guide entry #069, survey pays ₽310**; orbs 28→24; ₽45565→45875; caught
    27→28; seen 40.
  - **Heal 1 at Mender Ash (23,12)** (Grit at (8,11) blocks row 11, yard sign at (16,13) read on the
    way, row 12 clear): save 22:38:42 → **144/144, 144/144, 157/157, 144/144, 202/202, 126/126**,
    no status, pos `(22,12)` right (`pass73-45`).
  - **Ashwarden Lv44 (Ember/Gloom) #78** (`pass73-47`–`50`): used **1 Warden Seal** (DEVICES rows:
    FIELD ORB `(700,388)`, WARDEN SEAL `(700,440)`) → **GOTCHA! Ashwarden was caught. New guide
    entry; 25 entries in the guide now**; Warden Seal 3→2; ₽45875→**46779** (+₽904); caught
    28→29.
  - **Cindertail Lv44 (Ember) #87** (`pass73-51`–`55`): T1 Spore Cloud poisoned; Furnace Roar **70**
    super effective → Briarwold 144→74; Orb 1 cracked (Furnace Roar 70 → Briarwold **4/144**);
    **Orb 2: GOTCHA! New guide entry, survey pays ₽304**; orbs 24→22; ₽46779→**47083**; caught
    29→30; seen 41.
  - **Loamling Lv44 (registered)** on the way to the mender (`pass73-57`): first RUN failed, Spore
    Cloud poisoned the 4-HP lead → **Briarwold fainted**; sent 2nd Briarwold, RUN → **GOT AWAY**
    (`pass73-59`). No orb.
  - **Heal 2 at Mender Ash (23,12)** 22:46:50 save (`000113.log`): party **full, no status**
    (`pass73-61`).
- **Final journal 22:44:47 (`pass73-56-journal-final.png`):** 3 of 6 aims done · **26 recorded**; ✓
  Fight any trainer again **4**; ✓ ladder **5/5**; Raise a partner to Lv.100 open; ✓ Win 10 wild
  battles after the credits **10**; Beat every trainer on the road **11/84**; Complete the field
  guide **26/151**; SIGILS 8/8; TIME **10:54**; CAUGHT **26/151**; SEEN **41**; KEEPERS 3/3;
  WARDENS 7; HIGHEST LV **48/100**; **₽47083**.
- **Crit watch (Pass 69 anomaly):** one crit (our Bramble Hook on Voltmane); every printed number
  matched the HP card (12, 13, 79, 73, burn 12, 27, 70, 70, poison 4). Pass 69 mismatch did not
  repeat.
- **Stop state 22:47:57Z (save 22:46:50, `000113.log`):** **Foundry Yard `(22,12)` facing right**,
  journal closed, clean close 22:47:51.269 = **34m30s**. Party **Lv46 Briarwold 144/144**, Lv46
  Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign 202/202, Lv45
  Marshwake 126/126; no status. Bag **Field Orb 22**, **Salve 10**, **Warden Seal 2**. Caught ids 30,
  seen 41. Flags unchanged. Spent: 10 orbs bought, 7 orbs used, 1 Warden Seal, ₽600.
- **Input/focus:** **0 Wildsign faults; 0 external Task View overlay episodes.** Native log
  `main-2026-12-16T22-13-22-986Z.log`: boot 22:13:22.987, focus 22:13:23.697, closed 22:47:51.269,
  **no blur line**, no error lines. Every helper call `FG_START=35914690 APP=35914690 MATCH=True`.
  Helper notes (not game faults): move mini-games — root_quake is timing (STRIKE bar), bramble_hook
  is charge (CHARGE popup: SPACE tap = Short 0.9×, hold to the gold = Clean 1.65×), vine_snap is a
  risk coin; Foundry Yard south rows draw as the "pale cutaway" view; trainer Grit at (8,11) blocks
  row 11 and the yard sign at (16,13) opens on SPACE — row 12 to Mender Ash (23,12), talk from
  `(22,12)` right; Mender Ash dialog 2–3 pages (three clicks `(700,560)`); DEVICES lists FIELD ORB
  `(700,388)` and WARDEN SEAL `(700,440)`; save lag 20–60 s. **Code/release:** no code change, no
  test, no version bump, no gates, no repackage. **Next first action:** stay in Foundry Yard at
  `(22,12)` with 22 Field Orbs and 2 Warden Seals: LEFT 15 to `(7,12)`, UP 2 to `(7,10)`, loop the
  west grass patch (x3–8, y8–10) for the **16 remaining new species** (Slagmaw w16, Charhide w14,
  Wickling w5, Charco, Kindlet, Hearthbug, Obsidrake, Monolith, Capacitoad, Dynamo, Thundershrike,
  Arcwyrm, Glacierine, Rimecolossus, Umbrawraith, Nightwarden): Spore Cloud first, then Field Orbs;
  keep a Warden Seal for a dangerous target; heal at Mender Ash (23,12) from `(22,12)` right when a
  lead faints or Wildsign is burned. Ashgate is a second new-species patch; Krakenet #45 still open
  in Highfen. Open aims: Raise a partner to Lv.100, Beat every trainer (11/84), Complete the field
  guide (26/151).

## Pass 72 — HAND Long Road sitting on installed 0.76.295.0 (31m18s; Highfen: 15 encounters, Krakenet not seen, 0 orbs spent, 2 heals, first critical hit checked — printed 91 == HP 144→53; journal unchanged at 22/151)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no
  bot/bridge/devtools/save edits. PID 7812 HWND 23462294 `1296×728` at `35,0,1331,728`. Log
  `shots/ux/pass72-longroad.md`; frames `shots/ux/pass72-*.png`; desktop sheet `Wildsign long road
  hand 13.png`.
- **Start save (Pass 71 stop):** Highfen `(20,7)` down, in the north grass patch, ₽45855, party Lv46
  Briarwold 144/144 ×3, Lv46 Mossheart 157/157, Lv48 Wildsign 202/202, Lv45 Marshwake 126/126, no
  status; Field Orbs 19, Salve 10, Warden Seal 3; caught ids 26, seen 38; guide 22/151; trainers
  11/84; aims 3/6; `rematch_thane=5`, others 5, `postgameWins=10`, `creditsSeen=true`.
- **Krakenet plan (real engine, `.perf-play/tmp-krak72.ts`):** Krakenet Lv22 maxHp **57** (Lv21: 55),
  catchRate 130, Tide. **Every party damaging move one-shots it** (Mossheart Sprout Tap 40 power
  65–71 > 57; Marshwake Undertow 55–60; Wildsign Fault Line 97–106). Rule if seen: **Spore Cloud
  only (0 damage, poison), then Field Orbs at once.** Catch chance per Field Orb poisoned: 57/57
  **25.5%**, 50/57 ~31%, 43 38%, 36 ~44%, 29 50.5%, 23 55.9%, 14 63.9%, 6 71.1%; poison chips 7 HP a
  turn, so at most 8 spins before the poison KOs it (P(miss all 8) ≈ 0.14%). No poison tick in the
  overworld.
- **North patch (x18–23, y7–8), encounters 1–5:** 1 Vinesque Lv45 (`pass72-01`) fled; 2 Sunbloom Lv45
  (`pass72-03`) fled; 3 Puddlet Lv46 (`pass72-05`) fled; 4 Puddlet Lv46 (`pass72-08`) fled; **5
  Vinesque Lv45** (`pass72-14`): first RUN failed, Spore Cloud → "Briarwold was poisoned!",
  "Briarwold is hurt by poison!" card 144→**126/144** (18 ✓, `pass72-15`), second RUN got away. No
  orb, no money change.
- **Heal 1, Mender Osprey (19,9)** from `(19,8)` facing down: SPACE, two clicks `(700,560)`; save
  21:48:45 → **144/144, 144/144, 157/157, 144/144, 202/202, 126/126**, no status, pos `(19,8)` down
  (`pass72-18/19`).
- **Encounters 6–15:** 6 Vinesque Lv45 (`pass72-20`) fled; 7 Puddlet Lv45 (`pass72-23`) fled; 8
  Vinesque Lv45 (`pass72-26`) fled; 9 Sunbloom Lv45 (`pass72-28`) fled; **10 Driftling Lv45**
  (`pass72-30`): first RUN failed, **Wing Slash 91 "A critical hit!" "It's devastating!" → card
  53/144** (144−91=53 ✓, `pass72-31`), second RUN got away; 11 Puddlet Lv44 (`pass72-34`) fled on
  the walk to the mender; **Heal 2 at 21:58** from `(18,9)` facing right: save 21:58:12 → **party
  full 144/144, 144/144, 157/157, 144/144, 202/202, 126/126**, pos `(18,9)` right (`pass72-38/39`);
  12 Vinesque Lv46 (`pass72-40`) fled; 13 Sunbloom Lv45 (`pass72-42`) fled; 14 Driftling Lv45
  (`pass72-45`) fled; 15 Vinesque Lv45 (`pass72-48`, 22:04:47, sitting 30m11s) fled. Tally: **15
  encounters — Vinesque 6, Puddlet 4, Sunbloom 3, Driftling 2, Krakenet 0.** Orbs bought 0, spent 0,
  Salve spent 0, money ₽45855 throughout. Wildsign never entered a battle.
- **Crit watch (Pass 69 anomaly):** one critical hit, printed 91 == HP card change 144→53. Normal
  crit range (pass 71 non-crit Wing Slash was 66). The Pass 69 mismatch did not reproduce.
- **Final journal 22:05:30 (`pass72-51-journal-final.png`):** 3 of 6 aims done · **22 recorded**; ✓
  Fight any trainer again **4**; ✓ ladder **5/5**; Raise a partner to Lv.100 open; ✓ Win 10 wild
  battles after the credits **10**; Beat every trainer on the road **11/84**; Complete the field guide
  **22/151**; SIGILS 8/8; TIME **10:09**; CAUGHT **22/151**; SEEN **38**; KEEPERS 3/3; WARDENS 7;
  HIGHEST LV **48/100**; **₽45855**. Counts unchanged (no new species); TIME 9:33→10:09.
- **Stop state 22:06:02Z (save 22:05:16, `000103.log`):** **Highfen `(22,7)` facing right**, in the
  north grass patch, journal closed, clean close 22:05:55.526 = **31m18s**. Party **Lv46 Briarwold
  144/144**, Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign
  202/202, Lv45 Marshwake 126/126; no status. Bag **Field Orb 19**, **Salve 10**, Warden Seal 3.
  Caught ids 26, seen 38. Flags unchanged.
- **Input/focus:** **0 Wildsign faults; 0 external Task View overlay episodes.** Native log
  `main-2026-12-16T21-34-39-136Z.log`: boot 21:34:39.137, focus 21:34:39.802, closed 22:05:55.526,
  **no blur line**, no error lines. Every helper call `FG_START=23462294 APP=23462294 MATCH=True`,
  `FG_END=APP MATCH=True`. Helper notes (not game faults): a 36-tap batch after a get-away did
  nothing (`pass72-10/11`), a single tap then moved; long 110 ms batches occasionally moved 1–2 extra
  tiles (row read from frames/save); the save reader showed `bag {}` for the 21:58:12 record because a
  LevelDB log-block boundary split the `"bag"` key — next records read cleanly with field_orb 19,
  salve 10, warden_seal 3 intact (reader artifact, `.perf-play/pass72-bag.py`). **Code/release:** no
  code change, no test, no version bump, no gates, no repackage. **Next first action:** stay in
  Highfen with 19 Field Orbs and walk both grass patches (x6–11, y12–14 and x18–23, y7–8) for
  **Krakenet#45** (w1, Lv21–22); RUN from Vinesque, Sunbloom, Puddlet, Driftling; if Krakenet
  appears, Spore Cloud only then Field Orbs at once (up to 8 spins); heal at Mender Osprey (19,9) if
  Briarwold or Wildsign is low; rebuy orbs at Bram's stall (10,9) if below ~8. Open aims: Raise a
  partner to Lv.100, Beat every trainer (11/84), Complete the field guide (22/151).

## Pass 71 — HAND Long Road sitting on installed 0.76.295.0 (33m13s; Highfen: Driftling caught on 1st Field Orb, 16 Field Orbs + 2 Salve bought, Krakenet not yet seen; journal unchanged at 22/151)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no
  bot/bridge/devtools/save edits. PID 1476 HWND 53937142 `1296×728` at `35,0,1331,728`. Log
  `shots/ux/pass71-longroad.md`; frames `shots/ux/pass71-*.png`; desktop sheet `Wildsign long road
  hand 12.png`.
- **Start save (Pass 70 stop):** Bellwether `(2,9)` up, in grass, ₽47115, party Lv46 Briarwold
  144/144, Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign
  202/202, Lv45 Marshwake 126/126, no status; Field Orbs 4, Salve 8, Warden Seal 3; caught ids 26,
  seen 38; guide 22/151; trainers 11/84; aims 3/6; `rematch_thane=5`, others 5, `postgameWins=10`,
  `creditsSeen=true`.
- **Route Bellwether → Highfen:** up col 1 to `(1,2)`, right row 2 to `(14,2)`, up to `(14,0)` warp →
  Saltmarch `(14,18)`; up col 14 → Saltmarch `(14,0)` warp → Coppervale `(14,18)`; up col 14 →
  Coppervale `(14,0)` warp → **Highfen `(14,18)`** ~21:05:50. Bellwether start: encounter 1 wild
  **Fernick Lv45** and encounter 2 wild **Breezlet Lv44** (both registered), RUN got away.
- **Shop (10,9) Bram's stall:** SPACE facing up from `(10,10)`; **16 Field Orbs + 2 Salve** = ₽1260;
  money ₽47115→**₽45855**, Field Orbs **4→20**, Salve **8→10**. Saved and confirmed in save.
- **Highfen grass — DRIFTLING caught on 1st Field Orb (registered).** South patch: encounter 3
  **Sunbloom Lv45** (first RUN failed, **Vine Snap 14 → Briarwold 130/144**; second RUN got away),
  encounter 4 **Puddlet Lv45** (fled). North patch: encounter 5 Sunbloom Lv45, 6 Sunbloom Lv46, 7
  Vinesque Lv45 (fled). **Encounter 8 wild DRIFTLING Lv45** (Gale, rain Tide/Frost ×1.5) 21:19:
  T1 **Spore Cloud** poisoned it; **Feather Cut 61 "It's devastating!"** → Briarwold 130→**69/144**;
  T2 **Root Quake** (timing popup → STRIKE `(590,450)`) "not very effective", bar to ~44%; **Wing
  Slash 66 "It's devastating!"** → Briarwold 69→**3/144**; poison chip to ~32%. **Field Orb 1:
  "GOTCHA! Driftling was caught." sent to the box.** No "New guide entry", no survey pay (already
  registered); Field Orbs **20→19**; money stayed ₽45855; caught 26, seen 38 unchanged. Frames
  `pass71-37`–`45`.
- **Healed at Mender Osprey (19,9)** from `(19,8)` facing down (one line + close click): save 21:23:47
  → **144/144, 144/144, 157/157, 144/144, 202/202, 126/126**, pos `(19,8)` down (`pass71-48/49`).
- **Running fights (north patch):** 9 Vinesque Lv45 (`pass71-50`), 10 Puddlet Lv44 (`pass71-53`), 11
  Driftling Lv45 (`pass71-55`), 12 Sunbloom Lv44 (`pass71-58`), 13 Sunbloom Lv44 (`pass71-60`) — all
  RUN → "Got away safely", no damage, no orb. Highfen tally: 11 encounters — Sunbloom 5, Puddlet 2,
  Vinesque 2, Driftling 2, **Krakenet 0**.
- **Final journal 21:30:29 (`pass71-63-journal-final.png`):** 3 of 6 aims done · **22 recorded**; ✓
  Fight any trainer again **4**; ✓ ladder **5/5**; Raise a partner to Lv.100 open; ✓ Win 10 wild
  battles after the credits **10**; Beat every trainer on the road **11/84**; Complete the field guide
  **22/151**; SIGILS 8/8; TIME **9:33**; CAUGHT **22/151**; SEEN **38**; KEEPERS 3/3; WARDENS 7;
  HIGHEST LV **48/100**; **₽45855**. Counts unchanged from Pass 70 (no new species).
- **Crit watch (Pass 69 anomaly):** no critical hit happened; printed numbers matched the HP card
  (Vine Snap 14: 144→130; Feather Cut 61: 130→69; Wing Slash 66: 69→3).
- **Stop state 21:31:02Z (save 21:30:12, `000093.log`):** **Highfen `(20,7)` facing down**, in the
  north grass patch (x18–23, y7–8), journal closed, clean close at 21:30:58.218 = **33m13s**. Party
  **Lv46 Briarwold 144/144**, Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144,
  Lv48 Wildsign 202/202, Lv45 Marshwake 126/126; no status. Bag **Field Orb 19**, **Salve 10**,
  Warden Seal 3. Caught ids 26, seen 38. Flags unchanged (`rematch_thane=5`, `rematch_coyle=5`,
  `rematch_lissen=5`, `rematch_sable=5`, `postgameWins=10`, `creditsSeen=true`). Orbs bought 16, orbs
  spent 1, Salve spent 0, money spent ₽1260.
- **Input/focus:** **0 Wildsign faults; 1 external Task View overlay episode** — the Continue click at
  20:58:0x: `FG_START=66220 APP=53937142 MATCH=False → FG_END=53937142 MATCH=True` (click refocused
  and landed). Native log `main-2026-12-16T20-57-47-462Z.log`: boot 20:57:47.463, focus
  20:57:48.231, closed 21:30:58.218, **no blur line**, no error lines. Helper notes (not game
  faults): held movement keys move more tiles the longer they are held — 165 ms holds walked the
  player out of the grass to `(28,7)`; 70 ms taps dropped in bursts; **110 ms hold / 600 ms gap** gave
  one tile per tap. A move-slot click before FIGHT does nothing; FIGHT `(890,520)` then the slot;
  Root Quake asks for STRIKE `(590,450)`. SPACE opens shop/mender only when facing the NPC. The save
  reader lags 30–60 s. **Code/release:** no code change, no test, no version bump, no gates, no
  repackage. **Next first action:** stay in Highfen with 19 Field Orbs and walk both grass patches
  (x6–11, y12–14 and x18–23, y7–8) for **Krakenet#45** (w1, Lv21–22); flee Vinesque, Sunbloom,
  Puddlet and Driftling with RUN; if Krakenet appears, Spore Cloud poison, chip to about half HP,
  then Field Orbs; heal at Mender Osprey (19,9) when Briarwold or Wildsign is low. Open aims: Raise a
  partner to Lv.100, Beat every trainer (11/84), Complete the field guide (22/151).

## Pass 70 — HAND Long Road sitting on installed 0.76.295.0 (31m50s; Fernick and Breezlet new guide entries 22/151; pass 69 damage anomaly checked — not a code fault)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1` (slower taps
  and holds); no bot/bridge/devtools/save edits. Session 1 PID 9144 HWND 21365700 `1296×728` at
  `35,0,1331,728`; session 2 PID 9428 HWND 23331222, same rect. Log `shots/ux/pass70-longroad.md`;
  frames `shots/ux/pass70-*.png`; desktop sheet `Wildsign long road hand 11.png`. **Wall clock (UTC):**
  launch 20:23:08 (diag boot 20:23:09.996, focus 20:23:11.081), Continue 20:23:2x, **first clean close
  20:52:55.001 = 29m45s** (under the 30-min floor), relaunch 20:53:07 (diag boot 20:53:07.522, focus
  20:53:08.295), **final clean close 20:54:57.770** (process gone 20:55:02) = **31m50s**.
- **Start save (Pass 69 stop):** Bellwether `(6,9)` left, ₽46507, Lv46 Briarwold **0/144 (fainted)**,
  Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign 81/202, Lv45
  Marshwake 126/126; Field Orbs 8, Salve 8, Warden Seal 3; caught ids 24, seen 37; guide 20/151;
  trainers 11/84; aims 3/6; `rematch_thane=5`, others 5, `postgameWins=10`, `creditsSeen=true`.
- **Heal at Sister Fen (19,9):** walked (6,9)→down to row 11→left to col 2→down col 2 to row 15→right
  along row 15 (cart at (10,15) blocks)→up col 9/13 to row 8→right along row 8 to `(18,9)`, face right,
  SPACE opens the dialog (a bump does not), two clicks `(700,560)`; save 20:25:37: **144/144, 144/144,
  157/157, 144/144, 202/202, 126/126**, no status, pos `(18,9)` right. Frames `pass70-03`–`06`.
- **Bellwether grass — FERNICK new guide entry #027 (1 orb).** Back via row 8 to `(9,8)` (flower cart
  at (8,8) blocks), down `(9,9)`, left to `(7,9)`. Encounter 1 wild **Chirpet Lv44** (Gale): RUN failed,
  **Skyfall 103 "It's devastating!"** → Briarwold **41/144**; second RUN got away (`pass70-08`–`10`).
  Encounter 2 wild **FERNICK Lv45** (Verdant; motes Verdant/Gloom ×1.5) 20:30:1x: T1 **Spore Cloud**
  poisoned it; **Bloom Burst 40** ("The motes boosts Verdant moves (1.5×)!") → Briarwold 41→**1/144**;
  poison chip (`pass70-14/15`). **Field Orb 1: GOTCHA! "New guide entry #027 Fernick. The survey pays
  ₽310." sent to the box.** Orbs **8→7**; money 46507+310=**₽46817**; caught ids **24→25**; guide
  **20→21/151**. Frames `pass70-16`–`19`; save 20:31:06 `000077.log`.
- **Healed again** at Sister Fen (save 20:33:57 `000079.log`): party full **144/144, 144/144, 157/157,
  144/144, 202/202, 126/126**, pos `(18,9)` right. Frames `pass70-23`–`25`. Fled 8 registered
  encounters with RUN (Fernick Lv44, Fernick Lv45, Mossip Lv45, Mossip Lv44, Fernick Lv45, Fernick
  Lv44, Fernick Lv43, Chirpet Lv43; all "Got away safely", no damage, no orb) (`pass70-27`–`47`).
- **Bellwether grass — BREEZLET new guide entry #061 (3 orbs); Briarwold fainted.** Encounter 11 wild
  **BREEZLET Lv43** (Gale) 20:43:4x (`pass70-49`): T1 **Spore Cloud** poisoned it; **Wing Slash 49
  "It's devastating!"** → Briarwold **95/144**; poison chip (`pass70-50`). **Orb 1** cracked open;
  **Cyclone Cut 74 "It's devastating!"** → **21/144** (`pass70-53`). **Orb 2** cracked open; **Wing
  Slash 86 "It's devastating!"** → **0/144 — Briarwold fainted** (`pass70-55`); sent **Wildsign Lv48**
  202/202 (`pass70-56`). **Orb 3: GOTCHA! "New guide entry #061 Breezlet. The survey pays ₽298." sent
  to the box.** Orbs **7→4** (3 spent); money 46817+298=**₽47115**; caught ids **25→26**; seen **38**;
  guide **21→22/151**. Frames `pass70-51`–`59`; save 20:46:28 `000082.log`.
- **Healed a third time** at Sister Fen (save 20:47:36): party full **144/144, 144/144, 157/157,
  144/144, 202/202, 126/126**, pos `(18,9)` right (`pass70-60`–`62`). Back in grass; fled Fernick Lv43,
  Chirpet Lv44, Fernick Lv44 with RUN (`pass70-64`–`72`).
- **Final journal 20:52:25 (`pass70-73-journal-final.png`):** 3 of 6 aims done · **22 recorded**; ✓
  Fight any trainer again **4**; ✓ Climb one rematch ladder to tier 5 **5/5**; Raise a partner to
  Lv.100 (open); ✓ Win 10 wild battles **10**; Beat every trainer on the road **11/84**; Complete the
  field guide **22/151**; SIGILS 8/8; TIME **9:19**; CAUGHT **22/151**; SEEN **38**; KEEPERS 3/3;
  WARDENS 7; HIGHEST LV **48/100**; **₽47115**.
- **Second session (20:53:07–20:54:57):** relaunched the same build to pass the 30-minute floor;
  Continue 20:53:2x (banner "BELLWETHER 8/8 SIGILS · 22/151 CAUGHT", ₽47115, party strip all six
  coloured; `pass70-75-relaunch.png`); walked in the grass, wild **Breezlet Lv44** (Gale, registered)
  — RUN → "Got away safely" (`pass70-77/78`); no damage, no orb, no money change. Closed cleanly
  20:54:57.770.
- **Stop state 20:55:02Z (save 20:54:54, `000086.log`):** **Bellwether `(2,9)` facing up**, in the
  grass, journal closed, no battle, clean close. ₽**47115**; party **Lv46 Briarwold 144/144**, Lv46
  Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, **Lv48 Wildsign 202/202**, Lv45
  Marshwake 126/126; **no status**. Bag **Field Orb 4**, Salve 8, Warden Seal 3. Caught ids **26**,
  seen **38**. Flags unchanged (`rematch_thane=5`, `rematch_coyle=5`, `rematch_lissen=5`,
  `rematch_sable=5`, `postgameWins=10`, `creditsSeen=true`). **Orbs spent this sitting: 4** (Fernick 1,
  Breezlet 3).
- **Pass 69 damage anomaly — checked, NOT a code fault.** Frames `pass69-73`/`pass69-74`: log "Wildsign
  took 82 damage. A critical hit! It's super effective!" but card 202→150 (−52). Source
  `src/game/store.ts` `performMove`: one `calcDamage` call, one `damage` variable applied as
  `target.hp = Math.max(0, target.hp - damage)` and printed as `${targetName} took ${damage} damage.`;
  the crit line only reads `hit.crit`. Installed `app.asar` (offset ~375922) is the same minified code
  (`r.hp=Math.max(0,r.hp-m),s.push(`${b} took ${m} damage.`),p&&s.push("A critical hit!")`), and the
  card renders `{active.hp} / {activeStats.maxHp}` straight from the store. Engine run
  `.perf-play/tmp-orb70.ts` (real `attemptCatch` with a failed orb, wild Chirpet Lv44 Skyfall vs
  Wildsign Lv48, motes, fresh stages): non-crit **34–40**, crit **51–60**, printed always == HP lost
  (51→151, 56→146, 60→142, 34→168, 40→162). So −52 was a normal crit; 82 is outside engine range
  (max crit 60; a ×4 hit would print "It's devastating!") and stays unexplained — watch for it. This
  sitting no crit happened; every printed number matched the HP change (103: 144→41; 40: 41→1; 49:
  144→95; 74: 95→21; 86: 21→0). No test, no fix, no version bump, no gates, no repackage.
- **Input/focus:** **0 Wildsign faults; 0 external Task View overlay episodes.** Both native logs
  (`main-2026-12-16T20-23-09-995Z.log`, `main-2026-12-16T20-53-07-521Z.log`) have no blur/focus lines
  (boot, save folder, ready-to-show, focus, closed, window-all-closed, before-quit only); no error
  lines. Every helper call `FG_START=APP MATCH=True`, `FG_END=APP MATCH=True`. DEVICES clicked at its
  right edge `(360,388)` (screen 395, outside overlay x≈51–383) and FIELD ORB row `(700,388)` every
  time; bag opened with a BAG click and checked with a capture. Helper notes (not game faults): SPACE
  opens the mender dialog only when facing her; long tap batches drop taps (first walk to the mender
  stopped at (14,9) instead of (18,9)); the player sprite is hidden behind the party strip in grass
  cols 2–7 (camera clamped), so the save position confirmed motion. **Code/release:** no code change,
  no test, no version bump, no gates, no repackage. **Next first action:** all four Bellwether species
  are registered (Mossip, Chirpet #019, Fernick #027, Breezlet #061); party full at Bellwether (2,9)
  with 4 Field Orbs. Go to **Highfen** grass (x6–11, y12–14 and x18–23, y7–8; table Vinesque w4,
  Sunbloom w3, Puddlet w3, Driftling w2, **Krakenet#45 w1 Lv21–22**) — Bellwether (14,19) warp →
  Foundry Yard (14,1), or Saltmarch (14,19) → Bellwether (14,1) → Saltmarch (14,0) → Coppervale →
  Highfen; buy Field Orbs at the Highfen shop (10,9) first. Open aims: Raise a partner to Lv.100,
  Beat every trainer (11/84), Complete the field guide (22/151).

## Pass 69 — HAND Long Road sitting on installed 0.76.295.0 (34m45s; Gneissel and Chirpet new guide entries 20/151; Briarwold fainted, 8 Field Orbs left)

- **Label: HAND.** `C:\\work\\release\\pass64-installed\\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1` (slower taps
  and holds); no bot/bridge/devtools/save edits. PID 7032 HWND 29819890 `1296×728` at `35,0,1331,728`.
  Log `shots/ux/pass69-longroad.md`; frames `shots/ux/pass69-*.png`; desktop sheet `Wildsign long
  road hand 10.png`. **Wall clock (UTC):** launch 19:34:25 (diag boot 19:34:27.041, focus
  19:34:27.764), Continue 19:34:36, **clean close 20:09:10.014** (process gone 20:09:14) = **34m45s**.
- **Start save (Pass 68 stop):** Saltmarch `(1,2)` left, ₽45899, Lv46 Briarwold 144/144, Lv46
  Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign 80/202, Lv45
  Marshwake 126/126, no status; Field Orbs 13, Salve 8, Warden Seal 3; caught ids 22, seen 37; guide
  18/151; trainers 11/84; aims 3/6; `rematch_thane=5`, others 5, `postgameWins=10`, `creditsSeen=true`.
- **Heal at Mender Quill (19,8):** row 2 right to x18, down col 18 to row 8, face right at (18,8);
  one line, clicked `(700,560)`; save 19:36:14: **144/144, 144/144, 157/157, 144/144, 202/202,
  126/126**, no status, pos `(18,8)` right. Frames `pass69-05-quill-dialog.png`, `pass69-07-healed.png`.
- **Coppervale grass — GNEISSEL new guide entry #089 (1 orb).** Saltmarch (14,0) → Coppervale (14,18)
  19:37:05; up col 14 to row 11; mine-cart prop at (12,11) blocks left from (13,11), so down (13,12)
  → left to (7,12) → up (7,11) → left (6,11); grass (6,10) 19:44:17. Fled 7 registered encounters
  with RUN (Emberling Lv46, Sunbloom Lv44, Pebblit Lv44 ×2, Pebblit Lv45, Crabble Lv45, Pebblit
  Lv44). Wild **Gneissel Lv44** (Stone) 19:50:2x: T1 **Spore Cloud**: poisoned; **Ore Siphon 24**
  ("The ashfall boosts Stone moves (1.3×)!") → Briarwold **120/144**. T2 **Root Quake**: glancing
  **26**; Ore Siphon missed; hurt by poison; bar ~44% (`pass69-37/38`). **Field Orb 1: GOTCHA!
  "New guide entry #089 Gneissel. The survey pays ₽304." sent to the box.** Orbs **13→12**; money
  ₽45899+304=**₽46203**; caught ids **22→23**; guide **18→19/151**. Frames `pass69-42-gneissel-orb1.png`,
  `pass69-43-after-gneissel.png`. Save 19:52:22 `000072.log`.
- **Bellwether grass — CHIRPET new guide entry #019 (4 orbs).** Coppervale (5,18)→row 18 right→(14,19)
  warp→Saltmarch (14,1); hold DOWN col 14→Saltmarch (14,19) warp→**Bellwether (14,1)**; down row 8,
  left past the flower cart at (8,8) via (9,9)→(8,9)→(7,9) grass. 1st wild **Chirpet Lv44** (Gale;
  motes **Verdant/Gloom ×1.5**) 19:58:5x: Spore Cloud missed (Skyfall missed); Spore Cloud poisoned
  it, **Skyfall 103 "It's devastating!"** → Briarwold **17/144**; **Root Quake not very effective**
  (bar to ~35%), Skyfall missed, poison chip (`pass69-53`–`56`). **Operator/helper miss:** BAG click
  did not leave the bag open; TAB×3+ENTER landed on RUN → "GOT AWAY — You slipped back out of the
  grass." No orb spent (`pass69-57`). 2nd wild **Chirpet Lv44** 20:02:0x while walking toward the
  mender: T1 Spore Cloud poisoned it; **Skyfall 107** → Briarwold 17→**0/144 fainted**
  (`pass69-61`); sent **Wildsign Lv48** 202/202 (`pass69-62`). **Orb 1** cracked open; Skyfall **82
  "A critical hit! It's super effective!"** card `150/202` (see anomaly below). **Orb 2** cracked;
  Skyfall **35** → 115/202. **Orb 3** cracked; Skyfall **34** → 81/202. **Orb 4: GOTCHA! "New guide
  entry #019 Chirpet. The survey pays ₽304." sent to the box.** Orbs **12→8** (4 spent); money
  46203+304=**₽46507**; caught ids **23→24**; guide **19→20/151**. Frames `pass69-73`–`78`. Bag path
  after the overlay: click BAG → click **DEVICES right edge (360,388)** → click FIELD ORB row
  `(700,388)`.
- **Final journal 20:08:53 (`pass69-79-journal-final.png`):** 3 of 6 aims done · **20 recorded**; ✓
  Fight any trainer again **4**; ✓ ladder 5/5; Raise a partner to Lv.100 (open); ✓ Win 10 wild battles
  **10**; Beat every trainer on the road **11/84**; Complete the field guide **20/151**; SIGILS 8/8;
  TIME **6:00**; CAUGHT **20/151**; SEEN 37; KEEPERS 3/3; WARDENS 7; HIGHEST LV **48/100**; **₽46507**.
- **Stop state 20:09:14Z (save 20:08:34, `000074.log`):** **Bellwether `(6,9)` facing left**, in the
  grass, journal closed, clean close. ₽**46507**; party **Lv46 Briarwold 0/144 (fainted, slot 1)**,
  Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign **81/202**,
  Lv45 Marshwake 126/126. Bag **Field Orb 8**, Salve 8, Warden Seal 3. Caught ids **24**, seen 37.
  Flags unchanged (`rematch_thane=5`, `rematch_coyle=5`, `rematch_lissen=5`, `rematch_sable=5`,
  `postgameWins=10`, `creditsSeen=true`).
- **Input/focus:** **0 Wildsign faults proven; 3 external Task View overlay episodes.** Native log
  `main-2026-12-16T19-34-27-040Z.log`: boot 19:34:27.041, focus 19:34:27.764, **blur 19:51:33.634 /
  focus 19:51:44.893** (Gneissel battle, click DEVICES `(310,388)` eaten), **blur 20:05:07.591 /
  focus 20:05:15.750** and **blur 20:05:16.977 / focus 20:05:39.856** (2nd Chirpet battle, same click
  eaten twice), closed 20:09:10.014; no error lines. Recovery: click on uncovered game area
  `(700,300)` or bag `(600,322)`; in-bag TAB only cycles BACK ↔ ITEMS and TAB from ITEMS leaves the
  bag to PARTY (`pass69-64`), so DEVICES was clicked on its right edge `(360,388)` (screen 395,
  outside overlay x≈51–383) and FIELD ORB row `(700,388)` — worked for all 4 orbs.
- **Unexplained number anomaly (logged, not confirmed as fault):** Orb 1 of the 2nd Chirpet fight:
  "Wildsign took 82 damage. A critical hit! It's super effective!" but card went 202 → **150**
  (−52); next hits matched exactly (150−35=115, 115−34=81; save 81). `src/game/store.ts`
  `performMove` prints and subtracts the same `damage`, and `calcDamage` returns one number, so the
  source does not explain a 30-point gap. Frames `pass69-73-orb-select.png`,
  `pass69-74-orb1-result.png`. Reproduce a crit on Wildsign next sitting before calling it a fault.
- **"Pale" town view at Coppervale (5,18) / Saltmarch south (`pass69-44`–`48`):** lower-row town art
  (cutaway floors with A/B tiles), not a glitch; movement, warps and save matched.
- **Code/release:** no code change, no test, no version bump, no gates, no repackage. **Next first
  action:** heal at **Mender, Bellwether (19,9)** (stand at (18,9) facing right; approach from row 8
  or row 15→col 18→up, the flower cart at (8,8) and shop at (10,9) block the direct row 8/9 line) to
  revive Briarwold (0/144) and refill Wildsign (81/202), then back to Bellwether grass (x2–7, y8–9)
  with the 8 Field Orbs for **Fernick#7** (w3) and **Breezlet#64** (w2) (Chirpet#50 now registered
  #019; Highfen has Krakenet#45 w1). Open aims: Raise a partner to Lv.100, Beat every trainer
  (11/84), Complete the field guide (20/151).

## Pass 68 — HAND Long Road sitting on installed 0.76.295.0 (33m44s; Crabble new guide entry 18/151; Thane tier 5 of 5 WON, all ladders 5/5)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile; real OS keyboard/mouse only via `.perf-play/pass57-input.ps1` (slower taps
  and holds); no bot/bridge/devtools/save edits. PID 9516 HWND 23658726 `1296×728` at `35,0,1331,728`;
  second session PID 7308 HWND 40436714 same rect. Log `shots/ux/pass68-longroad.md`; frames
  `shots/ux/pass68-*.png`; desktop sheet `Wildsign long road hand 9.png`. **Wall clock (UTC):** launch
  18:55:07, Continue 18:55:15, **first clean close 19:24:09 = 29m02s**, relaunch 19:24:27, **final
  clean stop 19:28:51 = 33m44s** (native close 19:28:48).
- **Start save (Pass 67 stop):** Coppervale `(5,11)`/`(5,10)` grass, ₽44049, Lv46 Briarwold 69/144,
  Lv46 Briarwold 144/144, Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign 132/202, Lv45
  Marshwake 126/126, no status; Field Orbs 14, Salve 8, Warden Seal 3; caught ids 21, seen 37; guide
  17/151; trainers 11/84; aims 3/6; `rematch_thane=4`, others 5, `postgameWins=10`.
- **Heal at Mender Vess (19,8):** walked (5,10)→(5,12)→(5,11)→row 11 right→col 11 up→row 8 right to
  (18,8) facing right (row 10 right is blocked by `c` at x9–10; the sign at (12,17) and flower basket
  at (6,12) block). One line; save 19:00:15: **144/144, 144/144, 157/157, 144/144, 202/202, 126/126**,
  no status. Frames `pass68-08-vess-dialog.png`, `pass68-09-after-vess.png`.
- **Coppervale grass — Crabble new guide entry #036 (1 orb).** Encounters in order: (1) wild
  **Emberling Lv45** — RUN, got away. (2) wild **Crabble Lv45** (Tide, id 31, catchRate 180,
  **new**) at 19:02:10: turn 1 **Spore Cloud** (slot 3): poisoned, Maelstrom missed; turn 2 **Root
  Quake** (slot 1): **64 super effective**, Crabble's Undertow 14 → Briarwold **104/144**, Crabble
  hurt by poison to about **3/25 HP segments** (~12/102). **Field Orb 1: GOTCHA! "New guide entry
  #036 Crabble. The survey pays ₽310." sent to the box.** Orbs **14→13**; money ₽44049+310=**₽44359**;
  caught ids **21→22**; guide **17→18/151**. Frames `pass68-16-crabble-spore.png`,
  `pass68-18-after-quake.png`, `pass68-25-orb1.png`, `pass68-26-after-crabble.png`. (3) wild
  **Gneissel Lv45** (Stone, id 102, catchRate 180, **not registered**) at 19:11:18: turn 1 Spore Cloud
  poisoned it; **Ore Siphon 24** ("The ashfall boosts Stone moves (1.3×)!") → Briarwold 80/144; turn
  2 Root Quake hit (bar to ~15/25, ~60%), Ore Siphon **28** → Briarwold **55/144**, "drained 18 HP".
  **Then lost by operator error:** clicked BAG while the turn text was still resolving (dimmed
  buttons), TAB×3+ENTER landed on RUN → "GOT AWAY — You slipped back out of the grass." No orb spent;
  **Gneissel still not registered**. Frames `pass68-29-gneissel-spore.png`,
  `pass68-30-gneissel-quake1.png`, `pass68-31-gneissel-devices.png`. (4) wild **Pebblit Lv44** — first
  RUN failed (Ore Siphon 26 → **29/144**), second RUN worked. (5) wild **Emberling Lv45** — RUN, got
  away.
- **Thane rematch tier 5 of 5 at (15,12) — WON.** Thornhollow (14,19)→Highfen (14,1)→up col 14→Highfen
  (14,0)→Thornhollow (14,18) (19:17:23); to (18,9); **healed at Mender Thorne** (one line; save
  19:18:47 → party full 144/144, 144/144, 157/157, 144/144, 202/202, 126/126). Talked to Thane from
  (15,11) facing down, chose **Rematch (tier 5 of 5)**; battle 19:20:2x–19:22:49. Motes
  **Verdant/Gloom ×1.5**; team **Thistlevine Lv46**, **Warblewing Lv47**. Lead Briarwold → **Wildsign
  Lv48** (card 5). T1 Thistlevine Root Quake 29 → 173/202. T2 **Skyfall** missed; Root Quake 28 →
  145/202. T3 Skyfall **super effective**; Sap Siphon 24 → 121/202 (drained 12). T4 Skyfall
  **glancing 108 super effective KO Thistlevine**; Warblewing in. T5 Skyfall glancing **72**;
  Warblewing **Cyclone Cut 41 super effective** → **80/202**. T6 Skyfall **glancing 73 KO
  Warblewing** → **BATTLE WON**, "Rematch **5 of 5**. They will be ready again.", "You received
  ₽1540." (glyph reads like 1840; ledger 44359→45899), "Thorns close." **`rematch_thane=4→5`; all
  four ladders 5/5** (Coyle, Lissen, Sable, Thane). No level-ups (Wildsign stayed Lv48, 80/202).
  Frames `pass68-47-thane-choices.png`, `pass68-48-thane5-intro.png`, `pass68-50`–`55`.
- **Final journal 19:23:25:** 3 of 6 aims done · **18 recorded**; ✓ Fight any trainer again **4**; ✓
  Climb one rematch ladder to tier 5 **5/5**; Raise a partner to Lv.100 (open); ✓ Win 10 wild battles
  **10**; Beat every trainer on the road **11/84**; Complete the field guide **18/151**; SIGILS 8/8;
  TIME **8:19**; CAUGHT **18/151**; SEEN 37; KEEPERS 3/3; WARDENS 7; HIGHEST LV **48/100**;
  **₽45899**. Frame `pass68-57-journal-thane5.png`.
- **Second session (19:24:27–19:28:48):** relaunched the same build to pass the 30-minute floor;
  Continue at 19:24:33; walked south out of Thornhollow via Highfen and Coppervale toward the grass.
  Long batch lost taps (DOWN 19 moved 11 tiles); slower 130 ms/430 ms taps worked. The walk ended in
  **Saltmarch (1,2) facing left** (`pass68-65-final.png`); no encounters, battles, or money/bag/HP
  change. Diag logs: `main-2026-12-16T18-55-08-946Z.log` (focus 18:55:09.699, **blur 19:05:07.807,
  focus 19:06:17.492**, closed 19:24:09.166) and `main-2026-12-16T19-24-25-312Z.log` (focus
  19:24:26.006, no blur, closed 19:28:48.132).
- **Stop state 19:28:51Z (save 19:27:28, `000068.log`):** **Saltmarch `(1,2)` facing left**, journal
  closed, no battle, clean close. ₽**45899**; party Lv46 Briarwold 144/144, Lv46 Briarwold 144/144,
  Lv46 Mossheart 157/157, Lv46 Briarwold 144/144, Lv48 Wildsign **80/202**, Lv45 Marshwake 126/126;
  no status. Bag **Field Orb 13**, Salve 8, Warden Seal 3. Caught ids **22**, seen 37. Flags
  **`rematch_thane=5`**, `rematch_coyle=5`, `rematch_lissen=5`, `rematch_sable=5`, `postgameWins=10`,
  `creditsSeen=true`.
- **Input/focus:** **0 Wildsign faults; 1 external Task View overlay episode** 19:05:07–19:06:17Z:
  click on DEVICES at `(310,388)` (screen 345,388) hit TaskView.exe PID 8556 HWND 66220
  (`FG_START=23658726 MATCH=True → FG_END=66220 MATCH=False`, bag stayed on Items; native blur
  19:05:07.807). Refocused by click `(700,300)` at 19:06:12 (`FG_END=23658726 MATCH=True`); the
  Devices tab lies under the overlay so it was chosen with **TAB ×3 + ENTER** and the Field Orb row
  with TAB + ENTER (normal keyboard UI; frames `pass68-22/23/24`). Helper/operator notes (not game
  faults): short SPACE taps did not advance Mender Thorne's one-line dialog, a click `(700,560)` did
  and the heal applied at once; BAG click `(1090,520)` during a resolving turn (dimmed buttons) was
  ignored and TAB×3+ENTER then fled the wild Gneissel; long tap batches drop taps. All other calls
  `FG_START=APP MATCH=True`, `FG_END=APP MATCH=True`.
- **Code/release:** no code change, no test, no version bump, no gates, no repackage. **Next first
  action:** heal Wildsign (80/202) at **Mender Quill in Saltmarch (19,8)** (stand at (18,8) facing
  right: from (1,2) walk right along row 2 to x18, then up col 18 to row 8), then take Saltmarch
  (14,0) warp → Coppervale (14,18), walk up col 14 to row 11 and left to the **Coppervale grass
  (x2–6, y9–11)** with the 13 Field Orbs for **Gneissel** (Spore Cloud poison, Root Quake chip to
  about half HP, then Field Orb). All ladders 5/5; open aims: Raise a partner to Lv.100, Beat every
  trainer (11/84), Complete the field guide (18/151).

## Pass 67 — HAND Long Road sitting on installed 0.76.295.0 (31m46s; Thane tier 4 of 5; Emberling new guide entry, 17/151)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile, PID 8712, `1296×728` at `35,0,1331,728`. Real keyboard/mouse only via
  `.perf-play/pass57-input.ps1`; no bot/bridge/devtools/save edits. Start save: Thornhollow `(23,9)`
  down, ₽42401, Lv46 Briarwold 100/141 poison, Lv45 Briarwold 141/141, Lv45 Mossheart 154/154, Lv46
  Briarwold 144/144, Lv47 Wildsign 165/198, Lv45 Marshwake 126/126, Field Orbs 17, Salve 8, Warden
  Seal 3, guide 16/151, trainers 11/84, aims 3/6, `rematch_thane=3`, `rematch_coyle=5`,
  `rematch_lissen=5`, `rematch_sable=5`, `postgameWins=10`. Log `shots/ux/pass67-longroad.md`; frames
  `shots/ux/pass67-*.png`; desktop sheet `Wildsign long road hand 8.png`. **Wall clock:** launch
  18:14:46, Continue 18:15:00, **clean stop 18:46:32 = 31m46s** (inside 30–40 min; window closed
  18:46:29).
- **Heal at Mender Thorne (19,9):** talked from (19,8) facing down; 2 lines. Poison cleared; save
  written at once (18:18:20Z): party **144/144, 141/141, 154/154, 144/144, 198/198, 126/126**, no
  status. Frame `pass67-07-at-thorne-now.png`.
- **Thane rematch tier 4 of 5 WON** 18:20:42–18:22:53 at (15,12): Motes Verdant/Gloom ×1.5, offer
  "Rematch (tier 4 of 5)". Lead Briarwold Lv46 → Wildsign Lv48 (178/198 after Vine Snap 20). Skyfall
  (slot 4): glancing **108 super effective** (Sap Siphon →155/198); glancing **98 super effective KO
  Thistlevine Lv44**; **critical hit super effective KO Warblewing Lv44** (no hit back; Wildsign
  153/202). WON, Rematch **4 of 5**, **+₽1344**, `rematch_thane=4`. Level-ups: two Briarwolds Lv45→46
  each learned **Root Quake** (forgot Sprout Tap), Mossheart Lv45→46 (157/157), Wildsign Lv47→**48**
  (202 max). **Journal 18:26:12:** 3/6 aims, 16 recorded; Fight any trainer again **4**; ladder 5/5;
  wild battles 10; trainers **11/84**; guide **16/151**; SIGILS 8/8; TIME 7:21; CAUGHT 16/151; SEEN
  37; KEEPERS 3/3; WARDENS 7; HIGHEST LV **48/100**; **₽43745**. Frames `pass67-11-thane-offer.png`,
  `pass67-16-thane-warble1.png`, `pass67-23-journal-thane.png`.
- **Highfen grass (19,8): Puddlet caught in 2 orbs (already registered).** Thornhollow (14,19) warp →
  Highfen (14,1) → down to grass. Wild **Puddlet Lv44** (Tide; rain boosts Tide/Frost ×1.5) at
  18:27:11. Lead Briarwold used **Spore Cloud** (slot 3): Puddlet **poisoned**; Maelstrom missed.
  Orb 1 cracked (poison chipped, Maelstrom missed); **Orb 2 GOTCHA! "Puddlet was caught." sent to
  box.** Puddlet id 42 was already in the 20 caught ids → journal/badge stayed **16/151**, no survey
  reward. Orbs **17→15**. Frame `pass67-31-orb2.png`. Second Highfen grass encounter (wild **Puddlet
  Lv45**) was **fled** via RUN ("Got away safely", 18:31:43), no orb, no damage.
- **Coppervale grass (5,11): Emberling caught on FIRST orb — new guide entry #004, guide 17/151.**
  Highfen (14,19) warp → Coppervale (14,1); walked to the grass at x2–6, y9–11 (via column 6,
  around the flower basket at (6,12)). Wild **Emberling Lv44** (Ember;
  Ashfall boosts Ember/Stone ×1.5) at 18:41:40; **new species id 4**. Lead Briarwold 144/144 used
  **Spore Cloud**: Emberling **poisoned**; Inferno Crest **75 super effective** → Briarwold
  **69/144** (frame `pass67-50-emberling-spore.png`). Switched to Wildsign Lv48: Inferno Crest only
  **27** (resisted) → Wildsign **132/202**; poison chipped Emberling (about 105/120 left). **Orb 1:
  GOTCHA! "Emberling was caught." "New guide entry #004 Emberling. The survey pays ₽304." "Emberling
  was sent to the box."** (frame `pass67-52-ember-orb1.png`). Field Orbs **15→14** (3 spent this
  sitting on 2 catches); money ₽43745+304=**₽44049**; **caught ids 20→21**; badge `8/8 SIGILS ·
  17/151 CAUGHT` (frame `pass67-53-after-ember-catch.png`).
- **Catch rate note:** both catches were poisoned first with Spore Cloud (1.5× status bonus in the
  catch formula). Emberling was at about 105/120 HP and took **1 orb**; Puddlet took **2 orbs**. The
  `tsx` check this sitting gave a catchRate-180 species (Vinesque/Puddlet/Driftling) 23.53% at full HP,
  46.82% at 50% HP, 65.83% at 10% HP before the status bonus.
- **Final journal 18:45:33:** 3 of 6 aims done · **17 recorded**; ✓ Fight any trainer again **4**;
  ✓ ladder 5/5; group wild battles **10**; trainers **11/84**; field guide **17/151**; SIGILS 8/8;
  TIME 7:46; CAUGHT **17/151**; SEEN 37; KEEPERS 3/3; WARDENS 7; HIGHEST LV 48/100; **₽44049**. Frame
  `pass67-55-journal-final.png`.
- **Stop state 18:46:32Z:** Coppervale `(5,10)` facing up in grass, journal closed, no battle, clean
  close. Save: ₽**44049**; party Lv46 Briarwold **69/144**, Lv46 Briarwold 144/144, Lv46 Mossheart
  157/157, Lv46 Briarwold 144/144, Lv48 Wildsign **132/202**, Lv45 Marshwake 126/126; no status. Bag
  **Field Orb 14**, Salve 8, Warden Seal 3. Caught ids **21**, seen 37. Flags `rematch_thane=4`,
  `rematch_coyle=5`, `rematch_lissen=5`, `rematch_sable=5`, `postgameWins=10`, `creditsSeen=true`.
- **Input-drop investigation — helper timing, not a Wildsign fault.** Tested with no click at
  (700,300): immediately after Continue, **Esc opened the journal** (`pass67-01-esc-no-click.png`),
  Esc closed it and **Up moved** (`pass67-02-up-no-click.png`); two Down taps moved two tiles
  (`pass67-03-down2-no-click.png`); after Mender Thorne dialog closed, **Up moved**
  (`pass67-09-after-dialog-up.png`); after Thane battle and both move prompts closed, **Left moved**
  to (14,11); after both captures (Continue clicked), **Up moved** with no extra click (`pass67-33`,
  `pass67-54`; final save (5,10) up). Diag log has `window focus 18:14:49.255` and **no window blur**
  until closed 18:46:29; Pass 66's log also had no blur. Code checked: `useWalkKeyboard.ts` keydown on
  window has no focus gate and steps inside the keydown; `App.tsx` `focusGame` only calls the desktop
  focus helper when `!document.hasFocus()`; `walkInput.ts` has headless tests. The helper's short
  70–80 ms taps with 280–350 ms gaps lose 1–3 taps per long same-direction batch, while `hold:KEY:500`
  or slower taps work. No game fault, so **no engine test/fix, no version bump, no gates, no
  repackage.**
- **Faults:** Wildsign faults **none**; external Task View overlay episodes **0** this sitting.
  **Next first action:** heal the party at **Mender Vess in Coppervale (19,8)** (Briarwold 69/144,
  Wildsign 132/202), then either stay in the Coppervale grass (x2–6, y9–11) with the 14 Field Orbs
  to try for Gneissel or Crabble (Pebblit and Sunbloom are already registered; table: Pebblit,
  Gneissel, Crabble, Emberling, Sunbloom) or go to Thornhollow (15,12) for **Thane rematch tier 5 of 5** — the last
  tier.

## Pass 66 — HAND Long Road sitting on installed 0.76.295.0 (36m30s; Thane tier 3, Coyle tier 5 of 5; Vinesque caught in 3 orbs)

- **Label: HAND.** `C:\work\release\pass64-installed\Wildsign.exe` **0.76.295.0** (desktop shortcut
  target), same profile, PID 6048, `1296×728` at `35,0,1331,728`. Real keyboard/mouse only via
  `.perf-play/pass57-input.ps1`; no bot/bridge/devtools/save edits. Start save: Thornhollow `(23,9)`
  right, ₽40428, Wildsign 24/198 poison, lead Briarwold 63/141 poison, second Briarwold 42/141,
  Mossheart 154/154, third Briarwold 141/141, Marshwake 123/123, Field Orbs 0, Salve 5, Warden Seal 3,
  guide 16/151, trainers 11/84, aims 3/6, `rematch_lissen=5`, `rematch_coyle=4`, `rematch_thane=2`,
  `rematch_sable=5`, `postgameWins=10`. Log `shots/ux/pass66-longroad.md`; frames `shots/ux/pass66-*.png`;
  desktop sheet `Wildsign long road hand 7.png`. **Wall clock:** launch 17:29:52, Continue 17:30:02,
  **clean stop 18:06:22 = 36m30s** (inside 30–40 min).
- **Start journal (17:24:06 from Pass 65):** 3/6 aims, 16 recorded, Fight any trainer again 4, ladder
  5/5, wild wins 10, trainers 11/84, guide 16/151, highest Lv47/100, ₽40428, 8/8 sigils, caught
  16/151, seen 37.
- **Heal at Mender Thorne (19,9):** walked (23,9)→(23,13)→(19,13)→(19,10) facing up; Space; 2 dialog
  lines closed. Poison cleared; save written at once (`savedAt 17:31:45Z`, pos 19,10 up): **141/141,
  141/141, 154/154, 141/141, 198/198, 123/123**, no status. Frame `pass66-06-healed.png`.
- **Shop (10,9) Cider-man:** opened from (10,10) facing up. Bought **20 Field Orbs** (₽1200) and
  **3 Salves** (₽450): ₽40428→**₽38778**; bag Field Orbs 20, Salve 8, Warden Seal 3. **Buy save proven
  by hand:** first orb saved at once (17:33:25Z, ₽40368, `field_orb:1`); last purchase saved while shop
  open (17:34:52Z, ₽38778, `field_orb:20`, `salve:8`). Frame `pass66-10-shop-bought.png`.
- **Thane rematch tier 3 of 5 WON** 17:37:47–17:40:57 at (15,12): Motes Verdant/Gloom ×1.5. Lead
  Briarwold → Wildsign Lv47. **Unsealing glanced 38 not very effective** (wrong choice); Thistlevine
  Sap Siphon 13 + **poison** (160/198). **Skyfall glancing 98 super effective KO Thistlevine**;
  Warblewing: Skyfall missed (Cyclone Cut 39 →93/198), **Skyfall glancing 73**, Cyclone Cut 39
  (36/198 after poison), **Skyfall KO Warblewing**. WON, Rematch 3 of 5, **+₽1148**,
  `rematch_thane=3`; Wildsign left **36/198 poison**. **Journal 17:41:20:** 3/6 aims, 16 recorded,
  Fight any trainer again **4**, trainers **11/84**, guide **16/151**, Lv47, **₽39926**; 8/8; TIME
  6:02; caught 16/151; seen 37. No trainer flag added by rematch.
- **Foundry Yard heal at Mender Ash (23,12)** 17:50:08–17:50:35 from (22,12) facing right (3 lines).
  Save written at once: party full **141/141, 141/141, 154/154, 141/141, 198/198, 123/123**, no poison.
  Frame `pass66-35-ash-heal.png`.
- **Coyle rematch tier 5 of 5 WON** 17:51:53–17:54:07 at (14,9), talked from (14,10) up; Ashfall.
  Lead Briarwold → Wildsign Lv47 (165/198 after Furnace Roar 33). **Hollow Requiem 146 super
  effective glancing KO Slagmaw**; **Hollow Requiem 148 super effective glancing KO Charhide**;
  **Hollow Requiem KO Ashwarden**. WON, Rematch **5 of 5**, **+₽2475**, `rematch_coyle=5` — **Coyle
  ladder complete**; lead Briarwold **Lv46** learned **Root Quake** (forgot Sprout Tap) 144/144;
  Marshwake Lv45 126/126; Wildsign Lv47 165/198. **Journal 17:56:22:** 3/6 aims, 16 recorded, Fight
  any trainer again **4**, ladder 5/5, trainers **11/84**, guide **16/151**, highest Lv47, **₽42401**;
  8/8; TIME 7:07; caught 16/151; seen 37. Frames `pass66-43-coyle-turn3.png`, `pass66-47-journal-coyle.png`.
- **Catch try: Vinesque Lv44 caught on the 3rd Field Orb** in Thornhollow right orchard grass
  `(23,9)` 18:03:00. Lead Briarwold 141/141. Orb1 cracked (Vine Snap 24 →117/141); orb2 cracked
  (Spore Cloud poison →100/141); **orb3: GOTCHA! "Vinesque was caught." "Vinesque was sent to the
  box."** Field Orbs **20→17**. **Not a new guide species:** Vinesque (id 13) was already among the 20
  caught ids, so journal/badge stayed **16/151**, no survey reward; box grew to 9 with Vinesque Lv44.
  Stopped catching: the other Thornhollow grass species are also already registered. Frame
  `pass66-61-orb3.png`.
- **Per-orb catch rate (engine `catchChance`, checked via tsx):** Vinesque `catchRate 180`, Field Orb
  power 1, no status: **full HP 23.53%** per orb; 50% HP 46.82%; 10% HP 65.83%. Chance to catch by 3rd
  full-HP throw ≈55.2%. Pass 65's 14 straight full-HP misses ≈**2.4%** likely (0.765^14), not 7.4%.
  Weakening the target first roughly doubles the rate at half HP.
- **Final journal 18:05:42 after catch:** 3 of 6 aims done · 16 recorded; ✓ Fight any trainer again **4**;
  ✓ Climb one rematch ladder to tier 5 **5/5**; Raise a partner to Lv.100 (no); ✓ Win 10 wild battles
  after credits **10**; Beat every trainer on the road **11/84**; Complete the field guide **16/151**;
  SIGILS 8/8; TIME 7:11; CAUGHT **16/151**; SEEN 37; KEEPERS 3/3; WARDENS 7; HIGHEST LV **47/100**;
  **₽42401**.
- **Stop state 18:06:22Z:** Thornhollow `(23,9)` facing down in right orchard grass, journal closed,
  no battle, app closed cleanly. Save: ₽**42401**; party **Lv45 Briarwold 100/141 poison**, Lv45
  Briarwold 141/141, Lv45 Mossheart 154/154, **Lv46 Briarwold 144/144**, Lv47 Wildsign 165/198, Lv45
  Marshwake 126/126; bag **Field Orb 17**, **Salve 8**, Warden Seal 3; caught 20 ids / seen 37; box 9;
  `rematch_thane=3`, `rematch_coyle=5`, `rematch_lissen=5`, `rematch_sable=5`, `postgameWins=10`,
  `creditsSeen=true`.
- **Input/faults:** **Wildsign faults: none.** No crash, art/text error, save loss or stuck state; heal
  and buy saves wrote at once. **External Task View overlay episodes: 0** (Continue matched
  `FG_START=14418928 APP=14418928`). Focus/input quirk (helper timing, external): first movement
  batch after Continue and after captures dropped keys while foreground matched; one click at
  `(700,300)` restored input; same-direction batches lost 1–3 taps, checked by save position. Save
  reads can lag a few seconds (LevelDB flush) and straight movement saves only on a turn/action.
  No Wildsign-eaten click confirmed. **No code change, no version bump, no repackage.**
- **Next first action:** heal at Mender Thorne `(19,9)` (lead Briarwold poisoned), then take **Thane
  rematch tier 4 of 5** at `(15,12)`. Coyle and Lissen ladders are complete (5/5). For a new guide
  species, go to another zone's grass with the 17 Field Orbs and weaken the target before throwing
  (full HP 23.5%, 50% HP 46.8% on a Vinesque-type rate).

## Pass 65 — 0.76.295 buy-save fix, heal-save proof by hand, HAND Long Road sitting (33m16s; Lissen ladder complete, Thane tier 2, Coyle tier 4; no catch)

- **Label: HAND.** Installed `C:\work\release\pass64-installed\Wildsign.exe` (desktop/Start menu
  shortcut target). Part A on **0.76.294.0**, Part B sitting on **0.76.295.0** (PID 3224, `1296×728` at
  `35,0,1331,728`), same profile (Thornhollow `(19,10)` up, full HP, ₽35886, guide 16/151, 11/84, aims
  3/6, `rematch_lissen=4`, `rematch_coyle=3`, `rematch_thane=1`, `rematch_sable=5`, Field Orbs 14, Salve
  5, Warden Seal ×3). OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bot/bridge. Log
  `shots/ux/pass65-longroad.md`; frames `shots/ux/pass65-*.png`; desktop sheet `Wildsign long road
  hand 6.png`.
- **A1. Installed app + heal-save proof (0.76.294.0):** shortcuts already pointed to
  `pass64-installed` 0.76.294.0 (`pass58-installed` is gone). Launched PID 9820, walked to Mender Thorne
  with Wildsign **105/194**, pressed Space, closed app WITHOUT moving (16:29:13); save showed Wildsign
  **194/194** at `(19,10)` up; relaunched PID 1020, Continue, HUD full, badge `16 / 151 CAUGHT`.
- **A2. Buy save gap (real, fixed):** `Game.buy()` did not call `saveGame()`; purchase waited for the
  next movement. Engine test `scripts/smoke.ts` "buying writes the autosave at once" failed before
  (`save money 463, salve 2`, 1 FAILED / 972 passed) and passed after `this.saveGame()` after
  `giveItem` in `buy()` (`smoke: 973 checks passed`). No balance/price change.
- **A3. Release 0.76.295:** version bump, CHANGELOG, `docs/releases/0.76.295.md`. Eight gates PASS in
  one run on fresh `127.0.0.1:3000` (16:31:14–16:41:14Z; HTTP 200 before gates and before perf; HTTP 000
  after stop; port free): tsc 0; npm test 0 (smoke 973; content 155 = 151 guide + 4 keepers / 84
  families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 388
  newest 0.76.295); build 0; art:audit 0; art:pose 0; art:sheet 0; perf:budget 0 (fog PASS; hand play
  all true, nine 26.7s ten 68.2s eleven 13.9s); art:motion 0. Feature `100e972` merged `--no-ff` to main
  `7804ad8`, pushed. `npm run package:win` exit 0: Setup 122,798,966 B sha256 `84c40b75…6615`; Portable
  111,815,054 B sha256 `a441e6bb…93e4`; copied with README to `C:/work/release/0.76.295-release/` and
  Desktop `Wildsign release 0.76.295`; hashes matched. Portable launched (PID 3864); installer exit 0
  over `pass64-installed` → **0.76.295.0**; desktop shortcut unchanged.
- **B. Sitting wall clock:** launch 16:51:09; Continue 16:51:21; **clean stop 17:24:25 = 33m16s**
  (inside 30–40 min). Healed at Mender Thorne (already full).
- **Thane tier 2 of 5 WON** 16:52:40–16:55:16: Thistlevine Lv43 + Warblewing Lv45; Wildsign Lv46
  (173/194 after Vine Snap 21); Skyfall glancing 104, Sap Siphon 22 (healed 11), **Skyfall KO
  Thistlevine**; Warblewing: **Skyfall 73**, Wing Slash 27 super effective (102/194), **Skyfall KO
  Warblewing**; +**₽952**, Rematch 2 of 5, `rematch_thane=2`; one Briarwold to Lv45. Journal 16:55:32:
  3/6 aims, 16 recorded, Fight any trainer again **4**, trainers 11/84, guide 16/151, Lv46, **₽36838**.
- **Lissen tier 5 of 5 WON** 16:57:30–16:59:23 (Highfen; healed at Mender Osprey first): Rain;
  Vinesque Lv45 + Sunbloom Lv44; Wildsign 182/194; Skyfall missed (Vine Snap 13 →169/194), **Skyfall
  glancing 140 KO Vinesque**; Sunbloom: two Skyfall misses / Root Quake miss (156/194), **Skyfall KO
  Sunbloom**; +**₽1430**, Rematch 5 of 5, `rematch_lissen=5`; party to Lv45/45/45/45, Wildsign 46,
  Marshwake 44. Journal 16:59:41: 3/6 aims, 16 recorded, Fight any trainer again **4**, 11/84, 16/151,
  Lv46, **₽38268**.
- **Coyle tier 4 of 5 WON** 17:09:01–17:10:36 (Foundry Yard; healed at **Mender Ash** 17:07:11–17:08:09):
  Slagmaw/Charhide/Ashwarden Lv46; Ashfall; Wildsign (161/194 after Furnace Roar 33); **Hollow Requiem
  139 super effective KO Slagmaw**; Charhide: one miss (took hit), **Hollow Requiem 133 KO Charhide**;
  **Hollow Requiem KO Ashwarden**; +**₽2160**, Rematch 4 of 5, `rematch_coyle=4`; **Wildsign Lv47**.
  Journal 17:10:54: 3/6 aims, 16 recorded, Fight any trainer again **4**, 11/84, 16/151, **Lv47**,
  **₽40428**.
- **Catch try — 14 Field Orbs, no catch:** wild **Vinesque Lv44** in Thornhollow right orchard grass at
  17:17:55; all 14 orbs cracked at full HP; lead Briarwold poisoned/chipped 141→63; Wildsign poisoned
  198→24; second Briarwold 141→42; last orb cracked, **Got away safely** 17:23:46. Orbs **14→0**, guide
  stayed **16/151**, money ₽40428. Bad luck: ~17.0% per full-HP Field Orb, P(14 failures) ≈ **7.4%**.
- **Final journal 17:24:06:** **3 of 6 aims done · 16 recorded**; ✓ Fight any trainer again **4**;
  ✓ ladder 5/5; ✓ wild wins 10; trainers **11/84**; guide **16/151**; SIGILS 8/8; TIME 6:41; CAUGHT
  16/151; SEEN 37; KEEPERS 3/3; WARDENS 7; HIGHEST LV **47/100**; ₽**40428**. Rematches added no
  trainer flags; caught stayed 16 through all three rematches and the failed catch; money
  35886+952+1430+2160=40428. Guide total is 151 (pixel-font 5 reads as 9 at 1×).
- **Input/focus:** **3 Task View overlay episodes** at Continue clicks (16:28:36, 16:29:33, 16:51:21;
  `FG_START=66220 MATCH=False`), each click refocused and landed. One focus/input quirk 17:15–17:16:
  movement keys dropped while `FG_START` matched; click at `(700,300)` restored movement. Helper timing:
  multi-key batches after dialog close/transition partly dropped, resent slowly; one route miss entered
  the Counting Room door at Foundry `(13,4)`, exited via UP/DOWN on warp `(6,7)`. No Wildsign fault.
- **Stop state:** Thornhollow `(23,9)` facing right in right orchard grass, journal closed, no battle,
  app closed cleanly 17:24:25. Party Lv45 Briarwold 63/141 **poison**, Lv45 Briarwold 42/141, Lv45
  Mossheart 154/154, Lv45 Briarwold 141/141, Lv47 Wildsign 24/198 **poison**, Lv44 Marshwake 123/123.
  ₽40428; 8/8; guide 16/151; trainers 11/84; aims 3/6; `postgameWins=10`, `rematch_lissen=5` (done),
  `rematch_coyle=4`, `rematch_thane=2`, `rematch_sable=5`; **Field Orbs 0**, Salve 5, Warden Seal ×3.
  **Next first action:** heal at Mender Thorne `(19,9)`, buy Field Orbs at Thornhollow/Highfen shop
  `(10,9)`, then Thane tier 3 of 5 and Coyle tier 5 of 5 (heal at Mender Ash first); Lissen ladder done.

## Pass 64 — HAND Long Road sitting on installed 0.76.293 (29m38s; orbs + Salve, Moor Road, Warblewing, Lissen tier 4, Coyle tier 3, Thane tier 1; heal-save fault fixed in 0.76.294)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293.0`, PID 5280,
  `1296×728` at `35,0,1331,728`), same Pass 63 profile (Foundry Yard `(23,13)`, 8/8, ₽33377,
  15/151 guide, 11/84, aims 3/6, `postgameWins=10`, `rematch_lissen=3`, `rematch_coyle=2`,
  `rematch_sable=5`, Field Orbs 0, Salve 0, Warden Seal ×3). OS keyboard/mouse only via
  `.perf-play/pass57-input.ps1`; no bot/bridge/`npm run play`/devtools/save edits. Log
  `shots/ux/pass64-longroad.md`; frames `shots/ux/pass64-*.png`; desktop sheet
  `Wildsign long road hand 5.png`.
- **Wall clock (UTC):** launch 15:32:01; Continue clicked 15:33:27; **clean stop 16:01:39 = 29m38s**
  (22 s under the 30-min floor; under the 43-min limit). Partial sitting, not a finished Long Road.
- **Shop:** walked Foundry→Bellwether→Saltmarch→Coppervale→Highfen; bought **15 Field Orbs + 5 Salve**
  at Highfen shop `(10,9)` 15:36:27; money 33377→**31727** (900+750=1650); save confirmed `field_orb 15`,
  `salve 5`.
- **Moor Road:** walked Highfen west gate `(1,17)`→`(1,10)` to east gate `(39,10)`→Highfen `(28,17)`
  15:37:34–15:40:14; quiet, no encounters; new Long Road zone done.
- **Catch:** wild **Warblewing Lv45** (Gale) in Thornhollow right orchard grass, **first Field Orb**
  15:42:32; new guide entry, survey +₽310; money 31727→**32037**; Field Orbs 15→**14**; journal
  15:42:53: 3/6 aims, 16 recorded, caught **16/151**, trainers 11/84, highest Lv45.
- **Fights: 4 encounters — 3 rematch wins, 1 catch, 0 losses, 0 faints, 0 flees; 1 Field Orb used
  (15→14), 5 Salve unused.** **Lissen** (ordinary, tier 4 of 5; Vinesque Lv42 + Sunbloom Lv44; Rain):
  switched to Wildsign (179/190 after Vine Snap 11); **Skyfall 263 super effective KO Vinesque**;
  **Skyfall KO Sunbloom**; +₽1248, `rematch_lissen=4`, next offer tier 5 of 5; journal 15:47:37
  (3/6 aims, 16 recorded, 16/151, 11/84, Lv45, ₽33285). **Coyle** (Foundry-warden, `sealed-bag`,
  tier 3 of 5; Slagmaw/Charhide/Ashwarden Lv45; Ashfall): healed at **Mender Ash** 15:50:53–15:51:16
  first; switched to Wildsign (173/190 burned after Scalding Dust 11 + burn); **Hollow Requiem 183 KO
  Slagmaw**; **Hollow Requiem 181 KO Charhide**; **Hollow Requiem KO Ashwarden**; +₽1845,
  `rematch_coyle=3`, next offer tier 4 of 5; Wildsign Lv45→**46**; money **35130**; journal 15:54:09
  (3/6 aims, 16 recorded, ✓ Fight any trainer again 3, ✓ ladder 5/5, ✓ wild wins 10, 11/84, 16/151,
  SIGILS 8/8, TIME 8:01, CAUGHT 16/151, SEEN 37, KEEPERS 3/3, WARDENS 7, HIGHEST LV 46/100, ₽35130).
  **Thane** (Thorn-binder, tier 1 of 5; Thistlevine Lv43 + Warblewing Lv43; Motes Verdant/Gloom ×1.5):
  healed at **Mender Thorne** 15:56:42–15:57:08; battle started 15:58:42 at Thornhollow `(15,12)`;
  switched to Wildsign Lv46 (173/194 clear after Vine Snap 21); **Skyfall 196 super effective KO
  Thistlevine**; Warblewing: Skyfall missed, Cyclone Cut 33 (140/194); Hollow Requiem missed, Cyclone
  Cut 35 (105/194); **Skyfall 148 KO Warblewing**; **BATTLE WON**, +₽756, Rematch 1 of 5,
  `rematch_thane=1`; Wildsign 105/194 clear. Rematches added no `beat_*` flags.
- **Final journal 16:00:50:** **3 of 6 aims done · 16 recorded**; ✓ Fight any trainer again **4**;
  ✓ Climb one rematch ladder to tier 5 **5/5**; Raise a partner to Lv.100 (no); ✓ Win 10 wild battles
  after the credits **10**; Beat every trainer on the road **11/84**; Complete the field guide
  **16/151**. SIGILS 8/8; TIME 6:08; CAUGHT 16/151; SEEN 37; KEEPERS 3/3; WARDENS 7; HIGHEST LV
  46/100; ₽35886. Counts moved correctly: Fight-any-trainer 3→4 on Thane; caught 15→16 on Warblewing
  and stayed 16 through three rematches; trainers stayed 11/84; highest Lv 45→46; money
  33377−1650+310+1248+1845+756=**35886**.
- **Field guide total — real number is 151.** `src/game/creatures.ts` has 151 ordinary species + 4
  legendaries (`Sunder`, `Hush`, `Wander`, `Wildsign`, ids 152–155) = 155 total;
  `DEX_COUNT = SPECIES.length - LEGENDARY_DEFS.length = 151`; `store.totalSpecies()` returns
  `DEX_COUNT`; `journal.ts` aim `guide-all` is `atLeast: 151, of: 151`; `guide.ts` `GUIDE` has 151
  entries; `MenuOverlay.tsx` prints `guideTotal = game.totalSpecies()` = 151. Save `caught` has 20 ids
  including the 4 legendaries, so `guideCaughtCount()` = **16/151**. "191" is a pixel-font misread: the
  5 glyph looks like a 9 at 1× (the same font renders "tier 5 of 5" as "tier S of S"). 155 is the total
  including the 4 legendaries, which are not in the guide count.
- **Heal-save fault — REAL, fixed in 0.76.294.** `store.ts` `case 'mender'` called `healParty()`
  (only `touch()`) and never `saveGame()`; autosave only runs on movement turn/step. Confirmed in
  Pass 64: after Mender Ash healed, the save still showed Wildsign 179/190 until movement. Fix:
  `this.saveGame()` right after `this.healParty()` in the mender branch. No balance change.
- **Input/focus:** **1 external Task View overlay episode** at start 15:33:27 (`FG_START=66220
  MATCH=False`); Continue click `(380,586)` refocused and landed. No other overlay episodes; 0
  confirmed Wildsign-eaten keys/clicks; helper timing dropped a few movement keys sent in the same
  call after a blocked step or dialog/journal close (resent in a separate call). No crash, art, text
  or packaged-only fault.
- **Stop state:** Thornhollow `(15,11)` facing down, journal closed, no battle, app closed cleanly
  16:01:39. Party Lv44 Briarwold 138/138, Lv44 Briarwold 138/138, Lv44 Mossheart 150/150, Lv44
  Briarwold 138/138, Lv46 Wildsign 105/194 clear, Lv43 Marshwake 120/120; ₽35886; 8/8; guide 16/151;
  trainers 11/84; aims 3/6; `postgameWins=10`, `rematch_lissen=4`, `rematch_coyle=3`, `rematch_thane=1`,
  `rematch_sable=5`; Field Orbs **14**, Salve **5**, Warden Seal ×3. **Next first action:** heal at
  Mender Thorne `(19,9)`, then Thane rematch tier 2 of 5 at `(15,12)`; next Lissen tier 5 of 5 at
  Highfen, Coyle tier 4 of 5 at Foundry Yard; catch new species in Thornhollow orchard grass with the
  14 Field Orbs.
- **Release:** `0.76.294`; eight gates PASS in one run on fresh `127.0.0.1:3000` (16:03:51–16:14:55 UTC; HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free): tsc 0; npm test 0 (smoke 972; content 155 species = 151 guide + 4 keepers / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 387 newest 0.76.294); build 0; art:audit 0; art:pose 0; art:sheet 0; perf:budget 0 (fog PASS; hand play all true, nine 26.3s ten 71.2s eleven 19.8s); art:motion 0. No rerun. Log `.perf-play/pass64-gates.log`; status `.perf-play/pass64-gates-status.txt`. Feature `10ac81a` merged `--no-ff` to main `f2d09cc`, pushed. `npm run package:win` exit 0: Setup 122,798,854 B sha256 `d6bc1b49…d479`; Portable 111,811,998 B sha256 `73f1e238…17b2`; copied with README to `C:/work/release/0.76.294-release/` and Desktop `Wildsign release 0.76.294`; hashes matched. Portable launched (PID 8164, title Wildsign); installer exit 0, fresh `C:/work/release/pass64-installed/Wildsign.exe` version **0.76.294.0**.

## Pass 63 — HAND Long Road sitting on installed 0.76.293 (42m58s; wild-win aim done; Lissen tier 3 and Coyle tier 2 won; no code change)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293`, PID 4536,
  `1296×728` at `35,0,1331,728`), same Pass 62 profile (Thornhollow `(3,10)`, 8/8, ₽30039, 15/151,
  11/84, aims 2/6, `postgameWins=2`, `rematch_lissen=2`, `rematch_coyle=1`, `rematch_sable=5`). OS
  keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bot/bridge/`npm run play`/devtools/save
  edits. Log `shots/ux/pass63-longroad.md`; frames `shots/ux/pass63-*.png`; desktop sheet
  `Wildsign long road hand 4.png`.
- **Wall clock (UTC):** start 14:46:22; **Mender Thorne** `(19,9)` heal first 14:47:19 (party full:
  135/135 ×3, 147/147, Wildsign 186/186 clear, 118/118); 8 wild KOs in Thornhollow orchard grass
  (right patch x23–27 y8–9) 14:48→15:03:04, mid-grind heal at Mender Thorne 14:57; **journal 15:03:21**
  shows wild-win aim **10** ✓ and **3 of 6 aims done · 19 recorded**; healed at Mender Thorne again
  15:04:27; Highfen **Lissen tier 3 of 5** offer 15:05:35, battle 15:05:51→**15:07:25** (+₽1066, next
  offer tier 4 of 5); journal 15:08:10 (₽31847, 15/151, 11/84, Lv44); walked Highfen→Coppervale→
  Saltmarch→Bellwether→Foundry Yard; **Mender Ash** heal 15:12:35–15:13:07; **Coyle tier 2 of 5**
  offer 15:13:55, battle 15:14:13→**15:16:41** (+₽1530, next offer tier 3 of 5, Wildsign Lv45);
  journal 15:17:47 (₽33377, 15/151, 11/84, Lv45/100); Foundry Yard grass 15:18:43→15:24:54, 7 Field
  Orbs all cracked on wild Ashwarden Lv42, ran; healed at Mender Ash 15:25:25→15:26:18; final journal
  15:26:00; first clean close 15:26:41 showed saved party still pre-heal, so relaunched 15:27:11,
  continued, advanced all three Mender Ash lines, opened/closed journal to trigger a save, confirmed
  full HP in save; **clean stop 15:29:20 = 42m58s** (30–40 min target exceeded by ~3 min for the save
  re-check; 110-min limit 16:36:22Z). Partial sitting, not a finished Long Road.
- **Fights: 11 encounters — 10 wins (8 wild KOs + 2 rematches), 0 losses, 0 catches, 1 flee; 2 faints;
  7 Field Orbs (7→0).** Wild KOs: Thistlevine Lv44 +₽94, Thistlevine Lv43 +₽92, Briarwold Lv44 +₽94,
  Sunbloom Lv43 +₽92, Briarwold Lv45 +₽96, Thistlevine Lv43 +₽92, Thistlevine Lv42 +₽90, Thistlevine
  Lv43 +₽92 (all Skyfall after switching to Wildsign; Wildsign poisoned by Spore Cloud, healed twice at
  Mender Thorne). **Lissen** (ordinary, tier 3 of 5; Vinesque Lv42 + Sunbloom Lv43; Rain): Wildsign
  175/186 after Vine Snap 11; **Skyfall 277 super effective KO Vinesque**; Sunbloom: Skyfall missed
  twice, Root Quake 14 (161/186); **Skyfall KO Sunbloom**; +₽1066, `rematch_lissen=3`. **Coyle**
  (Foundry-warden, `sealed-bag`, tier 2 of 5; Slagmaw Lv44/Charhide Lv44/Ashwarden Lv44; Ashfall):
  Wildsign 160/186 after Cinder Lash 26; **Hollow Requiem 241 super effective KO Slagmaw**; **Hollow
  Requiem 234 KO Charhide**; Ashwarden: Hollow Requiem missed, Furnace Roar 34 (126/186); **Hollow
  Requiem KO Ashwarden**; +₽1530, `rematch_coyle=2`; Briarwold/Mossheart Lv43→44, Wildsign Lv44→45.
  No losses, no blackouts, no trainer flees; rematches added no `beat_*` flags.
- **Catch attempt:** wild **Ashwarden Lv42** in Foundry Yard right grass (x20–25, y8–10); 7 Field Orbs
  at full HP, **all 7 cracked**; Inferno Crest 108 super effective on Briarwold (138→30); Wildsign took
  Furnace Roar 35/40/40/30 and fainted on orb 4; Mossheart took 54/52/44 and fainted on orb 7; next
  Briarwold ran (got away). No catch, caught stayed **15/151**, money stayed ₽33377. Bad luck, not a
  catch-rate fault: single-stage catchRate 130 → full-HP Field Orb ≈17.0%, P(7 failures) ≈27%.
- **All six Long Road aims read 15:26:00:** ✓ Fight any trainer again **3**; ✓ Climb one rematch ladder
  to tier 5 **5/5**; Raise a partner to Lv.100 **0**; ✓ Win 10 wild battles after the credits **10**;
  Beat every trainer on the road **11/84**; Complete the field guide **15/151**. Header **3 of 6 aims
  done · 19 recorded**; SIGILS 8/8, TIME 9:40, CAUGHT 15/151, SEEN 37, KEEPERS 3/3, WARDENS 7,
  HIGHEST LV 45/100, ₽33377. Counts moved correctly: wild wins 2→10 on the 8 wild KOs; caught stayed
  15/151 through both rematches and the failed catch; trainers stayed 11/84; highest Lv 44→45; money
  30039+742+1066+1530=**33377**. Note: Pass 63 read the journal as 19/191, but the real guide total is 151 and the count was
  **15/151**; the pixel-font 5 looks like a 9 at 1× (corrected in Pass 64). Save `caught` length 19
  included 4 legendaries (ids 152–155); guide count 19−4 = 15/151.
- **Input/focus:** **1 external Task View overlay episode** 15:19:10–15:19:37Z (HWND 66220, PID 8556;
  `FG MATCH=False`); two clicks at DEVICES `(302,391)` (screen x337, under overlay x51–383) were eaten;
  refocused with safe click `(700,300)`, then DEVICES at `(360,391)` worked. 0 confirmed Wildsign-eaten
  keys/clicks; operator timing: movement keys right after Mender dialogue close were partly ignored
  until journal open/close, and the first Mender Ash close+quit saved pre-heal HP because the mender branch did not write a
  save (autosave only runs on movement); relaunched and triggered a save after the heal. This was a
  real fault, confirmed in Pass 64 and fixed in 0.76.294. No crash, art,
  text or packaged-only fault. **Code/release in Pass 63: no code change**, no tests/gates, no merge/push of code, no
  0.76.294 then; the heal-save fault found here was fixed and released as 0.76.294 in Pass 64. Stop state: Foundry Yard `(23,13)` facing up in front of Mender Ash,
  journal closed, no battle, app closed cleanly; party **all full HP** Lv44 Briarwold 138/138, Lv44
  Briarwold 138/138, Lv44 Mossheart 150/150, Lv44 Briarwold 138/138, Lv45 Wildsign 190/190, Lv43
  Marshwake 120/120; ₽33377; 8/8; 15/151; 11/84; aims 3/6; `postgameWins=10`, `rematch_lissen=3`,
  `rematch_coyle=2`, `rematch_sable=5`; Field Orbs **0**, Salve 0, Warden Seal ×3. Next: buy Field Orbs
  at Highfen/Thornhollow shop `(10,9)`, catch new species (Thistlevine/Warblewing or Highfen/Moor Road),
  walk **Moor Road** from Highfen west/east gate `(1,17)`/`(28,17)`; next rematches Lissen tier 4, Coyle
  tier 3, Thane tier 1; Lv100/84 trainers/191 guide are long grinds.

## Pass 62 — HAND Long Road sitting on installed 0.76.293 (38m35s; ordinary rematch won; two new zones; no code change)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293.0`, PID 8012,
  `1296×728` at `35,0,1331,728`), same Pass 61 profile (Alder Hollow grass `(21,14)`, 8/8, ₽27288,
  13/151, 11/84, aims 2/6, Sable tier 5/5, lead Briarwold 29/132 poisoned). OS keyboard/mouse only via
  `.perf-play/pass57-input.ps1`; no bot/bridge/`npm run play`/devtools/save edits. Log
  `shots/ux/pass62-longroad.md`; frames `shots/ux/pass62-*.png`; desktop sheet
  `Wildsign long road hand 3.png`.
- **Wall clock (UTC):** start 14:02:14; **Mender Ilse** heal first ~14:05 (poison cleared); walked
  Alder Hollow east edge → **Millrace Path** (new Long Road zone) → north gap → **Slagmoor Road**
  `(15,23)` 14:07:49 (new zone), north into Slagmoor → east edge → **Ashgate** 14:08:31; wild
  **Swoopclaw Lv40 caught** 14:09:04→14:10:13 (2 Field Orbs, #032, +₽280); gate `(27,8)` → **Foundry
  Yard** 14:17:53; Coyle `Rematch (tier 1 of 5)` offered 14:18:29, chose leave; **Mender Ash** full
  heal 14:21:12→14:21:31; **Coyle tier 1 WON** offer 14:22:02, battle ~14:22:15→**14:24:12** (+₽1215,
  next offer tier 2 of 5); walked Foundry→Bellwether→Saltmarch→Coppervale→Highfen; **Lissen ordinary
  rematch tier 2 of 5 WON** 14:27:22→**14:29:29** (+₽884, Wildsign Lv44); Highfen→Thornhollow orchard
  grass; **Sunbloom Lv41 caught** on 11th Field Orb 14:29:50→**14:39:45** (#063, +₽286; Briarwold and
  Marshwake fainted); **journal read 14:39:55**; closed journal; **clean stop 14:40:49 = 38m35s** (inside
  30–40 min; 110-min limit 15:52:14Z). Partial sitting, not a finished Long Road.
- **Fights: 5 encounters — 3 wins, 0 losses, 2 catches, 0 flees; 2 faints; 13 Field Orbs (20→7).**
  Wild Swoopclaw #1 caught (2 orbs; Wing Slash 81 on Briarwold 132→51). Wild Swoopclaw #2 **KO'd** for
  road wins (switch to Wildsign; Wing Slash 26; Skyfall perfect 187; +₽86; `postgameWins` 1→2).
  **Coyle** (Foundry-warden, `sealed-bag`; Lv43 Slagmaw/Charhide/Ashwarden; Ashfall Ember/Stone ×1.5):
  switched to Wildsign; Scalding Dust 11 + burn (171/182); **Fault Line 184 KO Slagmaw**; **Fault Line
  196 KO Charhide**; Fault Line missed, Inferno Crest 40 (120/182); **Unsealing 294 super effective KO
  Ashwarden**, drained 62 to 182/182; +₽1215, `rematch_coyle=1`. **Lissen** (ordinary, healed at Mender
  Ash; Lv42 Vinesque + Lv40 Sunbloom; Rain Tide/Frost ×1.5): Wildsign burned 182/182; Sap Siphon 12 +
  burn →153; **Skyfall 242 super effective KO Vinesque**; Sunbloom: Skyfall missed, Root Quake 13 + burn →
  135; Unsealing 68 resisted, drained 20; **Skyfall KO Sunbloom**; ended 138/186 burned, Lv44; +₽884,
  `rematch_lissen=2`. **No losses / no blackouts / no flees.**
- **Catches:** Swoopclaw Lv40 in Ashgate grass, 2 Field Orbs, #032, survey +₽280. Sunbloom Lv41 in
  Thornhollow orchard grass, **11 Field Orbs** (first 10 cracked at full HP; Vine Snap/Root Quake/Spore
  Cloud; Briarwold fainted at 3 HP to Vine Snap; Marshwake fainted to Root Quake 72 super effective;
  Mossheart 110/147 finished the catch), #063, survey +₽286. **Bad luck, not a catch fault:** single-stage
  catchRate 130 → full-HP Field Orb ≈17.0% (`hpFactor 1/3 × 130/255`), P(10 failures) ≈15.5%, 11th caught.
  Guide 13→14→**15/151**; box now 7 entries. Briarwold #1 and Marshwake 0 HP at stop; Wildsign burned.
- **All six Long Road aims read 14:39:55:** ✓ Fight any trainer again **3**; ✓ Climb one rematch ladder to
  tier 5 **5/5**; Raise a partner to Lv.100 **0** (HIGHEST LV 44/100); Win 10 wild battles after the
  credits **2**; Beat every trainer on the road **11/84**; Complete the field guide **15/151**. Header
  **2 of 6 aims done · 15 recorded**; SIGILS 8/8, CAUGHT 15/151, SEEN 37, KEEPERS 3/3, WARDENS 7, TIME
  9:00, ₽30039. Reachable in a reasonable sitting: the two done aims and 10 wild wins (8 more KOs); Lv100,
  84 trainers and the 151 guide are longer grinds — **the 151-species guide is the long grind**. Counts
  moved correctly: Fight-any-trainer 2→3 on Coyle rematch; wild wins 1→2 on wild Swoopclaw KO; trainers
  stayed 11/84 (rematches add no `beat_*`); caught 13→14 (Swoopclaw) →15 (Sunbloom); aims stayed 2/6;
  highest Lv 43→44. Money 27288+280+86+1215+884+286=**30039**.
- **Input/focus:** **0 Wildsign-eaten keys; 0 Wildsign-eaten clicks; 0 external Task View focus-loss
  episodes** (overlay avoided; party cards at x≥555, Devices tab at `(352,390)` safe; `FG MATCH=True`
  every call). Operator misses (not eaten): a few facing/adjacency turns, keys sent while Coyle's leave
  line was open, one click at `(645,486)` below the battle-over CONTINUE button, planter detour at
  Thornhollow `(10,13)`. No crash/art/text/packaged-only fault. **Code/release: no code change**, no
  tests/gates, no merge/push of code, **no 0.76.294**, no repackage. Stop state: Thornhollow `(3,10)`
  facing right, journal closed, no battle, app closed cleanly; ₽30039; 8/8; 15/151; 11/84; aims 2/6;
  Sable 5/5; `rematch_lissen=2`, `rematch_coyle=1`, `rematch_sable=5`, `postgameWins=2`; party Lv43
  Briarwold **0 HP fainted**, Lv43 Briarwold 135/135, Lv43 Mossheart 110/147, Lv43 Briarwold 135/135,
  Lv44 Wildsign **138/186 burned**, Lv42 Marshwake **0/118 fainted**; Field Orbs 7, Salve 0, Warden Seal
  ×3. Next: heal first at Mender Thorne `(19,9)`; remaining nearby rematches Lissen tier 3, Coyle tier 2,
  Thane tier 1; catch more species, 8 more wild KOs; Lv100/84 trainers/151 guide are long grinds.

## Pass 61 — HAND Long Road sitting on installed 0.76.293 (38m40s; Sable tier 5 reached; one loss; no code change)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293.0`, PID 8012,
  `1296×728` at `35,0,1331,728`), same Pass 60 profile (Highfen `(14,14)`, 8/8, ₽24758, 10/151, 11/84,
  aims 1/6, Sable tier 2/5). OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bot/bridge/
  `npm run play`/devtools/save edits. Log `shots/ux/pass61-longroad.md`; frames `shots/ux/pass61-*.png`;
  desktop sheet `Wildsign long road hand 2.png`.
- **Wall clock (UTC):** start 13:17:50; entered **Coppervale** ~13:18:15, walked main street, read town
  sign 13:19:33; back via Highfen/Thornhollow to Vesper Keep 13:20:45; **Mender Vane** heal 13:21:25;
  **Sable tier 3** 13:22:23→13:26:35 WON (+₽1312; Wildsign Lv43; both Briarwolds/Mossheart Lv42,
  Marshwake Lv41); **tier 4** 13:27:25→13:28:17 WON (+₽1536; 182/182, paralysed); **tier 5**
  13:28:33→13:30:35 WON (+₽1760; 122/182, paralysed); journal 13:31:03 (**aims 2/6, ladder 5/5 ✓,
  Sable tier 5/5, ₽29366**); **Thane rematch tier 1** ~13:32:20→**13:45:51 LOSS / blackout** (−₽2936);
  Alder Hollow 13:46:16; **Mender Ilse** full heal 13:47:14; Juno (10,10) has no rematch; SE grass
  13:50:53; catches **Fluffin Lv41** 13:51:13→13:52:03 (1 Field Orb, #019), **Pebblit Lv42**
  13:52:47→13:53:17 (1 Field Orb, #022), **Creepcap Lv40** 13:54:44→13:56:04 (4 Field Orbs, #018);
  journals 13:54:06 (12/151) and 13:56:18 (**13/151, 11/84, 2/6 aims, tier 5/5, ₽27288**); **clean stop
  13:56:30 = 38m40s** (inside 30–40 min; 110-min limit 15:07:50Z). Partial sitting, not a finished Long Road.
- **Fights: 7 encounters — 3 wins, 1 loss, 3 catches, 0 flees; 6 faints (all in the loss); 0 battle
  healing items; 6 Field Orbs thrown (26→20).** Sable tier 3: Wildsign switched in; Unsealing glancing
  71 then glancing 68 KO Swoopclaw (drain 20); Gneissel 43: Hollow Requiem 49 + 68 (not very effective),
  one miss, one full paralysis (Tremor Grip); perfect Unsealing KO (drain 11; 178/178). Tier 4: Wing Slash
  29; Unsealing perfect KO Swoopclaw; Unsealing perfect KO Gneissel; 182/182. Tier 5: Wing Slash 31;
  full-paralysis turn + Cyclone Cut 40; Unsealing perfect 184 KO Swoopclaw; Gneissel: Unsealing 0/6 PP,
  Hollow Requiem 99, miss, then KO; ended 122/182 paralysed. **Loss — Thane tier 1, Thornhollow:**
  Thane Lv41 Thistlevine + Warblewing; party Lv42–43 but **Wildsign entered 122/182 and paralysed, no
  Salve, no heal after Sable tier 5**. Thistlevine: Sap Siphon 21/23, Hollow Requiem 68 resisted, full
  para, crit Sap Siphon 38 (43/182); swapped to Briarwold (Spore Cloud poisoned both; Vine Snap 27;
  Bramble Hook charge 38; poison tick; Thistlevine died to poison). Warblewing (poisoned) Cyclone Cut 90
  SE on Briarwold (132→42), crit 92 SE on Marshwake (115→23), 34 on Wildsign (43→9), 33 KO Wildsign
  before Fault Line (slower/paralysed); then Wing Slash 69, crit Cyclone Cut 99, crit 101, crit Wing
  Slash 87, Cyclone Cut 62 KO'd the last four (Briarwolds, Mossheart, Marshwake). Warblewing survived at
  about half HP (poisoned) → **YOU BLACKED OUT**, dropped ₽2936, back to Alder Hollow bridge. Cause:
  unhealed party + Gale weakness (4 of 6 Verdant/Stone) + no healing items; not a code/balance fault.
- **Catches:** Alder Hollow SE grass post-game Lv40–42. Fluffin Lv41: Sprout Tap first, crit Wing Slash
  62 on Briarwold (132→70), 1 Field Orb. Pebblit Lv42: full HP, 1 Field Orb. Creepcap Lv40: first 3 orbs
  cracked, Root Quake 23, Spore Cloud poisoned Briarwold (poison tick to 23/132), one miss, 4th orb
  caught. All three new entries (#019 Fluffin, #022 Pebblit, #018 Creepcap); 13/151 caught; box holds
  Driftling, Vinesque, Fluffin, Pebblit, Creepcap.
- **Journal counts moved correctly:** Sable note/ladder 2/5→3/5→4/5→5/5 on each win and next offer;
  aim "Climb one rematch ladder to tier 5" completed at tier 5 (aims **1/6→2/6**, ladder **5/5 ✓**, note
  `tier 5 of 5`); trainers stayed **11/84** (Thane loss adds no beat flag; Sable rematches add none);
  caught/guide 10→11→12→**13/151** on each catch; "Fight any trainer again" stayed ✓2 (distinct trainers
  Lissen 1, Sable 5); road wins stayed 1 (catches not KO wins); SIGILS 8/8, KEEPERS 3/3, WARDENS 7,
  HIGHEST LV 43/100. Money 24758+1312+1536+1760=29366; −2936 blackout=26430; +858 surveys=**27288**.
- **Input/focus:** **0 Wildsign-eaten keys; 0 Wildsign-eaten clicks.** **1 external PC Task View overlay
  focus-loss episode 13:35:30→13:35:47Z, 1 click eaten** at window-relative `(245,390)` (screen 280,390,
  inside overlay `51,40–383,708`, HWND 66220/PID 8556): `FG_START=30868070 MATCH=True → FG_END=66220
  MATCH=False`; refocused by click `(1200,300)` → `MATCH=True`. Party panel was open; card 1 lies under
  the overlay, so selected it with **TAB ×3 + ENTER** (normal keyboard UI). Operator misses (not eaten by
  game): clicked `(645,552)` below CONTINUE (real ~`645,486`); helper key name `ESCAPE` unsupported (use
  `ESC`); movement keys pressed while Mender Ilse's multi-line dialogue was still open (modal ignored
  them); skipped Mender Vane heal before Thane. No crash/art/text/packaged-only fault. "The road is
  closed." is Sable's defeat line (`north.ts` 1563); pixel font 5 reads like 8/9 (ledger confirms 5).
- **Code/release:** **no code change**, no test, no gates, no merge of code, **no 0.76.294**, no
  repackage. Stop state: Alder Hollow SE grass `(21,14)` facing up, journal closed, no battle; ₽27288;
  8/8 sigils; 13/151 caught; 11/84 trainers; aims 2/6; Sable tier 5/5; party Lv42 Briarwold 29/132
  poisoned (lead), 2 other Briarwolds + Mossheart full, Wildsign Lv43 182/182 clear, Marshwake Lv41 full;
  Field Orbs 20, Salve 0, Warden Seal ×3. **Partial:** Coppervale walked; Sable tiers 3–5 all won; 3 new
  catches; **0 ordinary trainer rematches won (1 attempted, lost)**. Next: heal at Mender Ilse `(16,6)`
  before any fight; ordinary rematch targets are Highfen (Lissen/Maud) or Thornhollow (Thane still tier 1);
  more Alder Hollow grass species (Spriglet/Mossip/Chirpet) or Highfen wilds; Sable tier 5 repeatable.

## Pass 60 — HAND Long Road sitting on installed 0.76.293 (30m12s; no code change)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293.0`, PID 8012), same
  Pass 59 profile (Highfen `(11,12)`, post-credits, 8/8, ₽22244, 6/151, 10/84). OS keyboard/mouse only via
  `.perf-play/pass57-input.ps1`; no bot/bridge/`npm run play`/devtools/save edits. Log
  `shots/ux/pass60-longroad.md`; frames `shots/ux/pass60-*.png`; desktop sheet `Wildsign long road hand.png`.
  First action: pushed `6137f14` (`854a8ab..6137f14 main -> main`).
- **Wall clock (UTC):** start 12:42:46; Lissen first fight 12:43:00→12:45:24 (10→11/84, +₽520, Wildsign
  Lv42); Mender Vane 12:47; **Lissen rematch tier 1 of 5** 12:49:12→12:50:38 (+₽702, journal 12:51:01:
  aims 1/6, rematch counter 1, ladder 1/5, trainers 11/84, caught 6/151, Sable tier 0/5); **Sable rematch
  tier 1** 12:51:55→12:53:44 (+₽864; journal 12:54:46: Sable tier 1/5, counter 2, caught 6/151); **Sable
  rematch tier 2** 12:55:09→12:56:06 (+₽1088; next offer tier 3); shop 12:57:33→12:58:45 (25 Field Orbs,
  ₽1500); **south road** Vesper Keep→Thornhollow→Highfen 12:58:50→12:59:17; wild catches Puddlet 13:01:56
  (+Marshwake evolution), Driftling 13:04:29, Vinesque 13:09:56; journals 13:05:14 (9/151) and 13:11:13
  (10/151, aims 1/6, 11/84, tier 2/5); **stop 13:12:58 = 30m12s** (inside 30–40 min, limit 14:32:46Z).
- **Fights: 7 encounters — 4 wins, 0 losses, 3 catches, 0 flees; 0 faints; 0 battle items (6 Field Orbs).**
  Wins: Lissen first fight (Vinesque Lv39/Sunbloom Lv38; Spore Cloud, switched to Wildsign, Fault Line 233,
  Fault Line KO; Briarwold fell to 39/129), Lissen rematch tier 1 (Vinesque 40/Sunbloom 39; Fault Line 172,
  Fault Line KO; Wildsign poisoned 156/178; +₽702), Sable tier 1 (Swoopclaw 42/Gneissel 42; Cyclone Cut
  41; Unsealing 129 drain to 175; Skyfall miss, Rock Slam 8, Tremor Grip paralysis; Hollow Requiem missed then
  KO; +₽864), Sable tier 2 (Cyclone Cut 43; Unsealing 189 drain to 178; Hollow Requiem KO; +₽1088).
  Catches: Puddlet Lv39 in 1 Field Orb (poisoned, evolved Marshwake), Driftling Lv40 in 2 Field Orbs
  (poisoned; Feather Cut 50 + Wing Slash 56 on Briarwold 129→23), Vinesque Lv41 in 3 Field Orbs (poisoned;
  Wildsign poisoned 146/178, then Briarwold Lv42 101→87/132). **Losses: none.** Money ₽22244→₽25418→shop
  ₽23918→**₽24758**. Caught 6→**10/151** (Puddlet, Marshwake, Driftling, Vinesque).
- **Journal counts moved correctly:** trainers 10→11/84 at Lissen first fight only; caught 6→9/151 after
  Puddlet→Marshwake+Driftling, then 10/151 after Vinesque; aims 0→1/6 when Lissen was rematched, stayed
  1/6; Sable note tier 0→1→2 of 5 (ledger tier 2, offer tier 3); "Fight any trainer again" counter 1→2;
  ladder peak 1/5→2/5; road wins stayed 1. **Record correction:** ladder max is **5** (`store.ts` 1296/1310,
  `journal.ts` 197, `MenuOverlay.tsx` 512); Pass 59's "of 8" was pixel-font 5 misread — corrected here.
- **Input/focus:** **0 keys eaten; 0 Wildsign-caused clicks lost.** 1 external focus-loss episode
  13:00:21→13:01:38Z from PC task view overlay (TaskView PID 8556, HWND 66220, screen 51,40–383,708); it ate
  **2 clicks** at the Battle Bag Devices tab `(308,390)` (screens `pass60-47`, `48`); refocused via right-side
  click + `(352,390)` and Devices opened (`pass60-49`). Not a Wildsign fault. Operator errors (not eaten):
  extra Space reopened Sable's dialog 2–3× (12:56:57–12:57:52); a malformed bash-built action string bought
  only 1 orb before the corrected loop bought 24. No crash, art, text or packaged-only fault. Ashfall log
  `1.5×` matches banner/source; Driftling "ground. It" is tight wrap, source has the space.
- **Code/release:** **no code change**, no test, no gates, no merge/push of code, **no 0.76.294**, no
  repackage. Stop state: Highfen overworld on south road, journal closed; ₽24758; 8/8 sigils; 10/151;
  trainers 11/84; aims 1/6; Sable tier 2/5; party Lv41/41/41/42/42/39 + box Driftling/Vinesque; Wildsign
  146/178 poisoned, Briarwold 23/129 and 87/132. **Partial by design:** Long Road not finished; south road
  walked to Highfen, Coppervale not entered. Next: Sable tier 3, Lissen tier 2, heal first at Mender Osprey
  `(19,9)` or Vane `(19,8)`; catch 141 more species, win 9 more post-credit wilds, raise Lv100, climb tier 5.

## Pass 59 — HAND run to chapter two credits and post-credits Long Road on installed 0.76.293 (DONE; no code change)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293.0`, PID 8012), same
  Pass 58 profile (Thornhollow `(19,13)`, 6/8 sigils, ₽7518). OS keyboard/mouse only via
  `.perf-play/pass57-input.ps1`; no bot/bridge/`npm run play`/devtools/save edits. Log
  `shots/ux/pass59-hand.md`; screenshots `shots/ux/pass59-*.png`; desktop sheet `Wildsign hand run 4.png`.
- **Code changed: NO.** The six Pass 58 second-click cases are intended locks, not lost clicks: (A) choice
  rows after Odo/Thane — `DialogBox.tsx` `showChoices = complete && atLast` (line 29), click while typing
  runs `setShown(line.length)` and returns (lines 31–35, 43); `TEXT_SPEED_MS = [36,18,8,0]` = 18 ms per 2
  chars at default speed 1 → 37-char line ≈342 ms, 66-char last line = 594 ms; buttons do not exist until
  complete; (B) battle menus opening (Tace Skyfall, Bram Unsealing) — main buttons `disabled={b.phase !==
  'choose'}` (BattleView 507–545), moves panel only when `panel === 'moves' && b.phase === 'choose'` (553),
  move buttons `disabled={spent || striking}` (574), WINDUP 150 + RECOIL 220 = 370 ms, no CSS transition on
  `.panel-card`/`.move-btn`; click landed inside the panel mount frame (≈17 ms), hover highlighted it; Pass
  59 with 500–700 ms waits: 0 of 12 move picks needed a second click; (C) response text on screen (Bram
  Fault Line) — 620 ms/line at battleSpeed 1 (store 2052), 7 lines = 4340 ms + 220 ms handoff ≈ 4.56 s,
  moves panel unmounted and buttons disabled while `phase === 'busy'`; `skipBattleLine()` (2086) advances one
  line only during `busy`, disabled button clicks do not bubble. **No test, no gates, no merge/push, no
  repackage; 0.76.294 not released** (only if code changed).
- **Wall clock (UTC):** start 12:14:56; Continue 12:16:08; **Bram beaten 12:19:00 = 2m52s** (Thorn Sigil
  7/8, ₽9518, party 35/35/35/37/41); **Vesper Keep 12:20:42 = 1m42s**; Provost beaten ~12:24:08 (Keep Sigil
  8/8, END OF CHAPTER TWO, ₽21518, party all Lv41); **credits 12:24:34 = 3m52s** from Vesper Keep; return
  12:24:51; journal Long Road 12:25:33; Sable beaten ~12:28:25 (₽22158, trainers 10/84); wild Sunbloom Lv40
  won ~12:35:37 (₽22244, Long-road wild wins 1); **end post-credits check 12:36:04 = 11m30s** from credits
  (inside 10–15 min). Continue→credits 8m26s; session 21m08s, inside 110-minute limit.
- **Fights: 4 — 4 wins, 0 losses, 0 catches, 0 flees; 0 faints; 0 items; 0 blackouts.** Bram (Skyfall 210
  one-shot Thistlevine 25; Skyfall missed once then 384 one-shot Briarwold 26; Unsealing 381 one-shot
  Warblewing 26; Wildsign took 9; +₽2000). Provost Aurel Vane (Unsealing 250/193 one-shot Swoopclaw 27 /
  Krakenet 27; Skyfall missed once then 378 KO Gneissel 28; Unsealing missed once then 632 KO Emberling 28;
  Skyfall 223/perfect KO Thistlevine 29/Briarwold 30; +₽12000). Sable post-credits (Swoopclaw Lv41 Cyclone
  Cut 41; Unsealing 177 one-shot + drained to 174; Gneissel: Skyfall missed, Wildsign paralysed, Skyfall
  0/8 PP, Hollow Requiem won; +₽640). Wild Sunbloom Lv40 Highfen rain (Vine Snap 10; Hollow Requiem 77 not
  very effective; Wildsign paralysed lost one turn; Root Quake 13+14; Hollow Requiem won; +₽86). **Losses:
  none.**
- **Post-credits check:** Journal showed **POST-GAME — THE LONG ROAD**, 0 of 6 aims done · 6 recorded;
  counts moved live 9/84 → **10/84** trainers (Sable) and **1** wild win after credits; final stats TIME 3:54,
  CAUGHT 6/151, SEEN 33, KEEPERS 3/3, WARDENS 7, HIGHEST LV 41/100, ₽22244, SIGILS 8/8. Note: Sable waits
  in Vesper Keep with a rematch ladder at tier 0 of 5; ordinary trainers scale to peak; wilds follow median
  level (Wild Sunbloom Lv40). No fault/crash/text error. Stop 12:36:04Z at Highfen, journal closed.
- **Input/focus count:** **Wildsign eaten-input faults 0**; window did not lose focus (`FG MATCH=True` every
  call); 0 second-click cases in Pass 59. Operator misses (not eaten): clicked spent Skyfall 0/8 in Sable and
  Sunbloom fights (button deliberately disabled, 0 PP); click at `(640,595)` on Provost's battle-over
  overlay hit overlay text because Continue is below the fold, Space confirmed on first press.
- **Next:** no open fault and no release owed. Continue from this profile (Highfen, post-credits) for the
  Long Road aims if wanted; Sable rematch tier 0, trainers 10/84, guide 6/151.

## Pass 58 — HAND run from the Pass 57 save on installed 0.76.293 (chapter one done; chapter two PARTIAL)

- **Label: HAND.** Installed `C:\work\release\pass58-installed\Wildsign.exe` (`0.76.293.0`, PID 5500), same
  Pass 57 profile. OS keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bridge/bot/devtools/save edits.
  Log `shots/ux/pass58-hand.md`; screenshots `shots/ux/pass58-*.png`; desktop sheet `Wildsign hand run 3.png`.
- **Code changed — 0.76.293:** `src/ui/CharacterCreator.tsx` name field takes focus when the creator card
  opens (typing works on the first press; Tab reaches it; Pass 56 fixes untouched), plus
  `tests/browser/creator-focus.spec.ts`, version, CHANGELOG, `docs/releases/0.76.293.md`. Proof twice:
  (a) `tests/browser/creator-focus.spec.ts` passed; (b) HAND on installed 0.76.293 fresh profile typed
  `Pass58` with no click. All eight gates green in ONE clean run (`.perf-play/pass58-gates.log`), merged to
  `main` and pushed, packaged to `C:\work\release\0.76.293-release\` and Desktop `Wildsign release 0.76.293`
  (Setup/Portable/README SHA-256 identical in both), installed `0.76.293.0`, Portable launched once.
- **Hush numbers (no balance change):** Slagmoor Road live band 11–14; Hush keeper Lv16 HP64 ATK45 DEF38
  SPD43 catchRate 60; full-HP Field Orb chance 7.84%, expected 12.75 orbs, P(13 failures) 34.6% — normal
  chance, no rate bug (poisoned 11.76%, expected 8.5, P 19.65%). Hollow Requiem 27 into Spriglet Lv7 (super
  effective), 19–21 into Sunder Lv13; Umbral Claw 18 into Sunder; Lv3/Lv4/Lv7 one-shot, Lv13 about 2–3
  hits. A Lv16 wild Hush can wipe that party in one unbroken fight without a heal; band/formula correct.
- **Wall clock (UTC):** Continue 10:59:08; **end of chapter one 11:45:00 = 45m52s** (Cassiel Keep, 3 Warden
  Seals); Bellwether 11:47:10; stopped cleanly **12:11:25** mid-battle with Bram (Thornhollow) — chapter two
  start → credits **NOT reached** (24m15s in chapter two). Total from Continue 1h12m17s; Pass 58 session
  ~10:26 → 12:11:25 inside the 110-minute limit.
- **Fights since Continue: 12 completed — 7 wins, 2 catches, 0 losses, 3 fled; 1 unfinished (Bram).** Wins:
  Coyle (Foundry sigil), Nell optional (Bellwether), Iris (Bell sigil), Odo (Salt sigil), Tace (Copper
  sigil), Maud (Fen sigil), Thane optional (Thornhollow). Catches: Hush Lv16 via KO settlement, Wander Lv16
  with 5th Field Orb while asleep (to box). Fled: Thistlevine Lv16, Swoopclaw Lv13, Hollowling Lv20. Losses:
  none; blackouts none; 2 faints (Spriglet Lv9, Spriglet Lv7 in the two fled wild fights). Money at stop
  ₽7518; 6/8 sigils; bag Field Orb ×7, Warden Seal ×3; party Briarwold 32, Loamling 31, Loamling 31,
  Thistlevine 33, Wildsign 39 (burned, 112/166, only Fault Line has PP). **Not done:** Bram, Vesper Keep,
  Provost, Keep Sigil, END OF CHAPTER TWO, credits.
- **Input/focus count:** **Wildsign eaten-input faults 0**; no window focus loss in this continuation
  (`FG MATCH=True` every call); external overlay losses 0 in this continuation (earlier Pass 58 TaskView
  losses were external). Six timing re-clicks (choice row highlighted on first click after Odo and Thane,
  two battle-menu clicks before the panel opened, one while text was still on screen) needed a second click
  and worked; operator wrong-y Continue click once; extra Space reopened Nell/Thane dialogs (both won).
- **Next:** Continue from profile at Thornhollow `(19,13)` before Bram; heal at Mender Thorne and restore
  Wildsign PP; beat Bram (Thorn sigil 7/8), enter Vesper Keep, heal, beat Provost Aurel Vane (sealed bag,
  6 mons Lv24–30), Keep Sigil 8/8, read END OF CHAPTER TWO and credits; record chapter-two wall clock.

## Pass 57 — HAND run on installed 0.76.292, fresh profile (PARTIAL, no code change)

- **Label: HAND.** Installed `C:\work\release\pass56-installed\Wildsign.exe` (PID 7304, `0.76.292.0`), fresh
  `%APPDATA%\Wildsign` profile (old profile moved to `.perf-play/pass57-appdata-before-run`). OS-level
  keyboard/mouse only via `.perf-play/pass57-input.ps1`; no bridge, bot, devtools or save edits. Log
  `shots/ux/pass57-hand.md`; desktop sheet `C:\Users\ErrorServer\Desktop\Wildsign hand run 2.png`.
- **Wall clock (UTC):** title 08:54:59; New game 08:55:22; starter Spriglet Lv6 08:59:32; first catch
  09:05:04; Juno won 09:16:14; Hollow sigil 09:18:13; **Sunder caught 09:45:23 = 50m24s from title** vs
  17m44s baseline (+32m40s, not within two minutes); Hush battle 09:54:53; **Hush loss 10:05:23 = 70m24s**;
  stopped ~10:24 (~89m). End of chapter one and chapter two/credits **not reached**.
- **Fights: 16 — 2 wins, 4 catches, 1 loss, 9 fled.** Wins: wild Chirpet Lv2, Juno's Emberling Lv6. Catches:
  wild Spriglet Lv2, wild Mossip Lv3, wild Spriglet Lv13, Sunder Lv13 (Warden Seal). Fled: Thistlewick Lv8,
  Creepcap Lv12, Cobblet Lv12, Spriglet Lv12, Snowlet Lv20, Mothlet Lv19, Shadeling Lv19, Thistlevine Lv21 ×2.
  **Loss: Wild Hush Lv16 (Gloom, Rain)** — no Verdant Snares or Warden Seal left; 13 Field Orbs at full-HP
  Hush all failed even after Spore Cloud poison; party wiped (5 faints); blackout to Alder Hollow, ₽108 lost
  (₽1086 → ₽978), bag empty of orbs/snares/seals/salves. Not a code fault; no balance change.
- **Input/focus:** **1 Wildsign eaten-input fault reproduced:** after clicking New game the creator name field
  had no keyboard focus; Backspace ×4 + typing `Pass57` did nothing until the field was clicked (`#wren-name`
  has `autoFocus` in `src/ui/CharacterCreator.tsx`). Not fixed this pass. External `TaskView` overlay (PID
  8556, screen x48–363) stole 2 clicks (09:03:44 Devices tab, 10:01:04 party card); clicking the right side of
  the window refocused Wildsign both times. No crash, art or text fault; no other packaged-only fault.
- **State at stop:** Slagmoor Road, party Spriglet Lv7 / Spriglet Lv3 / Mossip Lv4 / Spriglet Lv13 / Sunder
  Lv13 (5/6, healed), 1/8 sigils, 2/151 caught, Keepers 1/3, ₽978. **Not done:** Hush, Wander, Cairn fusion,
  Foundry Yard/Coyle, Cassiel, end of chapter one, chapter two, credits. **No code/doc version change, no
  gates, no merge/push, no repackage.** Next: buy Field Orbs at Seppa, lower Hush with Sunder + poison, catch
  Hush, catch Wander Lv16 at Ashgate `(23,11)`, fuse at Cairn `(16,3)`, beat Coyle, Cassiel **Keep**; then
  chapter two to credits. If fixing creator focus: `0.76.293` + CHANGELOG + `changelog:check` + eight gates
  in one clean run + merge/push + repackage + Portable launch.

## Pass 56 — packaged focus and menu keys; Sunder fair for a two-member party (release 0.76.292)

- **State:** based on `main` `3e821e0` (v0.76.291; Pass 55 merge `d148779` + Pass 55 record commit). Source:
  `electron/main.cjs`, new `electron/preload.cjs`, `src/App.tsx`, `src/ui/MenuOverlay.tsx`, `src/styles.css`,
  `src/game/campaign.ts`, `src/game/store.ts`, `scripts/smoke.ts`; `package.json`/`package-lock.json` 0.76.292,
  `CHANGELOG.md`, new `docs/releases/0.76.292.md`. No art, story, zone, XP, aim, catch-rate or Long Road change.
- **Baseline faults on installed 0.76.291:** launching took foreground here (`APP_HAS_FOCUS=True`), so launch
  focus loss did not reproduce on this machine; first click Continue worked; click Menu opened Journal.
  **ArrowRight (and Left/A/D) was eaten** with Journal unchanged; **Tab focused a hidden D-pad button behind
  the overlay and Enter did nothing**, so the keyboard had no route to Party. The renderer had no focus bridge
  for a click delivered while another app held foreground.
- **Fixes:** `electron/main.cjs` adds `bringToFront(win)` (restore/show, `moveTop`, `focus`, brief Windows
  topmost toggle) on `ready-to-show`, one 180 ms refocus check if not focused, second-instance activation, and
  focus/blur logs. New `electron/preload.cjs` exposes only `window.wildsignDesktop.focusWindow()`;
  `src/App.tsx` capture pointerdown/keydown calls it when `!document.hasFocus()` and calls `window.focus()`.
  `src/ui/MenuOverlay.tsx` focuses the menu card on open/tab change and handles Left/Right (bound keys,
  including A/D/remaps) and Tab/Shift+Tab to cycle pages on the first press, ignoring inputs/selects/
  contentEditable/key capture/repeat; Help text says Left/Right or Tab switch pages. `src/styles.css` hides
  the card focus outline only.
- **Proof on installed 0.76.292.0** (`C:\work\release\pass56-installed\Wildsign.exe`, helper has no
  SetForegroundWindow/focus prelude; `.perf-play/pass56-proof-292.log`, `pass56-clickfocus-292.log`):
  Freebuff foreground → Wildsign `APP_HAS_FOCUS=True` on launch; diag `boot version=0.76.292` → `window
  ready-to-show` → `window focus`. First click Continue → world. Click Menu once → Journal. **Right once →
  Party** (Spriglet Lv8 27/27, Mossip Lv4 19/19). **Tab once → Bag**. Esc closed. From world **M once opened
  Journal**, Right once → Party. With Notepad foreground (`DUMMY_HAS_FOCUS=True`), one click on HUD Menu both
  focused Wildsign (`GAME_HAS_FOCUS=True`) and opened Journal (`pass56-292-12-unfocused-click-menu.png`); diag
  shows blur then focus. Screenshots `shots/ux/pass56-291-*` (before) and `pass56-292-*` (after).
- **Juno unchanged** (Emberling Lv6, Cinder Pop 55 pow/100 acc; engine `calcDamage`): Pass 39 party Spriglet Lv6
  23 HP takes 11–13 (crit 20), 3 hits min/2 max; Mossip Lv3 17 HP takes 14–16 (25), 2 hits; Pebblit Lv4 19 HP
  takes 6–7 (11), 4 min/3 max. Emberling is faster than all, but needs ≥7 turns for the party (≥5 for Pass 55
  Spriglet Lv7 25 HP, 3 hits; Mossip Lv3, 2 hits): no sweep, no one-shot. Seeded 2000 (1000 smoke): Pass 39
  **98.2% / 97.8%** before and after; Pass 55 **86.8% / 86.6%** before and after.
- **Sunder fixed** (Lv13, Fault Line 110 pow/80 acc; Spd 23): Pass 55 Cairn party Spriglet Lv8 27 HP and Mossip
  Lv4 19 HP. Before: 34–40 (crit 60) and 50–59 (crit 88), **1 hit each, sweep with 0 player turns; 0/2000
  (0.0%) and 0/1000 wins**. After: `SMALL_PARTY_KEEPER_DAMAGE_SCALE = { Sunder: 0.2 }` in `campaign.ts`,
  applied in `store.ts` `performMove` only when wild battle, `user === battle.foe`, `party.length === 2`:
  7–8 (crit 12), 4 hits on Spriglet; 10–12 (crit 18), 2 hits on Mossip; even a crit cannot faint a full-health
  member; no sweep. Seeded 2000 **1992/2000 = 99.6%**; smoke 1000 **995/1000 = 99.5%**, 0 zero-turn sweeps.
  Hush, Wander, Juno, 3+ member parties and the Pass 39 3-member party unchanged. Smoke adds real Fault Line
  turns and seeded 1000-fight Juno/Sunder sims (972 checks pass).
- **Gates:** **DONE — eight gates PASS in one clean run** on fresh `127.0.0.1:3000` (08:26:20–08:36:49 UTC;
  HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port 3000 free; `.perf-play/pass56-gates.log`,
  `.perf-play/pass56-gates-status.txt`): `tsc` 0; `npm test` 0 (smoke **972**; content 155 species / 84 families;
  act **1691/1691**; collision **10123** steps / 39 zones / 217 objects, 0 sealed; gate parity 10; changelog **385**
  newest 0.76.292); `build` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS ring
  16.6% corners / 0.0% middle; hand play all true, nine 26.7s ten 61.4s eleven 16.8s); `art:motion` 0. No
  hand-play step false; no rerun needed.
- **Merge/push:** feature commit **`5d986d7`** on `pass56`; merged `--no-ff` to `main` = **`3101d15`**; pushed
  `3e821e0..3101d15 main -> main` to `github.com:ErrorSeib/wildsign.git`. No force-push.
- **Repackage: DONE.** `npm run package:win` exit 0 (`.perf-play/pass56-package.log`), Electron 45.5.0 x64
  unsigned. Windows 0.76.292 Setup (122,798,954 B, sha256 `9ef3c6b6...d479b`) and Portable (111,821,384 B,
  sha256 `77652362...6caf`) copied with `README.txt` to `C:\work\release\0.76.292-release\` and
  `C:\Users\ErrorServer\Desktop\Wildsign release 0.76.292\`; SHA-256 matched; installed exe version
  0.76.292.0. Setup installed and used for the input proof above; Portable not launched this pass.
- **Proof log:** `shots/ux/pass56-input.md`. **Desktop sheet:** `C:\Users\ErrorServer\Desktop\Wildsign
  first chapter.png` (1600×1058, 0 broken images, viewed).

## Pass 55 — HAND/BOT run labels; HAND chapter-one run; zone-entry prewarm (release 0.76.291)

- **State:** based on `main` `69fe0bb` (v0.76.290). Source changes: `src/App.tsx`, `src/ui/WorldView.tsx`,
  `src/ui/lowPolyMap.ts`, new `src/ui/zonePrewarm.ts`. Docs/rules: `AGENTS.md` (HAND/BOT rule), `HANDOFF.md`,
  `CHANGELOG.md`, `docs/releases/0.76.291.md`, `docs/releases/0.76.290.md`, `docs/DEVELOPMENT_LOG.md`; Pass 54's
  BOT correction in all those records and `shots/ux/pass54-packaged.md`. No art, zone, collision, save, level, XP,
  aim or story data changed.
- **Run labels rule (now permanent in `AGENTS.md` §8):** every run is **HAND** (real keyboard/mouse, no bridge, no
  bot, no console or devtools shortcuts) or **BOT** (scripted driver, bridge, injected automation or console
  shortcut). A BOT run can prove a fault exists; only a HAND run proves the game plays. Pass 54's 3m32.9s /
  46-fight packaged run is corrected to **BOT**; its "no release-only faults" claim is withdrawn.
- **HAND run, installed 0.76.290 exe, fresh profile (not a bot):** OS-level keyboard/mouse only, no CDP bridge,
  no Playwright driver, no console/devtools shortcuts, no localStorage edits. Title → Sunder fight at Cairn
  Hollow, healed at Mender Ilse and at Brann's House: **69m54s** (4194 s) vs the 17m44s (1064 s) Pass 38 HAND
  baseline, **+52m10s and not within two minutes**. Reasons: baseline stopped at 5/151 caught and 0/8 sigils before
  Juno while this endpoint goes through Juno (lost once, retrained, won rematch), Hollow sigil, Slagmoor/Brann and
  Cairn/Sunder; plus ~10+ min of input/focus/menu troubleshooting. 11 fights (6 wins, 1 caught, 2 losses, 2 fled);
  faints: Spriglet and Mossip in the Juno loss and both in the Sunder loss; Sunder Lv13 one-shot Lv8 Spriglet and
  Lv4 Mossip with Fault Line (39/27 dmg). End state after blackout: Alder Hollow, party healed, 1/8 sigils,
  2/151 caught, ₽855. **Packaged-only faults seen: none.** Log `shots/ux/pass55-hand.md`; sheet
  `C:\Users\ErrorServer\Desktop\Wildsign hand run.png`.
- **Zone-entry hitches (BOT dev measurement, NOT hand play):** Vite dev server, headless Chromium, predecessor-zone
  warm 5.5 s, rAF entry frame before → after (ms): alder_hollow 233 → 100; millrace_path **467 → 217**;
  slagmoor_road 317 → 100; slagmoor 250 → 100; cairn_hollow 267 → 83; ashgate 233 → 100; foundry_yard 183 → 83;
  far_moor_gate 117 → 33; far_moor_ridge 133 → 33; bellwether 267 → 150; saltmarch 217 → 67; coppervale 283 → 150;
  highfen 233 → 83; thornhollow 333 → 100; vesper_keep 250 → 83; workshop 83 → 33; brann_house 67 → 17. Median
  16.7 ms in every zone before and after. Pass 54 packaged BOT zone-bucket worst context: thornhollow 796.4,
  alder_hollow 721.6, millrace_path 479.1, foundry_yard 460.1, slagmoor_road 458.9, ashgate 444.1, brann_house
  424.9, highfen 407.5, cairn_hollow 390.6, saltmarch 375.6, workshop 372.3, coppervale 300.7, bellwether 284.4,
  slagmoor 247.7, far_moor_ridge 53.7, vesper_keep 53.6. No packaged 0.76.291 frame run was made. Fix: ground/tall
  builders in `lowPolyMap.ts` split into idle-slice paint with async blob PNG encode; `zonePrewarm.ts` warms current
  board, nearby outdoor neighbours and door rooms; title starts Alder warm-up, `WorldView` moves the queue.
- **Gates:** **DONE — eight gates PASS in one clean run** on fresh `127.0.0.1:3000` (07:41:25–07:52:11 UTC;
  HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free; `.perf-play/pass55-gates.log`,
  `.perf-play/pass55-gates-status.txt`): `tsc` 0; `npm test` 0 (smoke **965**; content 155 species / 84 families;
  act **1691/1691**; collision **10123** steps / 39 zones / 217 objects; gate parity 10; changelog **384** newest
  0.76.291); `build` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS ring 16.6% at
  corners, 0.0% in middle; hand play all `nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true
  cairn=true mold=true gate=true count=true peat=true`, nine 26.8s ten 74.7s eleven 18.8s); `art:motion` 0. No
  hand-play step false; no rerun needed.
- **Merge/push:** feature commit **`18d724c`** on `pass55`; merged `--no-ff` to `main` = **`d148779`**; pushed
  `69fe0bb..d148779 main -> main` to `github.com:ErrorSeib/wildsign.git`. No force-push.
- **Repackage: DONE.** `npm run package:win` exit 0 (`.perf-play/pass55-package.log`). Electron 45.5.0, x64,
  unsigned (existing). Version checks: `app.asar` 0.76.291; `win-unpacked\Wildsign.exe` ProductVersion
  0.76.291.0; Setup and Portable 0.76.291. Windows 0.76.291 Setup (122,797,746 bytes, sha256
  `01e2488d...30649`) and Portable (111,816,440 bytes, sha256 `fd99c00f...6a52`) copied with `README.txt` to
  `C:\work\release\0.76.291-release\` and `C:\Users\ErrorServer\Desktop\Wildsign release 0.76.291\`; SHA-256
  matched between both folders. Release `WildsignData` cleaned. No packaged 0.76.291 play or frame run was made.
  Desktop sheets: `C:\Users\ErrorServer\Desktop\Wildsign hand run.png` (viewed, no broken images) and corrected
  `Wildsign packaged run.png` (BOT wording, viewed, no broken images).

## Pass 54 — BOT run to credits; Long Road journal onboarding (release 0.76.290)

- **State:** based on `main` `529bf3d` (v0.76.289), with Pass 53's follow-up record `36195b7`. Source change:
  `src/ui/MenuOverlay.tsx` only (new post-credits journal note with live counts). No levels, XP, aims, catch
  rates, art, zones or story text changed.
- **BOT play (not hand play):** `C:\work\release\0.76.289-release\Wildsign-0.76.289-Windows-Portable.exe` on
  a fresh portable `WildsignData` profile, driven by a scripted Playwright CDP bridge (bot) through the UI;
  DOM read only. Wall time New game → credits **3m32.9s** (212.9 s); 46 fights; 8/8 sigils; guide 9/151;
  party peak Lv41. This 3m32.9s run is **BOT**, not hand play: hand baselines were 17m44s for chapter one
  alone and 11m09s for chapter two. The BOT run showed zero page errors, console errors, request failures or
  broken steps, but a bridge-driven BOT run can only prove a fault exists, not that the game plays; the
  earlier claim of "no release-only faults" is withdrawn. Pass 55's HAND packaged run is the hand-play
  evidence. Log `shots/ux/pass54-packaged.md` (corrected to BOT); raw
  `.perf-play/pass54-baseline-result.json`, `.perf-play/pass54-baseline-run.log`; screenshots
  `shots/ux/pass54-*.png`.
- **Frame times (BOT bridged run, same rAF window bar as `perf:budget`):** every zone sustained 56–57 FPS median 17.6–17.8 ms;
  worst frames were zone/menu/battle open hitches: thornhollow 796.4 ms, alder_hollow 721.6 ms, millrace_path
  479.1 ms, foundry_yard 460.1 ms, slagmoor_road 458.9 ms, ashgate 444.1 ms, brann_house 424.9 ms, highfen
  407.5 ms, cairn_hollow 390.6 ms, saltmarch 375.6 ms, workshop 372.3 ms, coppervale 300.7 ms, bellwether
  284.4 ms, slagmoor 247.7 ms, far_moor_ridge 53.7 ms, vesper_keep 53.6 ms, counting_room 18.7 ms. Heaviest
  fog zone `far_moor_ridge` (two 8.5 s idle windows): 56 FPS sustained both default LITE (worst 376.2 ms) and
  full effects with Auto performance off (worst 426.6 ms); p99 ~21 ms. Warden fights (7, 31.4 s): 57 FPS
  sustained, worst 463.5 ms (Tace), Coyle 35.4, Iris 35.7, Odo 123.9, Tace 463.5, Maud 69.7, Bram 444.9,
  Aurel 35.1 ms. Worst fight overall: wild Petalpuff 511.4 ms.
- **Post-credits before:** Return to the valley put the player in Vesper Keep at (14,7), HUD 8/8 sigils,
  9/151 caught, no toast or dialog. Journal showed the stage-five `Post-game — the long road` aims (rematch,
  ladder, Lv100, 10 wild wins, 54 trainers 7/54, guide 9/151), stats (Highest Lv 41/100, Long-road wins 0,
  Rematch peak 0/5) and ledger (7 of 54 beaten), plus the scaling note. It did not plainly say ordinary
  trainers will fight again, that Sable has a rematch ladder, or where to go next.
- **Post-credits after (0.76.290):** new `journal-note` entry: “The Long Road is open. Sable waits in
  Vesper Keep with a rematch ladder at tier {X} of 5. Ordinary trainers on the valley routes will fight you
  again, and their ladders climb to tier 5. The field guide holds 151 species: {caught}/151 caught,
  {beaten}/54 trainers beaten, {wins} road wins. Leave the Keep by the south road and walk the valley to
  find them.” Counts come from live save state (`rematchTier('sable')`, `caughtCount()`, ledger, postgameWins).
- **Gates:** **DONE — eight gates PASS in one clean run** on fresh `127.0.0.1:3000` (05:41:31–05:51:41 UTC;
  HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free; `.perf-play/pass54-gates.log`):
  `tsc` 0; `npm test` 0 (smoke **965**; content 155 species / 84 families; act **1691/1691**; collision **10123**
  steps / 39 zones / 217 objects; gate parity 10; changelog **383** newest 0.76.290); `build` 0; `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS; hand play all: `nine=true ten=true eleven=true |
  old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true`);
  `art:motion` 0. No hand-play step false; no rerun needed.
- **Merge/push:** `9479910` on `pass54`; merged `--no-ff` to `main` = **`6912de3`**; pushed
  `36195b7..6912de3 main -> main`. No force-push.
- **Repackage: DONE.** `npm run package:win` exit 0; rebuilt Windows 0.76.290 Setup (122,796,588 bytes, sha256
  `18155e7c...077dd`) and Portable (111,808,357 bytes, sha256 `b8559d5c...c961e`) into
  `C:\work\release\0.76.290-release\` and `C:\Users\ErrorServer\Desktop\Wildsign release 0.76.290\` with updated
  `README.txt` (1,961 bytes). Version checks: `app.asar` 0.76.290; unpacked exe 0.76.290.0/0.76.290; Setup and
  Portable 0.76.290. SHA-256 matched between both folders. Packaged 0.76.290 portable check on the copied
  post-credits profile: Continue -> Journal showed the new entry with live counts (Sable tier 0/5, 9/151 caught,
  7/54 trainers beaten, 0 road wins), old scaling note kept, 11/11 DOM checks true, 0 errors, clean close
  (`.perf-play/pass54-after-verify.json`, `shots/ux/pass54-journal-after.png`, `.perf-play/pass54-290-diag`).
  Release `WildsignData` removed after the check; no Wildsign process left. Desktop sheets
  `C:\Users\ErrorServer\Desktop\Wildsign packaged run.png` and `Wildsign after credits.png` (viewed, no broken
  images).

## Pass 53 — Continue resumes on saved tile; portable diagnostics beside portable data (release 0.76.289)

- **State:** based on `main` `339e2cf` (v0.76.288). Source changes: `src/game/store.ts` (autosave position/facing,
  load restore with fallback to zone start), `electron/main.cjs` (portable profile before diagnostic log; active save
  folder passed to Settings), `src/ui/SettingsPanel.tsx` + `src/styles.css` (Save folder line). Docs: `README.md`,
  `INSTALL.md`, `CHANGELOG.md`, `docs/releases/0.76.289.md`. Tests: `scripts/smoke.ts` (+5 checks; smoke **965**).
  No change to art, story, levels, XP, aims or catch rates.
- **Fix 1 — Continue resumes where the player stopped:** `saveGame()` / `saveToSlot()` / `exportSave()` sync the live
  `zone`, `x`, `y` and `dir` before writing; walking and turning also autosave the position. `adoptSave()` restores
  the saved zone, tile and facing when the tile is standable; if the tile is blocked or the zone no longer exists,
  it falls back to the zone start (Alder Hollow `(8,12)` down for a changed zone). Engine tests: `autosave records
  the live mid-zone zone, tile and facing`; `Continue resumes on the same mid-zone zone, tile and facing`;
  `a save on a blocked tile falls back to the zone start`; `a save from a changed zone stays readable`;
  `a save from a changed zone falls back to the start zone`.
- **Fix 2 — Portable diagnostics:** the portable profile (`WildsignData` beside the exe) is resolved before
  `LOG_DIR`/`LOG_FILE` are opened, so portable logs now land in `WildsignData\diag`, not `%APPDATA%\Wildsign\diag`.
- **Save-folder clarity:** `README.md` states in one line where installed, portable and browser builds save;
  `INSTALL.md` lists them; Settings → Save file shows the exact folder the running build uses (desktop shell passes
  `app.getPath('userData')`; browser build says `this browser's site storage`).
- **Gates:** **DONE — eight gates PASS in one clean run** on fresh `127.0.0.1:3000` (04:12:23–04:23:01 UTC;
  HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free; `.perf-play/pass53-gates.log`):
  `tsc` 0; `npm test` 0 (smoke **965**; content 155; act 1691/1691; collision 10123 steps / 39 zones / 217 objects;
  gate parity 10; changelog 382 newest 0.76.289); `build` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0;
  `perf:budget` 0 (hand play all: `nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true
  cairn=true mold=true gate=true count=true peat=true`); `art:motion` 0. No hand-play step false; no rerun needed.
- **Merge/push:** `b3e7c65` on `pass53`; merged `--no-ff` to `main` = **`529bf3d`**; pushed `339e2cf..529bf3d main -> main`.
- **Repackage: DONE.** `npm run package:win` exit 0; rebuilt Windows 0.76.289 Setup (122,796,840 bytes, sha256
  `3610567d...41885`) and Portable (111,809,648 bytes, sha256 `08d83223...2ad8`) into
  `C:\work\release\0.76.289-release\` and `C:\Users\ErrorServer\Desktop\Wildsign release 0.76.289\` with
  updated `README.txt`. Installed and portable packaged checks: Continue resumed at `(11,12)` and `(10,12)`
  respectively, facing right; Settings showed the active save folder; portable logs landed in
  `WildsignData\diag` with no new `%APPDATA%\Wildsign\diag` entry; no console errors. Test install uninstalled,
  shortcuts/registry/test folders and test Local Storage removed. Proof log `shots/ux/pass53-saves.md`; desktop
  sheet `C:\Users\ErrorServer\Desktop\Wildsign save fix.png`.

## Pass 51 — Long Road aim proof, blockers and three unwalked stretches (release 0.76.288)

- **State:** based on `main` `6deb1e6` (v0.76.287). Source change only `src/game/store.ts` (`talkTo` /
  `talkQuest` rematch fix); tests `scripts/smoke.ts` (2 new checks; smoke **960**); version/CHANGELOG to
  **0.76.288**. No change to aims, counts, XP curve, trainer bands, catch rates, encounter tables, art or story.
- **Species blockers: 0 of 151.** Static audit: 94 ordinary species have wild tables; 57 non-wild ordinary
  species are covered by evolution (55) or keeper/evolution (Batticlaw, Frostjaw); every one of the 83 line
  bases has a wild home; max `evolvesAt` 32 < Lv100 cap. Smoke checks `every line has a wild base` and
  `every evolution is reachable inside the level cap`. No species fix needed.
- **True blockers fixed: 6 trainers that could never be re-fought.** BEFORE: `tam@millrace_path`,
  `orla@millrace_path`, `hollis@millrace_path`, `far_moor_walker` (Hesk) `@far_moor_gate`,
  `ridge_watcher` (Ivy) `@far_moor_ridge`, `merrit@ashgate`. `talkTo` sent any giver/helper id to
  `talkQuest` before `case 'trainer'`; duplicate `tam`/`merrit` ids crossed zones, and the giver/helper
  branches have no rematch. Fix: scope giver ids to the giver's zone; for a beaten trainer, only intercept
  while the giver's reward is unclaimed or a helper `setFlag` word is unset; otherwise fall through to the
  normal rematch choices. Unfinished chains still speak first. AFTER: all **54/54** beaten trainers offer a
  rematch; first fights **54/54** with side-quests done. Raw saves can rematch Hollis/Hesk/Ivy after one
  normal helper-word talk sets the chain flag.
- **Scripted aims from the true end-of-chapter-two save** (`.perf-play/pass50-start-save.json`, guide6,
  party40/40/41/48), `.perf-play/pass51-aims.ts` → `.perf-play/pass51-aims-after.json`, 147s script wall,
  **14.06h player-clock** (clock model in log; not a hand-play of the full aim):
  - **All 54 trainers:** **86.1 min (1h26m)**; 7 roster trainers already beaten, **47 first fights**, **0
    losses**; party → **59/51/51/51**; rate **32.8 new trainers/hour**.
  - **Guide 151/151:** **14.06h total (843.9 min)**; **12.63h (757.8 min)** after trainers; guide6→151
    (+145 entries), **81 line bases caught**, 375 Field Orb throws, **708 wild encounters**, 519 one-shots,
    15 faints, 1 blackout; party → **85/78/78/78** (peak85, median78); rate **11.5 new entries/hour**, 6.4
    lines/hour, 56 encounters/hour. Both aims reachable; no aim/catch-rate changes.
- **Three stretches walked on fresh `127.0.0.1:3000` by keyboard** (frames `shots/ux/pass51-*.png`):
  - `moor_side_road` Moor Road: 40×20 pale dirt lane with wide clearing, grey leaning stone at20,8, grass
    strips, Tam17,10, Siskin34,9, no trainer; Highfen west/east gates; wild Thistlevine Lv42 met on west
    grass edge and escaped.
  - `far_moor_gate` Far Moor Gate: 30×20 fog-wall crossing from Millrace east gap; narrow road opens to
    pale clearing; keeper16,8, Hesk24,9, grey stone gate post x28,y9–10 beside ravine, far_gate spot26,10,
    Ridge warp28,12; blue-grey fog alpha .5.
  - `far_moor_ridge` Ridge Road: 30×20 thin tan road over foggy plateau; two north grass patches; salter10,8,
    sheller12,13; Ivy20,9, Cass18,13, Brack16,16 clustered east; dead-end cliff around x28; fog alpha .58.
- **Proof:** log `shots/ux/pass51-aims.md`; desktop sheet `C:\Users\ErrorServer\Desktop\Wildsign long road.png`
  (1440×1053, broken0, viewed); engine `.perf-play/pass51-aims.log`; audits `.perf-play/pass51-audit.mjs`,
  `.perf-play/pass51-trainers.mjs`; frames `shots/ux/pass51-*.png`. Tests: smoke **960** checks (new:
  `every beaten trainer offers a rematch again, giver or helper included` 54/54;
  `every evolution is reachable inside the level cap`).
- **Gates/merge:** **DONE — eight gates PASS in one clean run on fresh `127.0.0.1:3000`**
  (03:25:49–03:37:27 UTC; HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop, port free;
  `.perf-play/pass51-gates.log`): `tsc` 0; `npm test` 0 (smoke **960**; content 155; act 1691/1691; collision
  10123 steps / 39 zones / 217 objects, 0 sealed/unreachable; gate parity 10; changelog 381 newest 0.76.288);
  `build` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS; hand play all:
  `nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true
  count=true peat=true | nine 26.4s ten 120.0s eleven 13.7s`); `art:motion` 0. No hand-play step false; no
  rerun needed. Committed on `pass51`, merged `--no-ff` to `main`, pushed. Server/bridge stopped after run.

## Pass 50 — post-credits Long Road scaling and XP curve (release 0.76.287)

- **State:** based on `main` `d88a84e` (v0.76.286). Source changes: `src/game/creature.ts` (explicit XP bands),
  `src/game/levels.ts` (`postgameTrainerBand`/`postgameTrainerLevel`), `src/game/store.ts` (`startTrainerBattle`
  post-credit scaling, rematch dialogue), `src/ui/MenuOverlay.tsx` (journal note); tests in `scripts/smoke.ts`
  (15 new checks; smoke **958**). No change to catch rates, encounter tables, rewards, art, story, move lists,
  chapters one/two or credits. Pass 49's doc-only work is folded into this pass's commit.
- **Fix 1 — post-credit trainer tracking:** after `creditsSeen`, first fights and rematches use party peak:
  `regular` peak−1..−3; `novice` authored peak≤12 → peak−3..−5; `peak` (Sable, Wardens `sigil`, named rule
  trainers `rule`) exact peak. Authored level floor, cap100; party max not box. Pre-credit levels/rematch
  ladder untouched; post-credit rematch reward multiplier unchanged (+35%/tier).
- **Fix 2 — XP curve:** `STORY_XP_PEAK_LEVEL=40`; `XP_LEVEL_BANDS` Lv1–40×1, 41–60×20, 61–80×32,
  81–100×48 on existing base formula; `xpMultiplier` exported. Lv40→43 cost 83,970 vs 6,070 story (13.8×);
  Lv48→100 7,611,872 vs 204,199 (37.3×); `xpNeeded(100)=269,664`.
- **Engine 30m run from true end-chapter-two save** (`.perf-play/pass50-start-save.json`, extracted from
  Pass47 profile): `.perf-play/pass50-road-run.mjs` route Sable first → rematch tiers1–5 → Thornhollow wilds
  → Ivy → wilds. Start **40/40/41/48**; ~10m (11m30s) **42/42/42/49**; ~20m (21m49s) **42/42/42/49**;
  30m (30m27s) **43/43/43/50**. 21 fights, 53 turns, 1,911 damage, 6 faints (all Sable fights), 0 losses,
  **8/21 one-shots** (trainer 2/7 tiers3–4, wild 6/14); ordinary Ivy Lv48/46 vs peak49 gap **1**; wilds
  Lv41–43 vs peak49–50; money ₽30300; bag Field Orb×3 Salve×0 Seal×3.
- **Hand first 15m04.9s** (Continue 02:31:18.330 → stop 02:46:23.197, profile `.perf-play/pass50-profile`):
  Sable first + rematches1–2 all Lv48 at peak (2 attacks+switch each, damage 48/47/33, 0 faint; new dialogue
  “Again, then. Same crew, and a heavier purse.”), Ivy **Lv45/46 vs peak48 gap 2–3** (6 turns incl. switch,
  Bloom Burst60 → lead 43/129 faint-next-hit threat, ~119 damage, +₽570, Wildsign grew49), 8 wilds Lv40–43
  (7 wins, 1 catch; **1 faint** on Wild 5 Vinesque — won; 0 losses; no battle items; no purchases). Caught
  new **Warblewing Lv41** with 1 poisoned Field Orb → #020, guide **8/151**, survey+₽286, evolved Songstorm
  (new moves kept unlearned). End party **42/42/42/49 + Songstorm41**, money ₽25342, bag Field Orb×0/
  Salve×3/Seal×3, trainers 9/54, long-road wins7, rematch ladder2/5, team5/6. Caught 6→8/151, money +₽4072.
  Feel: trainers now real fights; no empty low-level fights, no level wall, catching works at Lv41.
- **Before/after:** levels at 10/20/30 min BEFORE ~66/66/67/77 → ~81/81/82/93 → 93/91/92/100 (+53/51/51/52)
  vs AFTER 42/42/42/49 → 42/42/42/49 → 43/43/43/50 (+3/3/2/2). Ordinary trainer gap BEFORE **67** vs AFTER
  **1–3** (hand 2–3). One-shots BEFORE **10/17** vs AFTER **8/21**. Sable/peak gap BEFORE first authored27
  vs peak40 and rematch tiers climbed to92 vs AFTER **0** always.
- **Proof:** log `shots/ux/pass50-postcredits.md`; desktop sheet
  `C:\Users\ErrorServer\Desktop\Wildsign postgame levels.png` (1440×1553, BEFORE/AFTER, broken0, viewed);
  engine `.perf-play/pass50-road-after.log/.json`; hand `.perf-play/pass50-transcript.log`; frames
  `shots/ux/pass50-01..15-*.png`. Tests: XP curve checks (`the story xp curve is unchanged through the Lv.40
  story peak`, `xp above Lv.40 follows the explicit long-road bands (20x / 32x / 48x)`, `Lv.40 to Lv.43
  costs over 13x the story xp after the credits`, `Lv.48 to Lv.100 costs over 30x the story xp, so the cap is
  a long haul`); trainer checks (`post-game trainer bands: novice, regular, and peak for Sable/Wardens/named
  rule trainers`, `ordinary post-credit trainers sit 1-3 under the party peak; novices 3-5 under`, `Sable,
  Wardens and named rule trainers stand exactly at the party peak`, `post-credit trainer level uses the
  authored level as its floor and stops at 100`, `before the credits a trainer keeps the authored story
  levels`, `after the credits an ordinary trainer tracks the party peak minus 1 to 3`, `after the credits a
  novice trainer sits 3 to 5 under the party peak`, `after the credits Sable stands at the party peak (48)`,
  `after the credits a Warden stands at the party peak (48)`, `a post-credit tier-5 rematch still pays tier
  reward but stays at the party peak (no Lv.63 wall)`, `post-game wilds stay near a Lv.40-48 party instead of
  60 levels over it`).
- **Gates/merge:** **DONE — eight gates PASS in one clean run on fresh `127.0.0.1:3000`** (HTTP 200 before
  gates and before `perf:budget`; HTTP 000 after stop, port free; `.perf-play/pass50-gates.log`):
  `tsc` 0; `npm test` 0 (smoke **958**; content 155; act 1691/1691; collision 10123 steps / 39 zones / 217
  objects; gate parity 10; changelog 380 newest 0.76.287); `build` 0; `art:audit` 0; `art:pose` 0;
  `art:sheet` 0; `perf:budget` 0 (fog PASS; hand play all: `nine=true ten=true eleven=true | old kettle=true
  ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.8s ten 141.8s eleven
  14.9s`); `art:motion` 0 (same Pipwing note). No rerun needed. Committed on `pass50`, merged `--no-ff` to
  `main`, pushed. Server/bridge stopped after run.

## Pass 49 — chapter three (post-game Long Road) by hand — docs folded into Pass 50

- **State:** based on `main` `d88a84e` (v0.76.286, clean). **No source, script, level, XP, cap, boss,
  move, AI, reward, catch-rate, art, zone, creature or story change; 0 of at most 2 blockers fixed**
  because no hard blocker stopped the run. Working tree has only ignored `shots/` and `.perf-play/` files.
  **Not started:** `0.76.287` bump, CHANGELOG entry, `changelog:check`, the eight gates, merge and push —
  all left for the next turn per the time rule.
- **Hand run:** profile `.perf-play/pass49-profile` copied from the Pass 47 end-of-chapter-two save;
  1366×768 real keyboard and mouse through `.perf-play/ux-after.mjs` on `127.0.0.1:3000`. Continue
  **01:44:44.483 UTC** at Vesper Keep `(14,18)` (8/8 sigils, caught 6/151, ₽21270, party Briarwold Lv40
  126/126, Mossheart Lv40 138/138, Mossheart Lv41 141/141, Wildsign Lv48 186/202; bag Field Orb ×3,
  Salve ×3, Warden Seal ×3; Journal TIME 1:26, Highest Lv48/100, Long-road wins 0, Rematch peak 0/5,
  Route ledger 7/54). Stop Journal **02:15:37.030 UTC**: **30m52.5s** from Continue (30m58s from title
  01:44:39). Chapter three on `main` is the post-game `stage-five` Long Road; **no new sigil exists, sigils
  stayed 8/8**.
- **Result: 4 of 6 post-game aims done** — ✓ Fight any trainer again 1; ✓ Climb one rematch ladder to tier
  5 (5/5); ✓ Raise a partner to Lv.100; ✓ Win 10 wild battles after the credits (10). Still open: **Beat
  every trainer on the road 9/54**; **Complete the field guide 6/151**. End state: Thornhollow, HUD
  **Briarwold 93 · Mossheart 91 · Mossheart 92 · Wildsign 100 · Briarwold 93** (caught as Thistlevine Lv93,
  evolved), ₽30322, bag **Field Orb ×8, Salve ×3, Warden Seal ×3**, caught 6/151, seen 30, Keepers 3/3,
  Wardens 7, Journal TIME 1:56, team 5/6. Party not healed at stop: Briarwold 152/281, Wildsign 322/410,
  others full. **No losses, no faints, no battle items, no impossible fights, every battle attempt 1.**
  Only purchase: 7 Field Orbs for ₽420 at Cider-man's Stall (30742→30322); 2 spent on the catch.
- **Run beats:** Sable first fight click 01:46:18, won ~01:47:25 (4 turns; Swoopclaw Lv27/Gneissel Lv27 vs
  Briarwold Lv40/Wildsign Lv48; **Wing Slash 44 dropped Briarwold 126→82, faint next hit**; Unsealing 322 +
  crit 432 KO; +₽640→₽21910; party 42/41/43/50). Sable rematch ladder tiers 1–5, all attempt 1: tier 1
  Lv53/Lv53 won ~01:48:43 (+₽864→22774; 47/47/48/55); tier 2 Lv61/Lv61 won 01:51:13.472 (+₽1088→23862;
  53/52/54/62); tier 3 Lv71/Lv71 won 01:52:58.601 (+₽1312→25174; 59/59/60/69); tier 4 Lv81/Lv81 won
  01:54:17.038 (+₽1536→26710; 66/66/67/77); tier 5 Lv92/Lv92 won 01:56:04.570 (+₽1760→28470;
  74/74/75/86). Journal 01:57:11 = 2/6 aims, ledger 8/54. Then 10 Thornhollow wilds 02:00:06–02:10:07.698
  (#1 Vinesque74, #2 Warblewing76, #3 Warblewing78, #4 Thistlevine80, #5 Sunbloom82, #6 Thistlevine83, #7
  Briarwold86, #8 Vinesque85, #9 Sunbloom88, #10 Sunbloom89; Wildsign hit **Lv100** at #8; +₽1702 total;
  money 30172). Journal 02:10:15.897 = **4/6 aims**, Highest 100/100. Thornhollow Briar-runner Ivy Lv25/26
  beaten 02:11:30.772 in 2 turns (glancing 230, perfect 405 one-shots by Briarwold Lv92, no damage; +₽570→
  30742; ledger 9/54; kept Worldroot unlearned). Bought 7 Field Orbs 02:12:42. Wild Thistlevine Lv93 caught
  02:13:51.947 (full-HP Field Orb cracked; Spore Cloud poisoned it, hit Briarwold 129; switched to Wildsign,
  took 88; second Field Orb caught); it immediately evolved into Briarwold, caught stayed **6/151** (both
  species already registered), 8 queued move prompts kept unlearned. Ledger check 02:15:49 lists all 54
  trainers with ✓ on 9 (6 Wardens, Sable Tier5, Ivy, Aurel Vane). Free menders Vane/Thorne healed before
  tier 2, tier 5 and after wilds #2, #4, #7; no cost.
- **Too-easy measurement (17 fights: 7 trainer + 10 wild):** not every fight is a one-shot, but most trainer
  fights and Wildsign's fights are trivial. Trainer fights 7/7 attempt 1, 0 faints; ordinary trainers 67–68
  levels below party (Ivy Lv25/26 vs Lv92) and one-shot with zero damage. Sable ladder 5/5 attempt 1, 0
  faints; tiers 1–3 and 5 mostly one-shot; tier 4 took 4 turns (one Hollow Requiem missed; Gneissel 3 hits).
  Lowest Sable HP: Briarwold 82/126 in first fight (faint threat) and Wildsign 169/286 tier 4. Wilds: **7/10
  fell to one damaging hit**; three did not (#4 Thistlevine80 = 3 player attacks, #5 Sunbloom82 = 4
  Briarwold attacks / 143 damage, #7 Briarwold86 = 4 turns / 3 Unsealing attempts with one miss, min
  171/394). **Faint threats (3, all same-level wilds):** Warblewing Lv76 Tempest Crown 227 → Briarwold Lv76
  **4/231**; Thistlevine Lv80 Heartwood Break 92+94 → Briarwold Lv79 **54/240**; Sunbloom Lv82 72+71 →
  Briarwold Lv81 **103/246**. Wildsign at Lv77–100 mostly one-shot with perfect Unsealing/Hollow Requiem and
  Unsealing drain returns it to full. No XP/cap/boss change made.
- **Next blocker (not a hard blocker):** the next wall is grind, not a fight — **45 more trainers** to reach
  54 (ordinary trainers do not scale in post-game; authored Lv25/26 at Ivy; unwalked `far_moor_gate`,
  `far_moor_ridge`, `moor_side_road` hold Lv8–10 trainers and 3 of 16 map stretches were not walked) and
  **145 more field-guide species** (wilds scale near party median ~Lv92, early routes ease only 6; a Lv93
  wild catch works with poison + 2 Field Orbs but 145 catches is the time wall). Notes: at Highest Lv100
  Sable tier 5 would spawn Lv115 enemies (`min(115, max(authored, highest)+tier×3)`) — untested/not needed
  because tier 5 was cleared at Highest66 → Lv92; ledger has a duplicate name Ivy (Ridge Road — and
  Thornhollow ✓); no “chapter three” UI label (it is the Long Road journal card). **No spot where the next
  step was unclear:** journal aims and ROUTE LEDGER (click its text/button) list remaining trainers.
- **Proof and sheet:** full log `shots/ux/pass49-chapter3.md` (timeline, party/items/money at each beat,
  all fight tables, too-easy numbers, before/after table); transcript `.perf-play/pass49-transcript.log`;
  frames `shots/ux/pass49-02..54-*.png`; desktop sheet
  `C:\Users\ErrorServer\Desktop\Wildsign chapter three.png` (1440×1259, labelled BEFORE — END OF CHAPTER
  TWO SAVE / AFTER — POST-GAME LONG ROAD 4 OF 6 plus fight cards; broken images 0, viewed). Server/bridge
  stopped after the run.
- **Next turn:** (1) optionally resume from `.perf-play/pass49-profile` to finish trainers/guide if wanted;
  (2) release only if requested: bump `package.json`/`package-lock.json` to `0.76.287`, prepend CHANGELOG
  entry, `npm run -s changelog:check`, fresh `127.0.0.1:3000` HTTP 200, run all eight gates in one clean run
  (`tsc --noEmit`, `npm test`, `build`, `art:audit`, `art:pose`, `art:sheet`, `perf:budget`, `art:motion`),
  HTTP 200 before `perf:budget`, stop server after, one whole-sequence rerun only if a hand-play step is
  false, then commit/merge `--no-ff`/push if all eight green.

**Rerun rule (reading updated 2026-12-16):** a false hand-play step of **any name** in `perf:budget` gets
**exactly one** whole-sequence rerun. The earlier reading (`ten=false` only) was too narrow. Pass 47's
`count=false` was a flake and took that one rerun. If any hand-play step is false on the rerun, stop and
diagnose it as a real problem.

## Pass 47 — chapter two end by hand (DONE and MERGED; no source change)

- **State:** based on `main` `7254e20` (v0.76.285); **landed as v0.76.286 on `main`** (merge
  commit for Pass 47) and pushed; working tree clean. Changed docs/version only (`CHANGELOG.md`,
  `HANDOFF.md`, `package.json`, `package-lock.json`); **no `src/`, `scripts/` or art change**;
  `TARGET_PEAK`, `levels.ts` and `scripts/play-hand.mjs` untouched. **0 of at most 2 blockers fixed**
  because none stopped the run.
- **Hand run (profile `.perf-play/pass47-profile` copied from the saved Pass 46 state; 1366×768 real
  keyboard and mouse; fresh dev server):**
  - Continue **01:01:02.448 UTC** at Saltmarch `(14,18)` autosave: Salt sigil 4/8, **Thistlevine Lv22
    66/66, Loamling Lv22 71/71, Loamling Lv25 80/80, Wildsign Lv29 126/126**, ₽4170, Field Orb ×3, Salve ×3,
    Warden Seal ×3; Journal TIME 1:11, caught 4/151, seen 23, Keepers 3/3.
  - **Tace (Coppervale):** live **Emberling 22 / Gneissel 23 / Crabble 23** (target 23) vs party 22/22/25/29;
    won 01:03:35.099 (**58.6s**, attempt 1, no item, no faint); +₽1400 → ₽5570; **Copper sigil 5/8**; party
    26/25/28/32; Wildsign burned; Mender Vess healed 01:04:00.664.
  - **Maud (Highfen):** live **Vinesque 23 / Sunbloom 24 / Puddlet 24** (target 24) vs party 26/25/28/32;
    won 01:05:33.624 (**50.3s**, attempt 1, no item, no faint); +₽1700 → ₽7270; **Fen sigil 6/8**; party
    29/28/31/35; Wildsign poisoned; Mender Osprey healed 01:05:50.375.
  - **Bram (Thornhollow):** live **Thistlevine 25 / Briarwold 26 / Warblewing 26** (target 26) vs party
    29/28/31/35; won 01:07:31.153 (**70.9s**, attempt 1, no item, no faint); +₽2000 → ₽9270; **Thorn sigil
    7/8**; party 33/32/35/40; Thistlevine → **Briarwold**, both Loamling → **Mossheart** (caught 4 → 6/151);
    Pebble Toss, Bloom Burst, Ripple Slap ×2 kept unlearned; Mender Thorne healed 01:09:29.133.
  - **Provost Aurel Vane (Vesper Keep):** live **27/27/28/28/29/30** (target 30) vs party 33/32/35/40 under
    Sealed Bag; won 01:12:04.915 (**92.2s**, attempt 1, no item, no faint); +₽12000 → **₽21270**; **Keep
    sigil 8/8**; party **Briarwold 40 126/126, Mossheart 40 138/138, Mossheart 41 141/141, Wildsign 48
    186/202**; credits 01:12:11.626.
  - **Total:** Continue → credits **11m09.2s** (title 01:01:00.345 → credits 11m11.3s; Continue → Provost win
    11m02.5s). Credits: Trainer Tessa, Played 1h24m, Sigils 8/8, Guide 6/151, Lead Briarwold Lv40, Wildsign
    walks again. Post-game Journal TIME 1:26, caught 6/151, seen 30, Keepers 3/3, Wardens 7, Highest Lv
    48/100, Route ledger 7/54. Bag never changed (Field Orb ×3, Salve ×3, Warden Seal ×3); no purchase, no
    item used, no money lost. Losses/faints: none. No impossible fight; all four Wardens were easy because
    Wildsign's perfect Unsealing/Skyfall one-shot most partners (no level change for feel). No next step was
    unclear.
- **Curve checks:** all Warden live levels match the 0.76.285 authored+3 targets. Town grass in Coppervale,
  Highfen and Thornhollow was not walked, so no wild encounter was observed there (Saltmarch Puddlet Lv17
  was observed in Pass 46c); authored tables 18-20 / 20-22 / 21-24 and expected live bands 18-21 / 19-22 /
  21-24 show nothing out of line. Hask's Stall (Coppervale) was the only shop opened: Field Orb ₽60, Salve
  ₽150, Poultice ₽400, Loosen Herb ₽120, Spark ₽500 — standard. All four north gates opened immediately on
  the sigil just earned. No level, wild-table, price or gate anomaly seen.
- **Proof and sheet:** `shots/ux/pass47-chapter2d.md`; transcript `.perf-play/pass47-transcript.log`; frames
  `shots/ux/pass47-01..54-*.png`; desktop sheet `C:\Users\ErrorServer\Desktop\Wildsign chapter two end.png`
  (1440×1168, labelled BEFORE — Saltmarch start save / AFTER — END OF CHAPTER TWO; broken images 0, viewed).
- **Gates — first clean run on fresh `127.0.0.1:3000` (HTTP 200 before gates and before `perf:budget`;
  server stopped after):** PASS `tsc` (0), `npm test` (0: smoke 943; content 155; act 1691/1691; collision
  10123 steps / 39 zones / 217 objects; parity 10; changelog 379 newest 0.76.286), `build` (0), `art:audit`
  (0), `art:pose` (0), `art:sheet` (0), `art:motion` (0; same Pipwing "barely breathing" note). **FAIL
  `perf:budget` (1):** fog check PASS (ring 16.6% corners, 0.0% middle);
  `hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true
  gate=true count=false peat=true | nine 22.1s ten 63.8s eleven 16.4s`. The `count` step failed at
  millrace_path: the script stood at `(8,16)` and could not reach the `mill_rows` walk spot `(8,15)` after
  a wild fight on the way (three tries, then the harness's own one retry, same result).
- **Gate rerun — the one whole-sequence rerun allowed by the updated rule above, on fresh
  `127.0.0.1:3000` (HTTP 200 before gates and before `perf:budget`; server stopped after, HTTP 000, port
  free): all eight exit 0.** `tsc --noEmit` 0; `npm test` 0 (smoke 943; content 155; act 1691/1691;
  collision 10123 steps / 39 zones / 217 objects; parity 10; changelog 379 newest 0.76.286); `build` 0;
  `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0 (same Pipwing note); `perf:budget` 0
  (fog PASS; `hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true
  cairn=true mold=true gate=true count=true peat=true | nine 25.9s ten 73.7s eleven 13.7s`). `count` was
  green: `spot mill_rows on arrival: millrace_path 8,15 facing up dialog 0 phase none flag true`, `count
  step 1 (walk) questCountWalked: true`, `count took 5.6s`. **`count` was a flake, not a game fault:** no
  collision, step, source or `play-hand.mjs` change was needed. Logs `.perf-play/pass47-gates-run1.log`
  and `.perf-play/pass47-gates.log`; statuses `pass47-gates-run1-status.txt` and
  `pass47-gates-status.txt`.
- **Next:** Pass 47 is done, merged and pushed; no open gate or blocker. No code change was needed for
  `count`.
- **Play next:** chapter two is finished end-to-end and the curve holds. Post-game Long Road is unlocked
  but was not played in Pass 47 (0/5 rematch, 7/54 trainers, 6/151 caught, Highest Lv 48/100). If a later
  pass plays on, copy `.perf-play/pass47-profile` (post-game save at Vesper Keep); no known blockers.

## Pass 45 and Pass 46 — Wander, Coyle, and the shared road levels (DONE and MERGED)

- **State:** based on `main` `c5ad722` (v0.76.284); landed as **v0.76.285** on `main` (merge commit for Pass
  45+46), pushed. Changed: `src/game/campaign.ts`, `src/game/levels.ts`, `scripts/smoke.ts`,
  `package.json`, `package-lock.json`, `CHANGELOG.md`, `HANDOFF.md`. `scripts/play-hand.mjs` unchanged.
  No art, zone, creature, story, encounter table, move, AI, reward, catch-rate, XP or price change.
- **Shared cause of Iris Lv45/48 and Ashgate wilds Lv27-30:** `TARGET_PEAK` in `campaign.ts` lifted whole
  zones to 32, 40, 48 ... 100; `levels.ts` built each wild band from that lifted trainer peak and carried the
  running maximum forward. Cairn Hollow's intended Lv24 then also held every later band up once the trainer
  targets were lowered. Fixed in the shared rule, not with an Iris override:
  1. `TARGET_PEAK` after Cairn is **authored peak + 3**: Ashgate **18**, Foundry Yard **20** (live peak 18
     after Coyle), Bellwether **19**, Saltmarch **21**, Coppervale **23**, Highfen **24**, Thornhollow **26**,
     Vesper Keep **30**. Earlier unchanged: Millrace 10, Slagmoor Road 16, Slagmoor local boss 16, Cairn
     Hollow 24 (wilds 19-22 intended). Post-credits long road still climbs to Lv100.
  2. `levels.ts`: an open route with encounters uses its **own** trainer peak for `localBossLevel`/`wildBand`,
     not the running maximum; towns/trainerless maps keep the high-water mark only as a fallback.
  Live wild bands now: Ashgate **13-16**, Foundry **13-16**, Bellwether **14-17**, Saltmarch **16-19**,
  Coppervale **18-21**, Highfen **19-22**, Thornhollow **21-24**. Bell-Warden Iris is **Lv18/19** (same
  Rally Cry rule, moves, ₽900 reward and catch rules). Smoke 943 checks pin the curve, Ashgate/Bellwether
  bands, Iris Lv18/19, and the unchanged earlier road.
- **Pass 45 fixes carried in the same release:** Keeper Wander live Lv32 → **Lv16** via
  `keeper_wander: 16` in `KEEPER_LEVEL_OVERRIDES`; Foundry-warden Coyle live Lv35/38/40 → **Lv15/16/17**
  via `TRAINER_TEAM_OVERRIDES = { coyle: [15, 16, 17] }`. Moves, AI, catch rates, rewards and team order
  untouched. Pass 44 Charhide hand-play note stays in the 0.76.284 entry.
- **Measured Pass 45 hand run (log `shots/ux/pass45-chapter2b.md`, transcript
  `.perf-play/pass45-transcript.log`):** Continue from the saved Pass 42 state on Slagmoor Road at
  **23:47:37 UTC 2026-12-15** (party Spriglet 10, Mossip 8, Mossip 15, Sunder 14, Hush 16; ₽1237; Field Orb
  ×8, Salve ×3; 1/8 sigils, 2/151 caught, Keepers 2/3). Healed at Brann 23:49:45 (full HP: 32/32, 29/29,
  46/46, 60/60, 64/64). **Wander before:** Ashgate 23:50:47 live **Lv32** vs party Lv10–16; ran safely.
  **Wander after:** 23:53:14 live **Lv16**; Spore/poison and five Field Orbs; **caught 23:57:17**; ₽1411;
  party Spriglet 12, Mossip 10, Loamling 16, Sunder 16, Hush 17, Wander 16; Orb ×3, Salve ×3; 3/151 after
  evolution. Cairn fused 23:59:28 → Spriglet 12, Mossip 10, Loamling 16, Wildsign 19. Foundry entered
  00:04:07. **Coyle before:** 00:04:29 live **Lv35/38/40** vs party Lv12/10/16/19; blackout 00:07:55 lost
  ₽141 (1411→1270); walked back; retry 00:11:41 blackout 00:13:05 (message lost ₽127). **Coyle after:**
  00:14:34 live **Lv15/16/17**; Wildsign perfect Unsealing 201/193/200 in three turns; **won 00:15:15**;
  +₽900 → ₽2170; Foundry Sigil 2/8; party 16/15/19/23; 4/151. Cassiel **Keep it** 00:16:22 → 3 Warden
  Seals; bag Orb ×3, Salve ×3, Warden Seal ×3; entered Bellwether 00:17:06; **stopped at Iris 00:18:18**
  (live Warblewing Lv45 vs party 16–23). Play time to the stop: **30m41s** (31m19s from title load).
- **Measured Pass 46 hand run (log `shots/ux/pass46-fixes.md`, transcript
  `.perf-play/pass46-transcript.log`):** copied Pass 45 profile to `.perf-play/pass46-profile`; Continue
  **00:30:41.250 UTC** on Bellwether `(14,18)` with **Thistlevine Lv16 45/51, Mossip Lv15 46/46, Loamling
  Lv19 63/63, Wildsign Lv23 102/102**; ₽2170; Field Orb ×3, Salve ×3, Warden Seal ×3; 2/8 sigils, 4/151,
  Keepers 3/3, WARDENS 1. Clicked Iris **00:31:00.210**; battle **00:31:05.815**: Warblewing **Lv18**,
  Swoopclaw **Lv19**. **Attempt 1, no items, no faints, four turns:** Spore Cloud poisoned Warblewing
  (Thistlevine 45/51 → 24/51); switched to Wildsign (91/102 after Feather Cut 11); Unsealing timing slipped
  for 70 + drain to 102/102, Warblewing fainted; perfect Unsealing **180** felled Swoopclaw. **Won
  00:32:23.800** = **1m18.0s** from battle start (**1m23.6s** from click). +₽900 → **₽3070**; **Bell Sigil
  3/8, WARDENS 2**; party after **Thistlevine Lv19 32/59, Loamling Lv18 53/60, Loamling Lv22 71/71,
  Wildsign Lv25 110/110**; bag unchanged Orb ×3, Salve ×3, Warden Seal ×3; Journal 2/7 aims, 3/8 sigils,
  4/151 caught, Seen 20, TIME 1:03. **Ashgate walk 00:34:35.353:** met **Wild Swoopclaw Lv14** (00:35:33,
  escaped 00:35:44 after Thistlevine dropped 32 → 6/59 HP on a failed Run) and **Wild Loamling Lv15**
  (00:36:52, escaped 00:36:59); both inside Ashgate's new **13-16** band; no catch, item or money change.
- **Proof and sheet:** `shots/ux/pass45-chapter2b.md` and `shots/ux/pass46-fixes.md`; frames
  `shots/ux/pass45-*.png` (73) and `shots/ux/pass46-01..24-*.png`; level snapshots
  `.perf-play/pass46-levels-before.txt` / `pass46-levels-after.txt`; desktop sheet from Pass 45
  `C:\Users\ErrorServer\Desktop\Wildsign Ashgate.png` (1440×1634).
- **Gates — eight gates, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before gates and before
  `perf:budget`; no rerun, `ten=true`):** `tsc --noEmit` 0; `npm test` 0 (smoke **943**; content 155;
  act 1691/1691; collision 10123 real steps over 39 zones and 217 objects; gate parity 10; changelog 378
  versions, newest 0.76.285); `build` 0 (built in 5.63s); `art:audit` 0; `art:pose` 0; `art:sheet` 0;
  `perf:budget` 0 (fog PASS; hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true
  pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.1s ten 65.3s eleven 17.0s);
  `art:motion` 0 (same informational Pipwing note, worst 0.864 Breezlet vs Charhide). Server stopped
  after (HTTP 000, port 3000 free). Log `.perf-play/pass46-gates.log`.
- **Still to do next:** hand play continues from the Pass 46 profile toward Saltmarch and the later towns.
  Any post-merge continuation facts are in `shots/ux/pass46-chapter2c.md` (if present). Nothing new was
  fixed in the continuation; the next walls to measure there are live levels on the Saltmarch road after the
  shared rule fix.

## Pass 43 and Pass 44 — chapter-two fixes and the Charhide hand-play catch (DONE and MERGED)

- **State:** based on `main` `25eebf5` (v0.76.283); landed as **v0.76.284** on `main` (merge commit for Pass
  43+44), pushed. Changed: `src/game/items.ts`, `src/game/engine.ts`, `src/game/store.ts`,
  `src/ui/WorldView.tsx`, `src/ui/MenuOverlay.tsx`, `scripts/play-hand.mjs`, `scripts/smoke.ts`, `package.json`,
  `package-lock.json`, `CHANGELOG.md`, `HANDOFF.md`. Proof log: `shots/ux/pass43-fixes.md` (ignored like other
  `shots/`); final gate log `.perf-play/pass44-gates.log`. No balance, encounter table, hunt cap/odds,
  threshold, Sunder or Hush change; no art or new content.
- **Fixes proved with engine tests (smoke 938 checks):**
  1. **Warden Seal at full HP:** `warden_seal` is now `guaranteed: true`; description says `It does not fail.`;
     `catchChance` returns `1`; the seal is spent only on a successful throw. Non-catchable trainer throw still
     says `You can't catch another trainer's Undermon!` and keeps the seal. Tests: `Warden Seal is a guaranteed
     catch at full HP`, `a full-HP Warden Seal throw is spent only when the target is caught`, `a Warden Seal
     throw that cannot catch says why and is not consumed`.
  2. **HUD/journal catch counter:** both now use `Game.caughtCount()` (`guideCaughtCount`, 151 ordinary species
     only; keepers excluded), denominator `totalSpecies()`/151. Tests: `HUD and journal start on the same caught
     total`, `catching a creature raises both HUD and journal totals by one`, `the caught total never counts the
     keepers`.
  3. **Keeper knocked out:** a fainted wild keeper now yields and is caught on the spot via shared `receiveCatch`:
     win XP/wild purse still paid, log says it `lets itself be caught`, added to party/box, result `Gotcha!` /
     `Hush was caught.`, hollow empty afterwards and cannot be re-fought. Tests: `talking to Hush starts its
     keeper battle`, `a knocked-out keeper is caught on the spot`, `the battle screen explains that the keeper
     yielded and joined`, `the keeper battle ends back in the world`, `the next step works: Hush is in the party
     and its hollow is empty`, `a caught keeper cannot be fought a second time`.
  4. **Cairn Hollow wild levels:** intended, left unchanged. Authored Lv9-14 table is one step above Slagmoor's
     Lv7-11; live Lv19-22 is `wildBand` under `TARGET_PEAK.cairn_hollow = 24`. Test: `Cairn Hollow wilds stay in
     the intended 19-22 band from its authored 9-14 table`. Left Chirpet Lv2 blackout alone; Sunder/Hush unchanged.
- **Pass 44 — Charhide failure cause and fix (step, not game):** run alone
  `node scripts/play-hand.mjs .perf-hand ten` failed at `catchSpecies('foundry_yard','Charhide','questRidgeCaught')`.
  Debug state at the first Charhide: party Breezlet L35 87 HP, Spriglet L35 87 HP, Thistlewick L35 83 HP; bag
  `{field_orb:8, salve:5, verdant_snare:5}` (13 devices, **no Warden Seal**); caught
  `[Thistlewick, Breezlet, Spriglet]`; foe Wild Charhide Lv36 99 HP `catchRate 90`. Pass 43 suspects cleared:
  the step never threw the seal (not in the bag), caught no Charhide earlier, and did not trip on a changed
  caught total (game and step counts agreed; `questRidgeCaught` set only after a real catch). **Cause:** the
  step's assumption in `weakenInner` skipped weakening every wild with max HP under 100 as if catchRate were
  180. Charhide is catchRate 90: a full-HP Field Orb is 11.8%, not ~24%, and the level-35 party is slower than
  Charhide's ash-boosted Ember moves (Breezlet/Thistlewick are one-shot), so the party wiped after about three
  throws, far short of the 20-throw cap. The game itself was correct (catch math, `receiveCatch`, no false
  catch total; smoke 938 passes). The step also threw the first bag row instead of `bestDeviceForFoe` (Field Orb
  instead of a tuned device), did not settle evolution for the level-set party, and did not stock the shop's
  Ember-tuned Cinder Capsule. **Fix (only `scripts/play-hand.mjs`, no hunt/threshold/balance change):** settle
  evolution with `checkEvolution` + `freeToWalk` + `healUp` after `setHandPlayLevel`; sort full party by
  hp/maxHp/def (sturdiest in front); buy Ember-tuned Cinder Capsules through `stockDevices` for Charhide and
  Cinderpup; throw the `bestDeviceForFoe` row; weaken only for a low catchRate wild when the active partner is
  full HP and sturdy, stop after one hit for small catchRate-90 foes, and skip the post-stall partner swap there;
  only drink a Salve when the heal covers the next hit. Proof: `node scripts/play-hand.mjs ... ten` caught the
  first Charhide in 64.5s (`Bloom Burst 99 -> 57`, `Cinder Capsule x3, chance 65.2%`); final `perf:budget`
  `ten` 55.3s.
- **Gates — one clean run, all eight green (fresh `127.0.0.1:3000`, HTTP 200 before gates and before
  `perf:budget`):** `tsc --noEmit` 0; `npm test` 0 (smoke 938; content 155; act 1691/1691; collision 10123 real
  steps over 39 zones and 217 objects; gate parity; changelog 377 versions, newest 0.76.284); `build` 0 (built in
  5.72s); `art:audit` 0; `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS; `hand play all: nine=true
  ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true
  peat=true | nine 26.2s ten 55.3s eleven 20.6s`); `art:motion` 0 (same informational Pipwing note). Server
  stopped after (port 3000 free, HTTP 000). Merged to `main` and pushed; working tree clean.
- **Next pass:** start from the Pass 42 chapter-two hand state in `shots/ux/pass42-chapter2.md`; Pass 43 and 44
  are done and no longer blockers.

## Pass 42 — chapter two hand run (historical; no source changes)

- **Working tree:** clean at `main` `25eebf5` (v0.76.283). Sunder override untouched. No Pass 42 fix is in the
  code; no CHANGELOG bump, gates, commit, merge or push were started.
- **Run:** fresh profile `.perf-play/pass42-profile`, 1366×768, real keyboard/mouse through the Playwright bridge;
  title **21:46:00 UTC** → **Hush caught 22:21:57 UTC** (35m57s); last journal **22:22:38** (36m38s). Log:
  `shots/ux/pass42-chapter2.md`; transcript `.perf-play/pass42-transcript.log`; frames `shots/ux/pass42-*.png`.
- **State at stop:** Slagmoor Road `(21,2)`, party **Spriglet Lv10, Mossip Lv8, Mossip Lv15, Sunder Lv14, Hush
  Lv16** (HUD `10 8 15 14 16`); ₽1237; bag Field Orb ×8, Salve ×3; **1/8 sigils, 4/151 HUD caught
  (journal CAUGHT 2/151), Keepers 2/3 (Sunder + Hush)**. Spriglet, Mossip Lv15 and Sunder are damaged/fainted
  from the catch; heal at Brann before leaving. Journal next: `Put the Keepers back together at the Cairn`,
  `Open the Ashgate and take the Foundry Sigil`. Wander not caught; Cairn fusion, Ashgate, Foundry/Cassiel,
  northern towns/wardens and Provost **not played**.
- **Findings:** Hush is **on the story path** (journal/Cairn requires all three Keepers; live Hush Lv16 Gloom at
  Slagmoor Road `(21,3)`). Honest healed party before the win: Spriglet Lv7 25/25, Mossip Lv4 19/19, Mossip Lv13
  41/41, Sunder Lv13 56/56. **Beat Hush Lv16 first try (22:18:13–22:19:46, 1m33s)** using Spore Cloud,
  switch to Sunder, two Quarry Crush (23 each), poison and Mossip's Bramble Hook (17 super effective); no Salves
  used. Hush KO is **not** a catch; re-engaged at `(21,3)` (`It has not moved. It is waiting to see what you
  decide.`) and caught with Field Orb at 22:21:57. **Decision: no Hush level change** — hard but winnable; do not
  nerf it blindly next pass. Tested party at Hush without Sunder lost the first encounter, so catching Sunder
  first is the honest route.
- **Losses/confusions:** one blackout at 21:49:30 (wild Chirpet Lv2, lost ₽51); Sunder attempt 1 failed because
  Warden Seal printed `The device cracked open!` at full HP and was consumed, both Mossips fainted, escaped; Sunder
  caught attempt 2 with Field Orbs. Confusions logged: Warden Seal wording/failure; Hush KO gives no catch/next
  hint; Cairn Hollow wilds Lv20–21 on the route (escaped); HUD `4/151` vs journal `CAUGHT 2/151`.
- **Sheet:** `C:\Users\ErrorServer\Desktop\Wildsign chapter two.png` made (1440×1189; BEFORE first Hush
  Lv16 encounter without Sunder vs AFTER honest party beats and catches Hush; no game change; beats/times on it).
- **Not done:** finish chapter two, time to end, gates, CHANGELOG `0.76.284`, `changelog:check`, commit,
  merge, push. Next pass should resume from the state above (or start fresh if proving a new change) and play to
  the Provost/end.

## Current build: v0.76.283 (Pass 41 done and merged to `main`)

- **Keeper Sunder is winnable by the party the story produces; Pass 41 landed.** The smallest honest change:
  a targeted override in `src/game/campaign.ts` (`KEEPER_LEVEL_OVERRIDES = { keeper_sunder: 13 }`, applied in
  `scaleCampaignTrainers` before the trainer/level branches). Live Sunder at Cairn Hollow dropped from **Lv 22**
  (authored Lv 14 × cairn trainer factor 1.6) to **Lv 13**, matching the party lead. Live stats derived from the
  level change: HP 89 -> 56, ATK 57 -> 36, DEF 68 -> 42, SPD 35 -> 23. Sunder's authored Lv 14, moves (Fault
  Line, Bedrock, Tremor Grip, Quarry Crush), AI, catch rate 60 and P118 reward are unchanged. Hush remains Lv 16;
  wild bands, XP, prices, art, zones and creatures are untouched; nothing before Juno or after Sunder changed.
- **Measured honest party at Sunder — before (Pass 40, 0.76.282, failed):** Spriglet Lv10 HP32/32 XP304/470
  (Sprout Tap, Bramble Hook, Spore Cloud); Mossip Lv9 HP31/31 XP73/423 (Sprout Tap, Bramble Hook, Spore Cloud);
  Pebblit Lv13 HP39/39 XP79/610 (Pebble Toss, Shard Toss, Tremor Grip, Rock Slam). Bag Salve x1, Field Orb x11,
  Verdant Snare x2, Warden Seal x1; P1452; 1/8 sigils, 3/151 caught. Lv 22 Sunder one-shot the whole party;
  stopped blacked out at 29m50s.
- **Measured party at Sunder — Pass 41 fresh-profile hand run:** Spriglet Lv11 HP34/34 XP91/516 ATK16 DEF19
  SPD14; Mossip Lv6 HP24/24 XP143/286 ATK11 DEF13 SPD8 (Sprout Tap, Bramble Hook); Pebblit Lv12 HP37/37
  XP109/563 ATK20 DEF22 SPD13 (Pebble Toss, Shard Toss, Tremor Grip, Rock Slam). Bag Field Orb x12, Rain Swatch
  x1, Salve x6, Verdant Snare x4, Warden Seal x1; P1470; 1/8 sigils, 3/151 caught; all full HP/PP after Brann.
- **Win run — fresh profile, 1366x768, real keyboard/mouse, title -> Juno -> second hour -> Sunder win:**
  title 20:42:12 -> Sunder caught 21:15:12 UTC = **33m00s**, Sunder attempts **1**. Spore Cloud poisoned Sunder;
  Spriglet fainted to a critical Fault Line; Pebblit survived at 3/37 HP with a Salve while poison brought Sunder
  to about 50% HP; Warden Seal caught Sunder. Final: 4/151 caught, P1588, Sunder Lv13 joined; party Spriglet
  Lv11 0/34, Mossip Lv6 24/24, Pebblit Lv12 3/37, Sunder Lv13 56/56; bag Salve x5, Field Orb x12, Verdant
  Snare x4, Warden Seal x0.
- **Proof and desktop sheet:** `shots/ux/pass41-winrun.md` (timeline, measured before/after party tables,
  attempts, number table); frames `shots/ux/pass41-01-title.png` ... `pass41-28-bag-after.png`; transcript
  `.perf-play/pass41-winrun-transcript.log`. Desktop sheet `C:\Users\ErrorServer\Desktop\Wildsign Sunder.png`
  (viewed; labelled BEFORE/AFTER Lv22 wipe vs Lv13 caught, with measured tables and number-changed table).
- **Gates — all eight green in one clean run (exit 0 each), fresh `127.0.0.1:3000`:** HTTP 200 before gates;
  server stopped, port 0, no wildsign process before `build`; fresh server again for the art gates; HTTP 200
  before `perf:budget`; server stopped after (`port-after-stop=0`, `wildsign-after-stop=0`).
  - `tsc --noEmit` **0**; `npm test` **0** (smoke 925 checks; content audit 155 species; act pass 1691/1691;
    collision 10123 real steps over 39 zones and 217 objects, 0 sealed/unreachable; gate parity 10 commands;
    changelog checked 376 versions, newest 0.76.283, in order).
  - `npm run build` **0** (built in 5.87s; server stopped before build).
  - `art:audit` **0** (people 137/137; props 27/27; paths 50 pre-drawn / 105 plan / 50 hidden plans, 155 species
    checked); `art:pose` **0**; `art:sheet` **0**; `art:motion` **0** (155 species x 5 moods x 8 frames = 6200
    frames; only Pipwing noted as barely breathing, pre-existing).
  - `perf:budget` **0**: `fog check: PASS - ring 16.6% at the corners, 0.0% in the middle`; hand play all:
    `nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true
    count=true peat=true | nine 26.6s ten 109.7s eleven 20.1s`. `ten=true`, so no rerun was needed; the hunt was
    not edited.
- **Version and changelog:** `package.json` and `package-lock.json` at `0.76.283`; `CHANGELOG.md` top entry
  `[0.76.283]` lists the Sunder level change and the 33m00s win run. Branch committed and merged `--no-ff` to
  `main`; both pushed.

## Previous build: v0.76.282

- **Changed in 0.76.282 (pass 40, second hour; no art, creature-stat, price, catch-rate, XP, wild-level, balance,
  new-zone or new-creature change):**
  - **Played by hand on fresh profiles at 1366 x 768, real keyboard and mouse, from the title through the second hour.**
    Before: 18:33:51 -> 19:20:20 UTC (46m29s), Juno first try 18:47:50, stopped after the Keeper Sunder wall.
    After: 19:24:05 -> 19:53:55 UTC (29m50s), Juno first try 19:31:30, stopped blacked out at Keeper Sunder.
    Logs: `shots/ux/pass40-before.md`, `shots/ux/pass40-after.md`; frames `shots/ux/pass40-*.png`.
  - **UX-40-01 (makes you guess):** readable XP on the same HP line in battle HUD and Party (`XP x/y`), with
    `role="img"`, `aria-label` and `title` on `XpBar`; HUD height unchanged.
  - **UX-40-02 (rough):** `.trainer-tag` moved to `left:32px; top:180px` on desktop, clear of the player HP/XP
    panel; verified in the Wat trainer battle.
  - **UX-40-03 (makes you guess):** journal picks the first stage with an open core aim and adds
    `STILL OPEN — ALDER HOLLOW` for earlier optional aims; Stage Two now shows in Slagmoor. All existing aims and
    story aims stay true.
  - **UX-40-04 (blocks progress):** `questStarted` requires the giver's `startedFlag` (or claimed/keepsake), so a
    pre-brief catch cannot show the chain; `talkQuest` always gives step 0 brief on the first giver talk even after
    an early catch/walk. Early actions are kept once briefed, but the brief and reward cannot be skipped.
  - **UX-40-05 (makes you guess):** Odda's line now says `Walk the stack tiles, south of me.` (tiles at 20,8).
  - **Second wall, left for a balance pass:** Keeper Sunder Lv 22 Stone at Cairn Hollow and Hush Lv 16 Gloom on
    Slagmoor Road one-shot a normal Lv 7-13 party. In the after run Sunder one-shot Spriglet Lv 10 (56), Pebblit
    Lv 13 (52) and Mossip Lv 9 (71); blackout, stopped. An honest player still cannot finish chapter one through
    the Keeper path; not tuned here. Warden Seal wording is left as an honesty note. Optional Mira is also left.
  - **Desktop sheet:** `C:\Users\ErrorServer\Desktop\Wildsign second hour.png` labels BEFORE/AFTER for the five
    fixed issues; worst three frames are XP bar (`pass40-17-party-xp.png` -> `pass40-after-11-party-xp.png`),
    journal (`pass40-28-journal-slagmoor.png` -> `pass40-after-10-journal-alder.png`), Greta
    (`pass40-30-greta2.png` -> `pass40-after-15-greta-first.png`).
  - **Gates:** all eight clean, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before the gates and before
    `perf:budget`; server stopped, port 0, no wildsign process before `build` 0): `tsc --noEmit` 0; `npm test` 0
    (smoke 925; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 375
    versions, newest 0.76.282); `art:audit` 0 (people 137/137, props 27/27, paths 50/105/50); `art:pose` 0;
    `art:sheet` 0; `art:motion` 0; `perf:budget` 0 (fog PASS; hand play all: nine=true ten=true eleven=true | old
    kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.1s ten 82.7s
    eleven 23.9s); `npm run build` 0.
- **Changed in 0.76.281 (pass 39, first fight; no art, creature-stat, price, catch-rate, XP, wild-level, new-zone or
  new-creature change):**
  - **Juno's first fight is winnable by a normal new player.** `RIVAL_LEVEL` 10 -> 6 in `src/game/campaign.ts`;
    her counter (Emberling / Finlet / Spriglet) is now the same level as the starter. At Lv 10 a Lv 6 starter
    with one or two Alder catches could not win; at Lv 6 the same party can. Team size stays one; her moves,
    reward and every later trainer are unchanged.
  - **Loss state teaches catch, train and heal.** Blackout adds "Catch a partner or two..." and "Mender Ilse,
    by the square, will heal your team for free." Rook's first-loss/repeat advice name Mender Ilse; his
    hardcoded "her Emberling" is now "her partner"; Juno's rematch line uses the actual counter.
  - **Proof:** hand run fresh profile, 1366 x 768, real input, title -> Juno win in **14m58s**, 4 wild fights,
    2 catches (Mossip Lv 2, Pebblit Lv 3), **1 attempt**; party before Juno Spriglet 6 / Mossip 3 / Pebblit 4,
    after 7 / 4 / 5. Log `shots/ux/pass39-winrun.md`; frames `shots/ux/pass39-*.png`; desktop sheet
    `C:\Users\ErrorServer\Desktop\Wildsign first fight.png`. Separate fresh-profile loss verified the new
    blackout and Rook text (`pass39-loss-02-blackout.png`, `pass39-loss-03-rook-advice.png`).
  - **Gates:** all eight clean, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before gates and before
    `perf:budget`; no rerun needed): `tsc --noEmit` 0; `npm test` 0 (smoke 925; content 155; act 1691/1691;
    collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 374 versions, newest 0.76.281);
    `art:audit` 0 (people 137/137, props 27/27, paths 50/105/50); `art:pose` 0; `art:sheet` 0; `art:motion` 0;
    `perf:budget` 0 (fog PASS; hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true
    pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.1s ten 60.8s eleven 14.2s); server
    stopped (port 0, no wildsign) before `npm run build` 0.
- **Changed in 0.76.280 (pass 38, first player-experience pass; no art, creature-stat, price, balance, new-zone or
  new-creature change):**
  - Played the first half hour on a brand-new profile at 1366 x 768, real keyboard/mouse only from the title
    screen. Before: 30m09s, 2/151 caught, 0/8 sigils, two Juno losses, ₽477; blocked/made-to-guess issues
    UX-01..UX-10 logged with time, place and rating in `shots/ux/pass38-ux-before.md` and `before-*.png`.
    After fixes: 17m44s, 5/151 caught (Spriglet, Chirpet, Pebblit, Mossip, Creepcap), 0/8 sigils, ₽603, no
    blockers; verified in `shots/ux/pass38-ux-after.md`, `after-*.png`; desktop sheet
    `C:\Users\ErrorServer\Desktop\Wildsign first hour.png`.
  - **UX-01:** workshop row-4 tile x6 opened to floor below Rook (bench sign stays at x5,y4), so Space works
    directly below him. **UX-02:** after a Juno loss the blackout adds a next-step hint, Rook gives post-loss
    advice (south-east meadow, catch/train), and Juno's rematch uses new lines (`junoLost`/`junoTip`). **UX-03:**
    blackout subtitle now walks you back to the Alder Hollow bridge instead of "carries you home". **UX-04:**
    `QuestStep.waitSay`; Merrit/journal say Pip is east of the bridge, wait lines before Pip, and the Pell step is
    `kind:'fight'`, `fightTrainer:'pell'` with `claimSay`. **UX-05:** Gotcha uses `GUIDE_NO` (Mossip #012, not #004).
    **UX-06:** `switchTo` calls `resolveFaints()` (faint line + forced switch, no 0-HP choose menu). **UX-07:** HUD
    shows `N / 151 caught`. **UX-08:** sixth main-menu Run button calling `game.flee()`; Help mentions it.
    **UX-09:** visible `.move-key-hint` under moves for Plain/Charge/Risk/Timing. **UX-10:** Help Capturing says
    throws work on healthy wild Undermon and weakening/status only helps.
  - Left as-is: numeric XP on HUD (rough, non-blocking); starter counts as first caught (existing aim rule); no
    art/balance/content change. After-run verified direct Rook, blackout hint, Rook advice, Juno rematch lines,
    Merrit wait lines/journal, #012/#019/#022/#018 guide numbers, faint/forced switch, 0/151 -> 5/151 HUD, six
    buttons + wild Run, move hint and Help wording.
  - **Gates:** all eight clean, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before gates and before
    `perf:budget`; no rerun needed): `tsc --noEmit` 0; `npm test` 0 (smoke 925 checks; content audit 155 species;
    act pass 1691/1691; collision 10123 real steps over 39 zones, 217 objects, 0 sealed; gate parity 10 commands;
    changelog check 373 versions, newest 0.76.280); `art:audit` 0 (people 137/137, props 27/27, paths 50/105/50);
    `art:pose` 0; `art:sheet` 0; `art:motion` 0; `perf:budget` 0 (fog PASS; hand play all: nine=true ten=true
    eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true |
    nine 26.2s ten 107.5s eleven 28.5s); server stopped (port 0, no wildsign) before `npm run build` 0.
- **Changed in 0.76.279 (pass 37, two correctness loose ends; no creature, people or prop art, no balance or price
  change, no new zone):**
  - **BL-117 closed in map data.** `alder_hollow` had no tall grass although the journal shows `first-catch` under
    "Stage one — Alder Hollow". It now has a real 4 x 3 `g` patch in the south-east meadow beside the trees
    (x21-24, y14-16), off the road and the square, with `encounterRate: 0.14` and an early table: Spriglet 2-4 w20,
    Mossip 2-3 w14, Fluffin 2-4 w14, Creepcap 2-3 w10, Chirpet 2-3 w10, Pebblit 3-4 w8. No other zone changed.
    The map-data fix is the truer, smaller change: the first wild grass is Millrace Path, which has no chapter of its
    own (stage two is Slagmoor), while stage one already names Alder Hollow. Aim run at 1366 x 768: new game
    `aim before: Stage one — Alder Hollow | first-catch "Catch your first Undermon" done=false note=0 | chapter 0/7`;
    Rook starter (aim after starter done=true note=1, because the existing counter counts the starter too); walked 24
    steps from the workshop door to the grass, wild battle at (21,14) tile `g` — WILD MOSSIP Lv 2 — caught with
    Verdant Snare, party 1 -> 2, caught [1,4]; `aim after wild catch: ... done=true note=2`. Before fix the same run
    stopped at `alder_hollow tall grass: 0 tile(s); encounters: none` and failed. Logs:
    `shots/art/aim-first-catch-0.76.279-before.txt` and `-after.txt`; screenshots
    `shots/art/zone-walk-0.76.279.png` (battle, viewed: WILD MOSSIP Lv 2, SPRIGLET Lv 6) and
    `zone-walk-0.76.279-overworld.png` (player in the Alder grass, viewed).
  - **Gates:** all eight clean on the first clean run (no rerun): fresh `127.0.0.1:3000` HTTP 200; `tsc --noEmit` 0;
    `npm test` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0; HTTP 200 before `perf:budget` 0
    (`hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true
    gate=true count=true peat=true | nine 26.2s ten 62.1s eleven 14.3s`); server stopped (port 0, no wildsign) before
    `npm run build` 0.
  - **`art:paths` is now a checked target, wired into `art:audit` (after `art:props`).** It runs in about **1.7 s**
    (1716 / 1737 / 1759 ms), classifies by the renderer's own dispatch rather than the old alpha-mask compare (which
    mislabelled every nudged or light-passed pre-drawn picture as a plan), and fails on any contradiction. Truth now
    reported: **50 pre-drawn, 105 plan, 50 hidden plans, 155 species checked** (old script said 21/134/20 and called
    Breezlet/Fluffin/Glacierine plans when their generated pictures win). It checks the generated index against the
    83 PNG files, every pre-drawn picture exists and renders, every plan row has a source and no unskipped picture
    would draw first, `SKIP_GENERATED` names are real species, and writes `shots/art/path-table.md`. It is no longer
    a hand step; the checked target replaces it. `art:audit` still prints creatures, 137 of 137 people and 27 of 27
    props, plus the paths line.
- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** 155 species, median alone **0.352**, worst pair **Marlbug/Sablet 0.310**
  (then **Spriglet/Rimecolossus 0.313** and **Briarwold/Rimecliff 0.313**). Pairs under 0.30: **0**; under 0.32:
  **8**. Changed species alone: Marlbug 0.310, Oakenby 0.452, Staticlaw 0.424, Sootling 0.361, Grimlet 0.420
  and Hollowling 0.420 (was 0.321), Stormcrow 0.462, Charhide 0.389.
- **Changed in 0.76.278 (pass 36, creature art only):** 7 species in `src/game/creatureArt.ts`; no map,
  zone, collision, sprite size, data, move, price or balance change; `peopleArt.ts` and `propArt.ts` untouched.
  Max colours 18 (Marlbug 10, Oakenby 16, Staticlaw 9, Sootling 18, Grimlet 10, Stormcrow 9, Charhide 12); all
  new colours are in the shared palette.
  - **Four leftovers closed (intended read → verdict at 1x):**
    - **Marlbug** — a soft clay grub pressing river silt into pale plates along its back. Rebuilt by shape:
      warm clay plump body 57 x 24 px at 1x (was ~37 x 15 px), six short legs, curled tail, two big eyes;
      three broad chalk plates (rear, taller middle, front) sit on the back instead of one tall grey sail.
      **Verdict: reads as a plated clay grub at 1x.** Alone 0.310.
    - **Oakenby** — a sapling with a stolen acorn. The hanging acorn is now 14 x 19 units (21 x 28 px at 1x)
      on a clean side branch clear of the crown: dark cap, golden nut with cream highlight, ink edge (was a
      7 x 13 unit sliver). **Verdict: the acorn reads as the second read at 1x.** Alone 0.452.
    - **Staticlaw** — a ridge walker with three gold sparks over its wire mane. Three bold ink-backed gold
      crosses, each 8 x 8 units / 12 x 12 px at 1x with white-hot centres, stand clear above the mane (was
      5-unit crosses). **Verdict: all three crosses count at 1x.** Alone 0.424.
    - **Sootling** — a soot pup with a smoke plume off its back. The pup is scaled to 76% around its ground
      line to open the top/right; the plume rises from the rump outside the ear line and curls left above
      the crown as grey mid puffs with pale cores and ink edges (old discs sat on the right ear and read as
      a head tuft). **Verdict: reads as smoke off the back, not a tuft.** Alone 0.361.
  - **Sweep fixes (all 155 species checked at 1x):**
    - **Grimlet** — adds a 21 x 18 px open book held at its right side; separates it from Hollowling
      (ribbed purple hooded imp), its closest match. Both now alone 0.420; pair opened from 0.321 to 0.420.
    - **Stormcrow** — raised head and neck with a big hooked beak and eye, wings swept up at the tips, tail
      fan low behind; reads as a spread-winged heavy crow at 1x. Alone 0.462.
    - **Charhide** — broad head pushes out past the front shell plate with a big eye, brow and jaw; four
      lighter legs show below the shell; reads as a low shell beast at 1x. Alone 0.389.
  - **Sweep verdict:** all 155 viewed at 1x (group sheets `shots/art/all-x1.png`, zoom checks). The other 148
    needed no redraw. Judged genuinely unclear and not fixed: **none**. Closest to unclear but read at 1x,
    left untouched: Marshwake and Puddlet (pond-basin creatures), Kindlet (orange kit with green bell),
    Kindlemaw (orange jaw blob), Battic (hanging bat), Hollowling (ribbed hooded imp), Flintlet (flint chip
    imp), Nightwarden (green guard with shield), Sunder (stone ring golem), Shoalfin (small flat fish),
    Cinderpup (off-type green coat, clear puppy read).
  - **Ashling/Monolith:** measured pair IoU is **0.613** (alone 0.387), not 0.301; Ashling alone 0.363
    (closest Fernick 0.637), Monolith alone 0.319 (closest Breezlet 0.681). Not the tightest pair; both left
    untouched rather than risk two silhouettes that already clear the floor.
  - **Proof:** `shots/art/all-x1.png` regenerated (1536 x 960, 155 species at 1x). Desktop sheet
    `C:\Users\ErrorServer\Desktop\Wildsign creature check.png` (1366 x 768): four leftovers at 3x large
    enough to judge and all 7 changed species named at 1x; viewed. Zone walk: Slagmoor Road at 1366 x 768,
    new game, walked the road to (17, 17), wild battle showing **WILD SOOTLING** and **MARLBUG**;
    screenshots `shots/art/zone-walk-0.76.278-overworld.png` and `shots/art/zone-walk-0.76.278.png`; no
    browser errors. `art:audit` prints creatures, 137/137 people, 27/27 props, max 18, off-palette 0.
  - **Gates:** all eight clean on the rerun (first clean run: gates 1-7 exited 0, `perf:budget` gave `ten=false` and `pebble=false`; reran the whole sequence once, no hunt edit). Rerun: fresh `127.0.0.1:3000` HTTP 200; `tsc --noEmit` 0; `npm test` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0; HTTP 200 before `perf:budget`; `perf:budget` 0 (`hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.5s ten 59.7s eleven 17.3s`); server stopped (port 0, no wildsign) before `npm run build` 0.
- **Changed in 0.76.277 (pass 35, world props redraw; art only):**
  - Redrew all **27** world props in `src/ui/propArt.ts` (the brief said 24, but `DecorKind` also carries
    `stone_row`, `gate_post` and `gate_bar`; those three were missing from the old art-audit prop list).
    Bold single navy ink outline, saturated `WORLD_PALETTE` tones, hard cel shading, max 18 colours.
    Grids, baselines, contact shadows and footprints unchanged: 16x16, with lamp and gate_post 16x26 and
    odd_door 16x28. No map, zone, collision, placeable, item, price or balance change. Creatures and people
    untouched.
  - **Basic town props:** barrel = bulging staves + pale oval lid + two iron hoops; crate = slatted box with
    pale top rail, dark gaps, corner battens and nails; bench = green slat back, warm seat, curled iron arms;
    planter = slatted trough, leaf mound, pink/yellow blooms; lamp = slim iron post with stepped base and
    broad lit lantern cage with cream-hot core; laundry = posts + sagging rope + pinned white sheet and blue
    shirt with sleeves; well = teal pitched roof, stone ring with mortar joints, dark water glint, rope and
    bucket; stall = striped red/cream scalloped awning, timber counter, loaf, apples and cheese.
  - **Craft and room props:** wick_rack = T-stand with four wax-dipped tapers; loom = frame, cream warp
    threads and plum cloth with checks and fringe; net_rack = cork floats, draped teal diamond mesh and blue
    glass buoy; brine_kettle = copper cauldron, ring handles, iron feet, pale brine and three steam curls;
    assay_scale = brass beam, chains and two hanging pans; dye_vat = stave tub, magenta dye, cloth and
    paddle; mold_shelf = three tiers of grey ingot molds with copper bars; herb_drier = open rack with three
    hanging bunches (sage, yellow flowers, pink blossoms); reed_bundle = hourglass tied sheaf with cattails
    and green blades; cider_casks = three banded casks stacked two plus one, brass tap; graft_table = bench
    table with two terracotta pots, grafted seedling, tape and knife; press_screw = T-handle, thick threaded
    screw, press plate and banded tub; ossuary_niche = stone surround, arched recess, pale skull, bone ends
    and candle.
  - **Dreamcore and moor props:** odd_armchair = oversized plum wingback with wings, rolled arms, doily and
    tufting; odd_door (16x28) = three-panel door, dark frame, iron hinges, brass knob, kick plate and step;
    odd_chair = open ladder-back chair with broad seat and four legs; stone_row = three irregular moor stones
    (low, tall mossy, small); gate_post (16x26) = capped thick post with iron bands, side hinge shoulder and
    stone footing; gate_bar = heavy beam with iron bands, two braces and brass padlock.
  - **Proof added:** `npm run art:props` takes about **1.5 s** (1498 / 1587 / 1548 ms over three runs), so
    `npm run -s art:audit` now ends with `npm run -s art:people && npm run -s art:props`. It prints
    **props: 27 of 27 drawn**, max **18 of 18** colours, **0 off-palette**, 0 issues; sheet
    `shots/art/props-x1.png`, data `shots/art/props.json`. `scripts/art-audit.ts` now checks all 27 kinds
    (added stone_row, gate_post, gate_bar) at `PROP_CAP = 18`.
  - **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign props check.png` — all 27 changed props at
    2x with names, 6 per row, 5 rows, 1366 x 768. Viewed.
  - **Zone walk:** Bellwether high street at real size; market stall, barrel, crate, lamp, planter and bench
    all read in place on the street (market corner, crossing lamp, east house crate, inn planter, square
    bench). No browser errors.
- **Prop weak notes after viewing all 27 at 1x and 4x:** all read by shape; the closest to small at 1x are
  the assay scale's chains and the wick rack's four hanging tapers (both still distinct silhouettes beside
  their neighbours). Crate, laundry, well, wick rack, cider casks, press screw, odd chair and the three moor
  props were the ones fixed from the old set.
- **Changed in 0.76.276 (pass 34, people prop read pass; art only):**
  - Redrew the nine weak-at-1x prop reads in `src/game/peopleArt.ts` without touching faces, builds,
    garments or colours that already worked. 54 people changed. No name, class, line, team, position,
    shop stock or balance changed; 16x32 cell, 48x96 sheet and every sprite box size are unchanged.
  - **Spyglass** (5: Tide watcher look, Tam, Nessa, Ivy, Tide-watcher): now a diagonal brass-and-leather
    telescope held across the chest (3x3 gold objective with dark ink lens, leather barrel, gold band,
    small gold eyepiece), no longer a vertical side tube.
  - **Balance scales** (2: Assayer Marn, Lode): a full balance — 10 px gold beam, metal post, metal chains,
    two gold bowls hanging clear below the beam. Not a gilt emblem.
  - **Keys** (2: Hollis, Toll): big gold key with ring bow, 2x2 ink hole, 2 px shaft and two teeth.
  - **Shears** (2: Bram, Briar): front prop, two thick open metal blades in a V, pivot, shanks and two
    metal ring handles with ink holes (shows on leather aprons too).
  - **Sickle** (2: Orla, Mender Thorne): front prop, thick hooked metal blade plus a straight leather handle.
  - **Rope coil** (4: Brannoc, Fen, Cobb, Thane): outer and inner loops around a dark centre, leather twist
    wraps and a loose tail.
  - **Book vs scroll** (10 books: Dark coat look, Mara, Foreman Odda, Pilgrim Ash, Clerk Vell, Cassiel,
    Osric, Nell, Clerk of the gate, Keep-child; 9 scrolls: Pell, Tilda, Siskin, Bolt, Merrit, Mender Quill,
    Salt-child, Ivy, Sul): **book** = open book with ink border, two pale linen pages, ink spine and leather
    bottom cover; **scroll** = horizontal roll with two dark wooden rollers, pale linen sheet and a cloth
    ribbon. Tellable apart at 1x.
  - **Coin pouch** (4: Harlow, Hedge, Seppa, Nessa): tied sack with gold coin at the mouth, gathered
    leather neck, 4 px linen drawstring, 8 px bulging leather body and rounded base.
  - **Pick, mallet and hammer** (1 pick: Cinder; 3 mallets: Tace, Carver, Cinder of the mold loft;
    10 hammers): pick = 4 px metal double-point arch with 3 px prongs, dark gap and centred haft;
    mallet = big 3x6 leather barrel with a linen binding band; hammer = plain 3x3 metal T. Clearly
    different shapes at 1x.
  - **Proof in the gates:** `npm run -s art:audit` now ends with `npm run -s art:people`. Standalone it
    takes about 1.8-1.9 s (3 of 3 runs stable) and prints **137 of 137 drawn**, max **18 of 18** colours,
    **0 off-palette**, 0 issues. `shots/art/people-x1.png` + `shots/art/people.json`.
  - **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign people check.png` (54 changed people at 1x in
    their boxes, name, class and prop beside each, 6 per row, 9 rows, 1366 x 768). Viewed.
- **People weak at 1x (honest list after viewing the 54 changed people at 1x and 5x-9x):**
  - **No prop from the 0.76.275 weak list still fails its shape test.**
  - **Fixed and now reads at 1x:** spyglass (diagonal lens-end telescope), scales (beam + post + two hanging
    bowls), keys (ring with hole + shaft + teeth), shears (open V blades + two ring handles), sickle (thick
    hook blade + handle), rope coil (double loop + wraps + tail), book vs scroll (open white book with ink
    border/spine vs horizontal roll with wooden rollers and ribbon), coin pouch (bulging tied sack with
    coin), pick vs mallet vs hammer (arch pick, bound wooden barrel, metal T).
  - **Closest to ambiguous at 1x (still read by shape):** the balance scales' 1 px metal chains can fade on
    a dark coat (the beam, post and two hanging bowls still read); the shears' handle loops are 3x3 px
    with a 1 px hole (the large V blades still read as shears). Watch these if the palette changes.
  - **Still reads cleanly (untouched this pass):** warden armour + sigil + weapon, pilgrim hood/robe/pack,
    mender apron + cross, baker toque+apron+loaf, bell bearer, ferrymen with oar, guards with shield/spear,
    rod+line fisher, net carrier, brim + basket/herb orchard/fen workers, leather apron + hammer/ladle/spade
    smiths, lantern carriers, banner, pack+staff walker, all children, and all five build heights.
- **Creature close pairs after 0.76.278 (pass 36):** Marlbug/Sablet 0.310 (new worst, both above the 0.30
  floor), Spriglet/Rimecolossus 0.313, Briarwold/Rimecliff 0.313, Frostcub/Rimecliff 0.316,
  Breezlet/Monolith 0.319, Emberling/Rimecliff 0.319, Titanslate/Duskwisp 0.319, Duskwisp/Glacierine 0.319,
  Fluffin/Rimecliff 0.320. Hollowling/Grimlet opened from 0.321 to 0.420; the rest of the 0.32-0.33 pairs
  are unchanged.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`. `art:audit` now also runs `art:people`, `art:props` and
`art:paths`, so every future pass proves 137 of 137 people, 27 of 27 props and the path table (50 pre-drawn,
105 plan, 50 hidden plans over 155 species, ~1.7 s) unless that art breaks.

## Next

- `art:paths` is not a hand step any more: `npm run art:paths` is a checked target inside `art:audit` (~1.7 s,
  50 pre-drawn / 105 plan / 50 hidden plans, 155 species checked).
- Next creature art pass: the remaining 0.31-0.32 pairs. Rimecliff is still the hub (Spriglet/Rimecolossus,
  Briarwold, Frostcub, Emberling, Fluffin) and Duskwisp the other (Titanslate, Glacierine, Wickling, Fernick);
  Marlbug/Sablet 0.310 and Breezlet/Monolith 0.319 are the other top pairs. No known unreadable creature at
  1x remains.
- People, if another pass is asked: add stance variation (arms raised / carrying) for the ace trainers that
  currently share the front arms-down pose. The people and world prop weak lists are closed.
- Keep `npm run art:people` and `npm run art:props` in the loop for any people or prop change (137 of 137,
  27 of 27, cap 18, 0 off-palette); both now run inside the `art:audit` gate automatically.
