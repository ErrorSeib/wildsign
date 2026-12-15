# Handoff

Updated 2026-12-15 (v0.76.273). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.273

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** 155 species, median alone **0.343** (0.333 at 0.76.272), worst
  pair **Foamwright/Hollowmaw 0.300** (untouched). Pairs under 0.30: **0** (23 at 0.76.272); under 0.28: 0 (7);
  under 0.27: 0 (2); under 0.32: 25 (56).
- **Changed in 0.76.273 (pass 31, real shape changes, all in `src/game/creatureArt.ts`):**
  - Pipwing (`nudgeOutline`): the long thin feather behind the head becomes a broad wing beside the head
    (short blade off the left shoulder, three notched feather tips). Beak, eyes and tail fan unchanged.
  - Chirpet, Kindlet, Fernick, Fluffin, Cobblet, Rootling, Quarrycub, Acorny, Emberling, Glacierine, Coilit
    (`nudgeOutline`): see the CHANGELOG 0.76.273 entry for each one-line change.
  - Duskwisp (`veDuskwisp`), Boughbeast (`veBoughbeast`), Monolith (`veMonolith`), Oakenby (`veOakenby`),
    Briarwold (`veBriarwold`), Thistlevine (`veThistlevine`), Marlbug (`marlbugGrub`), Permafrost
    (`vePermafrost`): see the CHANGELOG 0.76.273 entry.
  - New helper in `nudgeOutline`: `rimEdge`, which puts the sprite's ink back on a cut edge. Every sprite is
    18 colours or fewer. No name, type, stat or move changed.
- **Pairs opened (alone, before -> after):** Chirpet/Kindlet 0.268 -> 0.390, Fernick/Duskwisp 0.279 -> 0.321,
  Fernick/Cloudpup 0.282 -> 0.308, Fernick/Glacierine 0.290 -> 0.334, Duskwisp/Glacierine 0.276 -> 0.318,
  Gulpip/Duskwisp 0.289 -> 0.320, Rootling/Cobblet 0.287 -> 0.375, Cobblet/Quarrycub 0.275 -> 0.346,
  Rootling/Fluffin 0.291 -> 0.330, Fluffin/Cloudpup 0.299 -> 0.312, Briarwold/Emberling 0.279 -> 0.341,
  Briarwold/Rimecliff 0.286 -> 0.313, Briarwold/Fluffin 0.298 -> 0.348, Thistlevine/Boughbeast 0.286 -> 0.352,
  Boughbeast/Cragjaw 0.270 -> 0.316, Oakenby/Monolith 0.269 -> 0.377, Pebblit/Marlbug 0.285 -> 0.367,
  Deepcarapace/Emberling 0.285 -> 0.344, Titanslate/Glacierine 0.290 -> 0.323, Pyrewolf/Glacierine 0.293 ->
  0.318, Acorny/Thundershrike 0.293 -> 0.351, Mawtide/Permafrost 0.296 -> 0.323, Gneissel/Coilit 0.298 -> 0.324.
- **Weak at 1x:** 16 of the 20 changed in 0.76.273 read cleanly at 1x (Pipwing, Chirpet, Fernick, Duskwisp,
  Fluffin, Cobblet, Rootling, Quarrycub, Acorny, Emberling, Glacierine, Coilit, Monolith, Briarwold,
  Thistlevine, Permafrost). Still weak at 1x: **Kindlet** (the bell of flame hangs over the body, so at 1x it
  reads as a pale bar on an orange kit, not a bell), **Marlbug** (small and dark: the new tall plate is hard
  to see), **Boughbeast** (the new bough is thin), **Oakenby** (the leader reads as a stick with a pale blob).
  The previous list (Pipwing's plume, Coralit's fingers) is closed: Pipwing's wing now reads as a wing and
  Coralit is unchanged from 0.76.272.
- **Still close (0.30 to 0.32, none under 0.30):** Foamwright/Hollowmaw 0.300, Ashling/Monolith 0.301,
  Breezlet/Ashling 0.302, Mossheart/Cobbleknight 0.305, Vinesque/Sootling 0.307, Fernick/Cloudpup 0.308,
  Frothfin/Staticlaw 0.311, Rootgrave/Cragjaw 0.311, Shellclaw/Mawtide 0.311, Fluffin/Cloudpup 0.312,
  Spriglet/Rimecolossus 0.313, Hearthbug/Basaltine 0.313, Briarwold/Rimecliff 0.313, Thistlewick/Flintlance
  0.314, Deepcarapace/Permafrost 0.315, Frostcub/Rimecliff 0.316, Boughbeast/Cragjaw 0.316,
  Rootgrave/Slagmaw 0.317, Flintlance/Icikle 0.317, Pyrewolf/Glacierine 0.318, Duskwisp/Glacierine 0.318,
  Emberling/Rimecliff 0.319, Titanslate/Duskwisp 0.319, Breezlet/Monolith 0.319, Gulpip/Duskwisp 0.320.
- **Trade-offs from 0.76.273, all still above 0.30:** Ashling/Monolith 0.324 -> 0.301, Breezlet/Monolith
  0.373 -> 0.319, Eelip/Quarrycub 0.364 -> 0.328, Emberling/Magmafang 0.304 -> 0.321, Emberling/Rimecliff
  0.310 -> 0.319, Mossheart/Glacierine 0.312 -> 0.330, Sablet/Glacierine 0.311 -> 0.324, Pipwing/Glacierine
  0.503 -> 0.456, Coralit/Pipwing 0.462 -> 0.383, Fluffin/Pipwing 0.381 -> 0.331.
- **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign art check.png` shows the 20 changed creatures at
  1x (96 x 96 box) on mid-grey, name and short note beside each, 4 per row, 980 x 590 px.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`.

## Next

- Art pass 32: the 0.30-0.32 band above (Foamwright/Hollowmaw 0.300, Ashling/Monolith 0.301 — the Monolith
  spire cost 0.023 here, Breezlet/Ashling 0.302, Mossheart/Cobbleknight 0.305).
- Weak at 1x to fix: Kindlet's bell (cut a notch behind it), Marlbug's plate, Boughbeast's bough, Oakenby's leader.
