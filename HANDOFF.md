# Handoff

Updated 2026-12-15 (v0.76.275). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.275

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** unchanged this pass (creature art untouched): 155 species,
  median alone **0.351**, worst pair **Spriglet/Rimecolossus 0.313** and **Briarwold/Rimecliff 0.313**.
  Pairs under 0.30: **0**; under 0.32: **7**.
- **Changed in 0.76.275 (pass 33, people redraw; art only):**
  - The old people block in `src/game/creatureArt.ts` (one chibi body with hash-varied hair/hat/pants) is
    replaced by `src/game/peopleArt.ts` + the role table `src/game/peopleSpecs.ts`. `Look.key`,
    `PersonSprite` (`personKey`, `label`), `WorldView` and `CharacterCreator` pass `<zoneId>:<objectId>` for
    placed people and `look:<label>` for the 10 player looks. `scripts/art-audit.ts` now counts all 137
    people at cap 18. No name, class, line, team, position, shop stock or balance changed; 16x32 cell,
    48x96 sheet and every sprite box size are unchanged (panels/dialogs keep their layout).
  - **Count:** the brief's 57 was stale. The code draws **137 people** = 10 `LOOKS` + 127 placed people
    (52 townsfolk, 54 trainers [8 wardens, 4 pilgrims, 42 aces], 9 menders, 8 shopkeepers, 4 story people).
    The Humming hatch and 10 creature/stone script objects are not people and are skipped.
  - **Drawn from code:** 16x32, 1 px navy ink outline, hard cel shading per connected part, allowed
    saturated palette, max 18 colours. 5 builds, 7 garments, 6 hair styles, 7 headgear kinds, 3 bag kinds,
    mender cross + warden gold sigil marks, 35 role props, per-person variations in colour, hair/beard,
    headgear and gear.
  - **Per class:** wardens = armour + gold sigil + different builds/heads/weapons (Coyle hammer, Serle
    spear+shield, Iris sword+shield, Odo brim+spear+shield, Tace hammer, Maud axe, Bram shears, Provost
    robe+staff); pilgrims = hood/cloak/staff+pack, hood/robe/lantern, brim/robe/book, tall/banner; aces =
    42 individual work kits (fisher rod+line, oar, keys, sickle, lantern, bucket, ladle, spade, pick,
    mallet, hammer, rope, scroll, spyglass, banner...); menders = apron + cross + flask/herb/scroll/sickle;
    shopkeepers = apron/coat + satchel + coin pouch/ledger/goods; townsfolk = child build + props for
    children, oar ferrymen, armour guards, toque+loaf baker, bell ringer, ledger clerks, apron/hammer
    smiths, brim+apron gatherers; story = Juno/Rook/Mara/Cassiel; player looks follow their labels.
  - **Proof:** `npm run art:people` (new, `scripts/art-people.ts`) renders every person at 1x to
    `shots/art/people-x1.png` + `shots/art/people.json` and reports **137 of 137 drawn**, max 18/18
    colours, 0 off-palette, 0 issues. Run by hand; not wired into the eight gates.
  - **Review sheet:** `C:\Users\ErrorServer\Desktop\Wildsign people check.png` (every changed person at 1x
    in its box, name and class beside each, 6 per row, 23 rows, 1366 x 768). Viewed.
- **People weak at 1x (honest list after viewing all 137 at 1x and 4x):**
  - **Spyglass** (Tam Bank-watcher, Tide-watcher, Nessa Switchback scout, Ivy Ridge watcher): brass tube at
    the side can read as a gold canister/gauntlet.
  - **Balance scales** (Assayer Marn, Lode): gold beam and 2 px pans on the chest can read as a gilt emblem.
  - **Keys** (Hollis Lock-keeper, Toll): gold key at the chest reads as a gold mark rather than keys.
  - **Shears** (Bram Hedge-warden, Briar grafter): crossed blades are small.
  - **Sickle** (Orla Reed-cutter, Mender Thorne): thin pale crescent.
  - **Rope coil** (Brannoc Haulier, Fen Fence-runner, Cobb Rope-walker, Thane Thorn-binder): pale ring can
    read as a loop/buckle.
  - **Book vs scroll** (clerks, runners, Sul, Toll): "clerk with document" reads; book vs scroll does not.
  - **Coin pouch** (shopkeepers): with apron/coat/satchel it reads trade; alone it can read as a pocket.
  - **Pick/mallet** (Cinder, Carver, cooper Tace, Cinder of mold loft): close to hammer at 1x.
  - What does read cleanly: warden armour + sigil + weapon, pilgrim hood/robe/pack, mender apron + cross,
    baker toque+apron+loaf, bell bearer, ferrymen with oar, guards with shield/spear, rod+line fisher, net
    carrier, brim + basket/herb orchard/fen workers, leather apron + hammer/ladle/spade smiths, lantern
    carriers, banner, pack+staff walker, all children, and all five build heights.
- **Creature close pairs still open (unchanged from 0.76.274):** Spriglet/Rimecolossus 0.313,
  Briarwold/Rimecliff 0.313, Frostcub/Rimecliff 0.316, Breezlet/Monolith 0.319, Emberling/Rimecliff 0.319,
  Titanslate/Duskwisp 0.319, Duskwisp/Glacierine 0.319, Fluffin/Rimecliff 0.320, Wickling/Duskwisp 0.320,
  Fernick/Duskwisp 0.321, Hollowling/Grimlet 0.321, Emberling/Magmafang 0.321, Driftling/Pyrelord 0.322,
  Spriglet/Fluffin 0.322, Mawtide/Permafrost 0.323, Frothfin/Staticlaw 0.324, Gneissel/Coilit 0.324,
  Scoria/Joulet 0.324, Titanslate/Sablet 0.324, Mossheart/Coalit 0.325, Mothlet/Zaplet 0.325,
  Gulpip/Rayfin 0.326, Spriglet/Mothlet 0.326, Eelip/Quarrycub 0.328, Fluffin/Capacitoad 0.328.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`.

## Next

- Art pass 34 (creatures): the remaining 0.31-0.32 pairs. Rimecliff is the hub (Briarwold, Frostcub,
  Emberling, Fluffin); Duskwisp is the other hub (Glacierine, Titanslate, Wickling, Fernick). Creature art
  was left untouched in pass 33.
- People, if another pass is asked: upgrade the weak-at-1x props above (spyglass, scales, keys, shears,
  sickle, rope, book/scroll, coin pouch, pick/mallet) and add stance variation (arms raised / carrying) for
  the ace trainers that currently share the front arms-down pose.
- Keep `npm run art:people` in the loop for any people change (137 of 137, cap 18, 0 off-palette).
