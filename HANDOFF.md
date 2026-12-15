# Handoff

Updated 2026-12-15 (v0.76.272). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.272

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** 155 species, median alone **0.333** (0.329 at 0.76.271), worst
  pair **Chirpet/Kindlet 0.268** (was Pipwing/Glacierine 0.256). Pairs under 0.30: **23** (37 at 0.76.271);
  under 0.28: 7 (15); under 0.27: 2 (5); under 0.32: 56 (83).
- **Changed in 0.76.272 (pass 30, real shape changes, all in `src/game/creatureArt.ts`):**
  - Pipwing (`nudgeOutline`): redrawn as a bird: round head, gold beak, two big eyes with a glint, one raised white
    wing feather up-right, a three-feather tail fan to the left, two grey legs with toes, the grey pebble at its
    chest. The old `resize(0.8, 0.8)` is removed.
  - Bubblit: six wet fur spikes across the back and four ring bubbles drifting off to the right.
  - Coralit: two tall forked coral branches off the knuckle and three pointed spurs on the ground.
  - Staticub: seven tall quills with gold sparks at the tips in a wide crown.
  - Dynamo (`veDynamo`): winding crank out of the right side with a pale knob.
  - Loamling (`veLoamling`): runner vine trailing left along the ground with two leaves.
  - New shared helpers in `nudgeOutline`: `discPts`, `polyPts`, `paint`. Every sprite is 18 colours or fewer,
    all from its own palette. No name, type, stat or move changed.
- **Pairs opened (alone, before -> after):** Pipwing/Glacierine 0.256 -> 0.503, Bubblit/Pipwing 0.263 -> 0.459,
  Coralit/Pipwing 0.267 -> 0.462, Fluffin/Pipwing 0.274 -> 0.381, Pipwing/Duskwisp 0.276 -> 0.493, Acorny/Pipwing
  0.286 -> 0.510, Mossheart/Bubblit 0.272 -> 0.346, Coralit/Fluffin 0.286 -> 0.345, Coralit/Cloudpup 0.294 ->
  0.335, Cobbleknight/Staticub 0.278 -> 0.443, Staticub/Dynamo 0.280 -> 0.519, Loamling/Staticub 0.284 -> 0.473,
  Cobbleknight/Dynamo 0.293 -> 0.346, Loamling/Cobbleknight 0.297 -> 0.335.
- **Weak at 1x:** none of the six changed in 0.76.272 is weak at 1x; all six read in box. The weakest of the six
  is **Pipwing**: the raised wing feather sits behind the head, so at 1x it can read as one long plume rather than
  a wing (the beak, eyes and tail fan carry the bird read). **Coralit** is the busiest: the two new branches read
  as long fingers. **Bubblit, Staticub, Dynamo and Loamling** read cleanly. The old weak list (Nocturne, Snowveil,
  Aetherplume) was closed at 0.76.271: Nocturne and Snowveil were fixed and read fine; Aetherplume reads fine
  unchanged.
- **Still close (under 0.30, none touched this pass):** Chirpet/Kindlet 0.268, Oakenby/Monolith 0.269,
  Boughbeast/Cragjaw 0.270, Cobblet/Quarrycub 0.275, Duskwisp/Glacierine 0.276, Briarwold/Emberling 0.279,
  Fernick/Duskwisp 0.279, Fernick/Cloudpup 0.282, Pebblit/Marlbug 0.285, Deepcarapace/Emberling 0.285,
  Thistlevine/Boughbeast 0.286, Briarwold/Rimecliff 0.286, Rootling/Cobblet 0.287, Gulpip/Duskwisp 0.289,
  Titanslate/Glacierine 0.290, Fernick/Glacierine 0.290, Rootling/Fluffin 0.291, Pyrewolf/Glacierine 0.293,
  Acorny/Thundershrike 0.293, Mawtide/Permafrost 0.296, Gneissel/Coilit 0.298, Briarwold/Fluffin 0.298,
  Fluffin/Cloudpup 0.299.
- **Trade-offs from 0.76.272, all still above 0.30:** Staticub/Duskwisp 0.440 -> 0.332, Staticub/Fernick 0.469 ->
  0.342, Coralit/Cobblet 0.334 -> 0.309 (the only changed-species pair below 0.33).
- **Why the rest are close:** the Duskwisp / Glacierine / Fernick / Rootling / Fluffin / Cloudpup ovals
  (Duskwisp/Glacierine 0.276, Fernick/Duskwisp 0.279, Fernick/Cloudpup 0.282, Fernick/Glacierine 0.290,
  Rootling/Fluffin 0.291, Fluffin/Cloudpup 0.299) and the Emberling / Cragjaw / Boughbeast low bodies. They need
  the same limb and crest work next pass.
- **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign art check.png` shows the 6 changed creatures at 1x
  (96 x 96 box) on mid-grey, name and short note beside each, 4 per row, 980 x 430 px.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`.

## Next

- Art pass 31: the Duskwisp and Fernick ovals (Duskwisp/Glacierine 0.276, Fernick/Duskwisp 0.279,
  Fernick/Cloudpup 0.282, Fernick/Glacierine 0.290), then Chirpet/Kindlet 0.268 and Oakenby/Monolith 0.269.
- Keep an eye on Coralit/Cobblet 0.309 and Staticub/Duskwisp 0.332.
