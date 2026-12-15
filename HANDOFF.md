# Handoff

Updated 2026-12-15 (v0.76.270). Read `AGENTS.md` first, then `ROADMAP.md`.

## Was stale

This file was last edited at v0.76.80 (2026-12-09). It was not maintained through 0.76.81 to 0.76.269. Everything
below was rewritten on 2026-12-15 against the working tree and one fresh `art:audit` run at 0.76.270. For release
history read `CHANGELOG.md`; for the game's current build, dex and maps read `ROADMAP.md` and `CHANGELOG.md`.

## Current build: v0.76.270

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** 155 species, median alone **0.325** (was 0.321 at 0.76.269), worst
  pair **Pipwing/Breezlet 0.252** (was Emberling/Cobblet 0.185). No pair under 0.25. 32 pairs under 0.28 (was 108),
  113 under 0.32 (was 262).
- **Changed in 0.76.270:** 20 generated sprites rescaled through the `SCALE` table in `nudgeOutline`
  (`src/game/creatureArt.ts`): Acorny, Ashling, Breezlet, Bubblit, Charco, Chillbug, Coalit, Cobblet, Coralit,
  Driftling, Emberling, Fernick, Foamwright, Frostcub, Glacierine, Joulet, Mossip, Rimecliff, Spriglet, Staticub.
  `resize(kx, ky)` replaces `shrink(k)`; colours, faces and ink are untouched. Glacierine/Rimecolossus
  0.279 -> 0.423.
- **Weak at 1x, fix next:** Nocturne (arcs read at 4x only), Snowveil (middle flakes are noise), Aetherplume
  (head bigger than the plumes). These three were not re-reviewed in 0.76.270; they stand from the last 1x review.
  **Done at 1x:** Dynamo (drum on its own plan, 0.76.269) and Glacierine (notch and spire at 0.76.269-0.270).
- **Still close (0.25-0.28):** Pipwing/Breezlet 0.252, Pipwing/Glacierine 0.256, Spriglet/Cloudpup 0.261,
  Coalit/Staticub 0.262, Bubblit/Pipwing 0.263, Rootling/Breezlet 0.264, Foamwright/Hollowmaw 0.265,
  Breezlet/Glacierine 0.266, Coralit/Pipwing 0.267, Mossheart/Coalit 0.268. Drawn-plan pairs at the same level:
  Slagmaw/Capacitoad 0.256, Hearthbug/Marlcarapace 0.257, Veilpup/Sablet 0.258. Five of the 48 target pairs from
  0.76.269 are still under 0.30: Coalit/Staticub 0.262, Spriglet/Cobblet 0.274, Spriglet/Breezlet 0.277,
  Foamwright/Breezlet 0.278, Rimecliff/Rimecolossus 0.296.
- **Why they are close:** affine scaling alone is near its floor. The 20-species `SCALE` table was found by a
  coordinate-descent search over the old masks; lifting the 0.25-0.28 group needs real limb/crest changes
  (e.g. Breezlet vs Pipwing and Duskwisp, Spriglet vs Cloudpup, Coalit vs Staticub), and the three drawn-plan
  pairs need their plans opened up.
- **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign art check.png` shows the 20 changed creatures at
  the game's 1x size (96 x 96 box) on mid-grey, in rows of four, 980 x 635 px.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`.

## Next

- Art pass 29: limb/crest changes for the 0.25-0.28 group, then the three weak-at-1x species above.
- The drawn-plan pairs Slagmaw/Capacitoad, Hearthbug/Marlcarapace and Veilpup/Sablet.
