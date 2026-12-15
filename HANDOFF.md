# Handoff

Updated 2026-12-15 (v0.76.276). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.276

- **Art mode:** generated sprites and drawn plans, 155 species in `art:silhouette`. The dex stays at 151
  (`npm test` asserts `DEX_COUNT === 151`), so `the_slagworks` is not in the build.
- **Silhouette (`npm run -s art:audit`):** unchanged this pass (creature art untouched): 155 species,
  median alone **0.351**, worst pair **Spriglet/Rimecolossus 0.313** and **Briarwold/Rimecliff 0.313**.
  Pairs under 0.30: **0**; under 0.32: **7**.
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
`perf:budget`; stop the server before `build`. `art:audit` now also runs `art:people`, so every future pass
proves 137 of 137 drawn with 0 off-palette colours unless the people art breaks.

## Next

- Art pass 35 (creatures): the remaining 0.31-0.32 pairs. Rimecliff is the hub (Briarwold, Frostcub,
  Emberling, Fluffin); Duskwisp is the other hub (Glacierine, Titanslate, Wickling, Fernick). Creature art
  was left untouched in pass 33 and pass 34.
- People, if another pass is asked: add stance variation (arms raised / carrying) for the ace trainers that
  currently share the front arms-down pose. The prop weak list is closed.
- Keep `npm run art:people` in the loop for any people change (137 of 137, cap 18, 0 off-palette); it now
  runs inside the `art:audit` gate automatically.
