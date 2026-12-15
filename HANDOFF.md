# Handoff

Updated 2026-12-15 (v0.76.274). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.274

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** 155 species, median alone **0.351** (0.343 at 0.76.273), worst
  pair **Spriglet/Rimecolossus 0.313** and **Briarwold/Rimecliff 0.313**. Pairs under 0.30: **0**; under 0.32:
  **7** (25 at 0.76.273).
- **Changed in 0.76.274 (pass 32, read pass at 1x; all 18 in `src/game/creatureArt.ts`):**
  - The four weak at 1x: Kindlet (`nudgeOutline`; body cut under the jaw, green flame bell with white lip and
    dark clapper), Marlbug (`marlbugGrub`; tall pale silt sail, shorter second plate, lit plate tops, pale belly
    line), Boughbeast (`veBoughbeast`; 5 px lit bark bough, dark underside, three leaves, two bigger fruit),
    Oakenby (`veOakenby`; 5 px leader, four leaves, acorn with dark cap and pale nut).
  - The band: Foamwright (`nudgeOutline`; bigger breaker with spray drops), Ashling (`nudgeOutline`; ash drift
    with three dust puffs), Mossheart (`veMossheart`; stalk with pale five-petal bloom), Sootling
    (`nudgeOutline`; grey smoke plume), Cloudpup (`nudgeOutline`; cumulus puff floating above the right ear),
    Staticlaw (`staticlawMane`; three gold spark crosses), Shellclaw (`crabMosaic`; big claw raised open above
    the dome), Cragjaw (`vsCragjaw`; two curved pale tusks), Flintlance (`veFlintlance`; right forearm blade
    raised over the head), Hearthbug (`veHearthbug`; stovepipe and smoke puff), Deepcarapace (`crabDoor`; door
    raised and leaning off the right of the back), Glacierine (`nudgeOutline`; ice pier under the shelf),
    Gulpip (`gulpMouth`; maw one size wider and taller), Slagmaw (`veSlagmaw`; stacked vent with hot throat).
  - Every sprite is 18 colours or fewer. No name, type, stat or move changed. See CHANGELOG 0.76.274 for the
    code path and the full before -> after list.
- **Pairs opened (alone, before -> after):** Foamwright/Hollowmaw 0.300 -> 0.344, Ashling/Monolith 0.301 ->
  0.387, Ashling/Breezlet 0.302 -> 0.366, Cobbleknight/Mossheart 0.305 -> 0.373, Sootling/Vinesque 0.307 ->
  0.331, Cloudpup/Fernick 0.308 -> 0.370, Frothfin/Staticlaw 0.311 -> 0.335, Cragjaw/Rootgrave 0.311 -> 0.329,
  0.311 Mawtide/Shellclaw 0.311 -> 0.456, Cloudpup/Fluffin 0.312 -> 0.354, Cloudpup/Glacierine 0.328 -> 0.408,
  Hearthbug/Basaltine 0.313 -> 0.421, Thistlewick/Flintlance 0.314 -> 0.475, Deepcarapace/Permafrost 0.315 ->
  0.424, Deepcarapace/Cragjaw 0.321 -> 0.467, Deepcarapace/Mawtide 0.321 -> 0.481, Flintlance/Icikle 0.317 ->
  0.489, Rootgrave/Slagmaw 0.317 -> 0.438, Pyrewolf/Glacierine 0.318 -> 0.355, Glacierine/Titanslate 0.323 ->
  0.349, Glacierine/Sablet 0.324 -> 0.349, Gulpip/Duskwisp 0.320 -> 0.342, Mossheart/Sablet 0.321 -> 0.342,
  Hearthbug/Slagmaw 0.322 -> 0.371.
- **1x review (every changed creature viewed at 1x in its 96 px box; one line each):**
  - Kindlet: a small flame kit with a bell of green flame under its jaw. Player could tell: yes.
  - Marlbug: a clay grub with a tall pale silt fin on its back. Player could tell: mostly; the grub body under the
    fin is still small and dark.
  - Boughbeast: a low orchard beast carrying a thick bough with red fruit. Player could tell: yes.
  - Oakenby: a knee-high sapling with a leafy leader and a stolen acorn. Player could tell: mostly; the acorn at
    the right is a small pale shape.
  - Ashling: a dark ash imp standing in a drift of pale ash. Player could tell: yes.
  - Cloudpup: a white cloud pup with a little cloud floating over its ear. Player could tell: yes.
  - Foamwright: a pale ghost under a breaking wave of foam. Player could tell: yes.
  - Staticlaw: a wire-maned beast with gold sparks over the mane. Player could tell: mostly; the sparks are three
    small crosses.
  - Shellclaw: a blue crab with one big pincer raised in the air. Player could tell: yes.
  - Mossheart: a mossy hill with a flower on a tall stalk. Player could tell: yes.
  - Cragjaw: a rock boar with two ivory tusks. Player could tell: yes.
  - Flintlance: a stone knight holding one flint blade straight up. Player could tell: yes.
  - Hearthbug: a walking hearth bug with a stovepipe and smoke. Player could tell: yes.
  - Deepcarapace: an armoured crab carrying a crooked door on its back. Player could tell: yes.
  - Sootling: a dark soot pup with a pale smoke plume. Player could tell: mostly; the smoke can read as a tuft on
    the head.
  - Glacierine: an ice imp with a tall crest and an ice shelf on a pier. Player could tell: yes.
  - Gulpip: a floating open maw on a small blue body. Player could tell: yes.
  - Slagmaw: a slag heap with a hot jaw and a vent stack. Player could tell: yes.
- **Still close (under 0.33, none under 0.30):** Spriglet/Rimecolossus 0.313, Briarwold/Rimecliff 0.313,
  Frostcub/Rimecliff 0.316, Breezlet/Monolith 0.319, Emberling/Rimecliff 0.319, Titanslate/Duskwisp 0.319,
  Duskwisp/Glacierine 0.319, Fluffin/Rimecliff 0.320, Wickling/Duskwisp 0.320, Fernick/Duskwisp 0.321,
  Hollowling/Grimlet 0.321, Emberling/Magmafang 0.321, Driftling/Pyrelord 0.322, Spriglet/Fluffin 0.322,
  Mawtide/Permafrost 0.323, Frothfin/Staticlaw 0.324, Gneissel/Coilit 0.324, Scoria/Joulet 0.324,
  Titanslate/Sablet 0.324, Mossheart/Coalit 0.325, Mothlet/Zaplet 0.325, Gulpip/Rayfin 0.326,
  Spriglet/Mothlet 0.326, Eelip/Quarrycub 0.328, Fluffin/Capacitoad 0.328.
- **What did not work (tried in 0.76.274, reverted):** a pointed hood peak on Duskwisp (looked like Wickling and
  Hollowmaw), a central spire, end horns or a tapered base on Rimecliff (looked like Rimecolossus, Frostcub or
  Rootling), a raised arm on Rimecolossus (looked like Foamwright's wave or Mothlet), a leaning door on the left
  of Deepcarapace (looked like Gneissel's raised neck), a capstone on Monolith, a second flame lick on Emberling,
  a left-hand hem trail on Duskwisp, a feather fan on Fluffin.
- **Trade-offs from 0.76.274, all still above 0.32:** Gulpip/Rayfin 0.421 -> 0.326, Gulpip/Capacitoad 0.405 ->
  0.350, Mossheart/Coalit 0.337 -> 0.325, Cragjaw/Magmafang 0.333 -> 0.336, Sootling/Foamwright 0.372 -> 0.367.
- **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign art check.png` shows the 18 changed creatures at
  1x (96 x 96 box) on mid-grey, name and short note beside each, 4 per row, 988 x 724 px.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`.

## Next

- Art pass 33: the remaining 0.31-0.32 pairs. Rimecliff is the hub (Briarwold, Frostcub, Emberling, Fluffin):
  its own outline resists change, so one of those partners needs the edit. Duskwisp is the other hub
  (Glacierine, Titanslate, Wickling, Fernick): it cannot take a pointed top (Wickling, Hollowmaw) or a left hem
  (Wickling, Fernick).
- Weak at 1x, if another read pass is asked: Marlbug's grub body, Oakenby's acorn, Staticlaw's sparks,
  Sootling's smoke shape.
