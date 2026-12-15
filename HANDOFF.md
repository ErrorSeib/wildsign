# Handoff

Updated 2026-12-15 (v0.76.277). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.277

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** unchanged this pass (creature art untouched): 155 species,
  median alone **0.351**, worst pair **Spriglet/Rimecolossus 0.313** and **Briarwold/Rimecliff 0.313**.
  Pairs under 0.30: **0**; under 0.32: **7**.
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
- **Creature close pairs still open (unchanged from 0.76.274):** Spriglet/Rimecolossus 0.313,
  Briarwold/Rimecliff 0.313, Frostcub/Rimecliff 0.316, Breezlet/Monolith 0.319, Emberling/Rimecliff 0.319,
  Titanslate/Duskwisp 0.319, Duskwisp/Glacierine 0.319, Fluffin/Rimecliff 0.320, Wickling/Duskwisp 0.320,
  Fernick/Duskwisp 0.321, Hollowling/Grimlet 0.321, Emberling/Magmafang 0.321, Driftling/Pyrelord 0.322,
  Spriglet/Fluffin 0.322, Mawtide/Permafrost 0.323, Frothfin/Staticlaw 0.324, Gneissel/Coilit 0.324,
  Scoria/Joulet 0.324, Titanslate/Sablet 0.324, Mossheart/Coalit 0.325, Mothlet/Zaplet 0.325,
  Gulpip/Rayfin 0.326, Spriglet/Mothlet 0.326, Eelip/Quarrycub 0.328, Fluffin/Capacitoad 0.328.

Machine rule: one dev server on 3000 for the gates; no parallel build or render; bump `package.json` to the
changelog version BEFORE the gates; all eight gates in one clean run with a 200 from 127.0.0.1:3000 before
`perf:budget`; stop the server before `build`. `art:audit` now also runs `art:people` and `art:props`, so every
future pass proves 137 of 137 people and 27 of 27 props drawn with 0 off-palette colours unless that art
breaks.

## Next

- Next creature art pass: the remaining 0.31-0.32 pairs. Rimecliff is the hub (Briarwold, Frostcub,
  Emberling, Fluffin); Duskwisp is the other hub (Glacierine, Titanslate, Wickling, Fernick). Creature art
  was left untouched in passes 33, 34 and 35.
- People, if another pass is asked: add stance variation (arms raised / carrying) for the ace trainers that
  currently share the front arms-down pose. The people and world prop weak lists are closed.
- Keep `npm run art:people` and `npm run art:props` in the loop for any people or prop change (137 of 137,
  27 of 27, cap 18, 0 off-palette); both now run inside the `art:audit` gate automatically.
