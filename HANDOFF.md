# Handoff

Updated 2026-12-15 (v0.76.271). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.271

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** 155 species, median alone **0.329** (0.325 at 0.76.270), worst
  pair **Pipwing/Glacierine 0.256** (not touched). Pairs under 0.30: **37** (67 at 0.76.270); under 0.28: 15 (32);
  under 0.27: 5 (16).
- **Changed in 0.76.271 (pass 29, real shape changes, no resize and no recolour):**
  - generated sprites in `nudgeOutline` (`src/game/creatureArt.ts`): Breezlet (narrow column cut + cream tail,
    no wing shape), Spriglet (feet cut, two forked root legs, seed pod with pale slit), Coalit (flame plume
    streaming up-right), Rimecliff (SCALE `[1.0, 0.7]` + six pointed ice shards), Foamwright (white/pale-teal
    wave curl on the right flank);
  - drawn plans rewritten: `veCapacitoad` (top-heavy sitting toad, two tall yellow storm-balloon cheeks with
    bolts, head in the valley, waist, four legs), `veMarlcarapace` (riverbank block on four stubs, reeds,
    brick, one seam), `sabletMask` (upright oversized coat, pale collar, bone mask, tall ears, brush tail);
  - 1x fixes: `nocturneSpine` (five bold white bone plates), `snowCurtain` (hanging veil, icicle hem, four
    drifting white flakes). Aetherplume re-checked at 1x and reads fine: no change.
- **All target pairs opened (alone, before -> after):** Coalit/Staticub 0.262 -> 0.349, Spriglet/Cobblet
  0.274 -> 0.340, Spriglet/Breezlet 0.277 -> 0.605, Foamwright/Breezlet 0.278 -> 0.496, Rimecliff/Rimecolossus
  0.296 -> 0.363, Spriglet/Rimecolossus 0.275 -> 0.313; Breezlet/Pipwing 0.252 -> 0.522, Breezlet/Glacierine
  0.266 -> 0.454, Breezlet/Duskwisp 0.270 -> 0.389; Spriglet/Cloudpup 0.261 -> 0.366; Coalit/Mossheart
  0.268 -> 0.337; Slagmaw/Capacitoad 0.256 -> 0.557, Hearthbug/Marlcarapace 0.257 -> 0.438, Veilpup/Sablet
  0.258 -> 0.672.
- **Still close (under 0.31):** Pipwing/Glacierine 0.256, Bubblit/Pipwing 0.263, Coralit/Pipwing 0.267,
  Chirpet/Kindlet 0.268, Oakenby/Monolith 0.269, Boughbeast/Cragjaw 0.270, Mossheart/Bubblit 0.272, Fluffin/Pipwing
  0.274, Cobblet/Quarrycub 0.275, Pipwing/Duskwisp 0.276, Duskwisp/Glacierine 0.276, Cobbleknight/Staticub 0.278,
  Briarwold/Emberling 0.279, Fernick/Duskwisp 0.279, Staticub/Dynamo 0.280, Fernick/Cloudpup 0.282, Loamling/Staticub
  0.284, Pebblit/Marlbug 0.285, Deepcarapace/Emberling 0.285, Thistlevine/Boughbeast 0.286, Acorny/Pipwing 0.286,
  Briarwold/Rimecliff 0.286, Coralit/Fluffin 0.286, Rootling/Cobblet 0.287, Gulpip/Duskwisp 0.289, Titanslate/
  Glacierine 0.290, Fernick/Glacierine 0.290, Rootling/Fluffin 0.291, Cobbleknight/Dynamo 0.293, Pyrewolf/Glacierine
  0.293, Acorny/Thundershrike 0.293, Coralit/Cloudpup 0.294, Mawtide/Permafrost 0.296, Loamling/Cobbleknight 0.297,
  Gneissel/Coilit 0.298, Briarwold/Fluffin 0.298, Fluffin/Cloudpup 0.299, Foamwright/Hollowmaw 0.300, Pipwing/
  Capacitoad 0.301, Breezlet/Ashling 0.302, Emberling/Rimecliff 0.310, Sablet/Glacierine 0.311.
- **Why the rest are close:** most are untouched Pipwing-family ovals (Pipwing, Bubblit, Coralit, Duskwisp,
  Glacierine, Fluffin, Fernick, Rootling) and Staticub-family puffs (Staticub, Cobbleknight, Dynamo, Loamling).
  They need the same limb/crest work next pass; the tooling and preview harness are ready.
- **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign art check.png` shows the 10 changed creatures at 1x
  (96 x 96 box) on mid-grey, name and note beside each, rows of four, 980 x 635 px.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`.

## Next

- Art pass 30: the Pipwing-family ovals and the Staticub-family puffs (start with Pipwing/Glacierine 0.256,
  Bubblit/Pipwing 0.263, Coralit/Pipwing 0.267, Chirpet/Kindlet 0.268, Oakenby/Monolith 0.269).
- Keep an eye on the pass-29 trade-offs: Pipwing/Capacitoad 0.301 and Breezlet/Ashling 0.302.
