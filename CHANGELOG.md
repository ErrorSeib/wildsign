## [0.76.305] — Consistency review: all 151 sprites checked, eight weak sprites redrawn, reviewed roster sheet

### Changed
- **One review pass over every one of the 151 guide sprites** at game size (64 px) on grey, light and dark backgrounds and at 2–3x side by side in evolution lines: saturation and palette strength, real shading and form, line weight and outline, colour count, contrast on light/dark, silhouette at 1x, pose and fit with the rest of the roster. 143 of 151 were judged to hold up and were left untouched.
- **Eight sprites failed the review and were redrawn** from their field notes, with new full-size art in `refrence/incoming/` via `art-intake` (old -> new rendered colours): Eelip 18 -> 18, Breezlet 18 -> 18, Pipwing 18 -> 18, Frostcub 18 -> 18, Chirpet 12 -> 14, Fernick 18 -> 18, Cobblet 18 -> 16, Creepcap 14 -> 14.
  - **Eelip** was a flat sandy-beige eel with a thin outline, almost no shading and no electric cue; now a glossy turquoise-and-gold eel with coral-orange fins, looped round a rusty iron pipe with cyan-yellow lightning.
  - **Breezlet** was a plain white wisp with a thin outline that nearly vanished on light backgrounds; now a turquoise-and-mint gust sprite with a feather tuft, pink cheeks, a swirl tail and little breeze puffs, in strong dark ink.
  - **Pipwing** was a pale cream chick that did not carry its pebble and washed out next to Swoopclaw and Galecrest; now a russet-and-bronze downy hawk chick with teal shadows, a hooked gold beak and both feet on a big blue-grey river pebble.
  - **Frostcub** was a nearly colourless white cub (7% saturation) drawn like a fox kit; now a round white polar-bear cub with bright sky-blue, cobalt and turquoise shadow shapes, a raised fishing-hook claw, breath fog, a fishing hole in aqua ice and a tiny orange fish.
  - **Chirpet** was a washed lavender long-tailed bird with the fewest colours (12) and none of its note's "all gape and no neck"; now a round magenta-and-violet squab with a wide singing gape, raised stub wings, a stub tail, a crest, orange feet and a gold music note.
  - **Fernick** was a near-black muddy cat at 40% value; now a bright emerald-and-lime fern-furred kit with chestnut face and paws, a tall golden-lime frond and strong ink, and it sits with Frondrake and Elderfrond.
  - **Cobblet** was a pale, low-contrast blue-grey stack; now a warm golden-tan, cream and slate river-stone stack with emerald moss, big amber eyes, a tilted top stone, a stone foot mid-step and little effort splashes.
  - **Creepcap** (the known pale item): its stalk was white and pale lavender at game size; now a warm golden-cream and apricot stalk with orange shading under the same crimson cap, cyan gills and gold rim.
- **Five leftover code-surgery blocks removed from `nudgeOutline`** in `src/game/creatureArt.ts` (Pipwing, Chirpet, Fernick, Cobblet, Breezlet). They were made for the old sprites: Pipwing's wiped the whole grid and drew a code chick over the generated picture, and the other four cut away parts of the new drawing and added old-coloured shapes. `Pipwing` is added to `art.redraw.json` so its intake takes the new drawing's own hue (the other seven keys were already listed).
- **Reviewed roster sheet:** `C:/work/review/redraw/all-151-reviewed.png` (copy in `shots/art/`): all 151 current sprites in guide order, one box per evolution line (83 lines), stages left to right, 128 px sprites with name, guide number and rendered colour count. **Before/after sheet of the eight changed sprites:** `C:/work/review/redraw/consistency-fixes.png` (copy in `shots/art/`). The written review is in `docs/consistency-review-0.76.305.md`.
- Art only: no stat, move, encounter, price, prop, person, room, tile, save or layout change.

### Checked
- **Gates (one run):** tsc 0; `npm test` 0 (smoke 976; content 155 species (151 guide + 4 keepers) / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 398 versions, newest 0.76.305); build 0 (7.05s); `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer this pass; the game was not launched; `perf:budget` not run.
- **`art:paths`:** `paths: 155 pre-drawn, 0 plan, 146 hidden plans (155 species checked)`.
- **`art:audit`:** 155 species; silhouette median alone 0.292, worst Mossheart at 0.161 (info only; every species has ink); sprite colours min 12, median 16, max 18, 243 distinct sprite colours; people 137 of 137 and props 27 of 27 drawn, 0 off-palette.
- **`art:motion`:** worst 0.884 Coalit vs Sablet (attack f0), 0 ink separated by animation.
- **Roster sheet:** 83 evolution lines, 151 guide species; rendered colour counts min 12, median 17, max 18; none below 12.
- **Intake (`scripts/art-intake.ts`, 1024x1024 -> 64x64, palette cap 14 or 18), raw colours / value gap:** Eelip 18/18, 116/255; Breezlet 15/18, 125/255; Pipwing 18/18, 189/255; Frostcub 15/18, 147/255; Chirpet 14/14, 163/255; Fernick 14/14, 126/255; Cobblet 16/18, 97/255; Creepcap 14/14, 134/255. No old mapping kept on the second run after `Pipwing` joined `art.redraw.json`.

## [0.76.304] — Redraw pass 7: the last seventeen code sprites replaced, all 105 redraws done, full roster sheet

### Changed
- **The last seventeen creatures now draw new pre-drawn art instead of their code plans**, each a full new drawing from its field note and design (new pose or build where the old sprite was weak), with full-size art in `refrence/incoming/`, reduced by `scripts/art-intake.ts` into `src/game/art/generated/` and the generated index: Marlcarapace, Hollowmaw, Sunder, Rootgrave, Creepcap, Boughbeast, Swoopclaw, Hearthbug, Coilfang, Elderfrond, Petalash, Loamling, Mawtide, Briarwold, Oakenby, Thistlevine and Mossheart. This closes the 105-species redraw: passes 1–7 cover 10 + 14 + 16 + 16 + 16 + 16 + 17 = 105.
- **Colour counts old -> new (rendered grid, from the sheet):** Marlcarapace 12 -> 14, Hollowmaw 12 -> 14, Sunder 12 -> 14, Rootgrave 13 -> 14, Creepcap 13 -> 14, Boughbeast 13 -> 13, Swoopclaw 13 -> 14, Hearthbug 13 -> 18, Coilfang 13 -> 14, Elderfrond 14 -> 14, Petalash 14 -> 14, Loamling 15 -> 13, Mawtide 15 -> 14, Briarwold 16 -> 14, Oakenby 16 -> 14, Thistlevine 17 -> 14, Mossheart 18 -> 14. Art only: no stat, move, encounter, price, prop, person, room, tile, save or layout change.
- **What each drawing shows.** Marlcarapace is a six-legged riverbank beetle whose domed shell is a wall of old red brick, terracotta tile, slate and cream mortar sprouting reeds, golden grass and wet teal moss, a cyan breathing seam, a chalk-white grub face with amber eyes and a teal puddle at its feet; Hollowmaw is a tall empty indigo coat with gold buttons, torn magenta lining and pale grey hands, split by a vertical black maw with bone-white teeth and a long magenta tongue, with three little singing voice wisps around it; Sunder gets the hero drawing: a huge squat stone anchor-tortoise of ochre sandstone and golden granite with cobalt shadow planes, a heavy iron hoist ring and chain on its back, an anchor-fluke tail, moss, lichen, turquoise verdigris and tired amber eyes; Rootgrave is a gnarled root mass with a huge grin of pale wooden teeth, sprout leaves, moss and glowing cyan mushrooms, ringed by collected boots in red, blue, yellow, pink and turquoise; Creepcap is a dinner-plate crimson cap with cream spots and a gold rim on a plump mint stalk, bright cyan gills, crossed arms, orange boots and a pink worm in the grass; Boughbeast is an old orchard on four root legs, a thick bough body under a leafy canopy loaded with apples, pears, plums and peaches, blossoms and butterflies, with a sleepy knot face; Swoopclaw is a hovering hawk with wings raised in a V, bronze-brown feathers with teal shadows, a rust-orange breast, flat pale face, hooked golden beak and golden talons each clutching a blue-grey stone in cyan wind; Hearthbug is an oval cast-iron stove beetle with a glowing arched oven door, copper and brass trim, teal patina, ember-tipped antennae, a golden bread roll and a flame from its chimney; Coilfang is a copper-and-storm-glass serpent hanging in loops from an iron relay tower arm, jaw wide in a blazing cyan-yellow gape with long pale fangs and violet-yellow lightning; Elderfrond is a huge mossy fern drake with an umbrella of emerald, lime and gold fronds dripping cyan water, magenta flowers and a frond-fan tail; Petalash is a fierce dandelion fighter with a cream-lilac seed head, a crown of lavender blade petals with silver-grey edges, three petals spinning off in pink slash arcs and a golden pollen sash; Loamling is a round moss creature whose back is a terracotta basin of dark soil and blue rainwater with a sprout, a pink lotus and a lily pad, dripping into a turquoise puddle; Mawtide is a long teal gulper with a giant sideways mouth, mint lips, rows of cream teeth, a violet throat, a pink tongue, pop-up amber eyes and three tiny orange fish pulled in on a whirlpool; Briarwold is a cart-sized walking bramble hedge with a glowing grey stone heart, a bird's nest with three chicks on top, pink wild roses, berries, woody legs and thorn claws; Oakenby is a tall young walking oak with bark seams, a hollow doorway in its belly, two flat leaf canopy tiers, branch arms carrying four counting stones in blue, cream, orange and purple, and drifting autumn leaves; Thistlevine is a chest-high woody deer with chestnut bark, golden sap and indigo shadow planes, a collar of hooked ivory thorns with pink thistle blooms, leaf ears, antler buds, scratching against a broken fence post; Mossheart is a person-height moss hill with a glowing pink-gold heart-light in a hollow stump, a crown of fern fronds, flowers, mushrooms, a blue trickle and a sleepy kind face low on the front.
- **Dispatch and intake lists:** `Creepcap`, `Boughbeast` and `Hearthbug` leave `SKIP_GENERATED` in `src/game/creatureArt.ts`; the skip list is now empty, so every species with a generated sprite shows it. All seventeen keys are added to `art.redraw.json`.
- **Before/after sheet:** `C:/work/review/redraw/old-vs-new-redraw7.png` (copy in `shots/art/`); passes 1–6 sheets stay beside it.
- **Full roster sheet (new):** `C:/work/review/redraw/all-151-final.png` (copy in `shots/art/all-151-final.png`), made for the next job: all 151 guide species in guide order, one box per evolution line with the stages left to right, every in-game 64 px sprite drawn at 2x (128 px), name, guide number and rendered colour count under each. Colour counts across the 151: min 12, median 17, max 18.

### Checked
- **Gates (one run):** tsc 0; `npm test` 0 (smoke 976; content 155 species (151 guide + 4 keepers) / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 397 versions, newest 0.76.304); build 0 (6.70s); `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer this pass; the game was not launched; `perf:budget` not run.
- **`art:paths`:** `paths: 155 pre-drawn, 0 plan, 146 hidden plans (155 species checked)`; was 138 pre-drawn, 17 plan, 131 hidden plans. `SKIP_GENERATED` is now empty.
- **`art:audit`:** 155 species; silhouette median alone 0.297, worst Mossheart at 0.161 (info only; every species has ink); sprite colours min 12, median 17, max 18; people 137 of 137 and props 27 of 27 drawn, 0 off-palette.
- **`art:motion`:** worst 0.884 Coalit vs Sablet (attack f0), 0 ink separated by animation.
- **Roster sheet:** 83 evolution lines, 151 guide species, colour counts min 12, median 17, max 18.

## [0.76.303] — Redraw pass 6: the skipped low-count code sprites replaced by pre-drawn art

### Changed
- **Sixteen more creatures now draw new pre-drawn art instead of their code plans**, each a full new drawing from its
  field note and design (new pose or build where the old sprite was weak), with full-size art in `refrence/incoming/`,
  reduced by `scripts/art-intake.ts` into `src/game/art/generated/` and the generated index:
  - **The 14 skipped low-count species (6–10 colours):** Snowlet, Snowveil, Gritling, Pylonlet, Nocturne, Nightwarden,
    Cindertail, Flintlet, Capacitoad, Dynamo, Dimmoth, Sablet, Umbrawraith and Basaltine.
  - **The next two lowest old counts (both 12, first in roster order):** Magmafang (id 73) and Bedrockon (93).
- **Colour counts old -> new (rendered grid, from the sheet):** Snowlet 6 -> 18, Snowveil 7 -> 15, Gritling 8 -> 18,
  Pylonlet 8 -> 15, Nocturne 8 -> 18, Nightwarden 8 -> 18, Cindertail 9 -> 18, Flintlet 9 -> 18, Capacitoad 9 -> 16,
  Dynamo 9 -> 18, Dimmoth 9 -> 18, Sablet 9 -> 14, Umbrawraith 9 -> 18, Basaltine 10 -> 18, Magmafang 12 -> 18,
  Bedrockon 12 -> 14. Art only: no stat, move, encounter, price, prop, person, room, tile, save or layout change.
- **What each drawing shows.** Snowlet is a snow-fox kit with a huge cyan-tipped tail, ice crystals along its spine and a
  sheet of frost shaking off; Snowveil is a floating veil spirit of snow, a shroud with a hollow hood, gold eyes and a
  breaking hem of snowflakes; Gritling is a tiny round golden-ochre grit golem with two oversized rock fists, an ember
  crack and a moss shoulder; Pylonlet is a short stacked-slate post creature with big yellow eyes, a copper coil crown,
  a live wire spine and cyan-yellow sparks; Nocturne is a long plum-and-turquoise serpent humming with sleep rings and
  musical notes; Nightwarden is a tall figure in an indigo long coat and wide hat with a magenta lining, striped muffler
  and a glowing iron lantern; Cindertail is an upright ember lizard writing a glowing loop of sparks with its tail;
  Flintlet is a small blue-grey chipped-flint imp with one chipped tooth striking its own elbow for a spark; Capacitoad
  is a wide emerald toad with glowing puffed yellow cheeks and two vermilion capacitor cans arcing cyan lightning;
  Dynamo is a spinning teal-and-copper generator drum with a lit bulb, crank, motion swirls and a string of coloured
  lamps; Dimmoth is a lilac moth grub whose folded wings look like a sealed golden envelope, holding a tiny glowing
  lantern; Sablet is a small cream-faced sable bundled in a huge indigo coat with magenta lining and gold stars;
  Umbrawraith is a low pooled shadow in the shape of a crumpled long coat with spread sleeves, gold buttons, magenta
  lining and cyan eyes; Basaltine is a cluster of three hexagonal basalt columns basking under a golden sun, with
  sunlit golden tops, moss, a pink flower and half-closed eyes; Magmafang is a huge hunched magma beast of charred
  purple-black plates split by blazing gold-orange seams, two long pale fangs and glowing white-hot eyes; Bedrockon is a
  hulking layered shale outcrop golem with a blazing furnace seam down its open chest and one slab fist planted in
  cracked ground.
- **Dispatch and intake lists:** the skipped low-count species are removed from `SKIP_GENERATED` in
  `src/game/creatureArt.ts`; it now holds only `Creepcap`, `Boughbeast` and `Hearthbug`. All sixteen keys are added to
  `art.redraw.json`.
- **Before/after sheet:** `C:/work/review/redraw/old-vs-new-redraw6.png` (copy in `shots/art/`).

### Checked
- **Gates:** tsc 0; `npm test` 0; build 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer
  this pass; the game was not launched; `perf:budget` not run.

## [0.76.302] — Redraw pass 5: sixteen more code sprites replaced by pre-drawn art, including Wildsign

### Changed
- **Sixteen more creatures now draw new pre-drawn art instead of their code plans**, each a full new drawing from its
  field note and design with full-size art in `refrence/incoming/`, reduced by `scripts/art-intake.ts` into
  `src/game/art/generated/` and the generated index:
  - **The last eleven 11-colour species:** Slagmaw, Scoria, Pebblit, Titanslate, Obsidrake, Batticlaw, Permafrost,
    Shadeling, Veilpup, Monolith and Wildsign.
  - **The next five lowest old colour counts (all 12, first in roster order):** Timberlord (id 12), Thistlewick (24),
    Brinemaw (30), Marshwake (43), Warblewing (51).
- **Colour counts old -> new (rendered grid, from the sheet):** Slagmaw 11 -> 18, Scoria 11 -> 13, Pebblit 11 -> 17,
  Titanslate 11 -> 14, Obsidrake 11 -> 18, Batticlaw 11 -> 14, Permafrost 11 -> 18, Shadeling 11 -> 18, Veilpup 11 -> 17,
  Monolith 11 -> 18, Wildsign 11 -> 14, Timberlord 12 -> 14, Thistlewick 12 -> 18, Brinemaw 12 -> 13, Marshwake 12 -> 14,
  Warblewing 12 -> 18. Art only: no stat, move, encounter, price, prop, person, room, tile, save or layout change.
- **What each drawing shows.** Slagmaw is a squat furnace toad-boar of dark slag with a huge cracked funnel mouth full of
  molten orange and teal-green vitrified veins; Scoria is a bulbous porous cooled-lava heart rock with glowing holes, jade
  patina veins and ember crumbs; Pebblit is a round chipped blue cobble with a flat stone brow, four stub legs, a mossy
  shoulder and a charging wind puff; Titanslate is a colossal stepped quarry-face tortoise in ochre, cobalt and cream with
  a tree on its mossy top and slabs sliding off; Obsidrake is a sleek black-violet glass drake with razor prismatic scales
  and mirror highlights; Batticlaw is a ragged black-sailed bat-hawk dropping head-first with copper fangs and crackling
  cyan code-sparks; Permafrost is a wide low glacial ox of cobalt and turquoise ice plates with ice horns and glowing
  seams; Shadeling is a small soft indigo shadow blob with magenta-turquoise rim light holding a glowing gold ember;
  Veilpup is a chubby grey-lavender puppy with wet-stone eyes, a pale mist veil, a pink blush and a glowing mist pawprint;
  Monolith is a tall walking sandstone standing stone with carved quarry rings, a moss cap and a flower; Wildsign is the
  hero drawing: a towering guardian of sandstone-gold plates and glowing turquoise seams in a violet hooded cloak, a
  bone-white mask, a wide antler crown of cobalt slate, indigo shadow-wood and teal fronds, great pale cyan wind wings, a
  glowing golden seal disc in one raised hand and a stone anchor block in the other, ringed by eight sigil beads above a
  cracked stone pedestal; Timberlord is a huge walking oak with a bark coat, spreading root feet, a leafy crown, moss
  beard, orange fungi and a red-capped woodpecker on its shoulder; Thistlewick is a waist-high silver-grey thistle with
  violet-pink blooms, a grumpy face, root boots and a spinning dust-wrapped thorn wheel; Brinemaw is a huge broad
  steel-blue walrus-seal on an ice slab with ivory tusks and a cone of freezing cyan-lavender spray; Marshwake is a glass
  bowl of pondwater with a goldfish on four wading stilts, a reed bed with cattails and iris, and a white heron on top;
  Warblewing is a vivid slate-blue and orange wren on a branch, one wing half open, singing with cyan-yellow sound arcs
  and magenta notes.
- **Dispatch and intake lists:** `Scoria`, `Pebblit`, `Obsidrake`, `Permafrost`, `Shadeling`, `Veilpup`, `Monolith` and
  `Thistlewick` are removed from `SKIP_GENERATED` in `src/game/creatureArt.ts`; all sixteen keys are added to
  `art.redraw.json`.
- **Before/after sheet:** `C:/work/review/redraw/old-vs-new-redraw5.png` (copy in `shots/art/`).

### Checked
- **Gates:** tsc 0; `npm test` 0; build 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer
  this pass; the game was not launched; `perf:budget` not run.

## [0.76.301] — Redraw pass 4: sixteen more code sprites replaced by pre-drawn art

### Changed
- **Sixteen more creatures now draw new pre-drawn art instead of their code plans:** the last eight 10-colour
  species — Cragjaw, Cobbleknight, Flintlance, Marlbug, Sandwrithe, Iciknight, Grimlet and Hush — and the next eight
  lowest old colour counts at 11 colours: Frondrake, Stalkthorn, Skatide, Skyswoop, Tempestrel, Songstorm, Galecrest
  and Driftwing. Each is a full new drawing (new pose and build where the old sprite was weak) from its field note
  and design, with full-size art in `refrence/incoming/`, reduced by `scripts/art-intake.ts` into
  `src/game/art/generated/` and the generated index. Colour counts old -> new: Cragjaw 10 -> 14, Cobbleknight 10 -> 14,
  Flintlance 10 -> 14, Marlbug 10 -> 15, Sandwrithe 10 -> 14, Iciknight 10 -> 14, Grimlet 10 -> 18, Hush 10 -> 14,
  Frondrake 11 -> 14, Stalkthorn 11 -> 14, Skatide 11 -> 14, Skyswoop 11 -> 14, Tempestrel 11 -> 14, Songstorm 11 -> 14,
  Galecrest 11 -> 14, Driftwing 11 -> 13. Art only: no stat, move, encounter, price, prop, person, room, tile, save or
  layout change.
- **What each drawing shows.** Cragjaw is a hunched rock boar with a plough-wedge jaw of layered sandstone and slate;
  Cobbleknight is a straight dry-stone wall golem with a dark head recess, yellow eyes, a mossy flowered shoulder and
  purple gloom mist; Flintlance is a lean flint warrior mid-step with long crossed blade forearms, a crimson cape and
  gold sparks; Marlbug is a chalk-white clay grub under wet blue-slate, terracotta and moss plates with a teal puddle;
  Sandwrithe is a braided sandstone-and-slate serpent with turquoise-striped back pouring up out of a cracked flagstone;
  Iciknight is a tall cobalt ice knight with an oversized crooked helm, a raised meltwater sword and a violet cape;
  Grimlet is a violet hooded imp on a stack of books reading the last page of a red book; Hush is a tall floating indigo
  coat with a bone-white mask and rings of quiet rippling outward; Frondrake is a green fern drake with tall fronds down
  its spine; Stalkthorn is a thin stilt-legged pod creature with a shut thorn jaw and leaf crest; Skatide is a beached
  sand skate holding coral sail wings upright; Skyswoop is a diving navy-and-rust falcon with half-folded blade primaries;
  Tempestrel is a wide-winged storm bird with bright white-rimed teal feathers and magenta lightning; Songstorm is a tall
  navy-and-gold heron singing with raised plumes and lightning; Galecrest is a bronze-and-scarlet eagle on a mossy crag
  with a crest of five cobalt slate shards; Driftwing is a floating jelly with a pale sail bell, orange sail fin and
  glowing-tipped tendrils.
- **Dispatch and intake lists:** `Grimlet`, `Marlbug` and `Hush` are removed from `SKIP_GENERATED` in
  `src/game/creatureArt.ts`; all sixteen keys are added to `art.redraw.json`.
- **Before/after sheet:** `C:/work/review/redraw/old-vs-new-redraw4.png` (copy in `shots/art/`).

### Checked
- **Gates:** tsc 0; `npm test` 0; build 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer
  this pass; the game was not launched; `perf:budget` not run.

## [0.76.300] — Redraw pass 3: sixteen more flat code sprites replaced by pre-drawn art

### Changed
- **Sixteen more creatures now draw new pre-drawn art instead of their code plans:** Sootclaw, Kindlemaw, Sparkspur,
  Staticlaw, Pyloncrest, Icikle, Duskwisp, Hollowling, Veilhound, Gloomwing, Voltmane, Arcwyrm, Vinewrithe,
  Slitherfin, Torchling and Charhide (the last twelve at 9 colours, the first four at 10 colours). Each has full-size
  art in `refrence/incoming/`, reduced by `scripts/art-intake.ts` into `src/game/art/generated/` and the generated
  index. Colour counts old -> new: Sootclaw 9 -> 18, Kindlemaw 9 -> 18, Sparkspur 9 -> 18, Staticlaw 9 -> 14,
  Pyloncrest 9 -> 13, Icikle 9 -> 18, Duskwisp 9 -> 17, Hollowling 9 -> 18, Veilhound 9 -> 14, Gloomwing 9 -> 14,
  Voltmane 9 -> 18, Arcwyrm 9 -> 18, Vinewrithe 10 -> 14, Slitherfin 10 -> 14, Torchling 10 -> 15, Charhide 10 -> 14.
  Art only: no stat, move, encounter, price, prop, person, room, tile, save or layout change.
- **Each drawing follows its field note and sits in its evolution chain.** Sootclaw is a pup in a cracked baked-soot
  mantle with banked-coal paws; Kindlemaw is a fox-beast whose enormous jaw holds a green furnace grin with reeds
  between the teeth; Sparkspur is an electric fox with a ruff of copper spikes and a sparking banded tail;
  Staticlaw is a slate wolf with a mane of five copper wire loops; Pyloncrest is a tall iron-crowned walking pylon
  with a storm in its chest; Icikle is a chipped ice-crystal creature standing in a boot-shaped puddle; Duskwisp is
  a hooded cloak of solid dusk mist; Hollowling is a small hooded shadow with a keyhole mouth; Veilhound is a long
  ghostly greyhound with a cyan fog mane and three echo wisps; Gloomwing is a wide black-violet moth with shuttered
  window wing patterns and gold eye-spots; Voltmane is a heavy lion-cat with a fan mane of seven electric wire
  spikes; Arcwyrm is a terracotta ceramic-ring serpent with lightning between the rings; Vinewrithe is a long
  emerald vine serpent with flat leaf plates and magenta gloom blossoms; Slitherfin is a tall teal eel with glowing
  golden fin plates; Torchling is a wax candle spirit with three flame tongues and a glowing coal chest; Charhide is
  a hunched armoured beast with six charred shell plates and multicoloured heat seams.
- **Dispatch and intake lists:** `Icikle`, `Hollowling`, `Voltmane` and `Arcwyrm` are removed from `SKIP_GENERATED`
  in `src/game/creatureArt.ts`; all sixteen keys are added to `art.redraw.json`.
- **Before/after sheet:** `C:/work/review/redraw/old-vs-new-redraw3.png` (copy in `shots/art/`).

### Checked
- **Gates:** tsc 0; `npm test` 0; build 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer
  this pass; the game was not launched.

## [0.76.299] — Redraw pass 2: fourteen more flat code sprites replaced by pre-drawn art

### Changed
- **Fourteen more creatures now draw new pre-drawn art instead of their code plans:** Tidalisk, Coralcrest, Talonstorm,
  Cloudhound, Shalefist, Quarryclaw, Wander, Frothfin, Deepcarapace, Gulpip, Veilmoth, Stormcrow, Pyrelord and
  Ashwarden (old 8 or 9 colours each). Each has full-size art in `refrence/incoming/`, reduced by
  `scripts/art-intake.ts` into `src/game/art/generated/` and the generated index. Colour counts old -> new:
  Tidalisk 8 -> 14, Coralcrest 8 -> 14, Talonstorm 8 -> 14, Cloudhound 8 -> 14, Shalefist 8 -> 13, Quarryclaw 8 -> 14,
  Wander 8 -> 14, Frothfin 9 -> 14, Deepcarapace 9 -> 14, Gulpip 9 -> 18, Veilmoth 9 -> 13, Stormcrow 9 -> 14,
  Pyrelord 9 -> 18, Ashwarden 9 -> 14. Art only: no stat, move, encounter, price, prop, person, room, tile, save or
  layout change.
- **Each drawing follows its field note and stays in its evolution chain.** Tidalisk is a long rope of ice with a
  countable spine, standing ice plates and a flat blade tail; Coralcrest is a walking coral thicket with a face in
  the oldest trunk and fish in its hollows; Talonstorm is a swift with two blazing blade feathers per wing and a
  sparking tail; Cloudhound is a storm hound with fog pouring off its shoulders and a slate mask; Shalefist is a
  shale boxer with slab fists and an ember-seamed back ridge; Quarryclaw is a quarry badger with breaker-bar
  forelegs and a heap of spoil on its back; Wander is a wind spirit bird with huge turquoise wings and trailing
  plumes; Frothfin is a long low otter-like beast with ice-weighted tufts; Deepcarapace is a huge old crab armoured
  in half a drowned door; Gulpip is a floating mouth with a tiny tail; Veilmoth is a grey-dusted giant moth with gold
  eye-spots and streamers; Stormcrow is a heavy slate-shouldered storm crow; Pyrelord is a tall flame figure inside
  a ring of cold stones; Ashwarden is an ash-armoured warden with glowing names and ember seams.
- **Dispatch and intake lists:** `Gulpip` and `Ashwarden` are removed from `SKIP_GENERATED` in
  `src/game/creatureArt.ts`; all fourteen keys are added to `art.redraw.json`.
- **Before/after sheets:** `shots/art/old-vs-new-redraw2.png` and its copy in `C:/work/review/redraw/`
  (`old-vs-new-redraw2.png`, with pass 1's `old-vs-new-redraw1.png` beside it).

### Checked
- **Gates:** tsc 0; `npm test` 0; build 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0. No installer
  this pass; the game was not launched.

## [0.76.298] — Redraw pass 1: ten flat code sprites replaced by pre-drawn art

### Changed
- **Ten of the flattest creature sprites now draw new pre-drawn art instead of their code plans.** Frostjaw, Shellclaw,
  Flurrend, Chillcarapace, Shoalfin, Joulefang, Cinderpup, Pyrewolf, Thundershrike and Frostail had 4 to 7 colours in
  `creatureGrid()`; each now has full-size art in `refrence/incoming/` reduced by `scripts/art-intake.ts` into
  `src/game/art/generated/` and the generated index. Colour counts old -> new: Frostjaw 4 -> 12, Shellclaw 5 -> 14,
  Flurrend 5 -> 14, Chillcarapace 5 -> 14, Shoalfin 6 -> 14, Joulefang 6 -> 16, Cinderpup 7 -> 14, Pyrewolf 7 -> 14,
  Thundershrike 7 -> 18, Frostail 7 -> 14. Every new sprite follows its field note (Frostjaw's clear-ice jaw and
  fishing-hook paw, Shellclaw's pebble-and-green-glass shell, Flurrend's hollow chest and snow scarf, Chillcarapace's
  four-plate ice shell and frost ridge, Shoalfin's ribbon body, four ribs and shoulder fan, Joulefang's split copper
  fang and live arc, Cinderpup's cinder ridge and ember seams, Pyrewolf's lava furnace chest, Thundershrike's
  lightning crest and forked bolt, Frostail's broom tail and icicle-braided ruff). `Thundershrike` comes off
  `SKIP_GENERATED` in `src/game/creatureArt.ts`; all ten keys join `art.redraw.json`. Art only: no stat, move,
  encounter, price, prop, person, room, tile, save or layout change.
- **Before/after sheet:** `shots/art/old-vs-new-redraw1.png` shows old and new for each of the ten at game size (1x,
  64px box) and 3x, with the colour count of each.

### Checked
- **Gates:** tsc 0; `npm test` 0; build 0; `art:audit` 0 (paths: 60 pre-drawn, 95 plan, 57 hidden plans, 155 species;
  people 137/137, props 27/27, 0 off-palette); `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.853 Spriglet vs
  Fluffin walk f0, 0 ink separated). No installer this pass by request; the game was not launched.

## [0.76.297] — Pass 82: the overworld camera no longer slides off the player

### Fixed
- **The overworld camera no longer slides off the player when a map only brushes the frame corner.**
  `cameraFor()` (`src/ui/camera.ts`) builds its pan limits from the union of every outdoor zone that touches the
  frame, and `visible()` counted a zone that merely touched it. The Slagmoor shelf (world 30,-42, 30x18) touches
  the Foundry Yard frame by 0.8 of a row when the player stands on the yard's west half from row 10 down, so the
  union's west edge fell from 60 to 30 and the camera dropped its clamp: it returned the unclamped centre
  (54,-57 at (4,10)) and drew the yard six tiles to the right with empty grid on the left and below. `visible()`
  now counts a zone only when it covers at least one full tile of the frame in both directions. Foundry Yard
  (4,10) -> camera (60,-60) (was (54,-57)); (4,11) -> (60,-60) (was (54,-56)); (28,14) -> (68.59,-60) (was
  (68.59,-53)); the south rows no longer pan into the gap below the yard. No balance, art, zone, save or layout
  change.
- **RUN's chance is unchanged and is now pinned by a test.** `flee()` (`src/game/store.ts`) escapes on
  `devicesLeft() === 0 || Math.random() < 0.8`: 80% escape and 20% failure while any device is left, 100% with an
  empty bag, and never from a trainer fight. There is no speed, level or species factor. Pass 81's 10 failures in
  25 RUNs is a 2.7% tail of the 20% roll, not a code fault.
- **Two gates were red on main before this pass and are fixed.** `battle:pass` failed on "a zero-PP move is
  refused and logs nothing": the test predates the 0.76.259 rule that a spent card with no PP left anywhere falls
  back to Struggle, so it now checks a spent card while another move still holds PP (refused, no log) and adds "a
  spent move with no PP left anywhere falls back to Struggle" (3993/3993). `play:trainers` failed on "beat every
  trainer (54)" with `orla,hollis` unbeaten: both stand behind Orla's count chain, and the bot never walked its
  spot. The trainer sweep now completes a side chain that gates an unbeaten trainer (brief the giver, take the
  helper's word, walk the spot, claim) before it fights them. No game rule changed.

### Checked
- **Engine test (`scripts/smoke.ts`):** the new check "the Foundry Yard west rows keep the camera on the player"
  fails on the old `visible()` (51 frames with empty grid, first `foundry_yard(1,10) cam 51.0,-57.0 171 cells`)
  and passes after the fix; the new check "the outdoor camera always keeps the player in the frame" covers all
  6944 standable outdoor tiles; the new check "RUN fails exactly one roll in five while a device is left" stubs
  `Math.random` at 0.79 (escape), 0.80 (foe strikes, fight stays) and 0.99 with an empty bag (escape).
- **Gates (one run, 13:47:03-13:54:14 UTC):** tsc 0; test 0 (smoke 976; content 155 species / 84 families; act
  1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 390 versions newest
  0.76.297); battle:pass 0 (3993/3993); play 0 (complete); play:trainers 0 (complete); test:text 0 (216 screens,
  4x3 matrix, 0 failing); build 0; playwright 0 (2 passed).

## [0.76.296] — Art check: three creatures were drawn by the generic route row

### Fixed
- **Charhide, Cinderpup and Nightwarden are drawn by their own plans again.** `creatureGrid()` reads
  `handSpec = ROUTE_HAND[species.name]` before the per-name plan branches and the line plans, so a species that still
  held a `ROUTE_HAND` row was drawn by `routeOne()` (the generic route body, in its default green `#5aa03c` ramp) and
  its own plan never ran. That is the green stacked box (Charhide), green pup (Cinderpup) and green bottle
  (Nightwarden) in the Foundry Yard frames and desktop sheets. Their three `ROUTE_HAND` rows are deleted; a sprite
  with a plan of its own must not hold a route row (same rule as Thistlevine/Loamling 0.76.160, Driftwing 0.76.163,
  Pylonlet 0.76.177). The 0.76.278 Charhide sweep edit had landed in `charhideShell`, which never ran; it shows now.
  Charhide draws `charhideShell`, Cinderpup draws `wolfCinder` through the Ember wolf line, Nightwarden draws
  `nightwardenHood`. Art only: no stat, move, encounter, price, prop, person, room, tile, save or layout change.
- **`art:paths` now fails when a `ROUTE_HAND` row shadows a plan.** It parses the route rows and the renderer's own
  dispatch (forced plans, hand-drawn sets, name branches, line sets) and fails on any route row held by a species
  whose plan would run later and never be reached. Before the fix it failed on three rows: Charhide (`charhideShell`),
  Cinderpup (`WOLF_LINE`), Nightwarden (`nightwardenHood`); after the fix it passes.
- **Nightwarden's lowest lantern crack stays inside the coat on the raised breath frame.** With the hood plan now
  drawn, the smoke ground-line check failed (`Nightwarden's idle loop keeps one ground line — 2 px of foot travel`):
  on the raised frame the third crack (`cy + 31`) ended at row 61, below the hem (row 59), as a single stray pixel.
  The crack sits at `cy + 28`, inside the coat on every frame; all eight idle frames end on the same row.

### Checked
- **Art check (read-only first, then the fix):** the desktop and Start menu shortcuts launch
  `C:/work/release/pass64-installed/Wildsign.exe` (0.76.295.0); the installed `app.asar` bundle `index-CfK6wFhF.js` is
  byte-identical to the repo `dist` build of source HEAD (`sha256 334d503a…8b37`). Every creature view (battle, guide,
  party, box, keeper, title, overworld) goes through `CreatureSprite` → `creatureGrid`. 50 species draw from the
  pre-drawn intake pictures, 105 from code; of the 105, three (Charhide, Cinderpup, Nightwarden) drew the generic
  route row. Focus loss cannot change art: the sprite URL comes from `creatureGrid` only and is cached by species,
  frame and mood.
- **Sprites at 3x, idle f0, before → after (viewed):** Charhide green stacked blocks with a red dot → warm orange-red
  shelled cub with a broad dark head (`#b82f1a` body); Cinderpup green round pup with two round eyes → dark red wolf
  pup with a green back flame (`#731c17` body); Nightwarden green bottle with a pale face → violet hooded warden with
  a lantern seam (`#3d2e5a` body).
- **`art:paths`:** `paths: 50 pre-drawn, 105 plan, 50 hidden plans (155 species checked)` after the fix; exit 1 before.
- **`art:audit`:** 155 species; silhouette median alone 0.352, worst Marlbug 0.310; 0 pairs under 0.30; people 137 of
  137; props 27 of 27; colour cap and palette 0 off-palette.
- **Tests:** smoke 973; content 155 species / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217
  objects; gate parity 10; changelog 389 versions newest 0.76.296.

## [0.76.295] — Pass 65: shop purchases are saved at once

### Fixed
- **Shop purchases are saved at once.** `Game.buy()` now calls `saveGame()` after it takes the money and adds the item (`src/game/store.ts`). Before, a purchase changed money and bag in memory but the save was only written on the next movement turn, so closing the app right after buying (before moving) lost the purchase. Found in Pass 64 notes; same class as the mender heal fixed in 0.76.294. No balance, price, stock, art, zone, aim or story change.

### Verified
- **Engine test (`scripts/smoke.ts`):** "buying writes the autosave at once" sets money 500, calls `buy('salve')`, and checks the autosave slot already has money 350 and salve count +1. Failed before the fix (`save money 463, salve 2`), passed after.
- **HAND Pass 65 on installed 0.76.294:** mender heal at Mender Thorne with Wildsign 105/194, closed the app without moving; the save showed Wildsign 194/194 at the same tile (19,10 facing up), and a relaunch + Continue kept full HP.
- **Tests:** smoke 973; content 155 species / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 388 versions newest 0.76.295.

## [0.76.294] — Pass 64: mender heal is saved at once

### Fixed
- **Mender heals are saved when the heal happens.** Talking to a mender now writes the save right after the party is restored (`src/game/store.ts`, `case 'mender'`: `this.saveGame()` after `this.healParty()`). Before, the heal changed the party in memory but the save was only written on the next movement turn, so closing the app right after a heal (before moving) kept the pre-heal HP. Found in Pass 63 and confirmed in Pass 64 HAND play on installed 0.76.293. No balance, level, XP, catch rate, art, zone, aim or story change.

### Verified
- **HAND Pass 64 on installed 0.76.293:** after the Mender Ash heal at 15:50:53Z the save still showed Wildsign 179/190 until movement; after the Mender Thorne heal at 15:56:42Z and movement the save showed the party clear. The fix writes the save in the mender branch itself.
- **Tests:** smoke 972; content 155 species / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 387 versions newest 0.76.294.

## [0.76.293] — Pass 58: creator name field takes focus on open

### Fixed
- **Creator name field focus.** After clicking New game, the name field in the creator card now takes keyboard focus when the card opens, so Backspace and typing work on the first press without clicking the field. `src/ui/CharacterCreator.tsx` focuses the input on mount, again on the next frame and when the window regains focus; the field stays in normal tab order. The pass 56 window-focus bridge and menu focus/keyboard fixes are unchanged. Browser build unchanged.

### Verified
- **Component test (`tests/browser/creator-focus.spec.ts`, Playwright):** after New game the active element is `#wren-name`; typing `Pass58` changes the value without clicking; Tab leaves the field for the next control and Shift+Tab returns to it. Passed.
- **HAND check on installed 0.76.293:** new game, typed the name without clicking the field; result recorded in `shots/ux/pass58-hand.md`.
- **Wild Hush Lv16 numbers (no balance change):** Slagmoor Road wild band is Lv11–14 (boss Lv16); Hush is the Lv16 keeper, not a wild-table entry. Full-HP Field Orb catch chance is 7.84% (expected 12.75 orbs; 13 failures = 34.6% chance), so 13 failures is normal chance, not a rate bug. Hush damage into the Pass 57 party: Spriglet Lv13 16–19 / 13–16 (2–3 / 3 hits), Sunder Lv13 18–21 / 15–18 (3–4 / 4 hits), Spriglet Lv7 26–30 / 21–25 (1 / 1–2 hits), Mossip Lv4 36–42 / 29–35 (1 hit), Spriglet Lv3 45–52 / 36–43 (1 hit). A wild Lv16 can wipe that party in one unbroken fight without a heal.

## [0.76.292] — Pass 56: packaged focus and menu keys; Sunder fair for a two-member party

### Fixed
- **Packaged window focus and menu keys.** The Electron shell now brings the window to the front on launch (with one retry if Windows hands focus back), and a minimal preload bridge lets the first click or key focus the native window. The in-game menu focuses its card on open and on tab change; Left/Right (or the bound left/right keys) and Tab/Shift+Tab switch pages on the first press, and hidden HUD controls behind the overlay can no longer take keys. Before: Left/Right left the page on Journal, and Tab focused the hidden D-pad behind the overlay. Browser build unchanged.
- **Sunder is fair for a two-member party.** Against exactly two party members, Sunder's damaging moves are scaled to 20% (`SMALL_PARTY_KEEPER_DAMAGE_SCALE` in `src/game/campaign.ts`, applied in `Game.performMove`). Fault Line hits Lv8 Spriglet for 7–8 (crit 12) instead of 34–40 and Lv4 Mossip for 10–12 (crit 18) instead of 50–59, so no single move can sweep both before they act. Three or more members, Hush, Wander, Juno, levels, moves, XP, catch rates, art, zones, aims and story are unchanged.

### Verified
- **Engine battle test (`npm test` smoke, fixed seed, careful player policy, no Warden Seal, 1000 fights each):** Juno Emberling Lv6: Pass 39 party Spriglet Lv6 + Mossip Lv3 + Pebblit Lv4 (3 Salves) **97.8%** wins; Pass 55 party Spriglet Lv7 + Mossip Lv3 (2 Salves) **86.6%** wins; both unchanged. Sunder Lv13 vs Pass 55 party Spriglet Lv8 + Mossip Lv4 (3 Salves): **0.0% → 99.5%** wins, **0/1000** zero-turn sweeps. Seeded 2000-fight run: Juno 98.2% / 86.8%, Sunder 0.0% → 99.6%.
- **Hit numbers:** Juno Cinder Pop needed 2–4 hits per member (Spriglet Lv6 11–13, Mossip Lv3 14–16, Pebblit Lv4 6–7; Spriglet Lv7 10–12) and could not sweep. Sunder Fault Line one-shot every member before (Spriglet Lv8 34–40, Mossip Lv4 50–59) and swept both with zero player turns; after, 4 hits on Spriglet and 2 on Mossip (7–8 / 10–12) and no sweep.
- **Smoke:** 972 checks passed.

## [0.76.291] — Pass 55: HAND/BOT run labels; real HAND chapter-one run; zone-entry prewarm

### Changed
- **Every run is labelled HAND or BOT.** `AGENTS.md` now makes the rule permanent: HAND is real keyboard and mouse input from a person with no bridge, bot, console or devtools shortcuts; BOT is any scripted driver, bridge, injected automation or console shortcut. A BOT run can prove a fault exists; only a HAND run proves the game plays. Never call a BOT run hand play, compare its wall time to a HAND baseline, or claim "no release-only faults" from it. Pass 54's 3m32.9s / 46-fight packaged run is corrected to **BOT** in `HANDOFF.md`, `CHANGELOG.md`, `docs/releases/0.76.290.md` and `docs/DEVELOPMENT_LOG.md`; its "no release-only faults" claim is withdrawn.
- **Zone boards are prewarmed in idle slices.** `src/ui/lowPolyMap.ts` now splits the low-poly ground board and tall scenery strips into small idle-slice builders with asynchronous PNG encoding into blob URLs, cached under the same keys and producing the same board art. New `src/ui/zonePrewarm.ts` warms the current outdoor board, its nearby outdoor neighbours (adjacent seams first) and the rooms behind its doors; `src/App.tsx` starts the Alder Hollow warm-up on the title and `src/ui/WorldView.tsx` moves the queue on each zone change. No art, zone, collision, save, level, XP, aim or story data changed.

### Verified
- **HAND run, packaged 0.76.290 installed exe, fresh profile:** OS-level keyboard/mouse input only (no CDP bridge, no Playwright bot, no console/devtools shortcuts). Title → Sunder fight at Cairn Hollow, healed at Mender Ilse and at Brann's House: **69m54s** (4194 s) against the Pass 38 HAND baseline of 17m44s (1064 s), over by 52m10s and **not within two minutes**. The baseline stopped at 5/151 caught and 0/8 sigils before Juno; this run also had ~10+ minutes of input/focus and menu troubleshooting, a Juno loss and retrain, and continued through the Hollow sigil, Slagmoor, Brann and Cairn. 11 fights logged (6 wins, 1 caught, 2 losses, 2 fled); Spriglet fainted in the Juno loss, both partners fainted in the Sunder loss; 1/8 sigils and 2/151 caught at the end. No packaged-only faults seen. Log `shots/ux/pass55-hand.md`; sheet `C:\Users\ErrorServer\Desktop\Wildsign hand run.png`.
- **BOT zone-entry measurement (Vite dev server, headless Chromium, predecessor-zone warm 5.5 s, rAF entry frame):** worst entry frame per zone before → after: alder_hollow 233 → 100 ms; millrace_path **467 → 217 ms**; slagmoor_road 317 → 100; slagmoor 250 → 100; cairn_hollow 267 → 83; ashgate 233 → 100; foundry_yard 183 → 83; far_moor_gate 117 → 33; far_moor_ridge 133 → 33; bellwether 267 → 150; saltmarch 217 → 67; coppervale 283 → 150; highfen 233 → 83; thornhollow 333 → 100; vesper_keep 250 → 83; workshop 83 → 33; brann_house 67 → 17. Median frame stayed 16.7 ms in every zone. The Pass 54 packaged BOT zone-bucket worst frames (thornhollow 796.4 ms, alder_hollow 721.6 ms, millrace_path 479.1 ms) are the before context; no packaged 0.76.291 BOT frame measurement was run.
- **Tests:** smoke 965; content 155 species / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 384 versions newest 0.76.291.

## [0.76.290] — Pass 54: BOT run to credits; Long Road journal onboarding

### Added
- **The post-credits journal now introduces the Long Road.** One journal entry after the credits names the Long Road, Sable's rematch ladder in Vesper Keep (tier X of 5), ordinary trainers on the valley routes (rematch ladders to tier 5), the 151-species field guide with live counts (caught X/151, trainers beaten X/54, road wins), and where to go next: leave the Keep by the south road and walk the valley. Existing scaling note, post-game aims and ledger are unchanged. `src/ui/MenuOverlay.tsx`.

### Verified
- **BOT run, packaged 0.76.289:** fresh portable profile driven by a scripted Playwright CDP bridge (BOT, not hand play) through title, new game, chapter one, chapter two, all eight sigils and credits. Wall time **3m32.9s**; 46 fights; 8/8 sigils; guide 9/151; no page, console or request errors in that BOT run. A BOT run can prove a fault exists but cannot prove the game plays; **no "no release-only faults" claim is made** (corrected in Pass 55; hand baselines were 17m44s chapter one, 11m09s chapter two). Heaviest fog zone `far_moor_ridge`: **56 FPS sustained** with default Auto performance (LITE) and with full effects (Auto performance temporarily off); worst frame **376.2 ms** default / **426.6 ms** full. Warden fights: **57 FPS sustained**, 7 fights / 31.4 s, worst frame **463.5 ms** (Tace). No levels, XP, aims, catch rates, art or story text changed.
- **Tests:** smoke 965; content 155 species / 84 families; act 1691/1691; collision 10123 steps; gate parity 10; changelog newest 0.76.290.

## [0.76.289] — Pass 53: Continue resumes on the saved tile; portable logs stay beside the portable save

### Fixed
- **Continue resumes where the player stopped.** The autosave now copies the live zone, tile and facing before every write, including while walking, and restores them on Continue or Load. If the saved tile is not walkable or its zone no longer exists, loading falls back to the zone start instead of dropping the run.
- **Portable diagnostics go beside portable data.** The portable profile (`WildsignData` beside the exe) is resolved before the diagnostic log is opened, so logs now land in `WildsignData\diag`, not `%APPDATA%\Wildsign\diag`.
- **Save locations are clear.** README and INSTALL state the installed, portable and browser save folders in one line, and Settings → Save file shows the exact folder the running build uses. No art, story, level, XP, aim or catch-rate changes.
- **Tests:** smoke covers mid-zone autosave/save/reload with facing, a blocked-tile fallback, and a changed-zone fallback.

## [0.76.288] — Pass 51: Long Road aim proof; beaten giver/helper trainers can rematch

### Fixed (true blockers only)
- **Six beaten trainers could not be re-fought.** `Game.talkTo` sent every talk to `talkQuest` when an object's id
  matched a side-quest giver or helper, even after the trainer was beaten and the chain no longer needed them;
  `talkQuest` has no rematch branch. Locked out: `tam@millrace_path`, `orla@millrace_path`, `hollis@millrace_path`,
  `far_moor_walker` (Hesk) `@far_moor_gate`, `ridge_watcher` (Ivy) `@far_moor_ridge`, `merrit@ashgate`. Giver ids are
  now scoped to the giver's zone (stops the Tam/Merrit cross-zone id collisions), and a beaten giver/helper reaches
  the normal trainer rematch branch once the giver reward is claimed or the helper's word flag is set. Unfinished
  chains still speak first, so no chain words or rewards are skipped.
- **Species blockers: 0 of 151.** Static audit: 94 ordinary species have wild tables; the other 57 non-wild ordinary
  species are covered by evolution (55) or keeper/evolution (Batticlaw, Frostjaw); every evolution line base has a
  wild home; highest `evolvesAt` is 32, under the Lv100 cap. No catch rate, encounter table, aim, count, curve, art
  or story change.
- **Tests:** smoke **960** checks (was 958): every beaten trainer offers a rematch again, giver/helper included
  (54/54); every evolution is reachable inside the level cap. Engine rematch audit: 0/54 blocked with side-quests
  done; first fights 0/54 blocked with side-quests done. Raw saves can rematch Hollis/Hesk/Ivy after their one
  normal helper-word talk sets the chain flag; the chain still works.

### Scripted Long Road aim times (from end-of-chapter-two save, 0.76.287 curve + level-tracked trainers)
- Run `.perf-play/pass51-aims.ts` from `.perf-play/pass50-start-save.json`: **147s wall**, **14.06h player-clock**
  (clock model: 10s battle overhead +12s/attack or orb round +8s/switch +4s item +25s between fights; 0.3s/tile,
  average 1/encounterRate grass steps; 25s/zone link +15s local walk; 15s mender; 30s shop).
- **All 54 trainers: 86.1 min** (47 remaining first fights, 7 already beaten at start; 0 losses; party
  40/40/41/48 → 59/51/51/51). Rate **32.8 new trainers/hour**.
- **Field guide 151/151: 14.06 h total (843.6 min)** from the start save; **12.63 h (757.8 min)** after trainers.
  81 missing line bases caught with Field Orbs (375 throws) over 708 wild encounters (519 one-shots, 15 faints,
  1 blackout). Wilds tracked the party median; end party **85/78/78/78** (peak 85, median 78). Rate **11.5 new
  guide entries/hour** (145 entries, 6→151), 6.4 lines/hour, 56 encounters/hour.
- **Not hand-played through the full aim.** No species/trainer/aim/catch-rate/story/art changes.

### Proof
- Log `shots/ux/pass51-aims.md`; desktop sheet `C:\\Users\\ErrorServer\\Desktop\\Wildsign long road.png`; engine
  `.perf-play/pass51-aims.ts`, `.perf-play/pass51-aims.log`, `.perf-play/pass51-aims-after.json`, audit
  `.perf-play/pass51-audit.mjs`, `.perf-play/pass51-trainers.mjs`. Three unwalked stretches walked by keyboard on a
  fresh dev server: `moor_side_road`, `far_moor_gate`, `far_moor_ridge` (shots `shots/ux/pass51-*.png`).

### Checks
Eight gates in one clean run on a fresh `127.0.0.1:3000` server (03:25:49–03:37:27 UTC, **PASS all eight**;
HTTP 200 before gates and before `perf:budget`, HTTP 000 after stop, port free; `.perf-play/pass51-gates.log`):
`tsc --noEmit` 0; `npm test` 0 (smoke **960**; content 155; act 1691/1691; collision 10123 steps / 39 zones /
217 objects, 0 sealed/unreachable; gate parity 10; changelog 381 newest 0.76.288); `npm run build` 0;
`art:audit` 0; `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS; hand play all: `nine=true ten=true
eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine
26.4s ten 120.0s eleven 13.7s`); `art:motion` 0. No hand-play step false; no rerun needed.

## [0.76.287] — Pass 50: post-credits trainers track the party; XP curve slows past Lv.40

### Fixed after the credits only (chapter one/two/credits untouched)
- **Post-credit trainer level tracking.** `Game.startTrainerBattle` now uses `postgameTrainerLevel` from
  `src/game/levels.ts` when `creditsSeen` is true, for first fights and rematches. Bands: `regular` =
  party peak −1 to −3; `novice` (authored peak ≤12, not special) = peak −3 to −5; `peak` (Sable, Wardens,
  named rule trainers) = exact party peak. Authored level is the floor, cap Lv100; party peak is party max,
  not box. Pre-credit authored levels and the old +3/tier rematch ladder are unchanged; post-credit rematch
  reward multiplier (+35%/tier) is unchanged. Rematch dialogue post-credits says “Again, then. Same crew,
  and a heavier purse.” Journal long-road note now explains trainer tracking.
- **Explicit XP cost bands above the story peak.** `STORY_XP_PEAK_LEVEL = 40`; `XP_LEVEL_BANDS`: Lv1–40
  ×1, Lv41–60 ×20, Lv61–80 ×32, Lv81–100 ×48 on the existing base formula; `xpMultiplier(level)`
  exported. Story curve through Lv40 is bit-identical. Lv40→43 road cost 83,970 XP vs 6,070 story (13.83×);
  Lv48→100 7,611,872 vs 204,199 (37.28×); `xpNeeded(100) = 269,664`.
- **No change to catch rates, encounter tables, rewards, art, story, move lists or chapters one/two.**

### Measurements (engine 30-minute run from end-of-chapter-two save vs Pass 49 hand 30m53s)
- **Party levels (start / 10 / 20 / 30 min):** BEFORE 40/40/41/48 → ~66/66/67/77 → ~81/81/82/93 →
  93/91/92/100 (+new93). AFTER **40/40/41/48 → 42/42/42/49 → 42/42/42/49 → 43/43/43/50** (+3/+3/+2/+2);
  engine checkpoints recorded at 11m30s / 21m49s / 30m27s.
- **Ordinary trainer gap to party peak:** BEFORE **67** levels (Ivy Lv25/26 vs peak93); AFTER **1–3**
  (engine Ivy Lv48/46 vs peak49; hand Ivy Lv45/46 vs peak48 = 2–3). Sable/peak trainers gap **0**.
- **One-shot fights (strict: every enemy fainted to first damaging hit):** BEFORE **10/17** (trainer 4/7,
  wild 6/10); AFTER engine **8/21** (trainer 2/7 — Sable rematch tiers3/4 — wild 6/14).
- Engine 30m27s: 21 fights, 53 turns, 1,911 damage taken, 6 faints (all one each in Sable first/rematches
  1–5), 0 losses, money ₽30300; wilds Lv39–43 vs party peak49–50; Ivy 5 turns. Hand first 15m04.9s:
  Sable first + rematches1–2 (all Lv48 at peak, 2 attacks+switch, 48/47/33 damage), Ivy Lv45/46 6 turns
  incl. switch (lead 43/129, ~119 damage, real threat, +₽570), 8 wilds Lv40–43; **1 faint** (Vinesque KO'd
  Briarwold, won), 0 losses, no battle items, no purchases; caught **new Warblewing Lv41** with one poisoned
  Field Orb → guide 6→**8/151**; party 40/40/41/48 → **42/42/42/49 + Songstorm41**; money ₽21270→₽25342;
  trainers 7→9/54; long-road wins0→7; rematch ladder2/5.

### Tests proving each number (`scripts/smoke.ts`, smoke 958 checks)
- XP curve: `the story xp curve is unchanged through the Lv.40 story peak`; `xp above Lv.40 follows the
  explicit long-road bands (20x / 32x / 48x)`; `Lv.40 to Lv.43 costs over 13x the story xp after the
  credits`; `Lv.48 to Lv.100 costs over 30x the story xp, so the cap is a long haul`.
- Trainer bands/live scaling: `post-game trainer bands: novice, regular, and peak for Sable/Wardens/named
  rule trainers`; `ordinary post-credit trainers sit 1-3 under the party peak; novices 3-5 under`; `Sable,
  Wardens and named rule trainers stand exactly at the party peak`; `post-credit trainer level uses the
  authored level as its floor and stops at 100`; `before the credits a trainer keeps the authored story
  levels`; `after the credits an ordinary trainer tracks the party peak minus 1 to 3`; `after the credits a
  novice trainer sits 3 to 5 under the party peak`; `after the credits Sable stands at the party peak (48)`;
  `after the credits a Warden stands at the party peak (48)`; `a post-credit tier-5 rematch still pays tier
  reward but stays at the party peak (no Lv.63 wall)`; `post-game wilds stay near a Lv.40-48 party instead
  of 60 levels over it`.
- Proof: `shots/ux/pass50-postcredits.md`; engine `.perf-play/pass50-road-run.mjs`,
  `.perf-play/pass50-road-after.log/.json`; hand `.perf-play/pass50-transcript.log`, frames
  `shots/ux/pass50-01..15-*.png`; desktop sheet `C:\Users\ErrorServer\Desktop\Wildsign postgame levels.png`
  (1440×1553, labelled BEFORE/AFTER, broken images 0, viewed).

### Checks
Eight gates in one clean run on a fresh `127.0.0.1:3000` server: **PASS all eight** — `tsc --noEmit` (0),
`npm test` (0: smoke **958**; content 155; act 1691/1691; collision 10123 steps / 39 zones / 217 objects;
gate parity 10; changelog 380 newest 0.76.287), `npm run build` (0), `art:audit` (0), `art:pose` (0),
`art:sheet` (0), `perf:budget` (0; fog PASS; `hand play all: nine=true ten=true eleven=true | old kettle=true
ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true`; `nine 26.8s ten 141.8s
eleven 14.9s`), `art:motion` (0; same "barely breathing (<2px): Pipwing" note). HTTP 200 before gates and
before `perf:budget`; HTTP 000 after stop, port free. No rerun needed. Server/bridge stopped after run.

## [0.76.286] — Pass 47: chapter two played to the end by hand; the curve holds, no blockers

### Hand run (no code change; no blocker fixed)
- **Played the rest of chapter two by hand** from the saved Saltmarch state (Salt sigil 4/8, party
  Thistlevine Lv22 / Loamling Lv22 / Loamling Lv25 / Wildsign Lv29, ₽4170, Field Orb ×3, Salve ×3, Warden
  Seal ×3) to **END OF CHAPTER TWO**: Coppervale → Highfen → Thornhollow → Vesper Keep, 1366×768 real
  keyboard and mouse on fresh dev server `127.0.0.1:3000`.
- **No blocker stopped the run; no source or level change was made.** `TARGET_PEAK`, `levels.ts` and
  `scripts/play-hand.mjs` are untouched; no move, AI, reward, catch-rate, encounter-table, price, art, zone,
  creature or story change. **0 of at most 2 fixes used.**
- **Result:** Continue 01:01:02.448 → credits 01:12:11.626 = **11m09.2s** (title 01:01:00.345 → credits
  11m11.3s); Provost battle won 01:12:04.915 = 11m02.5s. Every Warden won on attempt 1; no loss, no faint,
  no item used, bag unchanged all run (Field Orb ×3, Salve ×3, Warden Seal ×3).
  - **Forge-warden Tace (Coppervale):** live **Emberling Lv22 / Gneissel Lv23 / Crabble Lv23** (target 23)
    vs party 22/22/25/29. Won 01:03:35.099 (**58.6s**); +₽1400 → ₽5570; **Copper sigil 5/8**; party
    26/25/28/32; burn on Wildsign, healed free at Mender Vess.
  - **Fen-warden Maud (Highfen):** live **Vinesque Lv23 / Sunbloom Lv24 / Puddlet Lv24** (target 24) vs
    party 26/25/28/32. Won 01:05:33.624 (**50.3s**); +₽1700 → ₽7270; **Fen sigil 6/8**; party 29/28/31/35;
    poison, healed free at Mender Osprey.
  - **Hedge-warden Bram (Thornhollow):** live **Thistlevine Lv25 / Briarwold Lv26 / Warblewing Lv26**
    (target 26) vs party 29/28/31/35. Won 01:07:31.153 (**70.9s**); +₽2000 → ₽9270; **Thorn sigil 7/8**;
    party 33/32/35/40; Thistlevine → Briarwold, both Loamling → Mossheart (caught 6/151); healed at Mender
    Thorne.
  - **Provost Aurel Vane (Vesper Keep):** live **27/27/28/28/29/30** (target 30) vs party 33/32/35/40;
    Sealed Bag (no items). Won 01:12:04.915 (**92.2s**); +₽12000 → **₽21270**; **Keep sigil 8/8**; party
    **Briarwold 40 / Mossheart 40 / Mossheart 41 / Wildsign 48**; credits: Trainer Tessa, Played 1h24m,
    Sigils 8/8, Guide 6/151, Lead Briarwold Lv40, Wildsign walks again. Post-game Journal TIME 1:26.
- **Difficulty note:** all four Wardens are on the fixed curve, and all fell easily (mostly one-shot by
  Wildsign's perfect Unsealing/Skyfall). This is easy, not a blocker; no level change was made for feel.
  Town grass in Coppervale, Highfen and Thornhollow was not walked (no wild encounter observed there);
  Hask's Stall was the only shop opened (Field Orb ₽60, Salve ₽150, Poultice ₽400, Loosen Herb ₽120, Spark
  ₽500 — standard); all four north gates opened immediately on the sigil just earned. No next step was
  unclear.
- **Proof:** `shots/ux/pass47-chapter2d.md`; transcript `.perf-play/pass47-transcript.log`; frames
  `shots/ux/pass47-01..54-*.png`; desktop sheet `C:\Users\ErrorServer\Desktop\Wildsign chapter two end.png`
  (1440×1168, labelled BEFORE — Saltmarch start save / AFTER — END OF CHAPTER TWO; no broken images).

### Checks
**Run 1** on fresh `127.0.0.1:3000` (HTTP 200 before gates and before `perf:budget`; server stopped after, port free):
- PASS: `tsc --noEmit`; `npm test` (smoke 943; content 155; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 379 newest 0.76.286); `npm run build`; `art:audit`; `art:pose`; `art:sheet`; `art:motion` (same "barely breathing (<2px): Pipwing" note).
- **FAIL: `perf:budget` (1)** — fog check PASS (ring 16.6% corners, 0.0% middle), `nine=true ten=true eleven=true`, scenarios `old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=false peat=true` (`nine 22.1s ten 63.8s eleven 16.4s`). The `count` step at millrace_path stood at `(8,16)` and could not reach the `mill_rows` walk spot `(8,15)` after a wild fight on the way; the harness retried the chain once and got the same.
- **Rerun rule reading updated 2026-12-16:** a false hand-play step of any name gets exactly one whole-sequence rerun (the old reading, only `ten=false`, was too narrow). The `count=false` above took that one rerun.

**Run 2 — the single whole-sequence rerun** on fresh `127.0.0.1:3000` (HTTP 200 before gates and before `perf:budget`; server stopped after, HTTP 000, port free):
- `tsc --noEmit` 0; `npm test` 0 (smoke 943; content 155; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 379 newest 0.76.286); `npm run build` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0 (same Pipwing note); `perf:budget` 0 (fog PASS; `hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 25.9s ten 73.7s eleven 13.7s`).
- `count` was green: `spot mill_rows on arrival: millrace_path 8,15 facing up dialog 0 phase none flag true`, `count step 1 (walk) questCountWalked: true`, `count took 5.6s`. **`count` was a flake, not a game fault.** No collision, step, source or `play-hand.mjs` change was made. Merged to `main` and pushed.

## [0.76.285] — Pass 45+46: Wander and Coyle fixes, then the shared road-level rule fixes Iris and the Ashgate wilds

### Fixed (levels only; no art, new content, move, AI, reward, catch-rate, wild-table, XP or price change)
- **One shared cause for Iris and the Ashgate wilds.** `TARGET_PEAK` in `src/game/campaign.ts` lifted whole
  zones to 32, 40, 48 ... 100, far above the party the story produces; `levels.ts` then built each wild band
  from that lifted trainer peak and carried the running maximum forward. So Ashgate's authored Lv11-15 grass
  became Lv27-30, Bell-Warden Iris's authored Lv15/16 team became Lv45/48, and Cairn Hollow's intended Lv24
  would have held every later band up even after the trainer targets were lowered. Fixed in the shared rule:
  after Cairn, each target is **authored peak + 3** — Ashgate 18, Foundry Yard 20, Bellwether 19, Saltmarch 21,
  Coppervale 23, Highfen 24, Thornhollow 26, Vesper Keep 30 — and each open route's wild band comes from its
  **own** boss, not a carried maximum. Millrace 10, Slagmoor Road 16, Slagmoor local boss 16 and Cairn Hollow
  24 (wilds 19-22) are unchanged. Towns and trainerless maps keep the last peak as a fallback; the post-credits
  long road in `levels.ts` still climbs to Lv. 100.
- **Bell-Warden Iris (Pass 46).** Live `Warblewing Lv18, Swoopclaw Lv19` (from Lv45/48; authored 15/16) on
  the same `rally` rule, moves, ₽900 reward and catch rules. No Iris override was added. Measured party at
  Bellwether: Thistlevine 16, Mossip 15, Loamling 19, Wildsign 23 (then 19/18/22/25); three seals, three orbs,
  ₽2170. Beat on attempt 1 in 1m18s from battle start; no item used. Ashgate wilds now Lv13-16 (met
  Swoopclaw Lv14 and Loamling Lv15), Bellwether wilds Lv14-17, Foundry Yard Lv13-16, Saltmarch Lv16-19,
  Coppervale Lv18-21, Highfen Lv19-22, Thornhollow Lv21-24; nothing in the encounter tables changed.
- **Pass 45 — Keeper Wander.** `KEEPER_LEVEL_OVERRIDES` now includes `keeper_wander: 16`; live Wander fell
  from Lv32 (Ashgate factor) to the authored **Lv16**; caught by hand at 23:57:17 with five Field Orbs and
  poison. Moves, AI, catch rate, survey and hollow reward unchanged.
- **Pass 45 — Foundry-warden Coyle.** New `TRAINER_TEAM_OVERRIDES = { coyle: [15, 16, 17] }`; live team fell
  from Lv35/38/40 to the authored **Lv15/16/17** under Sealed Bag; won by hand on the fresh run in 3 turns
  (00:15:15 UTC) after two blackouts before the fix. Moves, AI, reward and team order unchanged.
- **Charhide note:** the Pass 44 Charhide hand-play catch note stays where it is in the 0.76.284 entry;
  `scripts/play-hand.mjs` is unchanged.
- **Not changed:** species stats, moves, AI, rewards, catch rates, XP, prices, art, zones, story, encounter
  tables or the past ledger. Proof: `shots/ux/pass45-chapter2b.md`, `shots/ux/pass46-fixes.md`, transcript
  `.perf-play/pass46-transcript.log`.

### Checks
- **Eight gates, one clean run on a fresh `127.0.0.1:3000`** (HTTP 200 before the gates and before
  `perf:budget`; no rerun needed, `ten=true`): `tsc --noEmit` 0; `npm test` 0 (smoke **943** checks; content
  audit 155 species; act 1691/1691; collision 10123 real steps over 39 zones and 217 objects; gate parity 10
  commands; changelog 378 versions, newest 0.76.285); `build` 0 (built in 5.63s); `art:audit` 0;
  `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS; hand play all: nine=true ten=true eleven=true |
  old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.1s
  ten 65.3s eleven 17.0s); `art:motion` 0 (same informational Pipwing note, worst 0.864 Breezlet vs
  Charhide). Server stopped after (HTTP 000, port 3000 free). Log `.perf-play/pass46-gates.log`.


## [0.76.284] — Pass 43 chapter-two fixes: Warden Seal, catch counter, keeper KO catch, Cairn levels; Pass 44 Charhide hand-play catch

### Fixed (no art, no new content, no balance change; Sunder and Hush unchanged)
- **Warden Seal at full HP:** `catchChance` capped every device at 0.96, so the Warden Seal could fail at full
  HP (4%) and `attemptCatch` still consumed it with `The device cracked open!`. The item is now flagged
  `guaranteed: true`; `catchChance` returns `1` for it, its description says `It does not fail.`, and the
  seal is spent only on the successful throw. A throw that cannot catch a trainer's partner is still refused
  with `You can't catch another trainer's Undermon!` and keeps the seal. Tests: `Warden Seal is a guaranteed
  catch at full HP`, `a full-HP Warden Seal throw is spent only when the target is caught`, `a Warden Seal
  throw that cannot catch says why and is not consumed`.
- **Catch counter mismatch:** the HUD used `s.caught.length` (which includes keepers and Wildsign) while the
  journal used `guideCaughtCount()` (the 151 ordinary species), giving `4/151` vs `CAUGHT 2/151`. Both now use
  one engine method, `Game.caughtCount()`, with the same 151 total. Tests: `HUD and journal start on the same
  caught total`, `catching a creature raises both HUD and journal totals by one`, `the caught total never counts
  the keepers`.
- **Keeper knocked out:** a wild keeper KO paid XP and showed `was defeated`, then stayed standing until
  re-engaged. A knocked-out keeper now yields and is caught on the spot: the win still pays XP and wild purse,
  then the log says it `lets itself be caught`, `receiveCatch` records it, pays survey/milestones and adds it
  to the party/box, and the result screen shows `Gotcha!` / `<name> was caught.` The hollow is empty afterwards.
  Tests: `talking to Hush starts its keeper battle`, `a knocked-out keeper is caught on the spot`, `the battle
  screen explains that the keeper yielded and joined`, `the keeper battle ends back in the world`, `the next
  step works: Hush is in the party and its hollow is empty`, `a caught keeper cannot be fought a second time`.
- **Cairn Hollow wild levels:** intended, left unchanged. Authored 9-14 table is one step above Slagmoor's
  7-11; live Lv19-22 comes from `wildBand` under `TARGET_PEAK.cairn_hollow = 24`, pinned by the story-peak
  checks. Test: `Cairn Hollow wilds stay in the intended 19-22 band from its authored 9-14 table`.
- **Pass 44 — Charhide catch step in hand play (`ten=false`):** the fault was in `scripts/play-hand.mjs`, not the
  game. The debug run at the first foundry-yard Charhide showed the real party (Breezlet L35 87 HP, Spriglet L35
  87 HP, Thistlewick L35 83 HP), bag `{field_orb:8, salve:5, verdant_snare:5}` (no Warden Seal), caught
  `[Thistlewick, Breezlet, Spriglet]`, and 13 devices; the step never threw the seal, caught nothing earlier and
  tripped on no changed catch total. The step's `weakenInner` skipped weakening every wild under 100 max HP as
  if it had catchRate 180: Charhide has catchRate 90, so a full-HP Field Orb is 11.8%, not about 24%; the
  level-35 party was slower than Charhide's boosted Ember moves and wiped after about three throws, far short
  of the 20-throw cap. The step also threw the first bag row (Field Orb) instead of the game's `bestDeviceForFoe`,
  did not use the shop's Ember-tuned Cinder Capsule, and did not settle evolution for the hand-play level set.
  Fixed only in the step: settle evolution through `checkEvolution` and heal before the sweep; buy the tuned
  Cinder Capsule through `stockDevices`; throw the `bestDeviceForFoe` row; weaken only when the active partner
  is full HP and sturdy (and stop after one hit for a small catchRate-90 foe); do not waste a Salve when the
  heal cannot cover the next hit. No hunt table/weights/caps, threshold or game balance changed. Proof: `node
  scripts/play-hand.mjs ... ten` caught first encounter (`Cinder Capsule x3, chance 65.2%`) in 64.5s.
- **Left alone:** wild Chirpet Lv2 blackout (damage numbers correct); Sunder and Hush levels, moves, catch
  rates and rewards; no art, content, zone, creature or price change.
- **Proof:** `shots/ux/pass43-fixes.md` (each bug, cause, old/new behaviour, tests; Pass 44 Charhide cause and
  step fix); smoke 938 checks. Eight gates all green in one clean run on a fresh `127.0.0.1:3000` (HTTP 200
  before gates and before `perf:budget`): `tsc --noEmit` 0; `npm test` 0 (smoke 938; content 155; act
  1691/1691; collision 10123 real steps over 39 zones; gate parity; changelog 377 versions, newest 0.76.284);
  `build` 0 (built in 5.72s); `art:audit` 0; `art:pose` 0; `art:sheet` 0; `perf:budget` 0 (fog PASS;
  `hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true
  mold=true gate=true count=true peat=true | nine 26.2s ten 55.3s eleven 20.6s`); `art:motion` 0. Server
  stopped after (port 3000 free, HTTP 000). Merged to `main` and pushed.

## [0.76.283] — Pass 41 second wall: Keeper Sunder Lv 22 -> Lv 13, winnable by the honest party

### Changed (no art, creature-stat, price, catch-rate, XP, wild-level, new-zone or new-creature change)
- **Keeper Sunder is now winnable by the party the story produces.** Added a targeted override in
  `src/game/campaign.ts` (`KEEPER_LEVEL_OVERRIDES = { keeper_sunder: 13 }`, applied in
  `scaleCampaignTrainers` before the trainer/level branches). Live Sunder at Cairn Hollow drops from **Lv 22**
  (authored Lv 14 × cairn trainer factor 1.6) to **Lv 13**, matching the party lead. Live stats derived from
  the level change: HP 89 -> 56, ATK 57 -> 36, DEF 68 -> 42, SPD 35 -> 23.
- **Sunder stays a real keeper fight.** His authored level (Lv 14), moves (Fault Line, Bedrock, Tremor Grip,
  Quarry Crush), AI, catch rate (60) and reward (P118) are unchanged. Authored wild bands, XP, prices, art,
  zones and creatures are untouched. Hush remains Lv 16. Nothing before Juno or after Sunder changed.

### Proof
- **Measured party at Sunder — before (Pass 40 honest run, 0.76.282, failed):** Spriglet Lv 10 (HP 32/32,
  XP 304/470), Mossip Lv 9 (HP 31/31, XP 73/423), Pebblit Lv 13 (HP 39/39, XP 79/610); bag Salve x1,
  Field Orb x11, Verdant Snare x2, Warden Seal x1; P1452; 1/8 sigils, 3/151 caught. Lv 22 Sunder one-shot
  the whole party and the run stopped blacked out at 29m50s.
- **Full fresh-profile hand run (1366 x 768, real keyboard/mouse, title -> Juno -> second hour -> Sunder win):**
  party at Sunder was Spriglet Lv 11 (HP 34/34, XP 91/516), Mossip Lv 6 (HP 24/24, XP 143/286), Pebblit Lv 12
  (HP 37/37, XP 109/563); bag Field Orb x12, Rain Swatch x1, Salve x6, Verdant Snare x4, Warden Seal x1;
  P1470; 1/8 sigils, 3/151 caught. Title 20:42:12 -> Sunder caught 21:15:12 UTC = **33m00s**, attempts **1**.
  Spore Cloud poisoned Sunder; Spriglet fainted to a critical Fault Line; Pebblit survived at 3/37 HP with a
  Salve while poison brought Sunder to about 50% HP; Warden Seal caught Sunder. Final: 4/151 caught, P1588,
  Sunder Lv 13 joined; party Spriglet Lv 11 0/34, Mossip Lv 6 24/24, Pebblit Lv 12 3/37, Sunder Lv 13 56/56.
- **Evidence:** `shots/ux/pass41-winrun.md` (timeline, measured before/after party tables, attempts, number
  table); frames `shots/ux/pass41-01-title.png` ... `pass41-28-bag-after.png`; desktop sheet
  `C:\Users\ErrorServer\Desktop\Wildsign Sunder.png` (labelled BEFORE/AFTER).

## [0.76.282] — Pass 40 second hour: readable XP, journal stage, Greta order, Odda direction, trainer tag

### Changed (no art, creature-stat, price, catch-rate, XP, wild-level, balance, new-zone or new-creature change)
- **Played by hand on a fresh profile at 1366 x 768, real keyboard and mouse, from the title through the second hour.**
  Before run: 18:33:51 -> 19:20:20 UTC (46m29s), Juno won first try at 18:47:50, stopped in Slagmoor after the Keeper
  Sunder wall. Caught Mossip and Pebblit, beat Juno, did Odda's count, Greta (wrong order), Brann heal, Seppa shop,
  Quarry Office cache, Ashgate seam and Drowned Shift. After run: 19:24:05 -> 19:53:55 UTC (29m50s), Juno won first
  try at 19:31:30, stopped blacked out at Keeper Sunder after replaying all fixes. Logs: `shots/ux/pass40-before.md`,
  `shots/ux/pass40-after.md`; frames `shots/ux/pass40-*.png`; desktop sheet
  `C:\Users\ErrorServer\Desktop\Wildsign second hour.png`.
- **UX-40-01 (makes you guess):** the HUD/party XP bar is readable without growing the HUD. `XpBar` takes a label
  with `role="img"`, `aria-label` and `title`; the battle HP line and Party HP line show `XP x/y` in the same row.
  Verified in battle and party screens (`XP 35/377`, `XP 102/423`); panel height unchanged.
- **UX-40-03 (makes you guess):** the journal no longer stays stuck on Stage One in Slagmoor. `GoalDef.optional`
  marks optional aims on stages 1-3; `journalState` picks the first stage with an open core aim (fallback last) and
  adds `Still open — <place>` blocks for earlier unfinished optional aims. Stage Two now shows its 8 aims and the
  Stage One optional aims stay visible (`STILL OPEN — ALDER HOLLOW`). All existing aims and story aims stay true;
  total/done now count the current stage only.
- **UX-40-04 (blocks progress, sequence break):** a chain now stays hidden until its giver has briefed it:
  `questStarted` requires the giver's `startedFlag` (or claimed/keepsake), so a step flag alone cannot start the
  chain early. `talkQuest` always uses step 0 (the brief) for the giver's first talk, even if a catch or walk was
  made before it. Early actions are kept once briefed, but the brief and the reward cannot be skipped. In replay, a
  Pebblit caught on Slagmoor Road before Greta left the journal chain hidden; first Greta talk said
  `Bring me one live Pebblit.` / `The scree is full of them.` with no reward; after the brief the chain opened and
  the next talk hands over the reward. Hand-play gate chains still pass; two act-pass fixtures that expected a
  chain visible before briefing now set the briefed flag.
- **UX-40-05 (makes you guess):** Foreman Odda's line now says `Walk the stack tiles, south of me.` (the stack tile
  is at 20,8 directly south; east had nothing).
- **UX-40-02 (rough):** `.trainer-tag` moved from `right:32px; top:392px` to `left:32px; top:180px` on desktop,
  clear of the player HP/XP panel at 1366 x 768; mobile/short overrides kept. Verified in a real trainer battle
  (`LINE-FISHER WAT · 2 LEFT` at left below the foe panel).
- **Left as-is:** optional Mira (Lv 7/7) is still a rough optional fight; caught creatures still keep damaged HP;
  the second wall (Keeper Sunder Lv 22 Stone and Hush Lv 16 Gloom one-shotting a normal Lv 7-13 party) is NOT tuned
  in this pass and needs a balance pass. Warden Seal wording (`Almost never fails` / `it does not miss`) is left
  as an honesty note. No progression skip found; Ashgate is reachable early at the Slagmoor east seam (wild Lv 28
  barrier) but the Foundry warp still needs `wildsignMade`.

### Proof
- **Before run:** `shots/ux/pass40-before.md` with timeline, issue table, ratings and before frames
  (`pass40-17-party-xp.png`, `pass40-21-mira-battle.png`, `pass40-28-journal-slagmoor.png`, `pass40-29-greta.png`,
  `pass40-30-greta2.png`, `pass40-38-sunder-start.png`... `pass40-54-hush-orb.png`, `pass40-55-ashgate-early.png` ...
  `pass40-61-nell.png`).
- **After run:** `shots/ux/pass40-after.md` with timeline, issue table, ratings, proof frames and the plain after-run
  statement (29m50s, Juno first try, stopped blacked out at Sunder, still blocked by the balance wall).
- **Worst three before/after (1366 x 768):** XP bar (`pass40-17-party-xp.png` -> `pass40-after-11-party-xp.png`),
  journal (`pass40-28-journal-slagmoor.png` -> `pass40-after-10-journal-alder.png`), Greta sequence break
  (`pass40-30-greta2.png` -> `pass40-after-15-greta-first.png`). Also trainer tag (`pass40-21-mira-battle.png` ->
  `pass40-after-19-wat-battle.png`) and journal-before/after Greta (`pass40-after-14-journal-before-greta.png`,
  `pass40-after-16-journal-after-greta.png`).
- **Tests:** `npm run typecheck` 0; `npm run test:smoke` 0 (925 checks); `npm run act:pass` 0 (1691/1691 checks).
  Two act-pass fixtures now set `questLedgerBriefed` because the rule requires the brief before a chain shows, and
  the renamed-species catch test works without a brief flag (steps still count early).

### Checked
- **Eight gates, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before the gates and before `perf:budget`;
  server stopped, port 0, no wildsign process before `build` 0):** `tsc --noEmit` 0; `npm test` 0 (smoke 925
  checks; content audit 155 species; act pass 1691/1691; collision 10123 real steps over 39 zones and 217 objects;
  gate parity 10 commands; changelog checked 375 versions, newest 0.76.282, in order); `art:audit` 0 (people
  137/137, props 27/27, paths 50 pre-drawn / 105 plan / 50 hidden plans, 155 species checked); `art:pose` 0;
  `art:sheet` 0; `art:motion` 0; `perf:budget` 0 (fog PASS: ring 16.6% at corners, 0.0% in middle; hand play all:
  nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true
  count=true peat=true | nine 26.1s ten 82.7s eleven 23.9s); `npm run build` 0 (built in 5.61s).

## [0.76.281] — Pass 39 first fight: Juno's counter Lv 10 -> Lv 6, loss text names Mender Ilse

### Changed (no art, creature-stat, price, catch-rate, XP, wild-level, new-zone or new-creature change)
- **Juno's first fight is now winnable by a normal new player.** `RIVAL_LEVEL` 10 -> 6 in
  `src/game/campaign.ts`; her counter (Emberling / Finlet / Spriglet) is now the same level as the starter.
  At Lv 10 a Lv 6 starter with one or two Alder catches could not win; at Lv 6 the same party can. Team
  size stays one; her moves, reward and every later trainer are unchanged.
- **Loss state teaches catch, train and heal.** The blackout now says "Catch a partner or two, and train
  them before you face her again." and "Mender Ilse, by the square, will heal your team for free." Rook's
  first-loss and repeat advice name Mender Ilse; his hardcoded "her Emberling" is now "her partner"; Juno's
  rematch line uses the actual counter instead of always saying Emberling.
- **No XP, wild-level, catch-rate, price, creature-stat, art, zone or post-chapter-one change.** Four wild
  fights in Alder were enough; no early XP tuning was needed. Mender Ilse already free-healed; no new heal
  spot was added.

### Proof
- **Hand run, fresh profile, 1366 x 768, real keyboard and mouse, title screen to Juno win:** 14m58s,
  4 wild fights, 2 catches (Mossip Lv 2, Pebblit Lv 3), **1 Juno attempt**. Party before Juno: Spriglet
  Lv 6, Mossip Lv 3, Pebblit Lv 4; after: Lv 7 / 4 / 5. Log `shots/ux/pass39-winrun.md`; frames
  `shots/ux/pass39-*.png`.
- **Loss text check on a separate fresh profile** at 18:07:51 UTC: blackout and Rook advice both name
  catch/train/heal (`shots/ux/pass39-loss-02-blackout.png`, `pass39-loss-03-rook-advice.png`).
- **Desktop sheet:** `C:\Users\ErrorServer\Desktop\Wildsign first fight.png` — before/after Juno
  Lv 10 / Lv 6, before/after loss text, and the first-attempt win, labelled.

### Checked
- Eight gates, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before the gates and before
  `perf:budget`; no rerun needed): `tsc --noEmit` 0; `npm test` 0 (smoke 925 checks; content audit 155
  species; act pass 1691/1691; collision 10123 real steps over 39 zones and 217 objects; gate parity 10
  commands; changelog check 374 versions, newest 0.76.281); `art:audit` 0 (people 137/137, props 27/27,
  paths 50 pre-drawn / 105 plan / 50 hidden plans); `art:pose` 0; `art:sheet` 0; `art:motion` 0; `perf:budget` 0
  (fog PASS; hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true
  mold=true gate=true count=true peat=true | nine 26.1s ten 60.8s eleven 14.2s); server stopped (port 0, no
  wildsign process) before `npm run build` 0.

## [0.76.280] — Pass 38 player experience: first half-hour UX playtest and ten fixes (UX-01..UX-10)

### Changed (no art, creature-stat, price, balance, new-zone or new-creature change)
- **Played the first half hour on a fresh profile at 1366 x 768, real keyboard and mouse only, from the title
  screen; fixed what blocked or made a new player guess.** Before run: 30m09s, character Tessa, starter Spriglet,
  2/151 caught, 0/8 sigils, 2 Juno losses, ended at ₽477. After run: 17m44s,
  5/151 caught, 0/8 sigils, ₽603, no blockers. Full logs: `shots/ux/pass38-ux-before.md`,
  `shots/ux/pass38-ux-after.md`; frames `shots/ux/before-*.png` / `after-*.png`; desktop sheet
  `C:\Users\ErrorServer\Desktop\Wildsign first hour.png`.
- **UX-01 (makes you guess):** `workshop` row 4 tile x6 is floor instead of rock, opening the straight tile
  directly below Rook; the workbench sign stays at x5, y4. Space now opens Rook's opening line without sidestepping.
- **UX-02 (blocks progress):** after a Juno loss the blackout panel adds a next-step hint, Rook responds with
  post-loss advice (south-east meadow, catch and train), and Juno's rematch uses new lines instead of repeating
  the first meeting. Flags `junoLost` / `junoTip` in `store.ts`.
- **UX-03 (rough):** blackout subtitle now reads "Rook finds you on the path and walks you back to the Alder
  Hollow bridge." (was "carries you home", which contradicted the bridge respawn).
- **UX-04 (makes you guess):** `QuestStep.waitSay` added; Old Merrit's first line and journal label say Pip is
  east of the bridge (not "west millrace"); talking Merrit again before Pip now repeats the waiting hint rather
  than prematurely saying "Pip says Pell has it"; the Pell step is `kind: 'fight'`, `fightTrainer: 'pell'` with
  `claimSay` and waiting lines.
- **UX-05 (makes you guess):** Gotcha guide entry uses `GUIDE_NO.get(speciesId) ?? speciesId`; Mossip shows #012
  instead of internal id #004.
- **UX-06 (blocks progress):** `switchTo` callback now calls `resolveFaints()`, so a switched-in Undermon KO'd
  in the same turn announces its faint and opens the forced-switch panel instead of returning a 0-HP choose menu.
- **UX-07 (makes you guess):** HUD shows `N / 151 caught` instead of an unqualified `N CAUGHT`; count remains the
  existing unique-species count.
- **UX-08 (rough):** Run is now a sixth button on the main battle menu calling existing `game.flee()`; Help
  Running text names Run on the battle menu.
- **UX-09 (rough):** visible `.move-key-hint` line under the moves grid explains Plain, Charge, Risk and Timing;
  no tooltip-only explanation.
- **UX-10 (makes you guess):** Help Capturing now says a throw works on a healthy wild Undermon and that
  weakening or a status only improves the odds; tuned x3 / countered 1/2 and sleep/frostbite notes unchanged.
- Left as-is: numeric XP on the HUD (rough, non-blocking); starter still counts as first caught per existing aim
  rule; headless FPS 40-60 and auto-LITE under software rendering (no input wait over ~0.5 s observed).

### Proof
- **Before log (`shots/ux/pass38-ux-before.md`), 16:16:04-16:46:13 UTC (30m09s):** issues UX-01..UX-10 logged
  with time, place and rating. Key screenshots: Rook blocked (`before-09-rook-talk.png`), Rook
  repeats go-to-Juno (`before-82-rook-after-loss.png`), old blackout subtitle (`before-101-second-loss.png`),
  Merrit (`before-84-merrit.png`), #004 Mossip (`before-74-mossip-caught.png`), 0-HP switch-in menu
  (`before-94-mossip-active.png`), HUD `2 CAUGHT` (`before-102-before-run-end.png`), old FIGHT menu
  (`before-32-fight-menu.png`), old Help (`before-42-help.png`).
- **After log (`shots/ux/pass38-ux-after.md`), 16:53:21-17:11:05 UTC (17m44s):** fresh profile, Tessa, Spriglet,
  5/151 caught (Spriglet, Chirpet #019, Pebblit #022, Mossip #012, Creepcap #018; all wild catches at full HP in
  one throw), ₽603, 0/8 sigils, 2 Juno losses (same stretch), no blockers. Verified UX-01 direct Rook talk
  (`after-04-rook-direct.png`), UX-02 blackout hint + Rook advice + new Juno rematch lines
  (`after-10-blackout-hint.png`, `after-11-rook-advice1.png`, `after-23-juno-rematch.png`), UX-03 bridge subtitle,
  UX-04 Merrit first/wait lines and journal (`after-29-merrit-first.png`, `after-30-merrit-second-wait.png`), UX-05
  #012 (`after-21-mossip-caught.png`), UX-06 faint + forced switch (`after-26-switch-faint.png`), UX-07
  `5 / 151 CAUGHT` (`after-36-hud-5.png`), UX-08 six-button menu and wild Run (`after-08-juno-battle-start.png`,
  `after-35-run-button.png`), UX-09 move hint (`after-09-move-hint.png`), UX-10 Help and full-HP catches
  (`after-31-help.png`).
- **Worst before/after pairs at 1366 x 768:** UX-01 `before-09-rook-talk.png` / `after-04-rook-direct.png`; UX-06
  `before-94-mossip-active.png` / `after-26-switch-faint.png`; UX-02/03 `before-101-second-loss.png`,
  `before-82-rook-after-loss.png` / `after-10-blackout-hint.png`, `after-11-rook-advice1.png`.
- **Desktop sheet:** `C:\Users\ErrorServer\Desktop\Wildsign first hour.png` (1440 x 4934, all ten fixed issues,
  before/after with one-line labels, no broken images).

### Checked
- `npm run -s changelog:check`: passed with 0.76.280 as the newest entry (373 versions, in order).
- Eight gates, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before the gates and before `perf:budget`; no
  rerun needed): `tsc --noEmit` 0; `npm test` 0 (smoke 925 checks; content audit 155 species; act pass 1691/1691
  checks; collision sweep 10123 real steps over 39 zones and 217 objects, 0 sealed-off approaches; gate parity
  10 matching commands; changelog check 373 versions, newest 0.76.280); `art:audit` 0 (155 species, people 137/137,
  props 27/27, paths 50 pre-drawn / 105 plan / 50 hidden plans); `art:pose` 0; `art:sheet` 0; `art:motion` 0;
  `perf:budget` 0 (fog check PASS; `hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true
  pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.2s ten 107.5s eleven 28.5s`); server
  stopped (port 0, no wildsign process) before `npm run build` 0.

## [0.76.279] — Pass 37 correctness: Alder Hollow tall grass for first-catch (BL-117), art:paths checked in art:audit

### Changed (no creature, people or prop art change; no balance, price or new-zone change)
- **BL-117 — Alder Hollow has its own wild grass.** `alder_hollow` had no `g` tile, yet the journal shows
  `first-catch` under "Stage one — Alder Hollow". The map data now has a **4 x 3 tall-grass patch** in the
  south-east meadow beside the trees (x21-24, y14-16), **off the road and the square**, with `encounterRate: 0.14`
  and its own early table: Spriglet 2-4 w20, Mossip 2-3 w14, Fluffin 2-4 w14, Creepcap 2-3 w10, Chirpet 2-3 w10,
  Pebblit 3-4 w8. Alder Hollow's wild band stays the town's 2-3. No other zone, object, warp, price or balance
  changed.
  - **Why the map data and not the label:** the first wild grass is in Millrace Path, the next zone, which has no
    chapter of its own (stage two is Slagmoor); `first-catch` is a stage-one aim and stage one already names Alder
    Hollow. A small patch in the town's own meadow is the smaller and truer fix: it makes the shown aim playable
    in the zone it names instead of moving the goal to a different chapter.
- **`art:paths` is a checked target, wired into `art:audit` (after `art:props`).** `npm run art:paths` takes about
  **1.7 s** (1716 / 1737 / 1759 ms over three runs). The old script compared `creatureGrid`'s alpha mask with the
  generated picture, so every pre-drawn sprite whose outline nudge or light pass changed its mask was mislabelled
  as a code plan (it reported 21 pre-drawn, 134 plan, 20 hidden). It now classifies by the renderer's own dispatch
  (`SKIP_GENERATED` + the generated index), which is **50 pre-drawn, 105 plan, 50 hidden plans, 155 species
  checked**. It fails on any contradiction: nonzero/duplicate species rows, species count not 155, generated index
  and 83 PNG files differing, a missing generated PNG or a picture that does not render, an unknown `SKIP_GENERATED`
  name, a plan row with no source or with an unskipped picture that would draw first. It writes the refreshed
  `shots/art/path-table.md`. It is no longer a hand step; the checked target replaces it inside `art:audit`, which
  still prints creatures, `people: 137 of 137 drawn`, `props: 27 of 27 drawn`.

### Proof
- **Aim run, 1366 x 768, before and after (`shots/art/aim-first-catch-0.76.279-before.txt` / `-after.txt`):**
  - Before fix: `aim before: Stage one — Alder Hollow | first-catch "Catch your first Undermon" done=false note=0 |
    chapter 0/7`; `alder_hollow tall grass: 0 tile(s); encounters: none`; stopped at `FAIL: alder_hollow has no tall
    grass / encounter table, so the first-catch aim cannot be followed to a wild catch in the zone.` (exit 1).
  - After fix: same new-game aim (`done=false note=0`), `alder_hollow tall grass: 12 tile(s) (21,14..24,16);
    encounters: Spriglet, Mossip, Fluffin, Creepcap, Chirpet, Pebblit`; Rook starter offered 3 and chosen 1
    (`aim after starter: ... done=true note=1`, because the existing caught counter counts the starter too); walked
    **24 real steps** from the workshop door over Alder Hollow's grid to grass tile (21,14); wild battle started on
    tile `g` at (21,14) — **WILD MOSSIP Lv 2**; one Verdant Snare caught it, party 1 -> 2, caught [1,4];
    `aim after wild catch: Stage one — Alder Hollow | first-catch "Catch your first Undermon" done=true note=2`;
    `AIM RUN PASS` (exit 0).
  - Screenshots: `shots/art/zone-walk-0.76.279.png` (battle at 1366 x 768, WILD MOSSIP Lv 2 vs SPRIGLET Lv 6,
    viewed) and `shots/art/zone-walk-0.76.279-overworld.png` (player in the Alder Hollow grass patch after the catch,
    viewed); no browser errors.
- **`art:audit`:** prints creatures, `people: 137 of 137 drawn`, `props: 27 of 27 drawn`, and now
  `paths: 50 pre-drawn, 105 plan, 50 hidden plans (155 species checked)`.

### Checked
- `npm run -s changelog:check`: passed with 0.76.279 as the newest entry.
- Eight gates, one clean run on a fresh `127.0.0.1:3000` (HTTP 200 before the gates and before `perf:budget`; no rerun needed): `tsc --noEmit` 0; `npm test` 0 (smoke, content, act pass, collision 10119 real steps over 39 zones, gate parity, changelog check); `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0; `perf:budget` 0 (`hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.2s ten 62.1s eleven 14.3s`); server stopped (port 0, no wildsign) before `npm run build` 0.

## [0.76.278] — Pass 36 creature art: four leftovers closed, three sweep fixes, full 155-species 1x sweep

### Changed (art only; no map, zone, collision, sprite size, data, move, price or balance change)
- Touch only `src/game/creatureArt.ts` (plus this changelog, HANDOFF and version). `peopleArt.ts` and
  `propArt.ts` are untouched; no species stats, moves, prices or encounter data changed. All new colours are
  in the shared palette; changed species colour counts: Marlbug 10, Oakenby 16, Staticlaw 9, Sootling 18,
  Grimlet 10, Stormcrow 9, Charhide 12 (cap 18).
- **Four open leftovers, fixed by shape first (intended read → verdict at 1x):**
  - **Marlbug** — *a soft clay grub pressing river silt into pale plates along its back.* The old picture was
    a 37 x 15 px dark grub under one tall grey sail. Now it is a warm clay plump grub 57 x 24 px at 1x with
    six short legs, a curled tail, two big eyes and a jaw, and three broad chalk silt plates (rear, taller
    middle, front) seated on its back with ink edges. **Verdict: reads as a plated clay grub at 1x; body,
    legs, face and all three plates carry the read.** Silhouette alone 0.310 (worst pair with Sablet, still
    above the 0.30 floor).
  - **Oakenby** — *a sapling on two legs with a stolen acorn in its hollow belly.* The hanging acorn was a
    7 x 13 unit pale sliver against the leaves. It is now a 14 x 19 unit acorn (21 x 28 px at 1x) on a clean
    side branch clear of the crown: wide dark cap, golden nut with a cream highlight and ink outline. **Verdict:
    the stolen acorn reads as the second read at 1x.** Alone 0.452 (was 0.433).
  - **Staticlaw** — *a ridge walker with a mane of five wire loops and three gold sparks.* The 5-unit crosses
    vanished at 1x. Three bold ink-backed gold crosses now stand clear above the mane, each 8 x 8 units
    (12 x 12 px at 1x) with bright yellow arms and a white-hot centre; two low either side of one raised
    middle cross. **Verdict: all three crosses count at 1x.** Alone 0.424 (was 0.335).
  - **Sootling** — *a soot pup with a smoke plume off its back.* The old plume discs sat on the right ear and
    read as a pale head tuft. The pup is scaled to 76% around its ground line to open the top and right; the
    plume now rises from the rump outside the ear line, clear of the head, then curls left above the crown as
    grey mid puffs with pale cores and an ink edge. **Verdict: reads as smoke rising off the back, not a
    head tuft.** Alone 0.361 (was 0.331).
- **Full sweep: all 155 species viewed at 1x, one by one. Three clarified; the other 148 untouched:**
  - **Grimlet** — *a small hooded thing that reads the last page of every book first.* It was a second
    purple hooded imp beside Hollowling (closest pair 0.321). A 21 x 18 px open book, cream pages with ink
    spine and dark cover, is held out at its right side; Hollowling keeps its bone ribs and two hanging arms.
    **Verdict: the two now read as different animals at 1x** (both alone 0.420, pair opened from 0.321 to
    0.420).
  - **Stormcrow** — *a heavy storm crow whose wings carry a small weather system.* The level wings and low
    head read as a blue box at 1x. Wings now sweep up at the tips with four pale barbs each, the head and
    neck rise clear above the shoulders with a big hooked beak and eye, and the tail fan opens low behind.
    **Verdict: reads as a spread-winged heavy crow at 1x.** Alone 0.462 (was 0.427).
  - **Charhide** — *a charcoal cub whose crust fused into a charred shell split by glowing seams.* The
    4 px head was tucked under the front plate and the legs were near-black, so it read as a green box with
    a red dot. A broad head now pushes out past the shell with a 4-unit eye, brow and jaw, and four lighter
    legs anchor it. **Verdict: reads as a low shell beast at 1x.** Alone 0.389.
- **Sweep list — judged close at 1x, read clearly, left untouched:** Marshwake and Puddlet (pond-basin
  creatures with reeds and a frog face), Kindlet (orange kit with a large green bell), Kindlemaw (orange jaw
  blob with eyes and mouth), Battic (upside-down hanging bat), Hollowling (ribbed hooded imp), Flintlet (flint
  chip imp), Nightwarden (green guard with tower shield), Sunder (stone ring golem), Shoalfin (small flat
  fish), Cinderpup (gem-green coat is off-type for Ember but the puppy read is clear). **Judged genuinely
  unclear and not fixed: none.**
- **Ashling/Monolith:** the brief's 0.301 is not the current measurement. The measured pair IoU is 0.613
  (alone 0.387); Ashling alone 0.363 (closest Fernick, 0.637) and Monolith alone 0.319 (closest Breezlet,
  0.681). The pair is not the tightest in the dex, so both are left untouched rather than risk two
  silhouettes that already clear the floor.
- **Silhouette result:** 155 species, median alone **0.352** (up from 0.351), **0 pairs under 0.30**. Worst
  pair **Marlbug/Sablet 0.310**, then **Spriglet/Rimecolossus 0.313**, **Briarwold/Rimecliff 0.313**,
  Frostcub/Rimecliff 0.316, Breezlet/Monolith 0.319, Emberling/Rimecliff 0.319, Titanslate/Duskwisp 0.319,
  Duskwisp/Glacierine 0.319, Fluffin/Rimecliff 0.320. Pairs under 0.32: 8. No fix was reverted for a broken
  pair; Marlbug's first 0.294 pass against Sablet was opened to 0.310 by adding its curled tail.
- **Proof:** `shots/art/all-x1.png` regenerated at 1536 x 960 with all 155 species at 1x. Desktop sheet
  `C:\Users\ErrorServer\Desktop\Wildsign creature check.png` (1366 x 768): the four leftovers at 3x large
  enough to judge and all 7 changed species named at 1x; viewed. Zone walk: Slagmoor Road at 1366 x 768,
  new game, walked the road to (17, 17), wild battle showing **WILD SOOTLING** and **MARLBUG**;
  screenshots `shots/art/zone-walk-0.76.278-overworld.png` and `shots/art/zone-walk-0.76.278.png`; no
  browser errors. `art:audit` prints creatures, 137 of 137 people, 27 of 27 props, max 18, off-palette 0.

### Checked
- `npm run -s changelog:check`: passed with 0.76.278 as the newest entry.
- Eight gates: first clean run had tsc 0, npm test 0, art:audit 0, art:pose 0, art:sheet 0 and art:motion 0, but `perf:budget` returned `ten=false` (and `pebble=false`); per the rule the whole sequence was rerun once with no hunt edit. Rerun on a fresh `127.0.0.1:3000`: HTTP 200; `tsc --noEmit` 0; `npm test` 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0 (same informational Pipwing note); HTTP 200 before `perf:budget`; `perf:budget` 0 with final line `hand play all: nine=true ten=true eleven=true | old kettle=true ledger=true pebble=true cairn=true mold=true gate=true count=true peat=true | nine 26.5s ten 59.7s eleven 17.3s`; server stopped (port 0, no wildsign) before `build`; `npm run build` 0. All eight gates clean on the rerun.

## [0.76.277] — Pass 35 world prop redraw: all 27 props read by shape at 1x, and art:props locked into art:audit

### Changed (art only; no map, zone, collision, placeable, item, price or balance change)
- Redrew every world prop in `src/ui/propArt.ts` from code in the creature/people style: bold single navy ink
  outline, saturated `WORLD_PALETTE` tones, hard cel shading, no gradients, max 18 colours. Props keep their
  grids, baselines, contact shadows and footprints: 16x16, with the lamp and gate post 16x26 and the odd door
  16x28. Creatures and people are untouched.
- The brief says 24 props; `DecorKind` and `propGrid` actually carry **27**. The extra three — `stone_row`,
  `gate_post` and `gate_bar` — were placed in `moor_side_road` and `far_moor_gate` but were missing from the
  art-audit prop list. All 27 are redrawn and now audited; `scripts/art-audit.ts` adds the three kinds and
  drops `PROP_CAP` from 23 to 18.
- Per prop (intended read):
  - **barrel:** bulging stave body, pale oval lid, lit and shaded staves, two grey iron hoops.
  - **crate:** slatted box with pale top rail, three front slats, dark gaps, corner battens and nail heads.
  - **bench:** green painted slat back, warm wood seat, curled dark iron armrests and legs.
  - **planter:** slatted wooden trough with a leaf mound and pink/yellow flowers with bright highlights.
  - **lamp (16x26):** slim iron post on a stepped base, collars, broad lit lantern cage with cream-hot core,
    peaked hood and gold finial. Reads as a lit street lamp.
  - **laundry:** two posts, sagging rope, pinned white sheet with folds and wavy hem, blue shirt with sleeves
    and neckline, clothespins. No longer two blank squares.
  - **well:** teal pitched roof on two posts, stone ring with mortar joints, dark water mouth with glint,
    rope and hanging bucket.
  - **stall:** red-and-cream striped awning with dark ridge and scalloped edge, timber counter and front
    slats, round loaf, green apples and a yellow cheese wheel.
  - **wick_rack:** wooden T-stand with four wax-dipped tapers hanging from the crossbar (open silhouette, no
    rectangular frame). Distinct from the loom and herb rack.
  - **loom:** heavy frame, dense cream warp threads on a dark backing, plum woven cloth with pink checks and
    fringe.
  - **net_rack:** top cord with cork floats, draped dark-teal net with pale diamond mesh, hanging blue glass
    buoy.
  - **brine_kettle:** copper cauldron with lit and shaded belly, ring handles, iron feet, pale brine with
    foam and three small steam curls.
  - **assay_scale:** brass beam with finial, post and foot, chains and two gold pans hanging clear below.
  - **dye_vat:** stave tub with iron hoops, bright magenta dye surface and swirl, draped cloth, leaning paddle.
  - **mold_shelf:** three-tier shelf holding two rows of three grey trapezoid ingot molds with bright copper
    bars.
  - **herb_drier:** open wooden rack (no bottom shelf) with three upside-down bunches — sage leaves, yellow
    flowers, pink blossoms — tied with twine.
  - **reed_bundle:** hourglass tied sheaf of striped golden reeds, green blades, two brown cattail heads, dark
    cord tie and pale cut ends.
  - **cider_casks:** three small banded casks stacked two below and one above, pale rims, grey iron hoops,
    stave seams and a brass tap.
  - **graft_table:** wooden top and legs, two terracotta pots, left sprout, right grafted seedling with pale
    tape, pink bloom and a grafting knife.
  - **press_screw:** wide T-bar turning handle with dark knobs, thick metal screw with diagonal dark threads,
    press plate, banded timber tub and gold spigot.
  - **ossuary_niche:** stone surround with arched dark recess, ledge, pale skull with dark sockets, nose and
    teeth, bone ends and a tiny candle.
  - **odd_armchair:** oversized plum wingback with tall back, wings, rolled arms, seat cushion, cream doily,
    tufting buttons and dark legs.
  - **odd_door (16x28):** tall three-panel door in a dark frame with lit edges, recessed panelled leaf, iron
    hinges, brass knob and keyhole, kick plate and stone step.
  - **odd_chair:** ladder-back wooden chair with open slats, wider top rail, broad seat, front and rear legs
    and a stretcher.
  - **stone_row:** three hand-shaped moor stones — low left, tall centre standing stone with moss/lichen, small
    right — in palette greys.
  - **gate_post (16x26):** thick weathered square post with cap, lit/shade faces, two iron bands, side hinge
    shoulder with pin/ring, and a stone footing.
  - **gate_bar:** heavy horizontal beam with iron bands, two timber braces and a brass latch/padlock.
- **Proof added:** new `scripts/art-props.ts` + `npm run art:props` renders all 27 at 1x to
  `shots/art/props-x1.png` and `shots/art/props.json`, prints `props: 27 of 27 drawn`, max colours and
  off-palette, and fails on empty/missing, over 18 colours, off-palette or missing ink. It takes about
  1.5 s (1498 / 1587 / 1548 ms over three runs), so `npm run -s art:audit` now also ends with
  `npm run -s art:props`.

### Checked
- `npm run -s art:props`: 27 of 27 drawn; colour cap max 18 of 18 (net_rack and odd_door at 18); off-palette
  0; 0 issues. Wall time 1498 / 1587 / 1548 ms.
- View 1x and 4x: all 27 props viewed at 1x and 4x on the same sheet; the fixed weak reads were the crate
  (was a box with little depth), laundry (read like two windows), well (flat basin), wick rack, cider casks
  (looked like four blocks), press screw (boxy frame), odd chair (read as a drawer chest), and the three
  unaudited moor props. All now read by shape; the closest to small at 1x are the scale's chains and the wick
  rack's hanging tapers, both still distinct silhouettes next to their neighbours.
- Zone walk: Bellwether (30x20) in the running game at 1366x768, warped in on the high street and walked west
  then south. The market stall, barrel, crate, lamp, planter and bench all read at real size and sit in the
  street as a place — striped market corner left of the high street, lit lamp on the crossing, crate by the
  east house, planter by the inn and green slat bench in the square — not a scatter of shapes. No browser
  errors.
- Desktop review sheet: `C:\Users\ErrorServer\Desktop\Wildsign props check.png` — all 27 changed props at 2x
  with names, 6 per row (5 rows), 1366 x 768, viewed.

## [0.76.276] — Pass 34 prop read pass: nine weak people props redrawn, and art:people locked into the art:audit gate

### Changed (art only; faces, builds, garments and existing colours kept)
- Redrew the nine weak people props in `src/game/peopleArt.ts`. Still a 16x32 cell on a 48x96 sheet, one
  navy ink outline, hard cel shading, saturated allowed palette, max 18 colours, same boxes. No name, class,
  line, team, position, shop stock or balance changed. 54 people changed:
- **Spyglass** (5: Tide watcher look, Tam, Nessa, Ivy, Tide-watcher): replaced the vertical side tube with a
  diagonal brass-and-leather telescope held across the chest: a 3x3 gold objective with a dark ink lens at
  the upper right, a leather barrel with a gold band, and a small gold eyepiece at the lower left. Reads as a
  spyglass, not a gold canister or gauntlet.
- **Balance scales** (2: Assayer Marn, Lode): a full balance — 10 px gold beam, metal central post, metal
  chains and two 4 px gold bowls hanging clear below the beam. Reads as scales, not a gilt emblem.
- **Keys** (2: Hollis, Toll): a large gold key with a ring bow, 2x2 ink hole, 2 px shaft and two right-hand
  teeth. Reads as a key, not a gold mark.
- **Shears** (2: Bram, Briar): now a front prop — two thick open metal blades in a V, pivot, shanks and two
  metal ring handles with ink holes (all metal so the loops show on leather aprons too). Reads as shears; no
  longer small crossed blades.
- **Sickle** (2: Orla, Mender Thorne): now a front prop — thick hooked metal blade and a straight 2 px
  leather handle. Reads as a sickle, not a thin pale crescent.
- **Rope coil** (4: Brannoc, Fen, Cobb, Thane): larger front coil with an outer loop, inner loop around a
  dark centre, leather twist wraps and a loose tail. Reads as coiled rope, not a buckle.
- **Book vs scroll** (10 books: Dark coat look, Mara, Foreman Odda, Pilgrim Ash, Clerk Vell, Cassiel,
  Osric, Nell, Clerk of the gate, Keep-child; 9 scrolls: Pell, Tilda, Siskin, Bolt, Merrit, Mender Quill,
  Salt-child, Ivy, Sul): the **book** is an open book with ink border, two pale linen pages, ink spine and
  leather bottom cover; the **scroll** is a horizontal roll with two dark wooden rollers, a pale linen sheet
  and a cloth ribbon. The two forms are tellable apart at 1x.
- **Coin pouch** (4: Harlow, Hedge, Seppa, Nessa): larger tied sack with a gold coin at the mouth, gathered
  leather neck, 4 px linen drawstring, 8 px bulging leather body and rounded base. Reads as a pouch.
- **Pick, mallet and hammer** (1 pick: Cinder; 3 mallets: Tace, Carver, Cinder of the mold loft; 10
  hammers): pick = 4 px metal double-point arch with 3 px prongs, dark gap and centred haft; mallet = big
  3x6 leather barrel bound with a linen band and haft; hammer = plain 3x3 metal T. All three read as
  different tools at 1x.
- **Proof wired into the gate set:** `npm run -s art:people` takes about 1.8-1.9 s and passed 3 of 3 runs,
  so `npm run -s art:audit` now ends with `npm run -s art:people`. Every future `art:audit` gate run prints
  and enforces 137 of 137 drawn, cap 18 and 0 off-palette colours. No workflow command list changed.

### Checked
- `npm run -s art:people`: 137 of 137 drawn (10 player looks + 127 placed people; 11 non-person object
  skipped); colour cap max 18 of 18; off-palette 0; 0 issues. Wall time 1796 / 1911 / 1865 ms across three
  consecutive runs.
- Re-viewed all 54 changed people at 1x on the desktop sheet and at 5x-9x by prop. All nine weak props now
  read by shape; the closest to ambiguous at 1x are the balance scales' 1 px chains on dark coats and the
  shears' 3x3 handle loops, both still read by silhouette.
- Desktop review sheet: `C:\Users\ErrorServer\Desktop\Wildsign people check.png` — 54 changed people at 1x
  in their boxes, name, class and prop beside each, 6 per row, 9 rows, 1366 x 768. Viewed.

## [0.76.275] — Pass 33 people redraw: all 137 people sprites drawn by role (10 player looks + 127 placed people)

### Changed (art only; creature art untouched)
- The old people block in `src/game/creatureArt.ts` (one chibi body with hash-varied hair/hat/pants) is
  removed. The new renderer is `src/game/peopleArt.ts` with the role table in `src/game/peopleSpecs.ts`;
  `Look.key`, `PersonSprite` (`personKey`, `label`), `WorldView` and `CharacterCreator` pass each person's
  key (`<zoneId>:<objectId>` or `look:<label>`). `scripts/art-audit.ts` now checks all 137 people at cap 18.
  No creature code, name, class, line, team, position, shop stock or balance changed; the 16x32 cell, 48x96
  sheet and every sprite box size are unchanged, so panels and dialogs keep their layout.
- The brief's "57" is stale: the code draws **137 people** — 10 `LOOKS` player looks + 127 placed people
  (52 townsfolk, 54 trainers: 8 wardens, 4 pilgrims, 42 aces; 9 menders; 8 shopkeepers; 4 story people).
  The Humming hatch and 10 creature/stone script objects are not people and are skipped.
- Every person is drawn from code at 16x32 with a bold single navy ink outline, connected-part hard cel
  shading, saturated allowed palette colours, and no gradients: 5 builds (slim, normal, stout, tall, child),
  7 garments (tunic, coat, apron, armour, robe, cloak, overalls), hair styles (short, long, bun, bald, braid,
  wild), headgear (cap, brim, hood, helm, kerchief, toque), bags (satchel, pack, shield), marks (mender
  cross, warden gold sigil) and 35 role props (staff, spear, sword, hammer, mallet, pick, axe, shears,
  sickle, oar, rod+line, net, spade, ladle, broom, lantern, banner, spyglass, book, scroll, basket, bucket,
  tray, loaf, flask, herb, reeds, bell, keys, coins pouch, rope coil, scales, stick, cane).
- **Wardens (8):** armour + gold sigil on every one, different builds, heads and weapons: Coyle stout/helm/
  hammer; Serle tall/helm/spear+shield; Iris slim/bun/sword+shield; Odo normal/brim+beard/spear+shield;
  Tace normal/bun/hammer; Maud normal/long hair/axe; Bram normal/brim+beard/shears; Provost tall/robe/
  long hair+beard/staff.
- **Pilgrims (4):** Ost normal hood cloak staff+pack; Vey slim hood robe lantern+satchel; Ash stout brim
  robe book+satchel; Morn tall long hair cloak banner+satchel.
- **Ace trainers (42):** each gets the gear of their written work: mill-hand apron/cap/basket; line-fisher
  brim/rod+line; bank-watcher tall coat spyglass; runners with scroll/flask/rope; reed-cutter kerchief/
  sickle; lock-keeper keys; boat-hand oar; stone-cutter mallet; bank-keeper brim/coin pouch; walker stick+
  pack; haulier rope+pack; cartwright apron/hammer; scout hood/spyglass; dredger overalls/spade; sluice-
  watch lantern; sentry cap/spear+shield; furnace-hand overalls/spade; forge-prentice apron/hammer;
  slag-clearer apron/pick; wire-runner wild hair/scroll; gate-watch sword+shield or hood/lantern; rope-walker
  rope; bell-hanger robe/bell; salt-runner flask; brine-hand leather apron/bucket; smelt-hand leather apron/
  ladle; assay-runner tall leather apron/long grey hair/hammer (same Rook design as `workshop:rook`);
  peat-cutter spade+pack; fen-walker cloak/staff; thorn-binder leather apron/rope; briar-runner bun/scroll;
  keep-sentry tall cloak/helm/spear; hall-runner cap/lantern (same Orin design as `bell_lamp_room`).
- **Menders (9):** apron + cross mark (ink on linen, cream on leather/coat) with different builds, headgear
  and tools (flask, herb, scroll, sickle, satchel).
- **Shopkeepers (8):** apron or coat + satchel + coin pouch/ledger/goods; Harlow, Seppa, Nessa, Hask,
  Cider-man carry the coin pouch, Osric/Sul a ledger or scroll, Bram a basket and Hask/Cider-man a flask.
- **Townsfolk (52):** children (Pip, Greta, the boy with a stick, the girl with a hammer, Salt-child, child
  on the boardwalk, child in the rows, Keep-child) use the short child build and big head with a stick,
  basket, hammer, scroll, book or rod; ferrymen get brim/kerchief + oar; Road Warden, gate warden and gate-
  guard get armour + sigil + shield/spear; baker gets toque + apron + loaf; ringer gets bell; clerks/foreman/
  scribe get book or scroll; orchardist/herbalist/ridge gatherers get brim, apron, basket, herbs or bucket;
  smiths/foundry hands get leather apron + hammer/ladle/spade; the old (Merrit, Holt, Ossa, Holloway,
  Pilgrim Mab) get grey hair/beard + staff or cane.
- **Story (4):** Juno (rival, long hair coat + sword + satchel); Rook (tall, long grey hair/beard, leather
  apron, hammer, satchel); Mara (slim coat bun book); Cassiel (tall dark cloak book).
- **Player looks (10):** Mill cap cap+basket; Bare-headed wild hair+stick; Dark coat tall coat/pale brim/
  book; Sun-bleached staff+pack; Quarry hand stout overalls/cap/hammer; Moor runner slim hood cloak/staff;
  Foundry coat coat/cap/hammer; Tide watcher tall coat/blue brim/spyglass; Orchard keeper apron/orange
  brim/basket; Bellringer slim robe/white hair/bell.
- New repeatable proof `npm run art:people` (`scripts/art-people.ts`): renders every person at 1x into
  `shots/art/people-x1.png` + `shots/art/people.json` and fails on a missing design, over 18 colours, an
  off-palette pixel or a missing ink outline. Not wired into the eight gates; run by hand and reported.

### Checked
- `npm run -s art:people`: **people: 137 of 137 drawn** (10 player looks + 127 placed people; 11 non-person
  objects skipped); colour cap max **18 of 18**, off-palette **0**, 0 issues.
- Viewed all 137 at 1x on the desktop sheet (1366 x 768, 6 per row, 23 rows) and at 4x by class. What reads
  cleanly: armour + gold sigil + weapon wardens; hood/robe/staff pilgrims; apron + cross menders; apron/coat +
  satchel + coin pouch or ledger shopkeepers; toque + apron + loaf baker; bell-bearer in robe; oar ferrymen;
  armour/spear/shield guards; rod+line fisher and net carrier; brim + basket/herb orchard and fen gatherers;
  leather apron + hammer/ladle/spade foundry hands; pack + staff walker; lantern carrier; banner pilgrim;
  children (short build, big head); all five builds and the old/young hair and beard differences.
- Still weak at 1x (changed as far as 16 px allows): **spyglass** (Tam, Tide-watcher, Nessa, Ivy — the brass
  tube at the side can read as a gold canister/gauntlet); **balance scales** (Assayer Marn, Lode — gold beam
  and 2 px pans on the chest can read as a gilt emblem); **keys** (Hollis, Toll — gold key at the chest reads
  as a gold mark); **shears** (Bram, Briar — crossed blades are small); **sickle** (Orla, Mender Thorne — thin
  pale crescent); **rope coil** (Brannoc, Fen, Cobb, Thane — pale ring can read as a loop/buckle); **book vs
  scroll** (clerks/runners — "clerk with document" reads, the page form does not); **coin pouch** (shopkeepers
  — reads with apron/coat/satchel, the pouch alone can read as a pocket). Picks/mallets are close to hammers
  at 1x.
- Desktop review sheet: `C:\Users\ErrorServer\Desktop\Wildsign people check.png`.

## [0.76.274] — Pass 32 read pass: the four weak at 1x fixed, and the 0.30-0.32 band opened from 25 pairs to 7

### Changed (silhouette: `art:silhouette` alone score, before -> after; median 0.343 -> 0.351)
- The four weak at 1x:
  - **Kindlet** (`nudgeOutline`): the body is cut away under the jaw so the bell hangs in a clear notch, and the
    bell is green flame (the sprite's own pale green) with a white lip and a dark clapper. Chirpet/Kindlet
    0.390 -> 0.413.
  - **Marlbug** (`marlbugGrub`): the plate is a tall pale silt sail (12 px wide, 30 px high) with a shorter
    second plate, lit plate tops and a pale belly line. Pebblit/Marlbug 0.367 -> 0.628.
  - **Boughbeast** (`veBoughbeast`): a 5 px bough in the lit bark tone with a dark underside, three leaves and
    two bigger fruit. Boughbeast/Cragjaw 0.316 -> 0.346.
  - **Oakenby** (`veOakenby`): a 5 px leader with four leaves and a stolen acorn that reads as an acorn (dark
    cap over a pale nut). Oakenby/Monolith 0.377 -> 0.433.
- The 0.30-0.32 band, worst first:
  - **Foamwright** (`nudgeOutline`): a second, bigger breaker rises off the right shoulder and curls back over
    the head, with three spray drops. Foamwright/Hollowmaw 0.300 -> 0.344.
  - **Ashling** (`nudgeOutline`): a wide drift of pale ash with three dust puffs around its feet.
    Ashling/Monolith 0.301 -> 0.387, Ashling/Breezlet 0.302 -> 0.366.
  - **Mossheart** (`veMossheart`): a tall stalk rises out of the crown with a pale five-petal bloom.
    Mossheart/Cobbleknight 0.305 -> 0.373, Mossheart/Sablet 0.321 -> 0.342.
  - **Sootling** (`nudgeOutline`): a plume of grey smoke rises off its back and curls up to the right.
    Sootling/Vinesque 0.307 -> 0.331.
  - **Cloudpup** (`nudgeOutline`): a cumulus puff now floats above and right of the head.
    Cloudpup/Fernick 0.308 -> 0.370, Cloudpup/Fluffin 0.312 -> 0.354, Cloudpup/Glacierine 0.328 -> 0.408.
  - **Staticlaw** (`staticlawMane`): three gold sparks crackle over the wire mane.
    Frothfin/Staticlaw 0.311 -> 0.335.
  - **Shellclaw** (`crabMosaic`): the big claw is held up on a raised arm above the dome, open.
    Shellclaw/Mawtide 0.311 -> 0.456.
  - **Cragjaw** (`vsCragjaw`): two curved pale stone tusks rise from the lower jaw.
    Cragjaw/Rootgrave 0.311 -> 0.329.
  - **Flintlance** (`veFlintlance`): the right forearm blade stands straight up over the head, with a spark at
    the tip. Flintlance/Thistlewick 0.314 -> 0.475, Flintlance/Icikle 0.317 -> 0.489.
  - **Hearthbug** (`veHearthbug`): a stovepipe rises off the back with a puff of smoke.
    Hearthbug/Basaltine 0.313 -> 0.421, Hearthbug/Slagmaw 0.322 -> 0.371.
  - **Deepcarapace** (`crabDoor`): the door stands half raised and leaning off the right of the back.
    Deepcarapace/Permafrost 0.315 -> 0.424, Deepcarapace/Cragjaw 0.321 -> 0.467, Deepcarapace/Mawtide
    0.321 -> 0.481.
  - **Glacierine** (`nudgeOutline`): an ice pier now stands under the outer end of the ice shelf, down to the
    floor, with two icicles under the shelf. Glacierine/Pyrewolf 0.318 -> 0.355, Glacierine/Titanslate
    0.323 -> 0.349, Glacierine/Sablet 0.324 -> 0.349.
  - **Gulpip** (`gulpMouth`): the maw is a size wider and taller (rx 19 -> 21, ry 14 -> 16).
    Gulpip/Duskwisp 0.320 -> 0.342.
  - **Slagmaw** (`veSlagmaw`): a stacked vent rises off its back with a hot throat at the top.
    Rootgrave/Slagmaw 0.317 -> 0.438.
- Tried and reverted (they lost a read or made a new pair under 0.32): a pointed hood peak on Duskwisp (read as
  Wickling's candle and Hollowmaw's pointed cloak), a central spire, end horns or a tapered base on Rimecliff
  (read as Rimecolossus, Frostcub or Rootling), a raised arm on Rimecolossus (read as Foamwright's wave or
  Mothlet), and a capstone on Monolith, a second flame lick on Emberling and a feather fan on Fluffin.

### Checked
- `npm run -s art:audit`: 155 species, median alone **0.351** (0.343), worst pair **Spriglet/Rimecolossus 0.313**
  and **Briarwold/Rimecliff 0.313**. Pairs under 0.30: 0; under 0.32: **7** (25 at 0.76.273).
- Every changed sprite is 18 colours or fewer. No name, type, stat or move changed.
- 1x review of all 18 changed sprites (desktop sheet): 14 read cleanly; weak at 1x: Marlbug (the grub body under
  the tall sail is small), Oakenby (the acorn is a small pale shape at the right), Staticlaw (the sparks are
  three small crosses), Sootling (the smoke reads as a pale tuft on the head).

## [0.76.273] — Pass 31 shape pass: every pair under 0.30 opened; Chirpet, Fernick, Duskwisp and Cobblet get their own outlines

### Changed (silhouette: `art:silhouette` alone score, before -> after)
- The worst pair in the dex opened: Chirpet/Kindlet 0.268 -> 0.390.
- Pipwing group: Pipwing/Glacierine 0.503 -> 0.456, Coralit/Pipwing 0.462 -> 0.383, Fluffin/Pipwing 0.381 -> 0.331
  (the raised wing now sits beside the head; all three stay far above 0.30).
- Fernick / Duskwisp cluster: Fernick/Duskwisp 0.279 -> 0.321, Fernick/Cloudpup 0.282 -> 0.308,
  Fernick/Glacierine 0.290 -> 0.334, Duskwisp/Glacierine 0.276 -> 0.318, Gulpip/Duskwisp 0.289 -> 0.320.
- Rootling / Cobblet / Fluffin cluster: Rootling/Cobblet 0.287 -> 0.375, Cobblet/Quarrycub 0.275 -> 0.346,
  Rootling/Fluffin 0.291 -> 0.330, Fluffin/Cloudpup 0.299 -> 0.312.
- Briarwold / Boughbeast cluster: Briarwold/Emberling 0.279 -> 0.341, Briarwold/Rimecliff 0.286 -> 0.313,
  Briarwold/Fluffin 0.298 -> 0.348, Thistlevine/Boughbeast 0.286 -> 0.352, Boughbeast/Cragjaw 0.270 -> 0.316.
- The rest: Oakenby/Monolith 0.269 -> 0.377, Pebblit/Marlbug 0.285 -> 0.367, Deepcarapace/Emberling 0.285 ->
  0.344, Titanslate/Glacierine 0.290 -> 0.323, Pyrewolf/Glacierine 0.293 -> 0.318, Acorny/Thundershrike
  0.293 -> 0.351, Mawtide/Permafrost 0.296 -> 0.323, Gneissel/Coilit 0.298 -> 0.324.
- **Pipwing** (`nudgeOutline`): the long thin feather behind the head is replaced by a broad wing beside the
  head: a short blade off the left shoulder with three notched feather tips. Beak, eyes and tail fan unchanged.
- **Chirpet** (`nudgeOutline`): the upper-left shoulder is cut away; a thin neck lifts the head; the beak is
  open wide and points at the ceiling; two stub tail feathers. Sings at the ceiling, no longer a round mass.
- **Kindlet** (`nudgeOutline`): the upper-left shoulder is cut away, two more legs are added, and a bell of
  flame with a pale lip and a clapper hangs under the jaw. Low four-legged kit with a bell.
- **Fernick** (`nudgeOutline`): the left shoulder is cut and the first frond is unrolled: a tall stalk with
  six leaflets and a tight curl at the tip, standing twice the height of the body.
- **Duskwisp** (`veDuskwisp`): the hem trails off to the right along the floor in a long wisp with a pale
  lit edge, so the hood carries a shadow tail.
- **Fluffin** (`nudgeOutline`): a tuft of three tail feathers stands up off the back and two stubby wings
  stick out at the sides.
- **Cobblet** (`nudgeOutline`): the top stone leans out to the right of the stack and a loose stone has
  tumbled off at the left, so the stack leans instead of standing as a column.
- **Rootling** (`nudgeOutline`): a root tripwire trails off to the right along the ground with a loop at the end.
- **Quarrycub** (`nudgeOutline`): one shovel paw is raised over the shoulder with the blade up.
- **Acorny** (`nudgeOutline`): a tall leader grows up off the crown with two side twigs and the stolen acorn hangs from it.
- **Emberling** (`nudgeOutline`): a plume of flame stands up off its back, orange with a dark core.
- **Glacierine** (`nudgeOutline`): a flat ice shelf juts out to the right at mid height with three icicles under it.
- **Coilit** (`nudgeOutline`): the cable coils in a full loop at the back with a gold lit band.
- **Boughbeast** (`veBoughbeast`): a tall bough rises off the trunk with a fork and two maroon fruit.
- **Monolith** (`veMonolith`): a stepped spire rises off the flat top.
- **Oakenby** (`veOakenby`): a tall leader grows up off the crown with two twigs and the stolen acorn.
- **Briarwold** (`veBriarwold`): a briar arch on the left and a taller one on the right, with thorns, and a
  briar runner with three thorns trailing right along the ground.
- **Thistlevine** (`veThistlevine`): two tall thistle stems rise off the back with blunt cream buds on top.
- **Marlbug** (`marlbugGrub`): a second silt plate stands taller than the first, like a fin.
- **Permafrost** (`vePermafrost`): one tall spire of old ice stands off the back.
- New helper in `nudgeOutline`: `rimEdge`, which puts the sprite's ink back on a cut edge. Every sprite is 18
  colours or fewer (Chirpet 12, Duskwisp 9, Boughbeast 13, Monolith 11, Oakenby 14, Briarwold 16, Thistlevine
  17, Marlbug 8, Permafrost 11; the rest 18). No name, type, stat or move changed.
- Silhouette: median alone 0.333 -> 0.343. Worst pair now Foamwright/Hollowmaw 0.300 (untouched). Pairs under
  0.30: 23 -> 0; under 0.28: 7 -> 0; under 0.27: 2 -> 0; under 0.32: 56 -> 25.
- Trade-offs, all still above 0.30: Ashling/Monolith 0.324 -> 0.301 (now the tightest changed pair),
  Breezlet/Monolith 0.373 -> 0.319, Eelip/Quarrycub 0.364 -> 0.328, Emberling/Magmafang 0.304 -> 0.321,
  Mossheart/Glacierine 0.312 -> 0.330, Sablet/Glacierine 0.311 -> 0.324.
- 1x review: 16 of 20 read cleanly. Still weak at 1x: Kindlet (the bell hangs over the body and reads as a
  pale bar), Marlbug (small and dark, the new plate is hard to see), Boughbeast (the bough is thin),
  Oakenby (the leader reads as a stick with a pale blob).
- Review sheet: `C:\Users\ErrorServer\Desktop\Wildsign art check.png`, 20 creatures at 1x in a 96 px box,
  name and note each, 4 per row, 980 x 590 px.

## [0.76.272] — Pass 30 shape pass: Pipwing redrawn as a bird, Bubblit spiky with bubbles, Coralit branching, Staticub quilled

### Changed (silhouette: `art:silhouette` alone score, before -> after)
- Pipwing group, all three worst pairs opened: Pipwing/Glacierine 0.256 -> 0.503, Bubblit/Pipwing 0.263 -> 0.459,
  Coralit/Pipwing 0.267 -> 0.462. Also Fluffin/Pipwing 0.274 -> 0.381, Pipwing/Duskwisp 0.276 -> 0.493,
  Acorny/Pipwing 0.286 -> 0.510, Mossheart/Bubblit 0.272 -> 0.346, Coralit/Fluffin 0.286 -> 0.345,
  Coralit/Cloudpup 0.294 -> 0.335.
- Staticub group, every pair opened: Cobbleknight/Staticub 0.278 -> 0.443, Staticub/Dynamo 0.280 -> 0.519,
  Loamling/Staticub 0.284 -> 0.473, Cobbleknight/Dynamo 0.293 -> 0.346, Loamling/Cobbleknight 0.297 -> 0.335.
- **Pipwing** (`nudgeOutline`): the round egg is redrawn as a bird: round head, gold beak, two big dark eyes with a
  glint, one raised white wing feather pointing up-right off the back, a fan of three tail feathers sweeping out
  to the left, two grey legs with toes, and the grey pebble held at its chest. The old `resize(0.8, 0.8)` is gone.
- **Bubblit**: six wet fur spikes stand up across its back and four ring bubbles drift off to the right, so the
  round blue ball is a spiky wet pup with bubbles.
- **Coralit**: two tall coral branches grow up off the knuckle, each forked at the top, and three pointed spurs
  carry it along the ground.
- **Staticub**: seven tall quills with gold sparks at the tips rise off its back in a wide crown.
- **Dynamo** (`veDynamo`): a winding crank sticks out of the right side with a pale knob on the end.
- **Loamling** (`veLoamling`): a runner vine trails out of the left side along the ground with two leaves.
- New shared helpers in `nudgeOutline`: `discPts`, `polyPts`, `paint`. Every sprite stays at 18 colours or fewer,
  all drawn from its own palette. No name, type, stat or move changed.
- Silhouette: median alone 0.329 -> 0.333. Worst pair now Chirpet/Kindlet 0.268 (was Pipwing/Glacierine 0.256).
  Pairs under 0.30: 37 -> 23; under 0.28: 15 -> 7; under 0.27: 5 -> 2; under 0.32: 83 -> 56.
- Still close (all untouched this pass): Chirpet/Kindlet 0.268, Oakenby/Monolith 0.269, Boughbeast/Cragjaw 0.270,
  Cobblet/Quarrycub 0.275, Duskwisp/Glacierine 0.276, Briarwold/Emberling 0.279, Fernick/Duskwisp 0.279,
  Fernick/Cloudpup 0.282, Pebblit/Marlbug 0.285, Deepcarapace/Emberling 0.285, Thistlevine/Boughbeast 0.286,
  Briarwold/Rimecliff 0.286, Rootling/Cobblet 0.287, Gulpip/Duskwisp 0.289, Titanslate/Glacierine 0.290,
  Fernick/Glacierine 0.290, Rootling/Fluffin 0.291, Pyrewolf/Glacierine 0.293, Acorny/Thundershrike 0.293,
  Mawtide/Permafrost 0.296, Gneissel/Coilit 0.298, Briarwold/Fluffin 0.298, Fluffin/Cloudpup 0.299.
- Trade-offs, all still above 0.30: Staticub/Duskwisp 0.440 -> 0.332, Staticub/Fernick 0.469 -> 0.342,
  Coralit/Cobblet 0.334 -> 0.309.
- 1x review: all six read in box at 1x. Review sheet: `C:\Users\ErrorServer\Desktop\Wildsign art check.png`,
  6 creatures at 1x in a 96 px box, name and note beside each, 4 per row, 980 x 430 px.

## [0.76.271] — Pass 29 real shape changes: Breezlet a wisp with a tail, Spriglet on root legs, three drawn plans rebuilt

### Changed (silhouette: `art:silhouette` alone score, before -> after)
- Every target pair is now clear of 0.30. The five pairs still under 0.30 at 0.76.270: Coalit/Staticub
  0.262 -> 0.349, Spriglet/Cobblet 0.274 -> 0.340, Spriglet/Breezlet 0.277 -> 0.605, Foamwright/Breezlet
  0.278 -> 0.496, Rimecliff/Rimecolossus 0.296 -> 0.363. Spriglet/Rimecolossus 0.275 -> 0.313.
- Resident-sharing pairs: Breezlet/Pipwing 0.252 -> 0.522, Breezlet/Glacierine 0.266 -> 0.454, Breezlet/Duskwisp
  0.270 -> 0.389, Breezlet/Rootling 0.264 -> 0.516, Breezlet/Hollowmaw 0.271 -> 0.471, Breezlet/Foamwright
  0.278 -> 0.496, Spriglet/Cloudpup 0.261 -> 0.366, Coalit/Mossheart 0.268 -> 0.337, Coalit/Staticub
  0.262 -> 0.349.
- Drawn-plan pairs (the copy's plan is rebuilt): Slagmaw/Capacitoad 0.256 -> 0.557, Hearthbug/Marlcarapace
  0.257 -> 0.438, Veilpup/Sablet 0.258 -> 0.672.
- `nudgeOutline` new limbs: **Breezlet** is cut to a narrow column and given a cream tail curling up to the right
  (no wing shape); **Spriglet** loses its feet, stands on two forked brown root legs and carries a brown seed pod
  with a pale slit on its back; **Coalit** gets a flame plume streaming up-right (`#dd5a2a`, `#e0b526`, `#e1d34d`);
  **Rimecliff** is lower (SCALE `[1.0, 0.82]` -> `[1.0, 0.7]`) with six pointed ice shards along its back;
  **Foamwright** gets a smooth white/pale-teal wave curl on its right flank (`#ffffff`, `#a5d3bc`).
- Drawn plans rewritten in `src/game/creatureArt.ts`: **veCapacitoad** (a sitting top-heavy toad, head in the valley
  between two tall yellow storm-balloon cheeks with forked bolts, warts, waist and four short legs),
  **veMarlcarapace** (a rectangular riverbank block on four stub legs, reeds and a brick on top, one horizontal
  seam with an eye), **sabletMask** (an upright oversized dark coat with a pale collar, bone mask, tall ears and a
  brush tail).
- 1x re-review: **Nocturne** now has five bold white bone plates on its back (arcs replaced); **Snowveil** is a
  hanging veil with an icicle hem and a few drifting white diamond flakes. **Aetherplume** was re-checked at 1x
  and reads fine (pale round bird, clear slate plume fan): no change.
- Silhouette: median alone 0.325 -> 0.329. Pairs under 0.30: 67 -> 37; under 0.28: 32 -> 15; under 0.27: 16 -> 5.
  Worst pair unchanged: Pipwing/Glacierine 0.256 (not touched this pass). No species name, type, stat or move changed.
- Still close after this pass: Pipwing/Glacierine 0.256, Bubblit/Pipwing 0.263, Coralit/Pipwing 0.267,
  Chirpet/Kindlet 0.268, Oakenby/Monolith 0.269, Boughbeast/Cragjaw 0.270, Mossheart/Bubblit 0.272 (none touched).
  Touched species still under 0.31: Briarwold/Rimecliff 0.286 (0.285 before), Foamwright/Hollowmaw 0.300 (0.265
  before, now cleared 0.30), Pipwing/Capacitoad 0.301 (new, was 0.478), Breezlet/Ashling 0.302 (was 0.396),
  Emberling/Rimecliff 0.310, Sablet/Glacierine 0.311, Spriglet/Rimecolossus 0.313.
- Review sheet: `C:\Users\ErrorServer\Desktop\Wildsign art check.png`, 10 changed creatures at 1x in box, 980 x 635.

## [0.76.270] — Twenty small silhouettes rescaled: all 48 pairs under 0.25 closed, Glacierine well clear of Rimecolossus

### Changed (silhouette: `art:silhouette` alone score, before -> after)
- No pair is under 0.25 any more: 48 such pairs at 0.76.269, 0 now. The worst pair is Pipwing/Breezlet at 0.252 (was
  Emberling/Cobblet at 0.185). Median alone 0.321 -> 0.325. Pairs under 0.28: 108 -> 32; under 0.32: 262 -> 113.
- Glacierine/Rimecolossus 0.279 -> 0.423: the cone is drawn 80 % x 96 % (62 x 86), so it is a narrow spire beside the
  90 x 90 slab, and its arm notch rows and arm-clear rows were rescaled to the smaller body.
- Emberling/Cobblet 0.185 -> 0.417: Emberling is a low wide hearth-coal (98 % x 62 %, 87 x 56); Cobblet is a tall
  three-stone stack (82 % x 92 %, 72 x 83).
- Breezlet/Staticub 0.189 -> 0.512: Breezlet is a slim tall swirl (70 % x 94 %, 63 x 85); Staticub is a small spiky
  puff (60 % x 62 %, 52 x 56).
- Rimecliff/Cobblet 0.196 -> 0.326, Breezlet/Rimecliff 0.196 -> 0.410: Rimecliff is a wide crouched iceman
  (100 % x 82 %, 90 x 74).
- Foamwright/Emberling 0.200 -> 0.618, Coalit/Rimecliff 0.202 -> 0.578, Spriglet/Staticub 0.204 -> 0.556,
  Driftling/Breezlet 0.205 -> 0.501, Spriglet/Foamwright 0.207 -> 0.381, Emberling/Rimecliff 0.209 -> 0.355,
  Spriglet/Breezlet 0.211 -> 0.277, Staticub/Rimecolossus 0.212 -> 0.648: Foamwright is a tall narrow column
  (64 % x 100 %, 58 x 90), Coalit a slim dark egg (56 % x 70 %, 50 x 63), Spriglet a round fawn (86 % x 86 %, 77 x 77),
  Driftling a small jelly (52 % x 68 %, 47 x 61).
- The other eight scaled bodies: Chillbug 88 % x 46 % (71 x 38, flat beetle), Ashling 52 % x 90 % (47 x 81),
  Charco 64 % x 58 % (50 x 52), Fernick 64 % x 92 % (58 x 83), Mossip 50 % x 46 % (45 x 41), Bubblit 70 % x 78 %
  (61 x 68), Frostcub 100 % x 72 % (90 x 65), Coralit 80 % x 78 % (72 x 70), Acorny 72 % x 74 % (64 x 67),
  Joulet 60 % x 54 % (54 x 49).
- `nudgeOutline` gains `resize(kx, ky)` (nearest-neighbour about the bottom centre, same ground line; replaces
  `shrink(k)`) and a `SCALE` table of 20 species applied before the existing Glacierine, Fluffin, Pipwing and
  Cloudpup blocks. Colours, faces, ink, names, types, stats and moves are unchanged; every pixel is the old pixel,
  placed at a new scale.
- Still close after this pass: Pipwing/Breezlet 0.252, Pipwing/Glacierine 0.256, Spriglet/Cloudpup 0.261,
  Coalit/Staticub 0.262, Bubblit/Pipwing 0.263, Rootling/Breezlet 0.264, Foamwright/Hollowmaw 0.265,
  Breezlet/Glacierine 0.266, Coralit/Pipwing 0.267, Mossheart/Coalit 0.268. Untouched drawn-plan pairs at the same
  level: Slagmaw/Capacitoad 0.256, Hearthbug/Marlcarapace 0.257, Veilpup/Sablet 0.258. Five of the 48 target pairs
  sit under 0.30: Coalit/Staticub 0.262, Spriglet/Cobblet 0.274, Spriglet/Breezlet 0.277, Foamwright/Breezlet 0.278,
  Rimecliff/Rimecolossus 0.296.

### Fixed (docs)
- `HANDOFF.md` was stale since v0.76.80; rewritten for 0.76.270, with the weak-at-1x list corrected (Dynamo and
  Glacierine are done) and the current close-pair list.

## [0.76.269] — Six silhouette collisions closed, two keepers on their own plans, Dynamo's drum and Glacierine's notch read at 1x

### Changed (silhouette: `art:silhouette` alone score, before -> after)
- Bubblit/Pipwing 0.165 -> 0.297: Pipwing is drawn 80 % around its ground line, a tinybird under the big seal.
- Frothfin/Monolith 0.171 -> 0.668: Frothfin's plan is redrawn as the field note's "span across": a long low pup on
  four short legs, head carried forward, a flat tail flipper behind, ice tufts under the belly and along the back.
  It was an upright otter that collided with the standing slab.
- Glacierine/Rimecolossus 0.178 -> 0.279: the cone loses its side arms to a straight lower body, and the upper right
  slope takes a 17 px deep notch over 24 rows, so it reads at 1x.
- Spriglet/Fluffin 0.180 -> 0.439 and Fluffin/Breezlet 0.164 -> 0.366: Fluffin's body is drawn 78 % and gets a raised
  wing, a low tail fan and a three-spike crest, filled in the body colour with an ink rim rather than ink scratches.
  These are body-level changes on the pre-drawn picture: no new picture file.
- Fernick/Cloudpup 0.175 -> 0.341: Cloudpup is drawn 82 % on the same ground line.
- `art:audit` worst pair is now Emberling/Cobblet at 0.185 (was Fluffin/Breezlet at 0.164); median alone stays 0.321.
- The shrunk sprites (Pipwing, Cloudpup, Fluffin) keep their palette and their face; only scale and outline change.

### Added (KI-012)
- Sunder: its own plan (`veSunder`), a squat faceted stone slab-beast on four columns, an iron hoist ring with a real
  hole on its back, an anchor-fluke tail, moss pads and half-lidded eyes.
- Wander: its own plan (`veWander`), a tall wind heron with swept-up V wings, a crest plume, two ribbon streamers and
  two wind-ring arcs at the hips.
- With those two, no species reaches the generic `DRAW[arch]` fallback in the current art mode (it stays for `old`).

### Fixed (weak at 1x)
- Dynamo: the drum now has a pale flat head wider than the shell, straight sides with seams and hoops, a dark bottom
  rim on the ground, one bold coil bolt and a face on the drum skin.
- Glacierine: the notch (above) is the shoulder cut that only read at 4x in 0.76.213.

### Note
- No species name, type, stat or move changed. No picture file added or edited.

## [0.76.268] — The last seven species and the rare hunt: field guide complete at 151 of 151

### Added
- `hunt`: a dedicated rare hunt next to `guide`, `keepers` and `evolve`. `HUNT_TARGETS=zone=Sp1,Sp2;zone2=Sp3` walks one
  zone for as long as its wanted species are open (fight cap `HUNT_FIGHTS`, time cap `HUNT_MINUTES`, throw cap `HUNT_THROWS`),
  throws only at the wanted species, leaves every other fight with Run, refills the bag from the counter mid-hunt, rests the
  party when someone is down or low, and restarts the walk on a patch tile when it stalls. It prints per wanted species: zone,
  fights seen, meetings, throw attempts, caught yes/no. A zone ends early only when every wanted species is caught.
- `totalThrows`: the run's throw counter, so the hunt reports throw attempts per species.

### Fixed (hand-play driver)
- `throwDevice` waits for the bag list, makes sure the `Devices` tab carries the `on` class before it clicks a row (the missed
  throws in pass 25 clicked the first row of the Healing list, a potion, so the bag never lost a device), and every click has its
  own short timeout. `catchHere` retries the row click up to three times per turn and proves the throw by the bag counter.
  In this pass 0 throws missed (59 throws, 0 retries), so the old miss did not reproduce; the wait, the tab check, the retry and
  the proof are in place and the counter note prints when a retry is needed.
- A leftover battle result card from a catch is closed before the next zone is entered.

### Results on the kept save (`.perf-new`): 144 of 151 before, 151 of 151 after
- `hunt` smoke run (`foundry_yard`, 12 fights): Obsidrake at fight 3 after 1 meeting and 9 throws — 144 -> 145.
- `hunt` fight 1 (`foundry_yard`): Dynamo, Voltmane, Nightwarden — 145 -> 148. Meetings: Nightwarden at fight 17 (9 throws),
  Voltmane at fight 34 (2 throws), Dynamo at fight 59 (13 throws); 59 fights, 324 landings, 1 walk restart.
- `hunt` fight 2 (`ashgate`): Nocturne, Permafrost — 148 -> 150. Nocturne at fight 63 (11 throws), Permafrost at fight 115
  (11 throws); 115 fights, 909 landings.
- `hunt` fight 3 (`millrace_path`): Krakenet at fight 18 (4 throws); 18 fights, 88 landings. `highfen` was not needed (already
  held). Guide 151 paid the last survey milestone.
- No table weight, level band or authored value was changed. No game bug was found: no species was blocked, every meeting was
  caught, and the save recorded each one.

## [0.76.267] — The evolve walk and the last wild slots: field guide from 78 to 144 of 151

### Added
- `evolve`: a hand-play target next to `guide` and `keepers`. For every evolution-only species the save does not hold it takes
  the lowest held (or catchable) stage of the line, raises it to the foundry yard's story level 40 through the game's own path
  (`setHandPlayLevel` → `learnToLevel`), wins one wild fight so the game's own `endBattle` → `checkMoveLearning` →
  `checkEvolution` chain runs, advances the "X is evolving!" dialog with the game's own `advanceDialog`, and prints
  base → evolved, level and whether `s.caught` holds the species id. It stops cleanly on a lost fight and writes where.
- `GUIDE_THROWS` (default 8) sets the guide sweep's throw cap; this pass ran it at 16.

### Fixed (hand-play driver)
- A low wild is not struck at all: a 77 HP Emberling died to the weakest hold-back hit, so a wild under 100 max HP is now
  thrown at while it stands.
- A throw is proved by the bag counter going down, and the battle phase is written down when a throw does not take.
- A fight no longer hangs on a disabled move card: when the best attack is spent, the strongest card with PP is pressed, and
  when every move is spent the game's own Struggle button is pressed.

### Results on the kept save
- `evolve` took all 55 evolution-only species from 3 to 55 held: every run printed each species it evolved with its level and
  `save holds id: true`; the last run ended `still missing evolution-only 0` and `guide 144 of 151`.
- The wild wanted-lists at `GUIDE_THROWS=16` (up to two passes per zone) went from 78 to 144 of 151: new catches included
  Petalpuff, Finlet, Bubblit, Puddlet, Emberling, Hearthbug, Grimlet, Veilpup, Shadeling, Sootclaw, Cloudpup, Dimmoth and
  Umbrawraith, and the evolution chains recorded Cinderpup and Pyrewolf on the way.
- Still missing, 7 wild-table species, every one a weight-2 slot: Krakenet (millrace_path), Dynamo, Obsidrake, Voltmane and
  Nightwarden (foundry_yard), Nocturne and Permafrost (ashgate).

## [0.76.266] — The field guide at 78 of 151: wanted-species sweeps, the two keeper fights, and a true guide count

### Added
- `guide` takes a wanted-species list: `GUIDE_TARGETS=zone=Sp1,Sp2;zone2=Sp3` with `GUIDE_PASSES=N`. A zone repeats its passes
  until its wanted species are settled (newly caught, or met and already in the save) or the attempt cap is hit, and prints per
  zone: passes, landings, fights, species met, new caught, and the wanted species that never showed. `GUIDE_WANT` sets landings.
- `keepers`: a new hand-play target that catches the two stationary keeper species through the game's own catch: Batticlaw in
  the Bell Vault and Frostjaw in the Drowned Shift. It stands on the spot, talks, throws, and reads the save's caught list for
  the species id as the proof. Both were caught in a real throw: the save holds species 113 and 130.
- Five rich zones swept again for their missing species (18 passes, 1620 landings, 274 fights): 25 new catches (foundry_yard 2,
  millrace_path 6, ashgate 6, cairn_hollow 6, slagmoor_road 5). One kept save went from 51 to 78 of 151.

### Fixed
- `guide-all` counted the save's whole caught list, legendaries included, so the aim line read 82 where the game's own
  `guideCaughtCount()` shows 78. The read now uses the game's own count. The same fix corrects the earlier passes: the guide
  stood at 51 after 0.76.265, not 55 (Hush, Sunder, Wander and Wildsign are outside the 151).

## [0.76.265] — The field guide's catchability list, and every wild zone swept

### Added
- `scripts/catch-list.ts`: for every species in the 151, where a player can get it — the wild zones and weights, a starter, a
  stationary keeper fight, or evolution only. It prints the list and the ceiling: 94 species sit in a wild table, 2 more are
  stationary keeper fights (Batticlaw in the Bell Vault, Frostjaw), and 55 are evolution only. Read-only.

### Changed
- The `guide` sweep walked all 13 zones with wild encounters (the 5 from the last pass plus moor_side_road, far_moor_gate,
  far_moor_ridge, bellwether, saltmarch, coppervale, highfen, thornhollow) and then the richest zones again. One kept save
  went from 32 to 55 of 151 with a per-zone table for every pass. No wild-table weight, species level, aim, trainer team or
  type chart was touched.

## [0.76.264] — The catch sweep, a second try for the hunt, and a patient rematch read

### Added
- `guide`: a new hand-play target that walks a zone's grass and throws at every species the save does not hold. It restocks at
  the counter before each sweep, prints per zone the landings, the fights, every species met, which were new, which were caught and
  the pack used, and counts a species only when the save says caught. One pass over millrace_path, slagmoor_road, cairn_hollow,
  ashgate and foundry_yard took the guide from 14 to 32 of 151. `GUIDE_ZONES` and `GUIDE_WANT` pick the zones and the landing
  count for a shorter pass.

### Fixed
- `perf:budget`: an old chain that finds nothing now gets one more try from a fresh patch order inside the gate walk itself.
  No cap was raised and no walk was shortened.
- `rematch-one`: the result read is patient for longer and, if the fight's card is gone before the read lands, the save's own
  ladder is the last word. It no longer reports `result none` on a save already at tier 5.

## [0.76.263] — The long road, the last trainers, and a Tide partner for Merrit

### Changed
- `trainers-all` now reaches every trainer on the road: 55 of 55 beaten (the aim asks 54). Three trainers were missing a route and
  one was a chain fault; no trainer is left unreachable.
- `long-road` now walks the long road: 10 of 10 wild wins after the credits. It used to ask `slagmoor` for grass, and slagmoor has
  no wild encounters at all, so it scored zero on every run.
- The walk's party carries a Tide partner at Ashgate, the way a player can. `millrace_path` grass holds Finlet, Bubblit, Crabble
  and Eelip, and the type ring makes Tide strong against Ember. The walk's two partners are Verdant and Gale, both x0.5 on Fire,
  so Merrit's Charhide was a wall the walk made for itself. The route now beats Merrit.

### Fixed
- A giver or helper who is also a trainer can be met once their chain is done: the chain's closing lines come first and the fight
  follows. Merrit, Tam, Orla and Hollis were never fightable before — a finished chain gave its after-lines and stopped there, and
  an unfinished one gave its step words and stopped there.
- The postgame walk visits `far_moor_gate` and `far_moor_ridge`. The ridge's key sits on the same line as the gate's closing brace
  (`},  far_moor_ridge: {`), so a plain list of zone keys missed it, and Ivy (ridge_watcher) and Brack (ridge_sentry) were never
  challenged.

## [0.76.262] — The rematch numbers, taken at the level a player holds

### Changed
- The postgame aim target now puts the party at the Keep's level before it measures anything:
  `setHandPlayLevel('vesper_keep', true)` runs the game's own `learnToLevel` and sets HP from `statsOf`, so a level-100 partner
  holds 302 max HP (260 and 256 for the two smaller partners) and its four moves. The kept save's party was level 10 with 39 max
  HP, which is why a tier-1 rematch always lost. Nothing is written into the save by hand, and the roster is printed, not assumed.

### Fixed
- A giver whose chain is finished speaks his after-lines again. A chain claimed but not finished still offers the giver's fight;
  a finished one does not, so a giver the player never fought no longer challenges him and swallows the closing words. This was
  the one open check in `npm test` (`quest8`) and it stood on `main` before this branch.
- A rematch in a low area met the party at that area's story level (level 10 against a level-37 team), because the walk to the
  trainer sets the party for the area. A rematch is a postgame fight, so the party goes back to the Keep's level after the walk.
- A won rematch reported `result none`: the win is set a moment after the last hit, so the result was read too early. The read
  now waits for the game and clears any dialog on the way.

## [0.76.261] — The road to the last six trainers, and a fight they could not give

### Changed
- Both hunts are steady now, not lucky. `HUNT_PLAN` sets the cap from the odds of the yard's own table: Charhide is 14 of 60 a
  fight (23.3%), so 24 fights cover 99.8%; Cinderpup is 4 of 60 (6.7%), so 60 fights cover 98.4%. A hunt that comes up empty at
  its cap is retried once from a fresh patch order and says so. A catch step is no longer tried three more times by its chain,
  which had turned an eight-minute hunt into twenty-five. Restock happens only when the bag is actually low.

### Fixed
- A wild fight the sweep does not want costs a third of a second instead of five: the run is still the game's own flee, but the
  escape line clears with one Space and the walk watches for the battle to close. `mold` went from 90 fights a run to 50 in two
  minutes, and three runs in a row found the pup in 120.0, 123.9 and 48.3 seconds.
- A sweep that stops delivering landings (a corner it cannot leave) starts again on the patch instead of spending the hunt's
  minutes there. `ten` was false once at 306.6 s for that reason and is true at 56.0 s now.
- The two hunts are sized by the yard's real table: 98 of weight, with Cinderpup 4 in it and a fight on 16 landings in a
  hundred. `mold` now walks 360 landings a patch and stops at 130 fights or eight minutes, and `ten` at 120 landings and 24.
- A sweep step reads the page once and rests every 48 landings, so a hunt spends its minutes on landings, not on reads.
- A drink that was spent is no longer called a failure when the foe strikes first or the partner faints: the bag proves the
  drink, and the HP is read from the partner and `statsOf`.
- A drink in a fight was read from the screen's `.hp-numbers` label, which shows `?` after a use, so every drink looked like it
  failed. The HP, the bag and the partner's PP are read from the game's own state.

### Added
- An `aims` target (the same run as `postgame`, under a plainer name): it opens whatever save `PLAY_PROFILE` points at from the
  title's own Continue button and runs only the six aim checks. No story phase, no chapter walk, no new game.
- A `route` target: six trainers the earlier chains could not reach are walked to and beaten — Tam, Orla and Hollis on the
  millrace path, Merrit on the Ashgate, the far moor walker at the gate, and Ivy on the ridge. The far-moor gate and the ridge
  had no step at all before this.
- A rematch is met with drinks in hand, from the game's own item path, and is not started with two partners at 0 HP.
- A lost trainer bout in the every-trainer aim is rested and asked again once, instead of ending the whole aim at that name.
- The kept save opens again: the title's Continue button is clicked where it lives, because a click through the page and every
  key press are caught by the title's own overlay, and the old guard matched NEW GAME in capitals and started a new game over it.
- The route rules a player uses: drinks bought before a stretch (`stockDrinks`), the party healed before a bout, a lost bout
  rested and asked again once, and no fight started with two partners at 0 HP. The fight already picks the move the game's own
  chart calls strong.

### Fixed
- A trainer who also gives or helps a side chain could never be fought. `talkTo` sent every talk to the chain, and after the
  chain was claimed it only repeated the after lines, so Tam, Orla, Hollis and Merrit had a battle no player could reach. Once
  the chain is claimed the talk is their fight; before that it is still the chain, so the chain's words cannot be skipped.

## [0.76.260] — The postgame target, and a save that outlives the run

### Added
- A `postgame` target built from the journal's own stage-five aims in their order (`trainers-all`, `guide-all`, `long-road`,
  `level-100`, `rematch-one`, `rematch-five`). It opens the finished save, **refuses unless all eight sigils are in it and
  every story aim is true**, then proves each aim by hand: every trainer walked to and beaten, a timed guide pass, ten wild wins
  after the credits, the partner's level read from the save, and a rematch ladder talked into five tiers.
- `PLAY_PROFILE`: with it set, the browser keeps its profile in that folder, so the save outlives the run.
- `poststory`: the story walk and the postgame in one session.
- `Game.trainersBeaten()`: the journal's own count.

### Fixed
- A wild battle with no devices left was a trap in the making: pressing a spent bag row did nothing at all, so the fight stood
  still with no answer and no turn taken. The bag now says **"The bag holds no <item>."** and hands the turn back, and a player
  with nothing left to throw **always gets away**. Two engine checks hold it: no devices, wild battle, a spent throw, a run, and
  the battle ends.
- A rematch now starts from the party's own real level, the way a normal trainer fight does, with the tier's three levels on top.
  It used to add the tier to the trainer's own team alone, so a L100 party met a **L22** foe at tier 5. A tier still adds no rule
  of its own. Checks: a tier-5 rematch with a L100 party meets a foe above L100, and tier 1 starts three levels over the party.
- A patch is swept for eighty landings, and the fallback warp onto a patch's own tile passes its argument correctly.
- A move-learn offer is the one panel the game will not close on its own: it waits for a choice. The walk now takes the first
  offer, which is the one the hand-play party takes on its own level set. This is what left the foundry yard at two landings and
  the mold chain at sixteen minutes.
- A catch now restocks to its own target instead of stopping at four devices — the yard's Charhide took more throws than that —
  changes partner once when a resisted move leaves the foe at full, and heals only a partner under half after a fight it is not
  hunting. The `ten` chain proves it: Charhide caught, the salter's knot in the bag, 117 s.
- A rare Cinderpup leaves a patch after twelve fights without it and moves to the next patch, so `mold` ends in 347 s.
- An open fight leaves the page in `battle`, where the arrow keys do nothing, so a sweep now leaves an open fight before it
  steps; the fight's own over screen is closed with presses before the walk reads anything.
- The Charhide catch walks the foundry yard, so the walk now goes back to the ridge before it talks to the salter. His words
  read again, and a move-learn offer on the walk is taken and the talk repeated.
- The hand-over clears an open wild fight and any panel before it reads the talk, and tries eight times instead of four.
- A rare Cinderpup walks one patch of eighty landings, not two, so the mold chain stays under six minutes.
- The catch reads what the zone asks for its party (`setHandPlayLevel`), so the yard's Charhide meets a party of its own band
  instead of one that reads 101 against every throw. `ten` proves it: wild Charhide at 72 landings, caught, step set true, 152 s.
- The walk closes the panel after a warp with the game's own `advanceDialog`, both before a sweep and again whenever a panel
  opens mid-sweep, so the sweep never walks into a dead page. Healing falls to every sixteen landings and a catch step stops at
  five minutes, which keeps a chain under six minutes instead of sixteen.
- The walk now clears a panel left open after a warp before it steps. A dialog eats every arrow key, which is what gave the
  foundry yard zero landings; the walk proves the player is free (`screen`, `menu`, `dialog`, `battle`) and steps only then. The
  Charhide chain goes to the foundry yard, which lists Charhide at weight 14, and a patch is swept for eighty landings.
- The sweep now counts real landings: every press is read back with `pos()`, a blocked press is never counted, a step that
  leaves the patch comes straight back so its return is a landing, and each patch is swept for twenty-four landings instead of a
  fixed eight passes. A patch that cannot be entered at all is stepped from its own tiles, and restocking runs before each patch.
- The walk's map was wrong: it hunted a Charhide on the far moor ridge, which has none. The wild table puts Charhide at the
  far moor gate (L9-11, weight 10), so that is where it looks now. Restocking also runs before every patch of a sweep, not only
  before the chain, and a sweep covers twelve passes so a weight-4 creature gets its chances.
- The walk now restocks the way a player does: with fewer than four devices left it walks to a counter, buys orbs and comes
  back, and only walks away from a fight when no shop will sell. Notes say which case happened.
- The hand-play walk read an empty bag as nothing to lose: it threw at a wild foe 13 times and stood there. It now reads
  `devicesLeft()` in the catch step and at a stalled weaken, says `left the fight: the bag held no devices`, walks away and
  carries on with the chain.
- `trainers-all` read `beat_` keys against **36**; the journal asks for **every** trainer and the campaign holds **54**. The aim
  now reads the journal's count against 54.
- With a kept profile the story and postgame targets no longer go through the new-game screen, which has no name field when a
  save is present; a run that starts from a new game still does.
- The dev server no longer watches `.perf-*` folders. Chromium locks the profile's storage files, the watcher died with EBUSY and
  took the server with it, so a page opened on a kept profile never loaded the app. The app itself was never at fault: on the
  same profile it shows CONTINUE, loads the save and plays.

### Findings
- **No save existed on disk before this pass.** The driver's browser was throwaway and the game saves in the browser, so every
  run's save died with it. The Playwright profiles under `%TEMP%` hold 8 kB of storage with no save data.
- The two numbers side by side: **155 species exist and the guide's own total is 151** (four keepers sit outside), so
  `guide-all` asks for 151 of 151. **54 trainers exist and the journal asks for 54.**

### Tested
- `npm run test:smoke`: 914 checks, all passing.
- A long `poststory` run with `PLAY_PROFILE` played the story to Bellwether and stopped there on a lost warden fight; the save
  survived, which is the point of the profile.
## [0.76.259] — A Volt partner before the gate, a run that stops on a loss, and a story that ends at the Keep

### Added
- `Zaplet` (Volt) in the Ashgate road's grass: `{ species: 'Zaplet', min: 12, max: 14, weight: 8 }`, the same shape as the
  Crabble. Volt is strong against Gale and Frost on the chart, so it lands **x2** on Serle's and Iris's Gale teams, where the
  story party's Verdant moves land x0.5. Aim `gale-partner`, read by a new `voltCaught()` counter, sits **before `serle`**: the
  plan catches the partner on the road with the hold-back turn, then boxes the weakest partner for it, and walks up to the gate.
- `catchChanceFor(deviceId)`: a read-only call to the engine's own `catchChance`, so every throw logs the foe's HP and max, the
  partner in front, the device and its match, the chance the game computes, the roll and the outcome. No rate changed.

### Fixed
- A story fight that is lost **ends the run at that aim** with the party, the sigils and the result; Serle carries an aim too. No
  inner check returns false and lets the walk carry on.
- A goal that reads a save flag counts only if **this run** earned it, so a save from an earlier run cannot pass a goal.
- The final check names **every** open aim in one line with a count, and the five stage-five aims are counted apart from the
  story aims: they stay in the journal for the postgame.
- The keeper catch: a no-power move no longer scores as an attack (the level-set move list brought one in), a weaken turn that
  lowers no HP hands over to the throws, and the throw loop says the foe was felled instead of throwing into a battle that ended.

### Tested
- `npm run test:smoke`: 914 checks, all passing.
- Whole `story` run from a new game: **`story=true`, 29 story aims true and 0 open**, with the five postgame aims named apart and
  still open. `serle opens: ours L33, foe L28 72 HP` — the level is set once, by `storyAt` -> `storyLevelFor` (ashgate 32).

## [0.76.258] — A Tide partner on the Ashgate road, and a fight that holds its hand

### Added
- `Crabble` (Tide/Stone) in the Ashgate road's grass: `{ species: 'Crabble', min: 12, max: 14, weight: 8 }`. A Tide move lands
  x4 on the Ember/Stone pair at the Foundry, which no story party move touched before. No other spawn, weight, band or
  creature changed, and no grass was added.
- Story aim `tide-partner` ("Catch a Tide partner on the Ashgate road") reading a new `tideCaught()` counter at `atLeast: 1`,
  so the load-time aim rule holds. The story step catches it in the grass the player already walks.
- A keeper catch that walks back to the counter: each visit buys a fuller bag, rests, talks and throws, with the bag and
  purse written down, up to three visits, and every throw recorded (foe HP, bag, line) so a keeper that will not stay in the
  bag is measured rather than guessed at.

### Changed
- The fight holds its hand on a weak wild: it picks the weakest damaging move (`hold`), and when the last hit would leave the
  foe under a third it stops attacking and lets the devices do the work, so a catch is never felled by a move. A wild far
  below the party is not struck at all.
- A catch that lands with a full party comes up from the box through the party's own menu swap, so it can fight.
- The fight takes no swap while a catch is wearing a keeper down, and a tuned device counts as headway in the mid-catch guard.
- `storyAt` clears an evolution cutscene with Space, so a talk is never blocked by it.
- Each attack writes its move, its type match and the damage into the run log.

### Tested
- `story` passed end to end: `hand play story: story=true`. `caught Wild Hush`, `caught Wild Sunder`, `caught Wild Wander`,
  `goal keepers: done`, the Crabble caught (`tide partner try 1: swept; Tide caught 1`) and brought into the party, then
  `coyle: beat_coyle true` with `swap to partner 5 (x1 -> x2)` and `goal foundry: done`.

## [0.76.257] — The Gale net at Seppa's counter, and a keeper the whole party cannot touch

### Added
- `bestDeviceForFoe()` on the store: the device in the bag that the engine's own multiplier tunes for the foe in front. It
  skips a device with no price, so the one-off Warden Seal is never spent on a keeper a net can take.

### Changed
- Seppa's shelf on the moor now holds `gale_net`. `Wander` is Gale and every damaging move in the story party lands x0.5 on
  it, so no weakening could make the catch work; the net triples the catch chance on that type.
- The guarded catch reads the tuned device, throws the bag row for that device by name, and treats a tuned device as
  headway on a x0.5 foe. Each keeper is stocked with its own nets, because Sunder is Stone and spends them.
- `stockDevices` buys the shortfall of a tuned device even when the orb count is already at target.

### Tested
- `story` played from the start and caught all three keepers: `keeper_hush` with a tuned device, `keeper_sunder`, and
  `keeper_wander` — `Wander: Gale Net is tuned for Wild Wander (x3.0 catch)` then `caught Wild Wander`.
- The run then reached `foundry_yard` at party level 40 and fought `coyle`. It lost. `coyle` seals the bag for the fight
  (`Your bag is sealed for this fight.`), so no partner can drink: the party of 126/126/126/126/98/94 lost to Coyle's
  Slagmaw (93), Charhide (70) and Charhide (104) over more than fifty rounds with five partners down. No balance changed.

## [0.76.256] — The driver picks by type, leads strong, stocks devices, and a catch can stop

### Added
- `moveEffectiveness(moveId, foeSpeciesId)` on the store reads the game's one type chart, so the hand play can pick a move
  by type instead of by power alone.
- `stockDevices` in the hand play: it stands at Seppa's counter on the moor and buys field orbs through the game's own `buy`
  until it holds a set number, and writes down the bag and the purse before and after.
- `catchGuarded` in the hand play: it reads the chart first and refuses a catch on a foe our best move only scratches, stops
  after eight throws, never throws with fewer than two devices left on a foe that is still at most of its health, and
  records a named stop that fails the run.

### Changed
- The fight picks the best move by type first, power second, and never takes a move the game reports as ineffective while a
  neutral or better move is on the list.
- A rested party is put in order, strongest in front: highest HP, then highest level. A partner under a third of its health
  is swapped for a healthier one.
- Both stage-two keeper catches go through the guarded catch and stop loudly, and the bag is logged at each stop.

### Tested
- `story` stocked the bag (`9 -> 10` at `shop_seppa`, money 1300 -> 1240), caught `Hush` in two devices with our best move
  at x2, caught `Sunder` in five devices with our best move at x1, and stopped loudly at `Wander` with five devices in hand:
  `our best move lands x0.5 on Wild Wander, so a device cannot make headway`.
- Goals reached in that run: `first-catch hatchling partner juno sigil-hollow full-team warden keeper reach-slagmoor
  reach-cairn moor-battles`. The Foundry was not reached, so `coyle` is not settled.

## [0.76.255] — The potion lands, and the Foundry fight is measured

### Fixed
- `drinkPotion` read a maximum HP from the creature, which has none, so it never drank. It now reads the battle view's own
  HP line (`.hp-numbers`), drinks when the partner in front is under a third of it, before the attack is picked, and logs
  the line the game writes. A drink that does not raise the HP fails the run.
- Keepers are taken by a rested party.

### Tested
- `story` drank and won: `drank Salve: hp 8 -> 20 of 45 | "You used one Salve!"`, and the `ridge_warden` fight ended
  `result win`.

### Known
- The run did not reach the Foundry Warden this time: the `Sunder` catch stalled, throwing at a foe our moves barely
  scratch. Driver. Next.
- Fight numbers for `coyle` are in `docs/releases/0.76.255.md`: the party deals about four points a round to a 93 HP lead.

## [0.76.254] — Stage two plays to the Foundry Warden

### Added
- The story spec now throws at load when an aim has no requirement, or a counter aim has no `atLeast`. The old keeper aim
  compared a counter against `undefined` and read false for a catch that had happened; that shape can no longer load.
- Stage two is walked by hand: `serle` at the Ashgate, five trainer battles, the other two keepers (`Sunder`, `Wander`),
  the Cairn fusion, and the Foundry Warden `coyle`.

### Fixed
- Every aim check in the story spec is strict. `warden` gained its missing `atLeast: 1` (the new check refused to load it).
- A trainer fight starts with a rested party, and the fight loop tries a potion every third turn.

### Tested
- `story` completes `serle`, `moor-battles`, `keepers` (three of three) and `wildsign` (the Cairn fusion) in one run, and
  stops at `foundry`: the party loses the `coyle` fight with four partners still standing.

## [0.76.253] — The keeper counts, and chapter one plays to its end

### Fixed
- The story's keeper aim had no threshold, so `keepersCaught() >= undefined` was always false and the aim never lit up,
  although the catch had happened. The spec now carries `atLeast: 1`. The game was right: the save held `caught: 153`
  and `keepersCaught()` returned 1.
- The story now walks stage two's first two aims (the moor road and the Cairn) so a run says where chapter one ends.

### Tested
- `story` plays chapter one to its end by hand: partner, first catch, a team of six, a Warden, the hatchling, Juno, the
  Hollow sigil, and a keeper. Then it climbs the Slagmoor road and reads the Cairn.

## [0.76.252] — The story fills a team and the journal tells the truth

### Fixed
- The story filled a team with its own square walk, which pressed keys into walls, so no step was taken and no wild
  showed itself. It now uses the one sweep the chains use, with a `party-full` stop condition, so there is a single walk
  over a patch to keep right.
- The journal showed `sigil-hollow` before `juno`, showed `keeper` in stage one although the keeper stands on a stage-two
  road, and showed `hatchling` after `partner`, although the hatch can only be found before a partner is chosen. The aims
  now follow the order the game allows. No goal's requirement, zone, chapter count or reward changed.
- The Warden talk is made three times if the first lands on nothing, so a page that is still settling cannot lose the
  fight.

### Tested
- Act pass pins the journal order against the real dependencies: every aim is shown after the aim it waits on, stage one
  shows no aim that needs the moor, and the Hollow sigil follows Juno. It fails on the old order.

### Known
- BL-117: `alder_hollow` has no tall grass, although the journal shows `first-catch` under "Stage one — Alder Hollow".

## [0.76.251] — The story target names its own faults

### Fixed
- The story caught wilds in `alder_hollow`, which has no tall grass. It now counts each zone's grass tiles, says what it
  found, and catches at the millrace.
- The story fought the Warden at the millrace post, which is a road sign with no trainer. The first real Warden is
  `ridge_warden` on `far_moor_ridge`, and that fight now completes the goal.
- `catchHere` called a catch a failure when the throw worked but the last log line was an item line. It now reads the
  save's caught list and the battle's own result, so the keeper catch counts.

### Added
- The journal fault, written down for a later pass: the order shown is not the order a player can play.

## [0.76.249] — The hand play leaves the gate on its own

### Fixed
- `play-hand` wrote the play record and printed the result only after `browser.close()`. On a long run (eleven chains,
  about 380 s) the close did not resolve, so the gate waited for ever on a play that had finished, and `.perf-hand` had
  no record. The record and the result are now written first, and the close has a ten second grace before the process
  exits with its own code.

## [0.76.248] — The hand play walks each chain at its own level

### Added
- The hand-play hook now carries a level per chain. `handPlayLevelFor(zoneId)` keeps 17 for every chain except the mold
  chain, which walks `foundry_yard` at 35: the yard is a level-40 area, so its wilds sit in the 35-37 band.
- `setHandPlayLevel(zoneId)` sets the party's level for the zone before a chain and is gated by the same
  `?handplay=1` + dev check as the party itself.

### Changed
- A downed partner is replaced by the strongest one still standing, not the first on the list, so a level-35 partner is
  never benched for a level-12 catch.
- `play-hand all` plays all eleven chains in one run: nine, ten, eleven, kettle, ledger, pebble, cairn, mold, gate,
  count, peat.

### Tested
- Act pass pins the per-chain level: the mold chain must sit in the yard's band (35-37), every other chain must stay at
  17, and a party at the mold level must bring a level-37 Cinderpup into the catch band in a handful of rounds. The four
  hook tests still prove the hook is off in a normal build.

## [0.76.247] — The yard's Cinderpup is not the wall; the yard's level is

### Measured, not changed
- The fight was checked before any data was touched. The yard's wild band comes from the area's own level in
  `src/game/campaign.ts` (`foundry_yard: 40`), so `wildLevel('foundry_yard', 15, 17)` rolls 36 or 37, and a Cinderpup at
  37 carries 98 HP. A level-17 party's best hit on it takes one or two points, which is the wall the hand play hit.
- A Cinderpup's types are Ember and Gloom. Verdant and Gale both hit it at half strength, so the level gap is not the only
  drag, but the gap is the wall: at the yard's own authored level of 15-17 the same party takes it from 48 HP to the catch
  band in about eight rounds.
- Lowering the yard's Cinderpup alone would leave it at 37 with 98 HP. Lowering the yard's level would move every wild
  creature in the area and break the smoke rule that pins the wild band two to five levels under the local boss. Neither
  was done.

### Known
- The prentice's mold stays out of `all`. BL-115 now carries the numbers and the two honest choices: bring the hand play
  into the yard at the level the yard expects, or leave the chain to a player who gets there at that level.

## [0.76.246] — The weaken hits hard while the foe is far away

### Changed
- A weaken uses the strongest move while the foe is well above the catch band, and the lightest damaging move near it, so
  a healthy creature comes down to a throwable HP inside the sweep instead of one point a round.

### Tried and put back
- The hand-play party was raised from level 17 to 24 for the mold step. A wild Cinderpup in the yard takes a few points
  from a hit at either level, so the raise changed nothing and the party is back at 17. No real player's game is touched:
  the hook is still off without `?handplay=1`, and its four tests stay green.

### Known
- The prentice's mold is still out. See BL-115: a Cinderpup holds 98 HP and the hand-play party's hits take a few points
  a round, so the catch does not fit the gate. That is a fight the tool cannot win, not a field the tool can change.

## [0.76.245] — The move is pressed on its card, and the log says what the press did

### Fixed
- A weaken pressed a digit key to pick its move, and the press could be swallowed: the fight took no turn and the foe
  kept full HP (`weakened Wild Cinderpup to 95/95`, four turns of `95 -> 95`). The move is now pressed on its own card,
  read first for its name, its PP and whether it is spent or disabled.
- A light weaken now picks only moves that deal damage. A status move has 0 power and left the foe untouched.
- Every weaken round is logged with the move, the foe's HP before and after, so a dead press shows up at once.

### Changed
- A catch makes twenty throw attempts instead of eight: a throw at full HP is cheap and the chance grows as the foe weakens.

### Known
- The prentice's mold is still out of `all`. The damage now lands, but the party's hits on a Cinderpup are one or two
  points, so it stays near full HP and the throws do not take it inside the gate's time. BL-115 carries it.

## [0.76.244] — Run on the first turn, and a turn that waits for its choice

### Changed
- A wild fight the sweep does not need is left on its first turn. A downed partner is sent back to the bench and Run is
  tried again, so no patch wipes the party any more. Only the target's fight is fought.
- Every catch and every weaken waits for the fight to take a choice (`turnReady`), and the end of a fight is read from
  the battle, not from the last log line, so a partner's faint is no longer taken for the creature's.

### Known
- The prentice's mold is still out of `all`. On the yard's second patch the weaken lands no hits: the Cinderpup stays at
  full HP (`weakened Wild Cinderpup to 95/95`) and the throws miss. BL-115 carries it.

## [0.76.243] — The sweep walks every patch of grass

### Changed
- The catch sweep takes every connected patch of the zone's grass, biggest first, and walks one patch fully before the
  next. A patch that comes up empty after its passes is left behind. The yard's two patches (x 4-9 and x 20-25 on rows
  7-9) are both walked now.
- The catch-cache tile is still tried first, inside its own patch.

### Known
- The prentice's mold is still out of `all`. The second yard patch is walked now, but its wild fights wipe the party
  again and again and the chain does not fit the gate's time. BL-115 keeps the reading: the patch needs a stronger party
  or a narrower walk, not a change to the field.

## [0.76.242] — A rest before every pass, and Greta's pebble in the run

### Changed
- The catch sweep rests before every pass and after every fight it wins or leaves, so a throw never goes with a partner
  at 0 HP. Rest heals and rouses the whole party (`restCreature` sets HP to max), so no new item or rule was needed.
- The sweep takes eight passes over the patch instead of four: a weight-4 creature can miss four times in a row.

### Fixed
- Greta's pebble plays inside `play-hand all` (150.9 s) and reaches its rain swatch.

### Held back
- The prentice's mold: eight sweeps of the yard's biggest patch (18 tiles) can still miss a weight-4 Cinderpup. The walk
  covers half the yard's grass. BL-115 keeps it with the next step: sweep both patches.

## [0.76.241] — The sweep leaves the fight it did not come for

### Added
- The catch sweep picks the biggest patch of the zone's own grass, walks it, and takes the target when it turns up. A
  wild fight it did not come for is left with Run, so a sweep no longer pays a full fight for every tile.
- The sweep remembers the tile where the target turned up, in `.perf-hand/catch-cache.json`, and tries that tile first.

### Fixed
- A fight that opens while the sweep walks no longer wins the creature the sweep came to catch. Greta's pebble (57.7 s)
  and the prentice's mold (45.7 s) both reach their reward by hand for the first time.
- Each ridge chain rests before its first word, so a chain that starts hurt can still take a wild fight.

### Held back
- `pebble` and `mold` play by their own modes but are not yet in `all`: the pass ran out of time before both were proven
  inside one combined run. BL-115 keeps the state and the next step.

## [0.76.240] — The catch leaves the creature standing, so the step takes

### Fixed
- The tenth chain plays by hand from the salter's first word to the Child's knot. The catch step was the last fault: the
  driver won the wild Charhide on the walk and then struck a fainted creature, and a faint ends the battle as a win, so
  `questRidgeCaught` never set.
- The driver now reads the engine's own rule (`catchChance`): the chance grows as the foe's HP falls, so it weakens to a
  low band and throws while the creature stands. The walk also knows what it went out to catch and goes for the throw
  instead of the win.

### Changed
- `play-hand all` plays nine chains in one run: nine, ten, eleven, kettle, ledger, cairn, gate, count and peat.

## [0.76.239] — One chain, one function, and a faint that no longer traps the catch

### Changed
- Chain ten and chain eleven each live in one function again. A copy of the chain eleven steps had been pasted into chain
  ten in the pass before, so chain ten read a name it did not own and stopped. Each chain now talks, fights, catches and
  claims in its own body.
- `play-hand all` runs the older chains last, so the ridge chains start from a clean ridge state.

### Fixed
- A wild creature that faints ends the fight. The catch used to keep throwing devices at a fainted creature for every
  turn left; it now reads the step flag and goes back to the sweep.
- The combined run reports the older chains again: the older block runs before the summary line, not after it.

### Held back
- Chain ten still does not take its Charhide step: a faint does not set `questRidgeCaught`, so the catch needs the
  creature still standing at the throw. BL-116 carries the reading and the next step.
- Greta's pebble and the prentice's mold stay held back (BL-115).

## [0.76.238] — Orla's count plays by hand, and the walk goes around what stands in the way

### Added
- Orla's count plays by hand from Orla's first word to the warp thread, so the hand play now takes seven older and
  frontier chains in one run.
- The driver walks tile by tile to a spot and goes around whatever stands in the way, so a crate or a person on the
  path no longer stops a chain step.

### Changed
- A walk spot is logged with the tile, the facing, the open dialog, the battle phase and the step flag, the same way the
  hand-over was found. A step that does not take is now visible in the log.
- `play-hand all` plays nine, kettle, ledger, cairn, gate, count and peat. Chain ten and chain eleven keep their modes.

### Fixed
- Orla's count: the fault was the tool, not the spot. The engine test already walked onto `mill_rows` and set the step;
  the driver was stopping two tiles short. It now reaches the tile, takes a step off and back, and the step sets.

### Held back
- Greta's pebble and the prentice's mold are held back: their grass walks are too slow to gate. BL-115 keeps the fault.

## [0.76.237] — The hand play takes the older chains too

### Added
- The hand play walks six of the eight older chains to their reward items, by talking, walking, fighting and catching:
  Merrit's kettle, Odda's count, Greta's pebble, Holloway's cairn, the warden's gate, and Tam's peat.
- A catch that only needs a species now sweeps the zone's own grass, so the wait is short and clear.
- Two chains are held back from the gate and written up in BACKLOG BL-115: Orla's count, whose `mill_rows` walk does not
  set its step, and the prentice's mold, whose Cinderpup is rare in the yard grass.

### Changed
- `play-hand all` plays the nine chains that pass together in one run and prints a timing for each. Chain ten and chain
  eleven keep their own modes (`ten`, `eleven`), so each can still be re-run alone.
- The PERF gate runs exactly what `all` plays, so the gate can never cover more than the tool proves.

### Fixed
- A throw is counted as a catch when the battle says the creature joined the party, so the driver no longer throws at a
  creature it already caught.

## [0.76.236] — A road keeper of her own, and the eleventh chain played by hand

### Added
- A road keeper on the far moor ridge, Cass, with her own id, her own party at the ridge's band, and her own words
  before and after the fight. She keeps the ridge road.
- The hand play walks the eleventh chain by hand: the Ridge Sheller's brief, the keeper's fight inside the chain, and
  the Good-Year Cork at the hand-over. `play-hand eleven` and the new `play-hand all` reach it.
- A test that the two ridge chains do not block each other: after the keeper falls for the eleventh chain, Brack still
  opens his fight for the tenth, and its step finishes.

### Changed
- The eleventh chain's fight step names the road keeper, not Brack. Two chains no longer name one trainer, so a win in
  one can never close the other's fight.
- The road aim counts 54 trainers, one more than before.
- The PERF gate plays nine, ten and eleven in one run and fails when any of them misses its reward.

### Fixed
- A wild fight could open on the walk to the giver and swallow the driver's talk keys; the driver now wins it and walks
  on. The catch waits for the battle to close before it reads the chain flag.

## [0.76.235] — The hand plays both reach the reward, and an eleventh chain

### Added
- An eleventh chain on the far moor ridge, "The road past Brack". Its first step is a fight: the Ridge Sheller wants
  the road clear, and Brack's defeat finishes the step. Its own flags, its own journal list, its own item.
- A test that a fight step cannot be finished by talking: a win taken outside the chain sets nothing, and talking to the
  beaten trainer afterwards sets nothing either. Only a win inside the chain finishes it.

### Changed
- The hand play runs both chains in the PERF gate, and it fails the gate when either chain misses its reward. Both
  chains reached the reward: chain nine in about 68 seconds, chain ten in about 77.

### Fixed
- The hand driver now rests the party between fights and drinks from the bag inside them, the way a player does, so the
  party is not left at 0 HP before the next fight.
- The driver weakens a wild Charhide before it throws, so a throw at a creature at full health is no longer the plan.
  Chain ten now catches one and takes the Child's Knot.
- The walk back to the salter can cross the grass and open a wild fight. The driver now wins it, rests and walks on, and
  the hand-over opens. Both chains reach the reward in one run: chain nine in 25 seconds, chain ten in 72.

## [0.76.233] — A real party for the hand play, a fight step, and the play in the gate

### Added
- A `fight` step kind for chains: a trainer whose defeat finishes the step, sharing one gate with the walk and catch
  steps. The ridge chain uses it: Brack the sentry, after Ivy's word.
- The hand play's party hook: `startHandPlayParty()` gives the driver a starter plus two caught creatures at levels a
  player would have by the gate. It is off unless the page is a dev build opened with `?handplay=1`, and tests prove a
  normal run is refused.
- The hand play now runs inside the PERF gate, so a chain that cannot be played by hand fails a gate.

### Changed
- The gate post's shoulder sits to one side, so the post and its shoulder no longer read as a plus sign.

### Fixed
- The driver picks the hardest-hitting move and switches when a partner faints, so a fight is played out rather than
  stalling on the first faint.

## [0.76.232] — The battle takes input, the post is square, and the ridge grows grass

### Added
- `scripts/play-hand.mjs`: the hand play as a repo script. It plays a chain from a new game, the way a player does: keys
  to walk and talk, a digit to pick a move, and a pointer press on the Strike button when the meter's light is in the
  band. It logs one line per step and writes the log to the proof folder.
- Grass on the ridge, two patches either side of the road, so its creature pool can be met and the Charhide for the
  tenth chain can be found there at all.

### Changed
- The gate post is a square post with a shoulder instead of a capped column, so it stops reading as a hinge plate.

### Fixed
- The battle takes input from a driver. The move panel wants a digit (1 to 4), not Space, and the strike meter wants a
  pointer press on its own Strike button while the light is in the band. With that, turns are spent, damage lands, and
  the fight resolves.

## [0.76.231] — A gate you could open, a ridge east of it, and the fault at Hesk

### Added
- The tenth chain, `ridge` (A hide from the far side), on the new far moor ridge: the Ridge Salter gives it, Ivy the
  watcher is the helper, and the step is a catch, not a walk. A step may now name a `requiresFlag`, so the Charhide
  catch does not count until Ivy has said where they den. Own flags (`questRidge*`), own journal list, and a child's
  knot from the 34 with words of its own.
- `far_moor_ridge`, a second far moor zone east of the gate: its own fog (alpha 0.58, clear 54%), one salter, one
  watcher, and a sign that names the road back.

### Changed
- The far moor gate is two tiles across the road: a post above and a bar with a latch below, both blocking. The walk
  spot moves to (26,10), so the player stands at the bar, not on it.

### Fixed
- The play driver never picked a starter, so Hesk's talk opened no fight. The game was right: it already sends a run
  with no partner to Rook with words. The driver now clicks Rook's choice, and a test pins the trainer talk and the
  empty-party path.
- The cheat sheet's Space tap never landed a hit in a trainer fight; the strike meter wants the key held. The fight
  still does not advance from the driver's input, which is open as BL-108.

## [0.76.230] — The ninth chain, a gate you could open, and a fog check that fails

### Added
- The ninth chain, `moor` (The far-side walker), on the far moor gate. The Moor Keeper asks about the thing that walks
  the far side after dark. Hesk is the helper, and he holds his word until he has been beaten: a helper entry may now
  name a `requiresFlag` and the words it says while it waits (`refuseSay`). The gate is the walk spot, and the keeper
  hands over a gloom lantern with words of its own (`claimSay`). Own flags (`questMoor*`) and its own journal list.
- The gate is a post pair now: two posts, a crossbar and a lantern on a hook, drawn in code in the moor's own greys. The
  two boulders that stood there are gone, and the tile in front of the frame is the chain's walk spot.
- `scripts/fog-check.mjs`: the rim fog measured in pixels. It takes one frame with the ring and one without, and fails
  if the corner darkens by less than 6% or more than 22%, or if the middle moves by more than 2%. It runs inside the PERF
  gate.

### Changed
- A trainer who is a chain helper may keep his fight: his talk is his fight until he is beaten, and only then does his
  chain entry speak. Givers still speak their chain first, even when they are trainers too.

### Docs
- `quiet` on a zone now says what it means: no trainer quota, not no trainer.

## [0.76.229] — One fog ring, and the far moor's first gate

### Added
- `far_moor_gate`, the first zone of the far moor, east of the millrace: a two-screen road with a gate, a moor keeper
  with three lines, and one walker (Hesk) with three creatures at level 8 to 9. The way back is the same gap in the
  wall, and the sign names it.
- A zone may set its own rim fog (`zone.fog`); the far moor asks for alpha 0.5 and a ring that starts at 60%.

### Changed
- One fog ring. The old `.vignette` layer is folded into `.rim-fog`, so the frame has one gradient, not two.

## [0.76.228] — Rim fog, a stone row on the bay, and one line said once

### Added
- Rim fog: a soft ring at the frame's edges, drawn in `WorldView` from `src/ui/rimFog.ts`. It starts at 62% of the
  half-width, so the outer 19% of the frame on each side is fogged and the middle stays clear. Alpha 0.40.
- A low stone row along the bay's south rim, drawn in code in the moor's rock greys.

### Changed
- The stone's walk line no longer repeats Siskin's "one cart still out": it now says "Warm underfoot, and the count
  is short."

## [0.76.227] — The moor road takes its shape, and its chain

### Added
- The eighth chain, Tam’s peat, on `moor_side_road`: Tam asks, Siskin gives the word, the leaning stone is the walk,
  and Tam hands over an Oldest Cutting, once. Labels under 36 characters, its own flags and journal list.
- A code-drawn leaning stone: one slab tilted twelve degrees over its own shadow.

### Changed
- The road's lane is two tiles with grass shoulders, and the wide spot is an oval with a bay, so the middle no longer
  reads as one broad road.
- The zone's edge fog is stronger: mood alpha 0.14 to 0.30.

## [0.76.226] — The moor's side road, and two people on it

### Added
- `moor_side_road`: a small walkable place east of Highfen. A narrow lane at both ends, one wide spot with a leaning
  stone in the middle, and a signpost that names the way back. Both ends lead to Highfen.
- Tam, an old peat-cutter, in the wide spot, and Siskin at the far end. Each has a look of their own, a name line
  and three short lines that hint at warm peat and a cart that never came back.

### Changed
- The zone list, the walk check and the header now count 37 zones.

## [0.76.225] — Hand-overs with words, one dead spot gone, a millrace hand play

### Fixed
- Every chain hands over with words of its own. The pebble, mold, cairn and millrace chains now name `claimSay`, so
  no hand-over shows only the item line. A test fails if a future chain forgets it.
- The dead `counting_rows` spot is gone from the counting room. Only named spots remain.

### Changed
- The millrace chain was played by hand: the walk sets nothing before Hollis's word, and the reward comes once.

## [0.76.224] — The last mark pass, a helper who is a person, and a gate hand play

### Changed
- The spot mark sits at the ankles: four brackets, one dashed edge and a scuff in a 12-pixel band from the ankles
  to 4 pixels under the feet. The scuff is raised to 0.45, so it counts as gold. 163 gold pixels at 1x with the
  sprite hidden. This shape is final; there are no more mark passes.
- The seventh chain moved to the millrace: Orla asks, Hollis gives his word, then the bags are walked. Same reward.

### Fixed
- A giver can name its own hand-over words (`claimSay`). Hand play found the gate warden repeating directions at the
  hand-over.

## [0.76.223] — Brackets on the floor, a sharper count, and a seventh chain

### Changed
- The mark is four corner brackets, a dashed bottom edge and a scuff. There is no top line and no side lines, so it
  reads as marks on the floor and not as a fence. The hole is the sprite's box plus 4 pixels, and nothing is clipped.
  34 gold pixels at 1x with the sprite hidden.

### Fixed
- A walk only counts on the step in front of the player, so a walk taken early sets nothing and cannot jump a
  helper's word.
- A chain that ends in a fight hands over with its last step's words. Hand play found Merrit saying only
  'You received Quiet Leaf.'

### Added
- The seventh chain, in the counting room: Cassiel and the ledger, a word then a walk, the Warp Thread, once.

## [0.76.222] — The ring around the player, and a sixth chain with a helper

### Changed
- The spot mark is a ring now, not a mark under the feet. Its hole is the sprite's box grown by one tile on every
  side, so the whole frame shows and nothing is clipped. The gold line keeps its 2-pixel width; only the reach grew.
  Measured at 1x: 437 visible pixels with the player on the tile, 479 with the player one tile beside it, and 0
  pixels on the sprite in both.
- The scuff is gone: it sat inside the hole, and a ring does not need a wash.

### Added
- The sixth chain, at the Ashgate: the gate warden and Clerk Vell, two steps, the Eighth Bell Tag, once.
- A helper's step can no longer be finished by the giver's own talk, so a helper cannot be walked around.

## [0.76.221] — The mark leaves the player alone, a voice on the count, and a fifth chain

### Fixed
- The spot mark no longer paints the player. While the player stands on a spot, the band the sprite's box
  covers is clipped away, so nothing is drawn on the sprite. Visible mark pixels outside the sprite's box stay at
  167; the 295 that used to fall inside it are now 0.

### Added
- `arriveSay` on the ledger walk step, so the count speaks on the tiles instead of ending in silence.
- The fifth chain, in the foundry yard: catch a Cinderpup, then take it to the prentice, for a Cup Mold, once.
- `LAYER_OVERLAY` in `src/game/layers.ts`: one named depth for anything drawn over the world.

## [0.76.220] — The floor mark above the player, and words on the walk

### Fixed
- The spot mark draws above the player, the way fog and overlays do. A mark on the ground loses to the sprite that
  stands on it. At 1x its visible pixels rise from 251 to 462 of a 55 by 30 box.
- The scuff has a stronger wash and a dashed edge, so the tile still reads where a corner is covered.
- Cairn step two speaks on the walk itself, on the cairn ring, not on the later talk that hands over the reward. A
  finished walk step stops the move for that tile, so the words are not replaced by a grass hint or an encounter.

### Added
- `arriveSay` on a walk step: the words the player hears on the tile.
- A test that those words come on the walk.

## [0.76.219] — A wider floor mark, plainer spot tests, and a fourth chain

### Added
- Holloway's cairn, a fourth chain on the moor's side road: talk, walk, one Lamp-Room Chit, once. Its own flags
  and its own journal list.
- A cairn ring spot on Slagmoor Road, checked by standing on it.
- Tests: the fourth chain from the first word to the done line and a second claim, plus three plain spot checks.

### Changed
- The spot mark is drawn as four corner ticks on a 64 by 48 box with a faint scuff across the tile, so the marks
  sit outside the player's body.

### Known
- At 1x the mark still does not read while the player stands on it: only one side's corners show. The four corners
  are present at the right coordinates, so the fault is layering, not size. Next: draw above the player, or place
  the ticks a full tile out.

## [0.76.218] — Folded lists, live spots, and a label limit

### Added
- The journal folds a finished chain to one line: a tick and its done line. A live chain stays open, and the stage
  chapter is always first and always open.
- A chain records a `startedFlag`, set by the giver's first talk, so a chain whose first step is a walk still
  counts as started.
- A label test: every chain label is 35 characters or fewer, so no journal row can be clipped.
- Tests: the fold rules, a spot that no chain names drawing nothing, a finished chain drawing nothing, and the
  label limit.

### Changed
- A spot draws only while a live chain names it. An unnamed spot, or one whose chain is finished, draws nothing.
- The journal's walk line is shorter: 'Win the fight Pell asks for'.

## [0.76.217] — A journal that fits, visible spots, and ids

### Changed
- The journal's goal rows are one line each, with no wrapping and no smaller font. The stage chapter and two
  started chains now fit one frame: 15 rows in 519 pixels.
- A chain list no longer shows its own meter; its title and its done line carry that.
- A catch step names a species **id**, not a name, so renaming a species cannot break a chain.
- The old static `side-quests` chapter is out of `CHAPTERS`. The journal builds one list per chain from
  `SIDE_QUESTS`, and the old tests read those lists.

### Added
- A small gold floor mark under every chain spot, on the floor layer. It does not block a step and cannot be
  picked up.
- Tests: no goal row wraps, a spot never blocks a step onto its tile, and a renamed species still finishes a
  catch step.

## [0.76.216] — A real errand, one list per chain, and a catch

### Added
- Zone `spots`: floor marks a chain step can check. Odda's count completes when the player stands on the stack
  tiles in the Slagmoor yard, not when the player talks to him again.
- Greta's pebble, a third chain from the same list and the first with a **catch** step: catch a Pebblit, then take
  it to Greta. Any other species leaves the step open. One Rain Swatch, once.
- The journal now shows the stage chapter and one goal list per started chain, each with its own done line. No
  chain can hide another, and an unstarted chain stays hidden.
- Tests: the walk check (on the tile, not next to it), the third chain from the first word to the done line, its
  second claim, and the journal's list order.

### Changed
- The chain line test names the panel font: the pixel UI font at 1x fits 40 characters, and the limit moves with
  the font, not with taste.

## [0.76.215] — Chains that survive a reload, and a second chain

### Changed
- The marker that tells a chain fight from a free walk-up now lives in the battle, not in the save. A reload
  mid-fight cannot leave a flag behind, and a 0.76.214 save that still carries `questKettleFighting` has it dropped
  when the save is read.
- The journal shows the `side-quests` chapter once a chain has been started and not finished, so the player can see
  the chain they are on without waiting for every stage chapter.

### Added
- Odda's count, a second chain from the same list: Foreman Odda in the Slagmoor yard, two steps, no fight, one Dry
  Press-Board once.
- A test that every chain line stays under 40 characters, and that every flag a chain names belongs to that chain.
- Tests for a reload mid-fight and for the second chain's two claims.

## [0.76.214] — The first side-quest chain

### Added
- Merrit's kettle, the game's first side-quest chain: one giver (Old Merrit, Alder Hollow), one helper (Pip, west
  millrace), three steps, one fight (Pell, the mill) and one reward (a Quiet Leaf, once) plus the keepsake flag
  `questKettleDone`.
- `src/game/sidequest.ts` holds the chain as data, so a second chain is a data edit and not a new system.
- A journal chapter `side-quests` with one goal per step, in order, and the done line last.
- Two tests: the whole chain headless from the first word to the done line, and a lost fight plus a second claim.

### Note
- The chain's fight starts only from the chain: a marker flag is set when Pell is asked at step 2, and only a win
  clears it and moves the chain. A loss leaves the step where it was.
- The reward is claimed once (`questKettleClaimed`), so a second talk hands over nothing.

## [0.76.213] — Three structural cues, and the art thread closed

### Added
- The content audit prints `plans hidden by a picture: N species have a code plan the pre-drawn picture
  overrides.` It counts from the source, the picture file list and the renderer's own `SKIP_GENERATED`, so it is
  cheap and cannot drift: 50 today.
- `SKIP_GENERATED` is exported, so a script can ask which path a species takes without rendering a sprite.

### Changed
- Fluffin: a raised wing twelve pixels past the body and a tail that reaches a body-width to the left, both in
  ink. Overlap with Breezlet moved from 0.160 to 0.164; the 0.30 target was not reached.
- Dynamo: two of six bolts removed so the drum owns the outline. Ink pixels 1,514 before and after, so the bolts
  did not own the outline after all; the drum read did not move.
- Glacierine: the shoulder cut is eight pixels over six rows. Ink 4,846 to 4,813, and the cut now reads at 1x.

### Note
- This closes the art thread: three cues, no new species opened, nothing half done. The next work is content, and
  the first content item is the missing side-quest chain.

## [0.76.212] — Which path draws what, and three shape cues that land

### Added
- `art:paths`: a table of all 155 species and the path that really draws each one, decided by comparing the
  rendered mask with the pre-drawn one. 50 species draw from a picture, 105 from a code plan, and 48 have a
  code plan that never runs because the picture wins.
- `nudgeOutline` in `creatureArt.ts`: outline-only pixel nudges applied to the finished grid, so a shape change
  lands whichever path drew the sprite. Glacierine loses a 3-pixel notch on five rows of its shoulder; Fluffin
  gains a crest and a tail spike, in ink only.

### Changed
- Dynamo: the core is drawn by `dynamoCore`, and that is what changed. The core is squashed to two thirds height
  and carries a flat lid wider than the body.
- Glacierine keeps its pre-drawn picture: its code plan is a green conical stack, which is the worse picture. The
  notch is applied to the picture instead.

### Note
- Fluffin's overlap with Breezlet moved from 0.160 to 0.159, not to the 0.30 target. A 26-pixel cue on a
  5,848-pixel shape cannot move the number far; the next pass needs a structural change, not a crest.
- Harness rule, now permanent: never set a creature's HP from a field that does not exist. Use a literal number,
  or `statsOf(c).maxHp`. Two passes were lost to `c.hp = c.maxHp`.

## [0.76.211] — The rally picture, and the truth about three dead edits

### Added
- A log at the turn's end-of-turn call site, and one inside `endOfTurnTicks`. Together they show, in the
  browser, that a real turn does reach the tick: turn 3 prints `counter is now 3`, sets Attack +1 and writes
  `Rally Cry: Iris's Warblewing lifts its Attack.`
- The rally screenshot, 1280x720 at 2x, on the turn the gain lands.

### Note
- There is no caller bug. Every earlier run set `act.hp = act.maxHp`, and a creature has no `maxHp` field, so
  `hp` became undefined, both `hp > 0` guards went false and the tick was skipped. The harness was wrong; the
  game was right. A real turn always reaches the end-of-turn step.
- The three sprite edits in this pass and the three in 0.76.210 are inert: Glacierine, Dynamo, Snowveil and
  Fluffin keep the same silhouette pixels and the same colour counts. Their masks are byte-identical to
  0.76.210, so the shapes are drawn from the pre-drawn art, not from the code plans that were edited.

## [0.76.210] — Three values fixed, a silhouette number for all 155, and the rally fault located

### Added
- `art:silhouette` (BL-032): one number per species for how well its outline reads alone, from the flat alpha
  mask at 1x compared with every other species. Median 0.321, worst Fluffin at 0.160 against Breezlet. The
  AUDIT gate runs it, so a later pass can see the number move.
- One dev log line in `endOfTurnTicks`: the Warden, the rule, the turn count, and whether the call came from a
  move or a switch.

### Changed
- Glacierine: the middle facet steps 0.22 toward the ink and is four pixels wide, so the stack reads as three
  planes instead of a pale top on a dark bottom. Colour count unchanged at 18.
- Dynamo: the drum is a straight-sided cylinder with a hard rim and chamfered corners, not a ball. Colour count
  unchanged at 8.
- Snowveil: the middle flakes are the brightest value in the sprite and carry an ink corner, so each one reads
  as a flake and not as noise. Same parts, colour count unchanged at 8.

### Note
- The browser logs no `warden-tick` line at all: `endOfTurnTicks` is never called on a browser turn, so the
  fault is in the caller, not in the tick's branches. The node test calls the same function on every turn.
- Palette guard still clean: offPalette 0, per-sprite colour max 18.

## [0.76.209] — A retried fight starts fresh, and the art marks are surveyed

### Added
- One test proves a rebuilt fight starts at zero: after a lost fight, a new battle with the same Warden has
  `ruleTurn` 0 and Attack stage 0. The first fight did count its turn, so the reset is the retry, not a
  missing tick.
- An art survey of `src/game/creatureArt.ts` for TODO marks, with a verdict on each recorded art gap.

### Changed
- Nothing in behaviour. A retried fight still starts fresh; this pass proves it rather than changes it.

### Note
- `creatureArt.ts` carries no TODO marks at all. The ~32 expected marks do not exist in this checkout, and the
  survey says so instead of inventing them. The art gaps that are written down live in `HANDOFF.md`,
  `KNOWN_ISSUES.md` (KI-012) and `docs/BACKLOG.md`.
- The rally screenshot cannot be shown in the browser: the read inside the same `evaluate` as the turn returns
  `ruleTurn` 0 with the phase going `choose` to `busy`, while the node test on the same Warden reads 1 after one
  turn. The unit test is the proof.

## [0.76.208] — Two Foundry fights get a third creature

### Changed
- Cinder and Bolt each gained a third creature at authored level 15 from the Foundry pool, with no repeat
  inside the team: Wickling for Cinder, Thundershrike for Bolt. Their levels stay 14-15 and their intro,
  defeat, win and after lines are unchanged. A longer fight, not a bigger level.

### Added
- The content audit prints `band: N route trainers checked against an authored band.`, so a later pass can see
  that the band rule ran and how much it covered.
- A comment on `AUTHORED_ZONES`: every future content rule that needs an authored number reads that table, never
  the built level in `ZONES`.

### Note
- The rally screenshot is still not taken. The counter reaches 1 inside the `useBattleMove` call and is back to 0
  by the next frame, because the fight is rebuilt after a faint. The rule is proved by the unit test, not by a
  picture.

## [0.76.207] — The band check reads the authored level, on every ace

### Changed
- The level-band check now covers every route ace and reads the authored level only, from `AUTHORED_ZONES`
  (`zones.ts`), not the built level from `ZONES`. Both numbers are named in every failure message.
- Five route teams were lifted or lowered into the authored rule: Sedge 4 to 5, Brannoc 9 to 10, Fen 12 to
  13, Cinder 16/17 to 15/15, and Bolt 16/17 to 14/15. Equal to the next Warden is allowed; stronger is not.

### Added
- `AUTHORED_ZONES` is exported, and `TARGET_PEAK` is exported with the route order. `ZONES` is now built from
  `AUTHORED_ZONES` by `scaleCampaignTrainers`.
- A table of all fifty trainers with authored level, built level, band, next Warden and pass or fail.

### Note
- A trainer card keeps the built level. The card must match the fight; the audit must match the table.
- A Warden has no rematch team in the data: `startTrainerBattle` adds three levels per rematch tier at fight
  time, so `team` is always the base team.

## [0.76.206] — The rules hold on every ace, and the audit keeps them true

### Changed
- The sealed-bag rule line is class-neutral: `No items this fight. Your foe will not let you reach into the
  bag.` The other three rule lines were already neutral and were checked for class words.
- The zone-pool check now covers every route ace, not just the fourteen added in 0.76.205. Seven teams moved
  into their zone pool: Tilda, Nessa and Corrigan on Slagmoor Road, Merrit at Ashgate, and Hedge, Sarn and
  Brannoc, who the wider rule also caught.

### Added
- A level-band check for the route trainers: a level must sit inside the band of the trainers already in the
  zone, and under the next zone's Warden. Proved with two planted faults in one run.

### Note
- `alder_hollow` is on an explicit exempt list for the outdoor-trainer rule: it is the start town, not a route.
- Northern zones are built at a raised band, so an authored level 14 shows as Lv 42 in play; the audit checks
  the built numbers.

## [0.76.205] — Every outdoor route has someone to fight

### Added
- Fourteen route trainers in the seven outdoor zones that had none but a Warden: slagmoor, bellwether,
  saltmarch, coppervale, highfen, thornhollow and vesper_keep. Two per zone, teams of two creatures from that
  zone's own pool, levels inside the zone's band and under the next zone's Warden.
- `ZONE_POOL_OVERRIDE` names the creature pool for the two zones that ship without a wild spawn list.
- The audit fails when an outdoor zone has no trainer, when a new trainer uses a creature outside its zone
  pool, or when one team holds the same creature twice.

### Fixed
- The sealed bag line is now `Your bag is sealed for this fight.` for every trainer class; it used to say
  `The Warden`, which read wrong on a route ace.
- Held Stance now says the stage in the intro: `Held Stance: <name> guards (Defence +1).`

## [0.76.204] — Four route aces carry a rule, and a switch stops the rally

### Added
- `ACE_RULE_IDS` in `zones.ts`: an explicit list of four named route trainers, one per southern region, each
  with a rule from the existing set. Hollis the Lock-keeper holds a stance, Corrigan the Cartwright rallies,
  Cinder the Slag-clearer nurses a grudge, Marla the Gate-watch seals the bag.
- The content audit reads that list, not the `ace` class, and fails with `ace: <id> has no rule`.

### Fixed
- A player switch used to advance the Rally Cry counter, because the switch path runs the Warden's reply and
  then the end-of-turn tick. The tick now takes `wardenActed` and the switch passes false, so only the
  Warden's own turns count. Proved by a test that switches on turn two: the counter stays at 2.

## [0.76.203] — The chip gets its own row, and the last rule proved

### Changed
- The Warden rule chip moved out of the type row and onto its own line under the type chips, with no
  wrapping. All four markers now sit on one line inside the foe card, measured at 17.5 px of clear space on
  the left and 62 px on the right at the widest (Rally Cry). The intro line is unchanged.

### Added
- Four more engine checks in `act-pass.ts`: Long Grudge proved end to end in one real turn with the mend
  line in the battle log, and Rally Cry's Attack stage asserted on turns one, two and three.

### Note
- Rally Cry ticks at the end of each of the Warden's turns and gives its first Attack stage at the end of the
  third. It does not gain before the third turn ends. No change to the code was needed for this decision.

## [0.76.202] — The Warden rules, proved in the engine

### Added
- Eleven engine checks in `act-pass.ts` for the four Warden rules: Held Stance's Defence stage on the first
  turn, Rally Cry's Attack stage on turn three and not on turn two, Long Grudge's single mend and its refusal
  to mend twice, and Sealed Bag's refusal against a wild fight that still spends the item.

### Fixed
- Long Grudge could mend, and the audit could not tell: the run proved the rule's own flag and its once-only
  limit. No behaviour changed, the proof did.
- Rally Cry's HUD marker is shorter, so it wraps less in the foe card.

### Note
- A fainted Warden does not tick the Rally Cry counter; the tick sits behind the fainted-foe return.
- The old `def: 0` reading in 0.76.201 was the capture harness, not the store: the stage is applied at the
  start of the fight and the test asserts it.

## [0.76.201] — A rule for every Warden, and two more deep shelves

### Added
- Eight Warden rules from a fixed set of four: Held Stance (`stance`, guard up from the first turn), Sealed Bag
  (`sealed-bag`, no items all fight), Rally Cry (`rally`, Attack +1 every third turn) and Long Grudge
  (`grudge`, one mend of an eighth when it drops to a third). The rule is read out in the battle intro and
  marked in the HUD for the whole fight.
- Seppa's shelf opens on `sigilFoundry` and Osric's on `sigilBell`, the same way the Keep's opens on
  `endingChapterOne`. Seppa goes 5 to 7 items, Osric 6 to 8.

### Fixed
- The content audit fails if a Warden has no rule, if a rule is not in the table, and if `warden_seal` is on
  any shelf. Each was proved by planting the fault and reading the failure.

### Note
- Shop at 1024 x 600: eight rows measure 542 in 542 with 12px clear, and it does not need to scroll.

## [0.76.200] — The menus at 720p, and the Keep's second shelf

### Fixed
- Act menu: at 1280 x 720 the third act row sat on the panel's foot. The row padding is 7px and the grid gap
  6px, so all three rows end 14px above the foot at both 1280 x 720 and 1366 x 768.
- Shop menu: the eighth shelf line was cut by the panel's foot. Rows are 2px of padding, the list gap is 4px
  and the description is clamped to two lines, so eight rows sit 19px above the foot at 720p; a ninth row
  scrolls, measured at 601px of content in a 550px list.

### Added
- The Keep's shelf now opens in two stages on `endingChapterOne`: five items before the ending, and the full
  revive, the Grand Elixir and the deep devices after it.
- The content audit fails when any shelf, including the post-ending one, sells a key item. Proven by planting
  `lamp_chit` in Harlow's shelf: 1 failure, then 0 after it was taken out.

### Note
- All eight shop headers name their own keeper: Harlow, Seppa, Osric, Nessa, Hask, Bram, the Cider-man and
  Quartermaster Sul. None needed a fix.

## [0.76.199] — A shelf for every shop, and the shop's own name over it

### Added
- `src/game/shopStock.ts`: one stock list per shop, keyed by the shop's object id, with `stockForShop` and
  the old list kept only as the fallback for an object with no shelf. Sizes run 3, 5, 6, 6, 5, 5, 5, 8 and
  no two lists are alike: Harlow sells a beginner's three, the Keep sells the full revive and Grand Elixir.
- The content audit fails when a shop sells nothing, when a sold item is not in the item table, or when two
  shops sell the same list. Proven failing at 7 problems before, passing after.

### Fixed
- Every shop's title read "Harlow's stall", because the menu title was hard-coded. The store now keeps the
  name of the counter the player spoke to, so Seppa's stall says Seppa.
- Sunder's second act label read "Lean off", which names no object. It now reads "Ease the seal".
- The act-pair duplicate key in the audit held a raw NUL byte, which made `content-audit.ts` read as a
  binary file to grep. It is `JSON.stringify` now.

### Note
- The 13 key items stay unsold, and `warden_seal` with them: each is a door or a gift, not stock.

## [0.76.198] — Every species gets its own act pair

### Added
- Eighteen act pairs, one for each species that still read the body-plan fallback: 14 Verdant (Fernick to
  Rootgrave), Sunder and Wildsign in Stone, Hush in Gloom, Wander in Gale. Each pair is written from that
  creature's own field note, and its two options take different things from the fight.
- Four goals in stage three, so the chapter reads 2 to 6 like the others: the Foundry sigil, the drained
  shift, the Keep sigil, and the three Keepers put back together, all before the counting room.

### Changed
- The content audit now fails when a species has no authored pair, when two species share a pair, or when a
  pair's two lines are the same. `AUTHORED_ACT_FLOOR` moves 137 to 155.
- 137 pairs are untouched; the four act files gain lines and lose none.

### Note
- The last report said 51 species had no pair. The right figure was 18: the count missed the 33 pairs held
  directly in `SPECIES_ACTS` in `src/game/act.ts`.

## [0.76.197] — A puddle keeps its water, and a survey of what is left

### Changed
- A one-tile puddle: the thin-band rule now also runs across a column, so water one tile wide keeps twelve
  of its sixteen pixels instead of sitting in a full sand skirt. No such puddle is in the current maps.
- The east shore band stopped two pixels short of the tile's foot; it now runs the full height.
- Checked, not changed: `drowned_shift`'s flooded room. `tileArt` case `w` already draws a two-pixel bank
  and a water lip on every land side, so the basin has a shore and reads as water.
- Checked, not changed: the `highfen` and `saltmarch` banks after the 0.76.196 reed thinning. They read as
  clumps with gaps, not as a hedge, so the one-in-three skip stays.
- Art only: no stat, move, encounter, price, room shape, tile walkability or layout changed.

## [0.76.196] — The path family, and water that stays water

### Changed
- Path family: a path tile now measures its edge against the whole family (`.`, the steps `s`, the bridge
  `~`) instead of against itself, so the dark lip stops where a road meets steps or a bridge. The two seams
  inside the road at `slagmoor_road` and `millrace_path` are gone; the pale paths at `cairn_hollow` and
  `foundry_yard` keep their edge.
- A one-tile ditch: when land is on both sides of a water row the shore thins to one pixel of sand and one
  of wet water, so `saltmarch`'s canals keep twelve pixels of water instead of four.
- Reeds: one shore in three carries none, taken from the tile's own seed, so a long straight bank is a bank
  and not a hedge.
- Checked, not changed: the shop price is drawn in Silkscreen and `₽` renders in it. A 2x shot of `₽150`
  shows the sign, so the pixel font has the ruble glyph.
- Art only: no stat, move, encounter, price, room shape, tile walkability or layout changed.

## [0.76.195] — No glyph was missing, and the shore learns four sides

### Changed
- Zone header: checked, not changed. The subtitle is `0 / 8 sigils · 0 caught` in Silkscreen, and its only
  non-ASCII character is the middle dot U+00B7, which the font draws. The empty boxes in the 1x zone shots
  were 16 px text downsampled to art scale, not a glyph gap. Header shots from the desktop browser show no
  boxes, so no glyph was added and no wording changed.
- Path edge: the lip now drops one step instead of lifting. Two dark steps on the path read as the path
  settling into the ground; the lighter lip read as a kerb and vanished on the moor.
- `drawShore` takes all four sides, not two, so an open pond has a shore on every land edge: a three-pixel
  sand band, a darker wet band inside it, three or four reeds and the odd pebble.
- Bridges: the game has one crossing, `alder_hollow` at two tiles wide by three tall. No longer bridge
  exists, so the deck keeps its two-tile assumption.
- Art only: no stat, move, encounter, price, room shape, tile walkability or layout changed.

## [0.76.194] — Six faults from the zone pass, five fixed

### Changed
- `alder_hollow`: the water channel gets a shore. `drawShore` lays a sand lip and two or three reeds on
  whichever side of a water tile has land, placed from the tile's own seed, so the edge varies along the
  length instead of one straight line.
- `alder_hollow` bridge at (10, 7): the deck is a wood slab with a shadow row under its south edge and a bank
  lip at each end where it meets land, so it reads as a bridge and not a plank.
- Paths: `.` is now an edged tile. Where a path meets anything else it takes a two-tone worn lip and three
  scattered grit pixels, so `ashgate`'s path edge is a transition, not a ruled line.
- Rubble: `R` gets one continuous contact shadow along the tile bottom and its top face lifted a step, so a
  cluster in `bell_vault` and `workshop` reads as stones on the floor, not a stain in it.
- `workshop`: the empty floor band gets a bench at (3, 5) and a grafting table at (9, 6), both off the walk
  from either door. Inside `WORLD_PALETTE`, under the cap.
- Zone header subtitle: the empty boxes are the game's own font, not the capture. Edge and the bundled
  browser show the identical row, so the fault stands and is not fixed this pass.
- Art and data only: no stat, move, encounter, price, room shape, tile walkability or layout changed.

## [0.76.193] — The whole game, looked at zone by zone

### Changed
- The art audit now names what is outside a palette: `prop:lamp uses #f0c46a`, plus the instruction to add
  a prop tone to `WORLD_PALETTE` in `src/ui/propArt.ts`. Proven by removing a tone and reading the failure.
- The older `no prop on a door or an interactable` check is folded into the clash check, so one clash makes
  one failure line. The suite is 829 checks.
- `snapTone` is memoised by input hex, so the light pass walks the 149-tone palette once per distinct tone
  instead of once per pixel.
- Looked at, not changed: 36 zone shots at 1x, one per zone, stitched into one labelled sheet. Faults found
  are written down in the review notes and are not fixed here.
- No art changed this pass. No stat, move, encounter, price, room, tile or layout changed. No pack.

## [0.76.192] — The palette closes, and a prop may not stand on a door

### Changed
- `lightProp` snaps every tone it derives onto the nearest declared `WORLD_PALETTE` tone (squared RGB
  distance), so the light pass adds no colour the palette does not name. `WORLD_PALETTE` is regenerated from
  what the props really use: **149 tones**. Two derived steps retired into their neighbours: `#7d4b60` to
  `#7a4a5a` and `#af7784` to `#a87086`.
- `odd_armchair` drops from 22 colours to 20 of the 23 cap, from the same fold, and still reads at 1x and 4x.
- Prop colours: 24 sprites, 7 to 20 colours, 0 over the cap, 0 outside the palette. People unchanged.
- Z-order checked, not changed: a prop sorts at `rowZ(y) + 2`, a person at `rowZ(y) + 3` and the player at
  `rowZ(y) + 5`, so a prop draws over the row behind it and under the row in front. The lamp and the odd
  door were both checked with a person behind and with a person in front.
- New build check: no prop may share a tile with a warp, an object, the player spawn, or use a duplicate
  decor id. It fails `npm test`. Proven by planting a crate on a warp tile (the check failed) and removing
  it (the check passed).
- Art and data only: no stat, move, encounter, price, room, tile or layout changed. No pack.

## [0.76.191] — Prop height by row count, and the three odd props placed

### Changed
- `lamp` redrawn at 26 rows and `odd_door` at 28, so a street lamp and a standing door reach head height
  against a 32-row person. Same tones as before. A prop now carries its own height: `propGrid` builds a
  taller grid for those two kinds and anchors them on the bottom row, and `.prop-img` keeps the image's own
  height and sits it on the tile's ground line.
- The other 22 props keep their height, 11 to 16 rows, which is knee to waist against a person.
- The odd props are placed, one of each in the whole game: the wingback chair in The Hum Cellar at (11, 1)
  facing the blank north wall, the free-standing door in The Counting Room at (9, 4) with no wall behind
  it, and the chair in Brann's House at (10, 1) turned into the north-east corner.
- `#f2ecdf` folded into `#f4edde`: the laundry sheet and hem, the stall stripe, the loom thread and the
  brine glass moved. The palette is 151 tones, not 149: the fold removes one, and the two taller props
  derive three new light steps while one old step goes away.
- Props: 24 sprites, 7 to 22 colours, 0 over the cap of 23, 0 outside `WORLD_PALETTE`. People unchanged:
  57 sprites, 12 to 20 colours, 0 over the cap, 0 off-palette.
- Art and placement only: no stat, move, encounter, price, room, tile or layout changed. No pack.

## [0.76.190] — Props into the gate, and the world palette declared once

### Changed
- `WORLD_PALETTE` is declared in `src/ui/propArt.ts`: the 150 tones the 24 props are drawn in, sorted in
  one place. The props are not snapped to the creature ramp. `scripts/art-audit.ts` now checks every prop
  pixel against that list and fails on any colour outside it, so props are no longer reported against a
  palette that does not apply to them. Props: 24 sprites, 7 to 22 colours, 0 over the cap of 23, 0 colours
  outside the world palette. People: 57 sprites, 12 to 20 colours, 0 over the cap, 0 off-palette.
- Hat brims sit one pixel higher, so the brim never clips the brow row. All three hat styles.
- Checked, not changed: the person walk frames keep the head still - no head pixel moves between frames 0,
  1 and 2 in any of the 57 looks, in any direction.
- Checked, not changed: at 2x on screen through the game's `image-rendering: pixelated`, the light eye
  pixel and the ink pupil both survive as hard 2 by 2 blocks. Behind `auto` smoothing the eye is lost.
- Art only: no stat, move, encounter, price, prop, room, tile or layout changed. No pack.

## [0.76.189] — Brows for the last creature, and a face on every person

### Changed
- Gritling: `gritlingLump` rebuilt in the pre-drawn value structure - a near-black mass (`mix(dark, ink,
  0.55)`), two flat planes, a pale crown of three ragged chips above the body, and the family face in a
  socket. Forced in code. It no longer reads as a mid-tone lump at 1x.
- People, all 57 sprites: the front and side faces now carry two eye pixels in the warm light with an ink
  pupil each, a dark socket pixel under each eye, one step of skin shading on each cheek, a brow above
  each eye, and a two-part mouth. Before this, the 2 by 2 ink eyes merged into one dark band at 16 by 32.
- `scripts/art-audit.ts` now measures people and props: colour count per sprite against a cap of 23,
  and each pixel against the shared palette plus five world steps (navy outline, two frame steps, the
  NPC hat gold and the person light). People: 57 sprites, 12 to 20 colours, none over the cap, none
  off-palette. Props: 24 sprites, 7 to 22 colours, none over the cap. The gate now fails on a breach.
- Art only: no stat, move, encounter, price, prop, room, tile or layout changed. No pack.

## [0.76.188] — The last creature fault, and a survey of the people

### Changed
- Flintlet: raised two pixels, so the chip does not read as a pebble at 1x.
- Gritling: its plan was redrawn at the pre-drawn scale, with brows, a two-part mouth, a pale crown and
  a darker mass. At 1x it still read worse than the pre-drawn art, so it was reverted. Its pre-drawn
  art stays. This closes the creature fault list with that one open.
- Hush, Veilmoth, Mawtide: looked at 1x and left alone. No change was needed.
- Survey only, no drawing: `docs/people-survey.md` and the handoff record how people and props are
  drawn, the sprite sizes, the 47 placed NPCs with their rooms and tiles, and the three prop kinds that
  no map places.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.187] — The crown holds, and three faces get a socket

### Changed
- Duskwisp: the crown in the live `veDuskwisp` plan now holds in every attack frame, so the silhouette
  match with Breezlet cannot walk on to the next frame. `duskwispCowl` is left alone: it is dead code.
- Veilmoth: its eyes were two dark dashes under an ink bar with no mouth. A socket and the family face
  now sit in the body.
- Mawtide: one pale bar for an eye became a socket above the mouth with the family face in it. The mouth
  and the teeth are unchanged.
- Hush: the mask plate loses one pixel each side; the coat keeps the width it gained in 0.76.186.
- Marlbug: the tallest back plate is flattened one pixel, so it reads as a plate and not a fin.
- Flintlet, from the fresh look: its pre-drawn art had two dots and no mouth. Its plan draws a socket in
  the chip with the family face, and the spark moves to the shoulder.
- Gritling: tried in code and reverted. The code plan read smaller and flatter than its pre-drawn art,
  which already carries a face (a crown and two angry eyes).
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.186] — A crown for Duskwisp, a coat that carries the mask

### Changed
- Duskwisp: the attack squash matched Breezlet's round body at 0.872. In the attack frame only, Duskwisp
  takes a pointed crown and a serrated hem, so the two silhouettes are different shapes. Breezlet is
  pre-drawn art and its ears already sit above the shoulder line, so the fix belongs on this side.
- Hush: the shoulders and the hem widen one pixel each side, so the coat carries the mask plate.
- Marlbug: each back plate steps one pixel lower than the one behind it, so the shell reads as layers.
- Hollowling: the hood fill lifts one step. At 1x it was almost the colour of the ink.
- Umbrawraith: each arm is one pixel thicker.
- Ashwarden, from the fresh look: the pre-drawn art gave it two dots and no mouth. Its plan now draws a
  socket in the top sheet with the family face in it.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.185] — A mask for Hush, and a shell for Marlbug

### Changed
- Hush: a new plan, `hushVeil`. A coat with a torn hem and two sleeves, and a pale bone mask plate on the
  hood with a socket cut into the plate and the family face inside it. The pre-drawn art is skipped.
- Marlbug: the socket is cut into the body instead of hung at its edge, the back plates are raised by two
  pixels and the tall plate by two more, so the back reads as a shell.
- Shadeling: two puffs at the hem break the straight sides of the bell.
- Pebblit: the socket loses one row top and bottom, so the stone keeps its mass.
- Veilpup: each veil slit is one pixel wider.
- Hollowling and Umbrawraith, from the next fresh look: both had bare eye spots with no pupil, brow or
  mouth. Each now has a socket with the family face in it.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.184] — A face in the top stone, and an oval mouth

### Changed
- Pebblit: the pre-drawn art is skipped and `pebblitCobble` draws it. A socket is cut into the top stone
  with the family face in it, and one lit facet is kept on each side, so the cobble is a stone and the
  face is not lost between the stones at 1x.
- Gulpip: the lip is an oval rather than a circle, and a notch is cut up into the lower lip, so the mouth
  reads as a mouth and not a porthole. No tear in any of the four poses.
- Shadeling: the horns are two pixels shorter. At 1x the long ones read as antennae, and the field note
  is horns.
- Grimlet: one pixel more hood height above the face, and the teeth are three small teeth in a thin dark
  mouth instead of a pale bar.
- Sablet: the tail tip kicks up two pixels, so it reads as a tail and not a stick.
- Marlbug: skipped its pre-drawn art. One back plate stands taller than the rest and the family face
  sits in a socket, so the worst motion pair with Duskwisp (0.894, idle f6) has a different profile.
- Dimmoth and Veilpup: the fresh look. Both had a face made of white blocks; each now has a socket with
  the family face in it.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.183] — A mouth that opens at you, and four dark faces given an edge

### Changed
- Gulpip: drawn in code from its field note. The mouth is the whole animal — an outer lip ring, a
  pale inner lip, a dark cavity and six teeth that point in from the rim — and the body is a small
  sack on a short neck under it, with two fins. The family face sits inside the cavity. The wedge of
  0.76.182 is gone and the redraw was kept, not reverted.
- Shadeling: the pre-drawn art is skipped. The code plan draws three mist puffs with two horns on the
  crown, rooted one ink pixel above the fill so the faint squash cannot fold them into the head.
- Sablet: the tail lies along the floor at the far back, four pixels clear of the bone mask, and the
  mask is drawn last with an ink edge, so the two can never meet on any frame.
- Grimlet: one row of ink mouth interior sits between the teeth and the face, so the teeth read at 1x.
- Nocturne: the head carries a socket, so the face has an edge against the coat.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.182] — Snowveil in code, and a face that sits in the snout

### Changed
- Snowveil: the pre-drawn art is skipped and `snowCurtain` draws it — a hanging sheet of frost with
  vertical folds, a cut hem of four points and the family face high in the sheet. Gulpip was redrawn
  first and reverted: its code plan read as a blue wedge, worse than the art it replaced. With
  Snowveil redrawn the Gulpip/Snowveil pair leaves the top of the motion board (before: 0.899 Gulpip
  vs Snowveil, attack f0; after: 0.899 Shadeling vs Sablet, faint f0).
- Tidalisk: every rib in the dark step, so the skeleton reads through the ice at 1x.
- Cindertail: the face socket's top corners are trimmed into the snout, so the face sits inside the
  head at 1x.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.181] — The seventh five: a shield held, a cut in the stone

### Changed
- Nightwarden: the shield plate is moved to `[39, cy + 13]` with a dark inner edge, so it reads as a
  held object off the coat and not a panel fused to it.
- Bedrockon: the drill line is drawn in the lit step of the stone, with one dark pixel at each end, so
  it reads as a tool cut and not a stain.
- Arcwyrm: the crest is two wider spikes on dark backing plates with pale tips, so it reads at 1x.
- Tidalisk: the ice ribs are one step darker than the body, in the same palette family.
- Cindertail: the family face on the snout — socket, two eyes in EYE_W with a pupil and a lit pixel
  each, brows, and a mouth of two parts. It had eyes but no face.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.180] — The sixth five: a coat with a hem, an angled slab

### Changed
- Nightwarden: the coat is a tall trapezoid now — shoulders in by 3 px, hem out by 3 px a side — and
  the head sits on a 3 px neck above the collar, with a hood and a visor. It reads as a long coat, not
  a box with a shield, in idle, hurt, faint and attack.
- Bedrockon: the shoulder block is set back at an angle and leans away from the viewer, with the drill
  line on its cut face. The three strata seams are unchanged and still read at 1x.
- Arcwyrm: the cold arcs sit on the lit edge of each plate, one pixel in from the rim, so they read as
  the surface of the clay and not as sparks beside it.
- Tidalisk: the tail holds its width through the last third and ends on a blunt two-pixel tip.
- Hollowling: checked in the attack frame; the arm stays inside the sleeve, no fault.
- Wildsign: the frond colour is the Gloom palette, which its three types allow. No change.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.179] — The fifth five: a quarry shoulder, a warden in the light

### Changed
- Bedrockon: a quarry shoulder — a cut block on the near shoulder, lit on its top plane, with a
  chipped corner and a drill line — and three strata seams across the lower course, so the body
  reads as laid rock and not a block.
- Nightwarden: its pre-drawn art won, so its plan never ran. It is in SKIP_GENERATED now, the coat is
  darker and wider at the hem, and the plan carries the stone plates, the lit cracks and the lantern
  seam the field note asks for.
- Pylonlet: detail only, no change to the line: a lit band across the shaft with a dark line under
  it, one chip out of the right edge, and a dark plate pixel behind the eyes.
- Tidalisk: each half of the mouth is one pixel wider, so it reads at 1x.
- Arcwyrm: checked in idle, hurt, faint and attack; the legs meet the ground in every pose, no gap.
- Note: Dolomight is not a species in this roster. The slot went to Bedrockon, the Stone/Ember
  outcrop whose field note asks for exactly the quarry shoulder.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.178] — The fourth five: a signpost with a face, and a worm that climbs

### Added
- Wildsign has a bespoke plan now: a bark trunk on two root feet, two brown side fans and a crown of
  fronds. The plan sets the head point on the trunk, so the face pass puts the face on the vertical
  axis of the body instead of on an arm.

### Changed
- Arcwyrm: the live plan is the Volt hand plan, not the segment plan the last two passes edited. It
  is redrawn as a rising diagonal coil: six plates that climb up and to the right, each smaller than
  the one below, on one cable, with the tail on the floor and the head clear of the top plate.
- Tidalisk: the family face on the fish head: a socket, two eyes in EYE_W with a pupil and one lit
  pixel each, a brow over each, and a two-part mouth with a gap.
- Hollowling: a lit hem band above the ragged edge, a belt line with a buckle pixel, and a lapel V,
  so the coat reads as a coat on a creature and not a sack.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.177] — The third five: the pillar that was never drawn, and a coiled worm

### Changed
- Pylonlet: the generated sprite won for this species, so the code plan never ran. It is now skipped
  in SKIP_GENERATED, and the pillar plan is forced first in the plan chain, because every route
  branch before it drew a stepped cairn of widening blocks. The pillar is a narrow shaft on a
  flared foot with a crown cap, two horn tips and the eyes high on the shaft.
- Arcwyrm: the live plan is arcwyrmSegments, not the Volt hand plan, so the 0.76.176 ring edit never
  ran. The plates on the cable now have uneven spacing, unequal widths and a tilt of their own, and
  one plate is turned on edge, so the outline is not four level bars.
- Tidalisk: the tail is a thick root that tapers to a point, with a lit edge and a dark inner edge,
  in the body's own three steps. It is no longer a slip of light.
- Wildsign: the face pass has a centred mode anchored on the lower body, and Pylonlet left the pass
  because an 11 px socket on a 6 px shaft read as a wall.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.176] — The second five: a hood, a spine, a pillar, a thicker fish

### Changed
- Cindertail: the head comes to a snout, a hood wedge flares behind it, and a lit eye-line runs
  from the brow back along the neck. The character mark is part of the body, so it cannot part
  from it in a pose; the head no longer reads as blunt.
- Arcwyrm: four plates of unequal size and height threaded on a clay spine, one plate open at its
  left, and a crest that lifts the head clear of the top plate. The stack no longer reads as a
  pile of pots.
- Tidalisk: the body is half again as thick, and the head is a solid wedge with a broad pale eye,
  a lit pixel and a brow, so the face survives a battle frame.
- Staticlaw: the body and the head are lifted 3 px, so the foe plate no longer reaches the face.
- Wildsign: the face pass has a centred mode; Wildsign uses it, so the face is placed at the
  middle of the top third of the silhouette.
- Staticlaw leaves the face pass: its plan already draws a face, and the pass put a second one
  low on the ground.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.175] — The face pass, the value pass, and five redraws

### Added
- A face pass for the fifteen species the sheet review found with no face at 1x: two eyes in the
  roster's own EYE_W with a lit pixel, a brow over each and a mouth of two parts, set on the fullest
  part of the silhouette near the head point.
- A value pass for the seven species with one value step: a lit plane down the upper-left edge and a
  deep edge along the lower right, in the species' own palette.
- Re-rendered sheets beside the 0.76.174 set, so the change can be seen side by side.

### Changed
- Hollowmaw: the face and value passes cover the whole coat, so its split maw sits under a found
  face and the coat holds three steps.
- Arcwyrm: a clay neck between the top ring and the head, so the coil reads as a body.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.174] — The full-sheet review at 1x, and the five worst redrawn

### Added
- Three review sheets: the whole dex in family and stage order at 1x, one sheet per type at 2x, and
  the first-stage species in the order the player meets them, on the ground of their own zone.
- A per-species measure for each of the five checks, to sort the sheets instead of guessing.

### Changed
- Duskwisp: the doorway is two ragged cloak panels with a gap that narrows at the top, not a black
  rectangle on a grey coat.
- Thundershrike: the bolt is a thick dark-edged zigzag with sharp corners that ends in a burst of
  four spikes, so it reads as a strike and not a thread.
- Dynamo: three wound bands with seams, two vents with a rotor line behind them, a copper terminal
  and a cable to the floor, so the drum stops reading as a barrel.
- Arcwyrm: the rings are offset, tilted and chipped, with a clay spine ridge and dark gaps, so the
  coil stops reading as a stack of pots.
- Voltmane: the crest is six strands of different lengths, each bent and split at the tip, so it
  reads as a mane that will not be brushed.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.173] — The Volt five, hand-drawn: no generic plans left

### Added
- Capacitoad: a wet olive toad with two cheek sacs holding the summer storm, and a wide jaw.
- Dynamo: a wound brass drum with a rotor seam, a copper terminal and sparks thrown off the rim.
- Thundershrike: a steel-blue bird with its wings swept back, a pale hooked beak and a bolt to the
  ground.
- Voltmane: a storm-grey quadruped whose mane is six stiff charged strands, pale at the tips.
- Arcwyrm: a serpent of four fused ceramic rings, warm clay with a cold arc jumping between them.
- Five different lights (wet green-yellow, brass, cold steel, storm grey, terracotta), so Volt is not
  one yellow animal. The yellow is an accent on every one.
- `ROUTE_HAND` rows for all five are deleted; `BUILD_BY_NAME` loses Thundershrike and Dynamo;
  `FORM_BY_NAME` keeps every row.
- Every species in the dex now has a plan of its own.

### Changed
- Dimmoth's face is bigger and higher, so it is a character at 1x.
- Nocturne's hum rings are solid crescents and the pale bar is off the eyes.
- Hollowmaw's maw is split in two halves, not one beak.
- Hollowling's keyhole is up in the hood, clear of the strap line.
- Gloomwing's windows are small and sit on the outer wing, with eye-spots beside them.
- Thistlewick's leaves end in a spike; Duskwisp's doorframe is gone, leaving only three pale ticks.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.172] — The last Gloom lines, hand-drawn

### Added
- Dimmoth: a small moth with its wings up, holding the shape of the last flame it drank, wick and
  ember included.
- Gloomwing: a wide moth whose wings carry the shuttered window of the room it was born in, a collar
  of stolen dusk and a faint edge glow.
- Hollowling: a small hooded thing in a borrowed coat, with a bone keyhole for a mouth.
- Hollowmaw: a tall empty coat with a hood, sleeves that end in fingers and a split dull-red maw.
- Nocturne: a long serpent with three hum rings leaving its back and a note drifting off its head.
- One material per species (soot-ember, plum-lilac, olive-bone, charcoal-red, sea-green-mint), so the
  last five dark things hold tone steps at 1x and are not one black shape.
- `ROUTE_HAND` rows for Hollowling, Dimmoth and Nocturne are deleted; `FORM_BY_NAME` keeps every row.
- The Gloom family is now hand-drawn end to end.

### Changed
- Thistlewick's side leaves have a shoulder and a point, so they read as thorns.
- Duskwisp's doorframe is broken at the top and drawn in dashes, so the body stops reading as a
  cabinet.
- Grimlet's book sits lower, with the jaw line clear of it.
- Shadeling has a rim on the far edge as well as the near one.
- Veilpup's veil has two notches in the hem, so it reads as cloth.
- Veilhound's mane is rounded tufts with a curl, not spikes.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.171] — The Gloom lines, hand-drawn

### Added
- Shadeling: a low shade with a torn hem, two tone steps and an amber rim under its eyes.
- Duskwisp: a tall cloak holding a pale doorframe it made itself, with a hand it is practising.
- Veilpup: a grey pup under a veil of mist, pale stone eyes and pawprints that fill with fog.
- Veilhound: a long blue-grey hound with a crest of fog tufts along the back and a bark from three
  directions.
- Grimlet: a small hooded reader with an open cream book at its chest.
- One material per species (indigo-amber, slate-dusk, mist grey-green, hound blue-grey, warm brown),
  so five dark things keep tone steps at 1x and are not one black shape.
- `ROUTE_HAND` rows for Shadeling, Veilpup and Grimlet are deleted; `FORM_BY_NAME` keeps every row.

### Changed
- Frostail's broom tail is four separated sweeps, not one wedge.
- Permafrost's ancient ice is two steps darker, so the green-grey shows in battle.
- Iciknight's sword meets the hand and its tabard is three icicles, not a cloud.
- Icikle's face is a hollow under a brow, not a box cut.
- Snowlet's coat is a step lighter, so it reads blue-white.
- Creepcap's dome has tone steps; Thistlewick's leaves hook down; Boughbeast's head is bigger;
  Hearthbug's face has a brow shelf; Cindertail's sparks sit on the tail tip.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.170] — The frost lines, hand-drawn

### Added
- Snowlet: a snow-fox kit with a tail pluming over its back and three ice shards along the spine.
- Frostail: a long snow-fox with a five-sweep broom tail and three icicles braided into its ruff.
- Icikle: a chipped teal icicle on two legs in its own puddle, with a melt line running down it.
- Iciknight: a tapered knight of blue ice, a narrow waist, a visor over the eyes and a meltwater sword.
- Permafrost: a very wide low mass on six legs, four plate seams, old shards on the shoulder.
- One material per species (snow, ridge blue, glass teal, knight violet, ancient green-grey), so the
  five cold things are not one pale animal.
- `ROUTE_HAND` rows for Snowlet, Icikle and Permafrost are deleted; `BUILD_BY_NAME` loses Permafrost;
  `FORM_BY_NAME` keeps all three.
- Snowlet, Icikle and Permafrost are in `SKIP_GENERATED`, because a generated sprite wins over a plan
  otherwise. The generated art stays on disk.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.169] — Slagmoor closes, hand-drawn end to end

### Added
- Creepcap: a rust cap on a cream stalk, walking on two root-feet, gills showing under a torn rim.
- Thistlewick: a bundle of thistle on two root-legs, five leaves hooking away, a violet head on top.
- Boughbeast: an old bough on four stumpy legs, bark grooves and a knot, apples under it, leaves on top.
- Hearthbug: an iron beetle with an oven door on its back and a hot seam at the hinge.
- Cindertail: a thin serpent in one long S, a bright edge down its back, sparks off the tail tip.
- The five are in `SLAG_LANDMARK`, their `ROUTE_HAND` rows are deleted, and they are in
  `SKIP_GENERATED` because their generated sprite is worse than the plan; that art stays on disk.
- Four nits closed: Basaltine's hexagon edge, Monolith's empty ring (rivets), Obsidrake's shards at
  world size, Scoria's pale face patch.
- Slagmoor now has no sprite on a generic plan: 11 evolutions and 9 single-form species, all hand-drawn.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.168] — Batticlaw, and Slagmoor's four landmarks

### Added
- Batticlaw has a plan of its own: a narrow body hung under two ragged sails, sky under each wing,
  copper barbs down both leading edges, two fangs and a gold code beside the beak. It is in the air,
  with the feet tucked, so it cannot read as Shalefist. `art:motion` finds no pair at or above 0.9.
- Basaltine: a basalt hexagon stood on end on four short feet, lit top facet, a hot seam low on the face.
- Monolith: a standing stone on a plinth, three rings cut across it with copper wire in the grooves.
- Obsidrake: a low faceted drake, five glass shards on the back, the fire showing through one facet.
- Scoria: a pumice lump on three feet, pores of three sizes, a gold heart seen through the biggest hole.
- Their four `ROUTE_HAND` rows are deleted. Their `FORM_BY_NAME` rows stay: the plan replaces the
  drawing, not the form.
- Those four had generated sprites (a pot, a cube, a dragon, a golem). `creatureGrid` now skips the
  generated sprite for those four names, so the plans show; the generated art is untouched.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.167] — Slagmoor evolutions, first ten

### Added
- Ten hand plans for Slagmoor's evolutions, the first half of the route: Shalefist, Bedrockon,
  Cobbleknight, Flintlance, Marlcarapace, Quarryclaw, Sandwrithe, Slagmaw, Magmafang, Sootclaw.
- Each carries its own saturated material (warm shale, dressed kerb stone, blue-grey flint, cool slag
  red, crust over a gold seam, and the teal of the riverbank) instead of the shared type colour, so
  ten creatures are not one beige animal.
- `slagEvo` is the entry point, with `SLAG_EVO` naming the eleven species of the route's evolutions.
- Batticlaw is the one left. It stays off `SLAG_EVO`, so it keeps its generic plan until it is drawn.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.166] — Route 1 faults closed out

### Changed
- Titanslate's trunk is one slab with a straight top edge, and the three shoulder steps sit on that edge.
- Galecrest's crest is three upright shards standing clear of the crown, with sky between them.
- Coralcrest's stubs each fork once, with rounded tips and a varied length.
- Slitherfin's head has one eye with a white, a pupil and a lit pixel, a brow, and a jaw of two parts.
- Driftwing's bell is cut flat at the rim, with five scallops hanging below it and the tendrils on them.
- Cragjaw's back slabs are the body's own rock with a lit top edge, not slate rails.
- Coilfang's top loop sits lower and is drawn after the neck, so the two loops cross.
- Accepted as they are: Coralcrest's fringe, Tempestrel's patch, Swoopclaw's heel stone, Mossheart's
  floor, Elderfrond's mane, Oakenby's leaves, Thistlevine's hooks, Sparkspur's brows, Songstorm's wings.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.165] — The Route 1 detail faults, and Coralcrest again

### Changed
- Coralcrest is a thicket of short stubs off a wide trunk, so nothing reads as a raised arm.
- Titanslate has a narrow neck with a shoulder slab that ties the head into the stepped back.
- Slitherfin's loop turns out of the picture plane: the front arc is thick and lit, the back arc thin.
- Tempestrel's crown cap is moved above the eye line, so the face has a brow and not a bar.
- Swoopclaw has plain toes and one stone set into the heel of one foot.
- Galecrest's crest is one fin swept back along the head and down the nape.
- Mossheart's opening has an inner wall, a lit lip and a floor, so it has depth.
- Elderfrond's mane has a lit top plane and a dark under edge.
- Oakenby's leaves are broad with a midrib.
- Thistlevine's thorns are hooks that curve away from the shoulder, with lighter tips.
- Sparkspur's face is the family eye with a brow each, not a white block with a bar.
- Driftwing's bell has five scallops on the rim, and the tendrils start from it.
- Cragjaw's jaw is the same rock as the body, with a lit top edge.
- Coilfang's top loop is drawn after the neck, so the two loops cross.
- Songstorm's wings have a gap at the shoulder and a different fold on each side.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.164] — Ten Route 1 shapes fixed at the cause

### Changed
- The ten Route 1 shapes whose fault was the shape itself are rebuilt, each at the cause and not patched over:
  Titanslate gets a stepped back and an overhanging jaw, Slitherfin a true crossing loop, Coralcrest two side stems
  that fork, Tempestrel a skull with the pale mask inside it, Swoopclaw stones held between the toes, Galecrest a
  shaped crest and a crag that shows, Mossheart a slow hill with a real opening, Elderfrond a mane drawn as one mass
  with cut edges, Oakenby leaves on a trunk neck, and Thistlevine a thorn collar that reads at 1x.
- Every pose and animal that already worked is kept, and every face keeps the family read: an eye with a white, a
  pupil and a lit pixel, a brow each, and a mouth or jaw of two parts.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.163] — The Volt and Stone Route 1 evolutions follow the drawn sheet

### Changed
- The last five Route 1 evolutions on the generic knob table (Sparkspur, Driftwing, Cragjaw, Titanslate, Coilfang)
  are drawn again from the owner's sheet, and the animal separates them before the colour does: a fox upright on
  two legs, a jellyfish bell on trailing tendrils, a hunched rock boar with a plough jaw, a quarry golem on four
  columns, and a copper serpent coiled in visible loops with its head raised.
- Every one of the five has the family face: an eye with a white, a pupil and a lit pixel, a brow each, and a mouth
  or jaw built as two parts.
- `Driftwing` lost its `ROUTE_HAND` row, and `Titanslate` and `Coilfang` lost their `BUILD_BY_NAME` knob entries: a
  sprite with a plan of its own must not be reshaped by the shared knob afterwards.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.162] — The Tide Route 1 evolutions follow the drawn sheet

### Changed
- The seven Tide Route 1 evolutions (Frothfin, Brinemaw, Slitherfin, Mawtide, Skatide, Coralcrest, Marshwake) are
  drawn again from the owner's sheet, separated by the animal first: an otter on its hind legs, a seal sitting with
  its mouth open, a serpent coiled upright, a gulper with one huge mouth, a flat skate under two sails, a coral
  thicket with the face worn into its trunk, and a bowl of pondwater on wading stilts.
- Every one of the seven has the family face: an eye with a white, a pupil and a lit pixel, a brow each, and a mouth
  or jaw built as two parts, because a one-piece mouth reads as a slot at 1x.
- Coralcrest is drawn in the Tide blue-teal, not the sheet's red: the second type is Stone, and red from a second
  type is the fault the owner flagged. Every branch starts inside the trunk, so nothing floats.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.161] — The Gale Route 1 birds follow the drawn sheet

### Changed
- The six Gale Route 1 evolutions (Skyswoop, Tempestrel, Warblewing, Songstorm, Swoopclaw, Galecrest) are drawn
  again from the owner's sheet, separated by stance and silhouette before colour: a compact owl with folded
  primaries, a glider as wide as the frame, a small perched songbird with one wing open, a tall singer with a gold
  crest, a hovering raptor with talons down, and a cliff eagle planted on a crag.
- Every one of the six now has the family face: an eye with a white, a pupil and a lit pixel, a brow each, and a beak
  built as an upper and a lower mandible, because a wedge reads as a plank at 1x.
- Warblewing and Swoopclaw lost their `ROUTE_HAND` knob rows: a bird with a plan of its own must not be drawn by the
  generic route row first.
- Colour follows the sheet rather than the Gale blue: green for the Skyswoop line, slate for Warblewing, navy for
  Songstorm, russet for Swoopclaw, dark brown for Galecrest.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.160] — The Verdant Route 1 evolutions follow the drawn sheet

### Changed
- The twelve Verdant Route 1 evolutions (Thistlevine, Briarwold, Loamling, Mossheart, Frondrake, Elderfrond,
  Oakenby, Timberlord, Vinewrithe, Petalash, Stalkthorn, Rootgrave) are drawn again from the owner's sheet: the same
  silhouette, pose, carrying feature and colour family, with a real face - two eyes with a value split, a brow each,
  a mouth that reads at 1x - instead of two dots on a blob.
- Thistlevine and Loamling lost their `ROUTE_HAND` knob rows: a sprite with a plan of its own must not be drawn by the
  generic route row first.
- Thistlevine and Briarwold have no crop on the sheet, so they follow their field note and the family the sheet draws,
  and say so in the release note. Mossheart is a mound rather than the sheet's barrel, because the note calls it a hill.
- Art only: no stat, move, encounter, price, prop, person, room, tile or layout changed. No pack.

## [0.76.159] — The battle answers the press

### Added
- Four kinds of damaging move, read from the move's own power so nothing is stored and no save changes:
  **Plain** (40 power) resolves on the press with no meter, **Charge** (55) holds to build and pays ×1.65 in a gold
  band, **Risk** (65) is one coin at the odds printed on the card (×1.9 or ×0.7), and **Timing** stays the strike bar
  for the heavy moves. The kind is printed on the move row before the move is picked.
- The ACT panel shows the calm it is building, with the same pips as the Mercy panel, and a calmed creature settles
  once on each accepted act and loses colour as it does. A spareable creature carries a CALM chip beside its type.

### Changed
- The first battle line now lands on the frame of the action (7-9 ms measured, was about 650 ms), and the panel comes
  back 220 ms after the last line instead of waiting a full beat. The beat between lines is unchanged.
- A damaging move leans in for 150 ms before the store resolves it, so the pose leads the hit instead of arriving with
  it, and the attacker settles afterwards instead of holding the attack pose for a beat.
- A strike paid above ×1.65 prints its multiplier under the damage number, so the coin's number and the damage agree.
- No creature art, sprite, palette, prop, room, tile or map changed. No stat or balance number changed. No pack.

## [0.76.158] — The flat-creature line closes

### Added
- Per-sprite settings for the form plane (`FORM_TUNE`): which planes a sprite may have, how far down the lit plane
  reaches, where the shadow starts, a height no plane may pass, how strong each step is, and how wide a mark is held.

### Changed
- Rootling (29% → 21% owned, no lit plane), Cloudpup (20% → 19%, stronger shadow) and Basaltine (30% → 19%, no plane
  above the cream lid) now take the light pass. Coalit and Veilpup stay exactly as drawn: with the grey kept out the
  shell only darkens, and the cream ruff turns white and the face washes out. Both are recorded with their sheets.
- The line is closed: 44 of the 83 base sprites are lit, 37 were measured as already shaded and left alone, and 2 stay
  as the owner drew them. 44 + 37 + 2 = 83, with a row for each in `measures.json`.
- No stat, pose, prop, person, room, tile or palette entry changed. No pack.

## [0.76.157] — The plane follows the form

### Added
- A plane built from the silhouette instead of the sprite box, for the near-black, slate and white bodies. Every body
  pixel gets a depth reading (distance from an empty pixel, four-way, capped at six) and a height, and the lit plane
  starts at the top of the shape and on the top-left rim. Shadow falls on the bottom third and only where no mark is
  next to it. A thin part holds one tone, so a leg, tail or coil cannot carry a band.
- Light stops at a mark: an eye, an eye white, a chest mark, a leaf crown, a band, a cap or a muzzle keeps its exact
  colour, and the two pixels around it are skipped. A face is never put in shadow.
- A step is written only when it stays in the body's material (same hue family, no more than 12 points more saturated,
  at least 8 luma away); otherwise the pixel keeps the body tone.

### Changed
- Vinesque (21% → 14% owned, 10 → 14 tone bands) and Monolith (19% → 19%, 10 → 11) now take the light pass.
- Rootling, Cloudpup, Coalit, Basaltine and Veilpup stay exactly as drawn: a cap rim band, no gain, a grey plane on a
  black shell, a grey wedge in the lid cream, and a cream chest mark turned white. Each is recorded with its sheet.
- The plane is chosen by a sprite set, `FORM`, so the 39 sprites that were already lit keep their exact numbers,
  masks and colour count.
- No stat, pose, prop, person, room, tile or palette entry changed. No pack.

## [0.76.156] — The light pass learns to step a neutral body

### Added
- A neutral step for a body with under a quarter saturation. The step is built from the body's own channels
  (a shadow multiplies them, a lit plane lifts them toward white) instead of being looked up in the palette, so an
  olive stays olive and a slate stays cool. A near-black body gets lit planes only.
- 27 palette entries for that step, in eight sets with the body's own cast: Rootling olive, Coalit black and
  violet-black, Cloudpup slate, the Basaltine pot and Monolith belly slate, the Veilpup flank, the cool white, and
  the Monolith ochre band. A body above a quarter saturation cannot take them.
- A family guard (a plane may not be more colourful than the body it sits on) and a mark guard (a rare colour far
  from the body's own value in luma is a mark and is left as drawn), each tried with the marks held and without.

### Changed
- The neutral step is selected by a sprite set, `NEUTRAL`, which is empty in this release. All seven sprites it was
  built for — Vinesque, Rootling, Cloudpup, Coalit, Basaltine, Veilpup, Monolith — were retried at 1x and 4x and
  every one still loses a face or a mark to the plane, so all seven stay exactly as drawn. The face on these bodies
  sits in the middle of the diagonal, which is a question of plane shape, not of the step.
- None of the 39 lit sprites moved: every one keeps its 0.76.155 numbers, identical silhouette mask, and 18 colours
  or fewer. The neutral entries are kept out of the table the drawing samples.
- No sprite, stat, pose, prop, person, room or tile changed. No pack.

## [0.76.155] — The lit art in every view, and the rest of the roster measured

### Changed
- Checked every view that draws a creature at 1x: wild encounter, trainer battle, party, box list, field guide and the
  world roamer. All of them draw the lit picture; the measured share of the commonest colour in each view matches the
  pass, not the flat original. No wiring changed.
- Measured the other 44 base sprites on the same rule as 0.76.154 (owned share above 26%, or ten tone bands or fewer).
  37 of them already read with real shading and stay untouched.
- 7 were candidates: Vinesque, Rootling, Cloudpup, Coalit, Basaltine, Veilpup, Monolith. Each took the pass at the normal
  and the gentle setting, and each came out worse — the step crossed from rock, slate or white into grey or violet, so it
  read as a second material rather than a shadow. All 7 stay exactly as drawn, and are the set to revisit when the pass
  learns to step a low-saturation body.
- No sprite, palette entry, stat, pose, prop, person, room or tile changed. No pack.

## [0.76.154] — The eighteen that were left alone now light

### Added
- 65 palette entries, each a real step of value in a body colour's own hue: three steps down and one up for each of the
  eighteen bodies the light pass had no neighbour for. Nothing existing changed; the shared palette gained only what
  was needed.
- The 18 sprites 0.76.153 skipped now take the pass: Rayfin, Breezlet, Snowlet, Driftling, Flurrit, Petalpuff, Bubblit,
  Frostcub, Foamwright, Pipwing, Umbrawraith, Sunbloom, Nightwarden, Gritling, Fernick, Battic, Thundershrike, Hearthbug.
  All 39 lit base sprites are now at or below 32% owned by one colour.

### Changed
- An eye or a highlight now means bright *and* small. The old rule protected every pixel above luma 205, which on a
  white-bodied sprite is the whole creature; that alone is why eight of the ten were flat.
- The light bands are cut on each body's own quantiles (30th, 55th, 72nd, 80th percentile of the diagonal) instead of
  fixed positions, so no band can hold more than 30% of the body.
- A step now keeps the material's hue: a palette entry more than 26 degrees away is refused. This removes the violet
  speckle on the Battic wing and the Thundershrike feathers, and keeps the Hearthbug red and the Fernick leaf green.
- The colour budget folds the rarest colour into its nearest surviving neighbour and follows the chain, so it cannot
  stall at 19 colours and it never folds an eye unless the sprite cannot fit otherwise.
- Four sprites take the pass gently (smaller step, no extra band): Umbrawraith, Sunbloom, Nightwarden, Gritling.
- No stats, poses, props, people, rooms, tiles or gameplay values changed. No pack.

## [0.76.153] — The light pass across the flat half of the roster

### Added
- Eighteen more base sprites take the light pass: Coralit, Flintlet, Wickling, Dynamo, Zaplet, Permafrost, Cindertail,
  Acorny, Kitewing, Hollowling, Gulpip, Fluffin, Joulet, Ashling, Stalklet, Eelip, Nocturne and Voltmane. With Dimmoth,
  Shadeling and Mossip from 0.76.152, 21 of the 83 base sprites are lit.
- The 23 were picked from the measured flat list written in 0.76.152, not from a new guess: one colour owning at
  least a third of the body, or a small palette with few tone bands.

### Changed
- The pass keeps each pixel's own tone as its base instead of the average of its material. Averaging replaced detail
  the owner drew and made busy sprites more one-colour, not less.
- Eyes and highlights are protected from the 18-colour budget and fold last, so the face never changes; every sprite
  lands on 17 or 18 palette colours.
- The outline is the palette's own navy, `#202039`, not `#1a1a2e`, which was not a palette entry.
- No sprite keeps one colour on most of its body. The silhouette mask is identical before and after on all 21, checked
  pixel by pixel, and every eye pixel keeps its exact colour.
- Eighteen sprites were tried and left unchanged, with reasons: Rayfin, Breezlet, Snowlet, Driftling, Flurrit,
  Petalpuff, Bubblit, Frostcub, Foamwright, Pipwing, Umbrawraith, Sunbloom, Nightwarden, Gritling, Fernick, Battic,
  Thundershrike, Hearthbug.
- No stats, poses, props, people, rooms, tiles or gameplay values changed. No pack.

## [0.76.152] — Flat creatures: a pilot, and three sprites lit

### Added
- `src/game/creatureLight.ts`: one code light pass for a finished creature sprite. It keeps every pixel where
  it is, splits the body into up to three materials by hue, gives each a warm lit plane top-left, its own tone in the
  middle and a cool shadow plane bottom-right, dithers the mid-to-shadow step in 2x2, lights the top-left silhouette edge,
  and turns the existing outline ring navy `#1a1a2e`. Eyes and highlights stay as drawn. A near-black material is lifted
  before the split, so a one-tone body can still take a plane.
- The pass is on for three sprites only: Dimmoth, Shadeling and Mossip, which measured flattest of the 83 base sprites.

### Changed
- The same three were redrawn from their field notes through the intake as the other half of the pilot. The redraw is
  not shipped: it lost the legs and antennae of the Dimmoth and the moss fringe of the Mossip, and on the Mossip it came
  back with the same colour count, tone count and value gap as the flat original.
- No single colour owns the body of the three any more: 57% to 34%, 64% to 38%, 50% to 26%.
- No other creature changed. No prop, person, room or outdoor tile, and no gameplay value. No pack.

## [0.76.151] — The last sixteen interiors, and the whole set checked for rooms that look alike

### Added
- The sixteen remaining interiors take the interior pass: alder_bridge_office, alder_cooperage, rook_cellar,
  bell_lamp_room, bell_wool_loft, salt_net_loft, salt_brine_house, copper_assay_office, copper_dye_works,
  copper_mold_loft, fen_apothecary, fen_reed_loft, thorn_cider_cellar, thorn_grafting_shed, thorn_press_room and
  bell_vault_ossuary. Each tint comes from the room's trade and its zone's own colour, and no two rooms in one zone
  share a tint.
- The dye works is the one room in the game with a strong hue (`#8f3f6a` plum at 45%), because dye is the trade.

### Changed
- The Cooperage and the Hum Cellar measured 10 apart as floor colours, so the cooperage went wet green-brown and the
  cellar cold blue-grey earth; they are now 28 apart. The Cider Cellar was 7 from Tamsin's House and went darker and
  redder.
- All 23 interiors are now done. The closest pairs left are among the seven rooms finished in 0.76.149 and 0.76.150,
  which this pass was told not to touch.
- No collision, footprint, prop or gameplay value changed. No pack.

## [0.76.150] — The interior rule gets lighter, and five more rooms take it

### Changed
- The interior seam is now `#1a1a2e` at half strength (mixed 50% into the pixel under it), and the 2x2 dither is gone
  indoors. A room is stretched to the viewport, so one source pixel is about 5 screen px: the old seam was a 5 px bar
  and the dither about 10 px, against 1 px and 2 px outdoors. The workshop and the vault were re-baked with the rule,
  so all seven rooms match; their tints did not change.
- Brann's House takes a warm wash `#b8804a` at 14% and Tamsin's House `#c09360` at 13%: lived-in, the fire still in
  the boards, and the two are told apart by a softer, lighter warmth.
- The Quarry Office takes a cold blue-grey wash `#5f6f8a` at 48% and The Counting Room a dry green-grey `#6f8a80` at
  46%: worked in, not lived in. Both floors are warm brown under the boards, so these two need about half the floor
  replaced before the stone reads cold, and they take different casts so they stay apart.
- The Drowned Shift takes a deep teal wash `#3f7f86` at 30%: the wettest, strangest room in the game, and the only
  interior with blue-green in it. Its water tile keeps its own blue.
- No room needs an animated tile: `tileStrip` and `tileImage` are called nowhere, so every room is baked statically
  with the wash included.
- No collision, footprint, prop or gameplay value changed. No pack.

## [0.76.149] — The interior pass gets its method: Rook's Workshop and The Bell Vault

### Added
- The interior version of the stage-3 world pass, in `src/game/tileArt.ts` (`roomPass`, `roomSeams`, `ROOM_WASH`) and
  wired per room in `src/ui/tiles.ts`: a per-room wash, one diagonal light per 16x16 tile (lit corner 5% toward
  `#fff0d2`, shaded corner 8% toward `#2e3a5c`, the step dithered at 4% on `x + y` 19-20), a four-pixel falloff toward
  walls (10/7/4/2%), and one pixel of `#1a1a2e` where a wall meets a floor, drawn by the wall only.
- Rook's Workshop takes a warm dim wash `#a0673a` at 16%: warmer, same value, so the forge light does not brighten it.
- The Bell Vault takes a cold blue wash `#3f5375` at 34%: the first room with no sky, measured bluer and darker than
  Vesper Keep's ground.

### Fixed
- The brief called bell_vault the last outdoor zone; it is `kind: 'interior'` and drawn by `tileArt.ts`, so it was
  done with the interior method. The outdoor ground pass finished at vesper_keep in 0.76.148.

### Notes
- Interiors are drawn at 4x, so a 1 px seam is 4 screen px and a 2x2 dither is 8: both are heavier than outdoors.
  The seam is kept to walls only, and no line is drawn between two floor tiles.
- No collision, footprint, prop or gameplay value changed.
- No pack.

## [0.76.148] — The fps column measures the frame window, and Highfen, Thornhollow and Vesper Keep take their ground

### Fixed
- `perf:budget` printed the `fps` column from one 500 ms HUD sample read once at the end of a scenario, so one slow
  first frame printed 34 FPS for a window whose median frame was 17.5 ms. The column is now `1000 / median` from the
  window's own frames, and the HUD sample is printed beside it as `meter`. No frame rate changed: a 10 s walk sampled
  every 200 ms read 52-57 FPS throughout.

### Changed
- Highfen takes a fen-teal wash `#7fb3b0` at 40% and a wet pale fog `#dbe6e4`: bluer and wetter than Coppervale's dry
  verdigris.
- Thornhollow takes a deep pine wash `#30553c` at 46% and a pale moss fog `#dee3d4`: the darkest ground of the walk,
  with the path mossy under the same tint.
- Vesper Keep takes a grey-lilac wash `#8a86a8` at 40% and a dusk fog `#dcdbe8`: the one zone of the walk that is not
  green, and its grass goes with the stone.
- Every earlier zone keeps its tint and mix.
- No pack.

## [0.76.147] — World art stage 3: Bellwether, Saltmarch and Coppervale take the cold out of the foundry

### Changed
- Bellwether takes a cool stone wash `#b3bbc9` at 34% and a pale night fog `#dde2ea`: the first cold breath after the
  foundry, cool and pale but with the town's own warmth still under it.
- Saltmarch takes a salt wash `#d9e6e8` at 42% and a salt-white fog `#eef4f4`: colder and brighter than bellwether, so
  the step is felt twice.
- Coppervale takes a verdigris wash `#8fc39f` at 44% and a green-white fog `#e4ecdf`: the green comes back, as the
  green of weathered copper.
- Flowers, water and bridges keep their own colours under the wash; the navy seam and the ground light are the same
  rules as 0.76.144 to 0.76.146.
- No pack.

## [0.76.146] — World art stage 3: Cairn Hollow breaks the grey, then the Ashgate and the Foundry Yard turn to fire

### Changed
- Cairn Hollow takes a violet wash `#a98ad8` at 45% and a pale lavender fog `#e4e6f4`: the first ground in the game
  with a real hue, because this is where the weather stops.
- The Ashgate takes a clay wash `#c9774f` at 40% and a warm gate fog `#e6c2a6`.
- The Foundry Yard takes a rust wash `#e8804a` at 45% and a hot fog `#eec1a0` over its darker palette.
- The wash now has a per-zone mix strength, because a light mix of any hue over dark olive still measures as grey.
- All three zones get the stage-3 ground pass: one light, three value steps, 2x2 dither, and the 1 px navy seam only
  where two surface kinds meet.
- No pack.

## [0.76.145] — World art stage 3: Slagmoor Road and Slagmoor take their own ground light, wash and fog

### Changed
- Slagmoor Road takes a rain-slate wash `#b4c2c9` and a cold fog `#d3dbe2`, so its ground reads colder and wetter
  than the valley it leaves.
- Slagmoor takes an ash-dust wash `#c3b7ab` and a warm fog `#ded5cc`, so the town air reads thicker and drier than
  the road that leads to it.
- Both zones get the stage-3 ground pass: warm lit corner top-left, mid plane, cool shaded corner bottom-right, 2x2
  dither on the mid-to-shadow edge, and the 1 px navy `#1a1a2e` seam only where two surface kinds meet.
- The per-zone fog is now a second background layer on the map element itself: one paint, no extra element, no extra
  compositing layer.
- No pack.

## [0.76.144] — World art stage 3: the starter ground takes one light, a mint wash, one navy seam and a border fog

### Changed
- The starter route and the starter town's ground take a pale mint wash (`#cfeadd`, from the route's mood tint), so
  the ground sits one step behind the sprites.
- Every ground cell gets the same light as the people and the props: a warm lit corner on the upper left, the mid
  plane, a cool shaded corner on the lower right, and the 2x2 dither on the mid-to-shadow step.
- One 1 px navy `#1a1a2e` line where two different surface kinds meet on flat ground, and nowhere else: two tiles of
  one kind never draw a line, so there is no grid.
- A per-zone fog fades the map edge into a pale wash (`#dcefe8` on the route, `#e6efe4` in the town). It sits on the
  ground layer, under every actor, and it is one static element, so it costs no frame time.
- No pack this stage.

## [0.76.143] — World art stage 2: every prop takes the same light, and three odd pieces join the set

### Changed
- Every prop in `propArt.ts` now takes one light: warm plane top-left, mid band, cool plane bottom-right, with the 2x2
  dither on the mid-to-shadow step of any patch over 8 px. Patches under 12 px keep their own colour, so staves, candles
  and knobs survive.
- Every prop gets a single 1 px navy `#1a1a2e` outline around its outside. Openings the prop has are left open.
- The net rack, the loom and the herb drier take a backing panel, so the outline wraps the prop and not every thread.
  The assay scale's beam goes from 1 px to 2 px so it survives its own outline.
- Three new dreamcore kinds, drawn but placed nowhere: `odd_armchair`, `odd_door`, `odd_chair`.
- No pack this stage.

## [0.76.142] — World art stage 1: the player and every NPC take one light, three steps and a navy outline

### Changed
- Every person sprite (`personCell`) now files each pixel under its material, then lights it once: warm plane on the
  top-left, mid band across the middle, cool plane on the bottom-right, with the 2x2 dither on the mid-to-shadow step of
  any surface over 8 px.
- People get a single 1 px navy `#1a1a2e` outline outside the silhouette. No person edge is black or grey any more.
- Every person carries a second cloth colour (belt and cuffs), and the glasses and eye rims take the navy instead of
  their old grey.
- No pack this stage.

## [0.76.141] — Kitewing's teal and cyan planes, and coralit's light end lifted

### Changed
- Kitewing repainted by exact colour: teal and cyan wing planes (`#125961`, `#1f7a86`, `#2fa8bb`, `#47cfe0`,
  `#7ceaf5`) with the cream belly kept light and the beak and feet kept orange.
- Coralit was repainted by exact colour a second time, with the light end lifted to `#f9d8e5`. The cell came out paler
  at 1x and its gap fell from 112 to 101, so it was rolled back: the shipped coralit cell is unchanged from 0.76.140.
- No pack this pass.

## [0.76.140] — Cobblet's slate stones, coralit's berry planes, and snowveil's brow back in ink

### Changed
- Cobblet repainted by exact colour: the four stones are slate (`#4d5a80`, `#58658c`, `#67759e`, `#8698a6`) with the
  pale top stone kept cream, so the dark end of the body no longer sits under the ink slot.
- Coralit repainted by exact colour: a deep berry shadow `#a03a6b` under `#c94799` and `#d77eaa`, with `#e8a8c0` as
  the highlight. The face and the eyes are untouched.
- Snowveil: the brow and the eye go back to ink. One-key code change, `FACE_INK`, and no other key runs it. None of its
  planes are lightened.
- No pack this pass.

## [0.76.139] — Snowveil's purple half and monolith's slate bottom, both repainted by exact colour

### Changed
- Snowveil redrawn by exact colour: the purple half is `#6a63b0` with `#8b80d8` and `#b0a0f0` above and `#594586`
  below it, and the white half is untouched.
- Monolith repainted: the navy bottom half is slate `#4d5a80` and `#67759e`, with the cream crown and the orange band
  left alone.
- The krakenet `darkUnderside` step stays off.
- No pack this pass.

## [0.76.138] — Krakenet's tone step comes off, and the nine arms are measured on the drawing alone

### Changed
- The `darkUnderside` step is off krakenet: its 0.76.137 drawing puts a deep-mid teal on the arm tops itself, so the
  step is measured once without it. It goes back the same way if the arms stop reading.
- No pack this pass.

## [0.76.137] — Kitewing, krakenet and charco land; snowveil is held again

### Changed
- Snowveil is held: its lower indigo plane landed on the ink slot, so the lower right half of the cut is near black. It
  keeps its 0.76.136 sprite and its gap of 36.
- Kitewing redrawn: mid blue-teal tips and wing edges (`#2480a0`), a `#2262b0` lower-wing band and a `#2b6b62` body.
- Krakenet redrawn: a deep-mid teal `#0f8f7c` top band along every arm, with the pale mint underside kept.
- Charco redrawn: ash-grey crust on the head and the back edge, with no white pixels in it.
- Cobblet stays at 114 until a four-stone version holds.
- No pack this pass; the last pack was 0.76.128.

## [0.76.136] — Sunbloom's amber roots land; snowveil, kitewing and krakenet are held

### Changed
- Sunbloom redrawn: lemon petals with a highlight, an amber-orange band at the petal roots and a darker gold face disc.
  Gap 94 to 122.
- Snowveil keeps its 0.76.135 cell: the palette mapping took its indigo half to near black (9 colours, gap 36).
- Kitewing keeps its 0.76.135 cell: its tipped wings mapped as a dark mass and the body went near black (gap 21).
- Krakenet keeps its 0.76.135 cell: the top-edge band found no pixel, because every arm top is the ink outline.
- No pack this pass; the last pack was 0.76.128.

## [0.76.135] — Four pale sprites find their step

### Changed
- Flurrit redrawn: blue-tinted white head with an ice-blue light plane and slate-blue shadow side, steel blue into navy
  below, silhouette kept as a melt with drips and one long tendril.
- Rayfin redrawn and added to `art.redraw.json`, so its own hue is taken.
- Snowveil keeps its 0.76.134 cell: the new cell collided with Gulpip at 0.902 in the idle frames, past the 0.9 line.
- Kitewing redrawn: a thick dark navy edge along the full wing root.
- No pack this pass; the last pack was 0.76.128.

## [0.76.134] — Two pale cubs find their middle tone

### Changed
- Frostcub redrawn: white top, ice-blue grey back and flanks, slate blue belly shadow, pink inner ears. Gap 1 to 137.
- Flurrit keeps its 0.76.133 cell: the new drawing had a white body on a white background, and the intake's
  background check stopped on it.
- Driftling redrawn: pale lilac top, violet sides and tendril undersides, deep purple at the tendril roots, plum outline.
  Gap 65 to 127.
- Rayfin keeps its 0.76.133 cell: the drawing moved the mean hue 20 degrees against a 15 degree limit, and the key is
  not in `art.redraw.json`.
- No pack this pass; the last pack was 0.76.128.

## [0.76.133] — The tone work closes, and a second gap number for reading

### Changed
- The intake prints a second value gap with the warm accents counted. It is a reading only: no gate fails on it and no
  cell is kept or rolled back because of it. The two numbers come out equal on all 83 sprites.
- Both gap numbers now measure the shipped cell. Sprites the intake pushes down for being thin read lower than before.
- The 0.76.132 step code stays out. Band reuse of a sprite's own colours is the only tone work.
- Charco stays at 114 with its rust belly block.
- No pack this pass; the last pack was 0.76.128.

## [0.76.132] — A rust grit belly block for charco

### Changed
- Charco redrawn with the warm grit belly as one solid rust-orange block, a cracked charcoal crust and ember dots.
- Wickling, coilit and krakenet kept their 0.76.131 cells: their tone steps did not lift the value gap.
- No pack this pass; the last pack was 0.76.128.

## [0.76.131] — A mist band above the fur line, a copper belly, and two more bands in code

### Changed
- Veilpup redrawn with the mist band above the dark fur line on the shoulders and back, silver-blue over cream.
- Coilit redrawn with a warm copper body, a cream-copper belly band and green only as a back sheen.
- Eelip takes a band along the underside of its cream belly, from its own colours.
- Charco takes a band along the underside of its warm grit belly, from its own colours.
- No pack this pass; the last pack was 0.76.128.

## [0.76.130] — A grey-beige wax band, a deeper krakenet shade, a mist band and a copper belly

### Changed
- Wickling redrawn with a grey-beige band over the lower wax and through the drip blobs.
- Krakenet's underside tone runs two rows deep along the lowest arms, without bridging a gap between arms.
- Veilpup takes a mid grey band under the chest mist, from its own colours.
- Coilit takes a mid copper band along its belly, from its own colours.
- No pack this pass; the last pack was 0.76.128.

## [0.76.129] — Mid tones from the sprite's own colours: a gold drip edge, a grey band, an orange core ring and a mid blue

### Changed
- The mid band now takes its tone from a colour the sprite already holds, so it cannot spend a colour slot or drift
  off the creature's hue.
- Wickling takes a mid tone at the wax drip edges, gritling a pale grey band under the sand cap, coalit a mid orange
  band round the ember core, and rimecolossus one mid blue between the body and the ice sheet.
- No pack this pass; the last pack was 0.76.128.

## [0.76.128] — A knocked-corner pebble, ice over the belly, a lit disc, two pale sacs, and mid tones in code, plus a pack

### Changed
- Coalit redrawn as one lump with a flat top and two hard steps on the left corner.
- Rimecolossus redrawn with the white ice sheet over the belly and hips and icicles off its edge.
- Sunbloom redrawn with a bright yellow face disc on a near-black stem and leaves; it joins the redraw list.
- Capacitoad redrawn with flat pale cheek sacs as the brightest part; it joins the redraw list.
- Krakenet's dark underside tone now wraps round the sloping lower edges, not just the flat base.
- Fernick, gritling and wickling take a two-row mid tone along the underside of their white mass.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.127] — A fiddlehead kit, a sand-topped grit, an ember crack, a lit candle, four stones and two eyes, plus a pack

### Changed
- Fernick redrawn with leaf-blade fur, a pale fiddlehead curl and a pale muzzle; it joins the redraw list.
- Gritling redrawn with a pale sand top and two thin arms held clear of the body; it joins the redraw list.
- Coalit redrawn with one smooth pebble and a wide white-hot ember crack with two branches.
- Wickling redrawn with a white wax column and one yellow flame under the frame edge; it joins the redraw list, and its
  leftover cast-shadow rim is painted to the flat background.
- Cobblet's third stone is now lighter than the bottom stone, so the stack reads as four stones.
- Flurrit redrawn with both eyes large, equal and well apart.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.126] — An open leaf face, a slush runnel, an ash chest and a stack of four stones, plus a pack

### Changed
- Acorny redrawn with the leaf wreath around a wide open pale face and two big eyes, and a smaller knothole.
- Flurrit redrawn off the circle: a tipped head and a base that melts sideways into a slush runnel, white over mid blue.
- Ashling redrawn with a pale ash chest and face, ember dots and a pointing finger; it joins the redraw list. Its
  leftover cast-shadow rim is painted to the flat background.
- Cobblet redrawn as four separate stones in four values on two stone feet.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.125] — Copper over the whole squirrel, a lit leaf crown, a white-hot core, a hard split, and shadeling's eyes split, plus a pack

### Changed
- Joulet redrawn with copper over the chest, both arms and the tail, and cream only on the face and a narrow belly.
- Acorny redrawn with the leaf crown as the widest lit mass, a near-black belly and one pale acorn block.
- Dynamo redrawn with the white-hot core at the centre of the cut and a blue rim on dark slate; it joins the redraw list.
- Flurrit joins the redraw list, but its new drawing cut as a ball and matched snowveil's silhouette at 0.933, so the
  0.76.124 art is kept and the redraw waits for a shape that is not a circle.
- Shadeling's dark eye gap widened to 3 px at 64 so the two slits read as two eyes.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.124] — A moss with ears and a flat base, an amber shoulder, a copper squirrel, an ice crown and a chipped flint, plus a pack

### Changed
- Mossip redrawn off the ball: flat base, torn top edge, two moss tufts standing up like ears.
- Shadeling redrawn with the amber as one solid block on the shoulder and front flank, and two eyes with a gap.
- Joulet redrawn with a copper back, near-black belly, white front tooth and a sparking tail; it joins the redraw list.
- Permafrost redrawn with a solid pale crown over the top third and a deep blue body.
- Flintlet redrawn with a near-black chipped body, a pale face plate, a broken tooth and a falling spark.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.123] — Ice over the whole shoulders, a lit moss, an amber flank and a charged eel, plus a pack

### Changed
- Rimecolossus redrawn with a white snow mass over the upper third, white forearm plates and a pale cairn stone.
- Mossip redrawn with one lit top plane, a dark damp underside and two pinprick eyes on the lit plane.
- Shadeling redrawn with an amber block down the light flank and two pale eye slits; it joins the redraw list.
- Eelip redrawn with a cream belly, an olive back, a bright spine band and a dark iron pipe; it joins the redraw list.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.122] — Crabble cuts again, a wider amber panel, thick ice, a two-tone snowveil

### Added
- The intake stops and names any drawing whose body the background mask would eat, before the cut runs
  (`INTAKE_BGCHECK_ONLY=1` runs the check alone).

### Changed
- Crabble redrawn with a dark maroon shell, so the mask finds the body.
- Nightwarden redrawn with the amber panel over half the coat front and a hood band joined to the shoulder.
- Rimecolossus redrawn with a thicker ice cap, a white shoulder ridge and a white plane on each fist.
- Snowveil redrawn with one bright mass and one deep indigo hollow and a hard edge between them.

## [0.76.121] — Three glass slabs, a lit coat panel, a bright ice crown and a foam top, plus a pack

### Changed
- Crabble redrawn with three thick pale mint glass slabs across the back and a solid lit top face on each claw.
- Nightwarden redrawn with one wide amber band on the hood and shoulder and one lit front panel; both thin rims are gone.
- Rimecolossus redrawn with a white ice crown and white lit tops on both shoulders and arms over a cobalt body.
- Foamwright redrawn with a solid white foam top half and a deep teal lower half; it joins the redraw list.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.120] — Dimmoth's three steps, sootling's wide plane, a lamplit warden and a glass-backed crab

### Changed
- Dimmoth redrawn with the pale wing plane over the upper two thirds and a cream chest band under the wick.
- Sootling redrawn with one continuous pale plane over the back, sides and front leg.
- Nightwarden redrawn with a warm lamplight edge on the left and a cool violet edge on the right.
- Crabble redrawn with big pale glass shards on a near-black maroon shell; it joins the redraw list.
- Krakenet is unchanged: the crown curl is part of the head, so the nine arms already count.

## [0.76.119] — Six redraws, krakenet's arms apart, and a pack

### Changed
- Dimmoth, sootling, monolith, cindertail, krakenet and cloudpup redrawn in one pass.
- Krakenet's new drawing has nine arms with gaps between them; its underside step now takes the sprite's own
  darkest tone of the same hue, so it spends no colour.
- Cloudpup's muzzle and eyes are light, so the face reads at 1x.
- Setup, Portable and zip built from `release/desktop`; the portable was opened once.

## [0.76.118] — The four thinnest, and krakenet's arms get their own undersides

### Changed
- Monolith, glacierine, cloudpup and dimmoth redrawn; glacierine, cloudpup and dimmoth join the redraw list.
- Krakenet's cut puts one dark palette tone on every lower edge, so each arm tip has a step of its own.

## [0.76.117] — Sootling's seams lift, rootling widens, a cable snake, and a pack

### Changed
- Sootling redrawn with the ember seams on top of the paws and a pale ash-grey muzzle and chest.
- Rootling redrawn with the pale plane over the whole crown and down the back.
- Coilit redrawn as a thin two-loop cable snake; it joins the redraw list.
- Krakenet redrawn with nine sunlit arms and two amber eyes.
- Setup, Portable and zip built from `release/desktop`.

## [0.76.116] — Rootling lifts, three new ones, and the portable exe opens

### Changed
- Rootling redrawn with a pale tan lit plane so its grin and eyes read at 1x.
- Snowlet, coralit and sootling redrawn; all three join the redraw list.
- Breezlet keeps its loose wisp on the 1 px floor.
- The 0.76.115 portable exe was launched: title screen up, no error dialog, closed cleanly.

## [0.76.115] — The next four, pinprick eyes, and a pack at last

### Changed
- Rootling, quarrycub, breezlet and rimecolossus redrawn; rootling, breezlet and rimecolossus join the redraw list.
- Mossip redrawn with two pinprick eyes, which matches its field note.
- Quarrycub keeps its loose gravel chips on the same 1 px floor as cindertail, pylonlet and staticub.
- Windows installer and portable exe built in `release/desktop`, the first pack since 0.76.79.

## [0.76.114] — Two flat sprites redrawn, and four new ones

### Changed
- Coalit redrawn with pale grey-cream lit planes over mid charcoal and a bright yellow ember throat.
- Sablet redrawn with a periwinkle hood and shoulder, indigo middle, navy right side and a cyan rim light.
- Mossip, stalklet, gneissel and staticub redrawn; mossip and stalklet join the redraw list.
- Pylonlet and staticub now keep their loose sparks, on the same 1 px floor as cindertail.

## [0.76.113] — Four more lit planes, and a coat that reads in the dark

### Changed
- Pylonlet redrawn as a slate post with a copper live wire and sparks.
- Cobblet redrawn with pale lit stone tops, moss between the stones and a near-black shadow side.
- Coalit redrawn with a lit brown top plane, glowing cracks and a bright ember throat.
- Sablet redrawn with a blue rim light on one edge and a violet edge on the other, so it reads on light ground.

## [0.76.112] — The thinnest four, and sparks that survive the cut

### Changed
- Snowveil, acorny, basaltine and thistlewick redrawn with a hard lit plane and a deep shadow plane, no ground shadow.
- Thistlewick is now a grey dusted thistle on a dark green body, which matches its field note.
- Loose pieces under 20 px still go, but cindertail keeps its sparks: it keeps every loose piece, every other key keeps the 20 px rule.

## [0.76.111] — A serpent, a stack, and the fog caught in the fur

### Changed
- Cindertail redrawn as a banded serpent with a forked tongue and an ember tail, as its field note says.
- Cobblet redrawn as a stack of four river stones, the smallest on top with the eyes.
- Kitewing redrawn with a navy back, bright cyan wing panels and orange beak and feet; now on the redraw list.
- Thistlewick redrawn with a brighter flower head and a lit green body, floor shadow removed; now on the redraw list.
- Veilpup gains pale fog wisps in the fur, inside the body outline; no floating marks.

## [0.76.110] — The last two shadows, and light put back into three dark sprites

### Changed
- Charco, coalit and scoria redrawn with lit top planes, no ground shadow, on the redraw list.
- Staticub and veilpup lose their ground shadow and pawprints; the old-mapping group is empty.
- Gneissel scaled to 0.83 and centred so the head sits inside the canvas.

## [0.76.109] — Five more shadows removed and gneissel out of the coil

### Changed
- Frostcub, pylonlet, quarrycub, rimecliff and scoria redrawn with no ground shadow, on the redraw list.
- Gneissel redrawn as a wide S-wave with the head left and the tail tip right, so it no longer matches nocturne ring.

## [0.76.108] — The old-mapping group starts: six shadows removed

### Changed
- Charco, cindertail, coalit, cobblet, gneissel and pebblit redrawn with no ground shadow, on the redraw list, so
  each takes its own drawing hue instead of the old mapping.

## [0.76.107] — Nine arms and a lit coat

### Changed
- Krakenet redrawn with nine separate arms, each curled inward, which matches its field note.
- Sablet redrawn with a wide light tan coat panel, a bright cream chest and a pale tail tip.

## [0.76.106] — Five redraws for 1x, and two field-note fixes

### Changed
- Boughbeast redrawn as a bark-brown bear under a lit canopy with orange fruit.
- Sablet redrawn with a lit chestnut panel, a silver chest wedge and a pale tail tip.
- Obsidrake redrawn with large pale facet planes and a pale plated chest.
- Battic redrawn as a chick hanging upside down, with copper fangs and no perch.
- Krakenet redrawn with nine arms curled inward.

## [0.76.105] — Six redraws with lighter planes

### Changed
- Umbrawraith redrawn as a low puddle with a hood fold, lavender top and pale eyes.
- Nightwarden redrawn in indigo with a lilac hood rim and clear shoulder and chest planes.
- Nocturne redrawn with a flat coil, a yawning mouth and a cream throat.
- Krakenet redrawn as a teal octopus with yellow eyes, cream undersides and an orange beak.
- Obsidrake redrawn with pale facet planes and a magenta eye.
- Battic redrawn as a warm brown bat with a cream belly and pale wings.

## [0.76.104] — The redraw list, permafrost and kindlet

### Added
- `art.redraw.json`: keys whose art is a full redraw take the new drawing own base hue, with no 15 degree limit and
  no keep-old revert.
- Permafrost redrawn as a low ice slab on four legs, with back spikes and pale eyes.
- Kindlet redrawn with a cream chest, a green flame tipped tail and a green fire bell.

### Changed
- Basaltine, emberling, spriglet and mothlet take the drawings that the stale small sources blocked.

## [0.76.103] — Six redraws, slate flint and the pale Hearthbug head

### Changed
- Flintlet redrawn in slate blue-grey with two big eyes, a chipped tooth and a gold spark.
- Basaltine redrawn as a squat basalt lump with moss shoulders and sleepy eyes.
- Hearthbug redrawn with a pale cream head over a red-brown shell and orange seams.
- Emberling redrawn as a coal with orange seams, a fire tail and a grin.
- Spriglet redrawn as a seed pod with a green crown and two bud horns.
- Mothlet redrawn with wings folded like an unopened letter.

## [0.76.102] — All 83 base creatures drawn, and the bar cut by the feet row

### Added
- Monolith and Nightwarden drawings: every base creature has art.
- Nocturne redrawn as a Gloom serpent, Flintlet as blue-grey flint with a chipped tooth.

### Changed
- The bar is a dark run wider than the feet row; a pixel with body colour over it is a foot or a leg and is kept.

## [0.76.101] — The bar shape test and the last five drawings

### Added
- Voltmane, Arcwyrm, Glacierine, Rimecolossus and Umbrawraith drawings.
- Hearthbug redraw, with the pale head and amber eyes checked at 1x and 4x.

### Changed
- The shadow bar cut uses a shape test: a full-width dark run is the bar, a narrow run under a narrow column is a
  foot or a leg and is never cut.
- Every sprite reports whether a bar was found and whether any pixel was kept back.
- All 83 drawings checked against their field notes.

## [0.76.100] — Shadow cut after the revert, batch thirteen part one

The hue guard used to revert a sprite by restoring its old rows, and that put the old shadow bar back. The order
is now clean, hue guard, islands, shadow bar, so a shape fix survives a colour revert. Every candidate pixel is
kept when there is body content above it, so a cut can only remove dark pixels under open space and never a foot
or a toe; the run prints how many pixels it kept for that reason. The Scoria depth rule is in: a bar two rows
deep, each row 20% wider than the feet row, with a narrower row above, is cut.

The drawn fallback art row is in the proof folder as `drawn-row.png`, labelled at 1x, with a line per creature.

Batch thirteen, part one: Joulet, Dynamo, Thundershrike, Snowlet, Grimlet and Nocturne went through the intake.

## [0.76.99] — The slate is fenced in

No new art. The slate hue did damage in 0.76.98: 68 of 70 sprites changed colour and gritling went from tan to
blue-grey. Two new guards stop it.

**Slate may only take a pixel that belongs to it.** A pixel can land on the slate ramp only when its own hue is
within 30 degrees of slate, or when it is a low-saturation blue-grey. A warm pixel — tan, orange, red, brown — can
no longer reach it.

**A hard limit of 15 degrees per sprite.** Every sprite is compared against its pre-slate mapping in
`old-index.ts`. If its mean hue would move more than 15 degrees, that sprite keeps the old mapping and the run
says so. 14 sprites hit the limit this run and kept the old mapping. The biggest movers the guard
turned back: pebblit 95 deg, charco 86 deg, scoria 50 deg, cindertail 38 deg, cobblet 31 deg, veilpup 29 deg.

**The two-row shadow bar.** The bar is cut two rows deep only when the second row is also wide and still more
than 20% wider than the feet above it. It ran on 16 sprite(s): Acorny, Cobblet, Coralit, Emberling, Finlet, Fluffin, Foamwright, Gneissel, Gritling, Gulpip, Kindlet, Marlbug, Permafrost, Pylonlet, Snowveil, Zaplet.
No foot and no toe is touched.

Value gaps under 100 are unchanged: krakenet 59, obsidrake 66, battic 68, boughbeast 68, hearthbug 77, sablet 87, flintlet 90.

## [0.76.98] — Palette slate, one-row shadow line, whole-set reproof

No new art. Three fixes, and every one of the 70 sprites was rebuilt through them.

**A slate blue is in the palette.** The table had mystic purple at #6658A6 and sky blue at #3FA9E8 and nothing
between them, so every blue-grey body landed on the purple and came out violet. `slate: #6E7F96` joins the extra
hues, with the same seven-step ramp as the others, so slate stays slate. This fixes the palette, not the art. Sixty-eight of the seventy sprites changed colour;
twenty-eight moved hue by more than 8 degrees. The biggest movers: gritling +169 (tan to blue-grey), ashling
-138, pebblit -120, charco -119, scoria -80.

**The shadow-line test is tighter.** The old test wanted the dark foot line to be 50% wider than the feet and cut
two rows. The new one wants a line that is 20% of the widest row, at least 6 px wide, with the row above clearly
narrower than it, and it cuts exactly one row — so a foot above the line is never touched. It fired on
18 sprites, and it now takes Cindertail. It still does not take Cobblet or Scoria: their bar is not one row, it
is two, so the one-row test passes over them. No foot was touched on any sprite.

**The spark rule** from 0.76.97 stays: a detached piece under 20 px of area is dropped, by size only. It fired on
10 sprites this run.

### Value gaps still under 100

shadeling 43, krakenet 52, obsidrake 66, battic 68, boughbeast 68, hearthbug 77, sablet 81. That is 7 of 70.

## [0.76.97] — Batch twelve, part two

Flintlet, Marlbug, Quarrycub, Gneissel and Capacitoad came in at 1024px, and Thistlewick came back redrawn with
its feet clear of the dust. Seventy species now have a generated sprite.

**The spark rule is in.** A detached piece under 20 px of area is dropped, by size only, never by shape, so a
tail flame or a plume that is part of the animal survives. It fired on Cindertail: seventeen sparks of 1 to 3 px,
and the fox is clean at 1x now. Flintlet keeps a 43 px spark above its fist, which is above the line and part of
the picture.

**The shadow-line rule is in, and it misses the three it was written for.** A dark line at the foot that is much
wider than the feet above it is cut, with one row above it. It fired on nine sprites (Ashling, Breezlet, Charco,
Cloudpup, Eelip and four more). It did not fire on Cobblet, Scoria or Cindertail: at 64 px their bar is not
50% wider than the feet, which is the test. The bar is still there on those three. The rule needs a second
condition, not a different idea.

Colour counts: 18 for all five new species, each for a named second plane. Thistlewick is 17 of 18.

Value gaps: marlbug 212/255, gneissel 184, capacitoad 164, quarrycub 144, thistlewick 106, flintlet 100.

### Weak at 1x

Flintlet is the weakest: a dark violet wedge with a pale grin; the grin reads, the eyes do not. Blue-grey art
keeps turning violet in the 18-colour palette, which is why Flintlet, Quarrycub and Gneissel all lean purple.

## [0.76.96] — Batch twelve, part one

Aetherplume, Hearthbug, Scoria, Cindertail, Gritling and Cobblet came in at 1024px and went through the intake.
Sixty-five species now have a generated sprite. Part two of the batch (Flintlet, Marlbug, Quarrycub, Gneissel,
Capacitoad and the Thistlewick redraw) is the next pass.

Colour counts: 18 for all six, each for a named second plane — Aetherplume (the slate plume fan against the pale
body), Hearthbug (the glow in the shell seams), Scoria (the lava in its chest), Cindertail (the flame in its
tail), Gritling (clay fists and feet on stone), Cobblet (the moss between the stones).

Value gaps: aetherplume 204/255, gritling 154, scoria 144, cobblet 144, cindertail 133, hearthbug 77. Gritling's
face step forced 547 px to ink, which is why its brow and teeth read on a pale body.

**A shadow remnant to fix.** Five of the six stand on a flat grey shadow. The mask removes the shadow itself,
because a neutral grey that close to the background is background. But the shadow has a one-pixel dark outline,
that outline touches the feet, so the island rule keeps it: Cobblet gets a bar at the base, Scoria a pale wedge,
Cindertail a wide base. The correct fix is a rule that drops the outline of a shadow, or a cut in the source
that does not take the toes. It is not fixed in this pass.

### Weak at 1x

Hearthbug is the weakest: a dark brown shell on a dark background, an orange seam that reads, and a face that
does not. The art gives its head, eyes and smile almost the same value as the shell. Cindertail's sparkles stay
as separate islands, so at 1x the fox is ringed by noise. Aetherplume, Scoria, Gritling and Cobblet hold up.

## [0.76.95] — Batch eleven

Four redraws went in as answers to the last pass, and two new species. Fifty-nine species now have a generated
sprite: Vinesque, Stalklet, Sunbloom and Boughbeast were replaced in place, and Thistlewick and Kitewing are new.

**The mouth is fixed in the art, never by the tool.** Stalklet has a wide open mouth with a pale pink interior
and thicker legs with foot pads. Sunbloom's smile is a pale cream curve on the dark face disc. Boughbeast's grin
is pale cream with light teeth against dark bark. The intake has no step that guesses a mouth: it only lifts
near-black features to ink, and it cannot invent what is not drawn.

**No generated sprite keeps a ground shadow.** The game draws its own. Petalpuff's shadow was already dropped as
an island, 181 px. Boughbeast's and Vinesque's shadows touch the body, so they were cut from the source; so was
Thistlewick's dust smudge. The mask change from 0.76.94 stays: a neutral background and a cream body are within
30 of each other, so a pale pixel is background only when it is neutral too.

**Vinesque is redrawn and it works.** It is a coiled rope standing on itself, no branch, the head about a third
of the height. The value gap went from 134 to 213 and the head reads at 1x. Kitewing's stiff kite wings keep
their hard edges; the mask does not round them.

Colour counts: 18 for Stalklet (the wooden legs and the pink mouth), Sunbloom (the stem and the leaves),
Boughbeast (the canopy and the apples), Thistlewick (the purple flower on its shoulder) and Kitewing (the blue
kite wings). 14 for Vinesque, which is one green.

Value gaps this pass: vinesque 213/255, stalklet 117, sunbloom 155, boughbeast 68, thistlewick 198, kitewing 100.
Sunbloom's face step forced 639 px to ink, which is why its dark disc is flat and its cream smile stands out.

### Weak at 1x

Thistlewick is the weakest: grey thistle on grey legs, and a pale line of the cut dust is left at its base.
Kitewing's chick is small between two large wings, and its open beak reads as a dark hole. Vinesque, Stalklet,
Sunbloom and Boughbeast hold up.

## [0.76.94] — Batch ten

Vinesque, Petalpuff, Stalklet, Rootling, Sunbloom and Boughbeast came in at 1024px and went through the intake.
Fifty-seven species now have a generated sprite; the drawn art is still the fallback for every one.

**The mask had a fault and it is fixed.** A neutral background and a cream body can be within 30 of each other
in every channel, so the flood fill walked into Petalpuff's cream puff and deleted it: the first run came out
as a black ring with a face. The mask now also asks whether the pixel is neutral. A tinted pale body is the
creature; only a neutral pale pixel is background. All 57 sprites were re-run through the fixed mask and the
1x row was checked again.

**The shadow rule.** Petalpuff's ground shadow is a separate island and the island rule dropped it, 181 px.
Sunbloom's shadow touches its stem, so the island rule cannot see it; it was cut off the source before the
intake, and the sprite is the flower, the stem and the leaves only.

Colour counts: 18 for Petalpuff (the gold seed heads and the lilac shadow side), Stalklet (the wooden seam and
the stilt legs), Rootling (the moss on its back), Sunbloom (the stem and the leaves) and Boughbeast (the canopy
and the apples). 14 for Vinesque, which is one green.

Value gaps this pass: vinesque 134, petalpuff 145, stalklet 101, rootling 121, sunbloom 187, boughbeast 214.
The face step forced 389 px to ink on Vinesque, 185 on Petalpuff and 465 on Sunbloom, where the face disc is
dark and the eyes are the only light thing on it.

### Weak at 1x

Vinesque is the one that fails, and the fault is the drawing, not the cut: a 4:1 tall thin vine in a square
frame becomes a 2px line at 64px. Boughbeast's face is lost at 1x, though the tree reads. Stalklet's legs are
1px. Petalpuff, Rootling and Sunbloom hold up.

## [0.76.93] — Batch nine, and pale creatures keep their faces

Permafrost, Shadeling, Hollowling, Veilpup, Dimmoth and Sablet came in at 192px and went through the intake.
Fifty-one species now have a generated sprite, all with the old drawn art still as the fallback.

**The intake now measures and fixes value.** Every run prints the value gap of a sprite: the distance between
its lightest and its darkest body colour, out of 255. A gap under 46 is thin, and there the darkest body colour
moves one palette step darker and the ink rim follows it down one step. On a pale body the intake also forces
the near-black features to ink, so an eye and a mouth keep full contrast whatever the body does. The art is not
touched; only the reduce changes. Every sprite's gap and its forced-feature count go into `intake.json`.

The six that failed on white now read: Cloudpup, Snowveil and Flurrit were re-run through the new step, and
all three have a face at 1x for the first time.

Colour counts: 18 for Permafrost (the ice plates on the stone), Shadeling (the lantern), Veilpup (the fog in
its fur) and Dimmoth (the pale wing panels, 17 of 18 used). 14 for Hollowling and Sablet, which are one cloth.
The six gaps this pass: permafrost 173, shadeling 148, hollowling 182, veilpup 189, dimmoth 127, sablet 91.

### Weak at 1x

Veilpup is the weakest: grey on grey, and the sad face and the fog both soften. Dimmoth's body is a dark mass
and its legs go; the pale wing panels do read. Sablet's face is one white patch at 1x. Permafrost, Shadeling and
Hollowling hold up.

## [0.76.92] — Batch eight: the Frost family

Icikle, Flurrit, Chillbug, Frostcub, Rimecliff and Snowveil came in at 192px and went through the intake.
Forty-five species now have a generated sprite, all with the old drawn art still as the fallback.

Colour counts: 18 for Icikle (the boot frozen in its puddle), Chillbug (the ice shell), Frostcub (the ice it
stands on), Rimecliff (the frost plates and the moss) and Snowveil (the scarf). 14 for Flurrit, which is snow
and nothing else.

The island rule kept every small island again: Flurrit's six snowflakes (12+10+8+8+7+6 px) and Snowveil's
fourteen ice bubbles (6+6+5+4+4+4+3+3+2+2+2+2+2+1 px). Nothing was dropped.

### Weak at 1x

Flurrit and Snowveil are white on white, the same fault as Cloudpup: the body reads, the face and the detail
nearly go. Frostcub's ice disc merges into its own feet at 1x. Icikle keeps its shape and its stubborn face.
Chillbug and Rimecliff hold up; Rimecliff is the best of the six.

## [0.76.91] — Batch seven

Basaltine, Obsidrake, Coilit, Staticub, Battic and Pylonlet came in at 192px and went through the intake.
Thirty-nine species now have a generated sprite, all with the old drawn art still as the fallback.

All six are allowed 18 colours, because each one carries a second plane: Basaltine's stone shell over a warm
belly, the gloss on Obsidrake's obsidian and its magenta belly, the sparkles along Coilit's coil, the sparks off
Staticub's needles, Battic's copper fangs and the live wire in Pylonlet's spine. Battic spends 17 of its 18.

The island rule did its job again: Coilit's seven sparkle flecks and Pylonlet's five are kept, and nothing was
dropped.

### Weak at 1x

Staticub loses its sparks, so at 1x it is a white spiky ball with no electricity in it. Coilit loses its
sparkles and reads as a green and copper coil. Basaltine is small and its dark shell goes muddy. Obsidrake,
Battic and Pylonlet hold up; Obsidrake is the best of the six.

## [0.76.90] — Batch six: the Ember family starts

Coalit, Wickling, Ashling, Sootling, Kindlet and Charco came in at 192px and went through the intake.
Thirty-three species now have a generated sprite, all with the old drawn art still as the fallback.

All six spend 18 colours, because every one of them carries a glow and the glow needs its own ramp: Coalit's
lava seams, Wickling's flame, the ember in Ashling's chest, the ember seams between Sootling's toes, Kindlet's
green lantern flame, and the warm grit in Charco's belly.

The island rule held as agreed: it dropped only Depthlamp's 198 px shadow and kept every small island —
Charco's five flying grit flecks (9+8+6+5+1 px), Kindlet's two sparkles (11+5 px), and the details from the
earlier batches.

### Weak at 1x

Ashling is the weakest: pale grey on pale, and the ember in its chest nearly vanishes. Coalit's lava seams read
as dark red lines rather than hot ones, so at 1x it is a dark ball with two eye dots. Wickling keeps its flame
and its shape but loses its angry face. Sootling keeps its shape; its ember toes thin out. Charco is the best
of the six.

## [0.76.89] — Batch five, and the shadow rule tells a shadow from a detail

Pipwing, Mothlet, Driftling, Swifttail, Cloudpup and Breezlet came in at 192px and went through the intake.
Twenty-seven species now have a generated sprite, all with the old drawn art still as the fallback.

The colour cap follows the creature. 18 for Pipwing (the stone it carries), Driftling (jelly and its gloss),
Cloudpup (the thunder in its chest) and Breezlet (the gloss on the wind). Mothlet and Swifttail are one plane,
so they stay at 14.

**The island rule got sharper.** Last pass it dropped every island not joined to the body, which was right for
Depthlamp's shadow but wrong for a detail the artist meant: Driftling's water droplet and Cloudpup's puff are
detached islands too. It now drops only what looks like a shadow, wide and flat and at least 60 px, and keeps a
small island. Both lists print on every run. This pass it dropped Depthlamp's 198 px shadow and kept Cloudpup's
31 px puff, Driftling's 29 px droplet and Breezlet's 7 px wisp.

### Weak at 1x

Cloudpup is the weakest: white on white, and the spark on its chest and the puff beside it flatten into the
body. Mothlet's face and its two antennae nearly go. Swifttail's eye and beak thin out. Pipwing, Driftling and
Breezlet hold up.

## [0.76.88] — Batch four, and the intake keeps the creature one piece

Rayfin, Coralit, Puddlet, Depthlamp, Krakenet and Foamwright came in at 192px and went through the intake.
Twenty-one species now have a generated sprite, all with the old drawn art still as the fallback.

The colour cap follows the creature. 18 for Coralit (the hot tips), Puddlet (the glass and the water in it),
Depthlamp (the lantern and its light) and Foamwright (the wet foam and the star). Rayfin and Krakenet are one
plane, so they stay at 14.

**The intake now removes a detached island.** A soft drop shadow survives the border flood on some art, and a
detached bar under a creature is not part of it. Any island that is not joined to the main body is now cleared,
and the run prints what it dropped. Anything the artwork joins to the body is kept, however thin the join:
Depthlamp's lantern hangs off a one-pixel antenna and stays, because the antenna connects it. The trim was
never the risk here, since it crops to the box around all ink, not around the largest mass.

The six: Depthlamp came out as one piece, lantern and all. Krakenet's front pair of arms stays apart with a
clear gap; the curled arms at the sides touch the head as drawn, and some of their inner gaps close to one
pixel at 1x, so not all nine read as separate.

### Weak at 1x

Rayfin: a pale wedge, and its face nearly goes. Foamwright: the star it holds goes pale against pale. Krakenet:
three of the nine arms merge into the side of the head. Coralit, Puddlet and Depthlamp hold up.

## [0.76.87] — Batch three: six Tide creatures through the intake

Finlet, Fernick, Acorny, Crabble, Eelip and Gulpip came in at 192px and went through the intake. Fifteen species
now have a generated sprite, all with the old drawn art still as the fallback.

The colour cap keeps following the creature. 18 for a second plane worth keeping: Finlet (a bead of water with a
pale spine-bead inside), Acorny (green leaves over bark, and the dark hollow), Crabble (bottle glass on the
shell), Eelip (the charge along its fins) and Gulpip (its wet mouth). Fernick is fur and a cream belly, one
plane, so it stays at 14.

The generated idle sways sideways now instead of bobbing. The vertical bob moved the bottom row, so Acorny's
idle loop failed the smoke check that holds a creature to one ground line; a side sway keeps the feet planted.

The dev `spawn` no longer stacks. Two spawns in a row used to place both roamers on one tile, so the second one
hid under the first; each new roamer now takes the first free tile around the player. The proofs use it.

### Weak at 1x

Fernick: the eyes lose their blue and read as black dots. Acorny: the mouth is gone and the acorn in its belly
is a dark blob. Finlet: the pale spine-bead inside the water is gone. Crabble: the bottle glass reads as white
shards, not glass. Eelip and Gulpip hold up.

## [0.76.86] — The dev hook, and the three redrawn files

Creepcap came in new; Bubblit and Pebblit came back redrawn. All three went through the intake at 192px with the
old drawn art still as the fallback. That makes nine generated sprites.

The 18-colour cap now follows the creature, not the batch. A creature gets 18 when it has a second plane worth
keeping — a stone, a metal, a glow, a liquid. Emberling (flame), Zaplet (spark), Bubblit (bubbles), Pebblit
(stone) and Mossip (its wet moss) get 18. Spriglet, Fluffin, Chirpet and Creepcap get 14.

The dev hook exists so a proof no longer needs a hand-built save or a lucky walk. In a dev build the console
takes `party add <key> [level]` and `spawn <key> [level]`, which puts one roamer of that species on the map you
are standing on. The console mount is behind `import.meta.env.DEV`, so the whole thing is gone from a packaged
build.

The proofs in `C:\work\wildsign-review\intake-0.76.86\` are taken with that hook: a party frame with three
generated sprites, and a Millrace Path frame with three generated roamers on the path.

### The bubble check

The redrawn Bubblit keeps its bubbles. They sit inside the 2px-air trim and read as bumps on the crown at 1x.

## [0.76.85] — Intake: the ink follows the light, six more creatures

The intake now inks by the light instead of by the bottom: 1px on edges that face the upper-left light, 2px
away from it, one break on the lit crown, and never across an eye glint. A warm accent (a cheek) is reserved
as a palette slot so a blush survives the reduce, and the six brightest pixels are locked to white so the eye
keeps its full pixel. The colour cap is 14, or 18 for the three creatures whose art carries a flame, a spark
or a bubble: Emberling, Zaplet and Bubblit.

Six more creatures came in at 192px and went through: Fluffin, Mossip, Chirpet, Pebblit, Zaplet, Bubblit.
With Spriglet and Emberling that is eight generated sprites, all with the old drawn art still as the fallback.

Motion on a generated still now reads: a two-frame idle, a 1px sway and a 2px bob on the walk, a real flinch
and a real faint. `art:motion` no longer warns about a weak pose change.

Still weak at 1x: Pebblit reads flat, Mossip loses its mouth, and Bubblit's bubbles are dropped by the trim.
The party frame is not captured. No zone, no dex and no notes changed. The review folder is
`C:\\work\\wildsign-review\\intake-0.76.85`.

## [0.76.84] — Intake: the owner's art becomes the sprites

The drawing stops here. The owner's sprites are made as full-size art in his reference style, then reduced to
game size and cleaned. `scripts/art-intake.ts` is the intake: it finds the creature against its flat
background, trims with 2px of air, reduces in two steps with no dithering, quantises to `SPRITE_SLOTS` with a
14-colour cap, snaps a 1-2px ink rim, and keeps the eye highlights. It writes
`src/game/art/generated/<key>.png` plus a loader index, and `creatureGrid()` now prefers a generated sprite and
falls back to the drawn code for the rest.

The first two are Spriglet and Emberling, both at 64x64 and 14 colours. The measured world size is a 64px CSS
box, 62.7px on screen at the 0.98 map zoom, so the 96 box was 1.5x too big and the intake uses 64.

`docs/art/style.md` is rewritten for the pipeline: intake rules, palette lock, ink rule, eye rule, game-size
rule, and the rule that nothing ships without a 1x and an in-world proof. No zone, no dex and no notes
changed. The review folder is `C:\\work\\wildsign-review\\intake-0.76.84`.

## [0.76.83] — Style proof: the four fixes, the animal build, the next ten

The four weak creatures are fixed at 1x: Chirpet's beak is two shapes with an ink line and its far wing is
lifted clear; Pebblit has a hand-placed dark face plane with a lit brow; Creepcap's cap is shorter and pushed
back with the face forward in the light; Emberling's flame tail is twice the size with a white-hot core.

All ten now have an animal build: four legs with a bent knee where the note says legs, a tail that reads at 1x,
brows, a head shape that follows the note, and a broken head corner. Ten more Route 1 species are drawn the
same way, highest weight first.

The ink now owns the boundary pixel and the rim sits inside it, so the outline reads as a dark line with a lit
edge above it. `refrence/ref-crop-4x.png` is the orange fire-fox from `ref-01.png` at 4x with no blur, and it
is the outline target from now on.

Still failing: the head is a ball with a snout stuck on, the lit plane is a line rather than a plane, and the
eye is too big. No game data changed. The review folder is `C:\\work\\wildsign-review\\style-0.76.83`.

## [0.76.82] — Style proof: ten creatures in the new style

The owner chose the direction: build the roster on A (cute chibi) and take B's pose vocabulary for anything
that moves. This pass writes that down and proves it on ten creatures.

`docs/art/style.md` is the contract: build order, A's proportions, B's pose rules, ink rules, light rules,
eye rules, the game-size check, and the ten faults as a checklist. The ink now varies 1 to 2px with the
light, and the shading follows one upper-left source in four tones plus a rim instead of crossing the body in
bands. `scripts/style-roster.ts` draws the three starters and the seven heaviest Route 1 species at 64x64,
each with a tilt, a step or a turn, a real eye and a mouth. `refrence/` now holds the owner's six sheets.

Chirpet, Pebblit, Creepcap and Emberling still go to mush at 1x; they are the first to fix. No game data
changed: no zone, no dex, no species art. The review folder is
`C:\\work\\wildsign-review\\style-0.76.82`.

## [0.76.81] — Style test: Spriglet three ways

A test pass, not production art. The owner rejected the current creature style, so the method is on trial
instead of the roster. `scripts/style-test.ts` draws the same creature, Spriglet, three times at 64x64, in a
new build order: pose first, silhouette first, curved ink with varied weight, cute proportions, a real eye
with two iris tones and a highlight, an expression, hand-placed tones with a rim light and a contact shadow,
and small details where the eye lands. The three are a cute chibi, a dynamic action pose and a storybook
read. Nothing in the game changed: no zone, no dex, no species art. The review folder is
`C:\work\wildsign-review\style-test-0.76.81`.

## [0.76.80] — Polish, pairs, and the Slagworks notes

Drawing only, no pack. Dynamo gets a real crank handle with a grip and a copper terminal, Glacierine a tall
stepped body with a shoulder shard, Nocturne three arcs of sound in three values, Snowveil flakes in three
sizes with a broken outline, and Aetherplume three big tapered plumes. Six pairs are pulled apart by build:
Swoopclaw is bigger, darker and on spread talons; Rimecliff loses its face for a carved hollow with the eye
inside the rock; Permafrost is wider and lower; Charhide gets dim eyes under the ridge; Sablet stands upright
with sleeves; Grimlet holds its book in front of the hood and Ashwarden holds nothing. `the_slagworks` is added
as a route after `ashgate` with its own palette and 20 species with notes; their art comes next pass.

## [0.76.79] — The Ashgate complete

Dynamo gets four separate coil rings with dark gaps and a crank, Glacierine a wide value step with a hard line
on every facet edge, Arcwyrm a head that is the biggest plate and a two-pixel spine, Charhide three slabs at
three heights, and Umbrawraith torn hem notches with a faint grey inside the skirt. Swoopclaw folds both wings
flat and grips one stone, so it no longer shares Warblewing's axis, and Joulet gets a long thin tail while
Staticub stays a round spiked ball with no tail. The last six Ashgate species are drawn: Snowveil, Permafrost,
Sablet, Grimlet, Nocturne and Aetherplume. The Ashgate is 18 of 18. The exes are packed at the end and carry
the Ashgate art.

## [0.76.78] — The Ashgate, first six

No pack this pass. `Glaciern` was a separate Frost species, not a typo, so it is renamed to `Rimecliff` with
its id unchanged, and `Glacierine` joins the Ashgate table next to it. Arcwyrm gets overlapping plates and a
spine line, Glacierine three flat facets in three values, Kindlet a thicker wick and a wide base, and Charhide
three straight slabs on one ridge with no legs showing. Six pairs are pulled apart by build: Charhide against
Cinderpup, Cindertail against Kindlet, Charco against Monolith, Glacierine against Rimecolossus, Umbrawraith
against Slagmaw, and Dynamo against Charco. Five new Ashgate species are drawn: Warblewing, Swoopclaw,
Staticub, Pylonlet and Joulet. The fixes and the six were viewed at 1x.

## [0.76.77] — The Foundry Yard complete

The exes were packed first. Cindertail stands upright with a thick segmented ember tail, Kindlet is a twisted
wick with a flame, Charhide has flat plates with dark corners and a bare head, and Loamling's sprout is its
tallest shape. Monolith gets its own plan: one tall standing stone with a cut opening that holds the eye, a
worn base and two worn bands, so it is not Basaltine's three columns. Eleven more species close the zone:
Obsidrake, Capacitoad, Dynamo, Thundershrike, Voltmane, Arcwyrm, Glacierine, Rimecolossus, Umbrawraith and
Nightwarden. The Foundry Yard is 22 of 22. The row was viewed at 1x and the weak sprites and look-alike pairs
are named in `docs/releases/0.76.77.md`.

## [0.76.76] — eight fixes, Foundry Yard opens

Ashling becomes a light with a warm centre and six big flakes, Flurrit gets a thick three-value coil with its
head clear of the body, Chillbug gets overlapping plates with dark edges and a rim inside the outline, and
Thistlevine stands upright with a wider body and a bigger head. The five Cairn pairs are pulled apart by
build: Mothlet's closed tent against Dimmoth's open V, Frostcub on four legs against Snowlet's crouch, and
Hollowling reduced to a plain shell. The Foundry Yard opens with ten species, highest weight first: Slagmaw,
Charhide, Cindertail, Ashwarden, Loamling, Wickling, Cinderpup, Kindlet, Charco and Hearthbug. The row was
viewed at 1x and the weak sprites and look-alike pairs are named in `docs/releases/0.76.76.md`.

## [0.76.75] — Cairn Hollow complete

The exes were packed first and carry the 0.76.74 Cairn art. Ashling gets a clear core with counted flakes
floating clear of it, Flurrit a thick tapering coil with a head, ears and legs, Sootclaw four legs and hooked
claws, Driftwing a keel fin, and Thistlevine a bigger head. The last six Cairn species are drawn (Chillbug,
Frostcub, Veilpup, Swifttail, Dimmoth, Cloudpup), so the zone closes at 17 of 17. The full row was viewed at
1x and the remaining look-alike pairs are named in `docs/releases/0.76.75.md`.

## [0.76.74] — look-alikes fixed, Cairn Hollow grows

The cross-route pairs are pulled apart: Fluffin is a bird build with a head, beak and legs, Sootling a
limbless drift with a lumpy crown, Driftling's cup gets a dark underside, Pebblit is wider with six facets,
Acorny a dark pointed cap, Vinesque hangs from above, and Gneissel carries five courses against Cobblet's
one. Eight more Cairn Hollow species are drawn (Thistlevine, Kitewing, Sootclaw, Snowlet, Icikle, Flurrit,
Shadeling, Hollowling), so the zone is 11 of 17. The Cairn row was viewed at 1x and the weak sprites and
look-alike pairs are named in `docs/releases/0.76.74.md`.

## [0.76.73] — four repeats fixed, Cairn Hollow opens

The four pairs named in 0.76.72 are pulled apart: Creepcap is a mushroom with a tall stalk and gills under
the rim, Zaplet has long ears and a spark, Thistlewick is a seed head on a stem, Coilit is a serpent with
coils and a raised head, and Gneissel and Cobblet now differ in height and size. Both zone rows were viewed
at 1x and the pairs that still read alike are named in `docs/releases/0.76.73.md`. Cairn Hollow, the next
route, has its first three species: Mothlet, Driftwing and Ashling.

## [0.76.72] — Slagmoor Road complete

The last five Slagmoor species are drawn, so all 20 on the road are hand drawn: Coalit, Gneissel, Sootling,
Basaltine and Scoria. Basaltine drops the round stone body that scored 0.872 against Monolith and is a
cluster of upright columns instead. Cobblet is now a dressed stone in a mortar bed, Flintlet a struck blade
with a flat facet, and Sunbloom has a near-black disc in a pale ring. The full row was viewed at 1x, and the
pairs that still read alike are named in `docs/releases/0.76.72.md`.

## [0.76.71] — Slagmoor Road opens

The three look-alike sets are fixed: Fluffin is plump and ground-based, Chirpet slim and long-tailed, Pipwing
small with a big head; Rootling is now bare so only Mossip wears a crown; Sunbloom has a wider disc and a
larger face. `spritesheet.ts` no longer fails on long name lists (it hit the Windows path limit). Slagmoor
Road, the next route, has its first six species on plans no Route 1 species uses. See
`docs/releases/0.76.71.md`.

## [0.76.70] — the route, closed

The last seven Millrace Path species are drawn on plans no other route species uses, including Boughbeast,
which is bigger and heavier than anything else on the route. Mossip and Pebblit, Driftling and Bubblit, and
Coralit are pulled apart and shown before and after at 1x. All 29 grass species are now hand drawn, and the
whole route sits in one labelled row at true size. See `docs/releases/0.76.70.md`.

## [0.76.69] — the route fills in

Bubblit's tentacles and Crabble's near claw are fixed and shown before and after at 1x. Six more Millrace
Path species are drawn with their own body plans: Puddlet, Pipwing, Thistlewick, Vinesque, Driftling and
Coralit. That makes 22 of the 29 hand drawn. `warp` now answers in the packaged build too, so the packaged
frame is on the route itself. See `docs/releases/0.76.69.md`.

## [0.76.68] — the three weak ones, redrawn

Bubblit, Gulpip and Crabble are redrawn: Bubblit is a floating bubble with a skirt, Gulpip a gulper with a
mouth across half its face, and Crabble a crab with its legs and claws outside the shell. The packaged
proof works again - the console needs a click and Enter needs its own key press with a scan code - and the
in-world frame is now really on Millrace Path, because the zone lives on `game.zoneId`, not on the save.
See `docs/releases/0.76.68.md`.

## [0.76.67] — Millrace Path, the next eight

Eight more of the first route's grass species are hand drawn, highest weight first: Bubblit, Fernick,
Acorny, Crabble, Rootling, Eelip, Gulpip and Rayfin, across seven body plans. That makes 16 of the 29
Millrace Path species hand drawn. The 0.76.66 installer and portable were built first, from the source that
carried the first eight. See `docs/releases/0.76.67.md`.

## [0.76.66] — Route 1, drawn by hand

Millrace Path is the first route, so its grass table is the first content call. Eight of its species are
now hand drawn on the starters' rules: Mossip, Fluffin, Creepcap, Chirpet, Pebblit, Zaplet, Coilit and
Petalpuff. Birds, a stone, a serpent and a mushroom keep their own body plans; the ink weight, the four
tones, the lower-right shadow and the eye weight match the starters. No new palette colours, and the other
21 species on the route are untouched. See `docs/releases/0.76.66.md`.

## [0.76.65] — the exes carry the new Spriglet, and all three starters are drawn

Repacked in the fixed order so the installer and the portable exe carry the hand-drawn Spriglet, and
proved it by launching the packaged app and photographing the creature in the world and in a battle.
Emberling and Finlet are now drawn the same way as Spriglet, from shared `roundBody()` and `grow()`
helpers: one polygon body grown a pixel for ink, four tones of one hue, a belly with its own cel edge,
one big eye and a far eye, brows, a smile, feet or fins set off-centre, one contact shadow. No new
palette colours. The other 151 species are untouched. See `docs/releases/0.76.65.md`.

## [0.76.64] — the portable exe runs, and the first hand-drawn Spriglet

The portable copy was refused the single-instance lock by whichever copy was already running and quit a
second after launch; the new diagnostic log said so in as many words. A portable build now keeps its own
profile beside the exe (`PORTABLE_EXECUTABLE_DIR\WildsignData`), so it no longer fights the installed
copy and the save travels with the drive. Proven: two minutes up, one window, console opens.

Spriglet is redrawn from scratch - a tall seed body, two leaf ears, one big eye, four green tones, a
cream belly and an amber seed - with the ink weight and shadow direction of the house and tree tiles. No
Retromon or Willibab geometry. See `docs/releases/0.76.64.md`.

## [0.76.63] — the vanishing window

The window only vanished in the two runs that were started while electron-builder was still rewriting
`win-unpacked`: the renderer was loading files that were being replaced under it. Clean launches stay
up - 22 s watched, and a twenty-minute work session.

The app now writes a log that outlives the window (`%APPDATA%\Wildsign\diag\main-<time>.log`) with
handlers for uncaught errors, a dead renderer, a failed load and a refused single-instance lock, so a
future vanish is explained instead of guessed.

Proven on the live window: `~` opens the console and `give`/`money`/`level` submit on Enter, F11 goes
fullscreen and back, and a save survives closing and reopening the app. See
`docs/releases/0.76.63.md`.

## [0.76.62] — the console works inside the packaged app

The packaged exe was launched and driven with real key presses: `~` opens the console, it lists all 13
commands, and `give`, `item`, `money` and `battle` all run. That proof found a real bug — Enter never
submitted a line, because the game swallows Enter on the window first; the console now takes the key in
the capture phase.

Package first, launch second is now the order of every pass: close any running copy, delete
`win-unpacked`, build, package, then launch. See `docs/releases/0.76.62.md`.

## [0.76.61] — Windows only: the packaged app launches, and there is a console

The packaged Windows build was started on this machine for the first time and its window was captured
with PowerShell: it opens at 1296x728, the icon is right, DevTools are off, the save lives in the
Electron profile on the `app://game` origin, and it needs no dev server.

New cheat and debug console: `~` or F9 opens it, Esc closes it, Up/Down walk the history, and it never
fires while a text field has focus. Thirteen commands - give, fill, dex, item, money, level, heal,
battle, warp, time, sigils, speed, help - all writing through the store, so a save after cheating is a
real save. See `docs/releases/0.76.61.md`.

## [0.76.60] — style pass one: the Verdant battler set

Four of the 24 Verdant species are redrawn to the battler target: Spriglet (crouched fox, slit eye),
Mossip (leaning moss blob, round eye), Acorny (acorn with a beret and a fist up, dot eye) and Vinesque
( coiled vine serpent, hollow eye). One saturated colour carries each, with a pale belly, one accent,
hard cel steps and a pose that shows what the creature does. `battlerEye` gives each family its own eye
shape. The twenty other Verdant species are untouched and still render the old build; the old Spriglet
and Mossip stay reachable behind `setPaletteMode('old')`.

The battle sky keeps the 45/150 turn and is lifted 24% in lightness, so a Verdant frame reads as a
violet sky over a violet floor. See `docs/releases/0.76.60.md`.

## [0.76.59] — the palette guard learns the new table, the sky turns, and a real fight

The failing guard compared every sprite pixel against the old 59-slot table. It now checks
`SPRITE_SLOTS`: the generated rich table plus the belly and accent each base can produce. Measured
against that, **0 of 253,839 pixels are outside** — nothing was snapped back.

The battle sky and ridge line now turn 150 degrees when their hue sits within 45 degrees of the foe's,
the same rule the floor already used, so a creature is separated at the head and at the feet.

A temporary Playwright script played a real three-turn fight with keys and captured nine frames; the
first motion check of the palette. See `docs/releases/0.76.59.md`.

## [0.76.58] — the battle backdrop joins the palette, and the last two flat cases

The battle scene is drawn in code from the zone palette, so `richScene` now takes every scene colour
through the same rule as the ground: keep the hue, give up 14% saturation, lift 6 points. The
composition is untouched.

When a foe's hue sits within 45 degrees of the ground's hue, the ground turns 150 degrees round the
wheel, so a green creature on a green field no longer disappears. That fixes Spriglet and Thistlevine
on the Verdant backdrop and Pebblit on sand.

`secondHues` now draws the accent from the ten added hues as well as the five anchors and refuses to
repeat the belly colour: 8 of 8 elements have two distinct second colours, up from 5. Mean saturation
47%, up from 45%. See `docs/releases/0.76.58.md`.

## [0.76.57] — a second colour on every creature, and the ground on the new palette

`secondHues` gives every creature a belly from the anchor about 165 degrees round the wheel and an
accent from the anchor about 95 degrees, so no creature is one hue any more. All 155 species now
render on the rich palette; `old` stays behind the switch for the proof sheet. The ground moves too:
`richTile` keeps each tile's hue but drops its saturation 12% and lifts it 4 points, so the creature
stays the brightest thing on screen.

The battle backdrop is a painted scene, not tiles, and it is still muted — a green creature on the
Verdant battle still does not stand out. That is the next job. See `docs/releases/0.76.57.md`.

## [0.76.56] — palette rebuild: 164 colours, four tones, hue-shifted shadows

The flat look came from the shared table, not the shading rule: every derived colour was snapped to a
59-colour table built from eight muted type colours, so the hue shift collapsed back to three tones of
one hue. The rich table is 23 ramps of seven steps plus three neutrals - 164 entries - with the five
signature hues kept as anchors and ten hues added, including a warm red, a leaf green, a sky blue, a
bone white and a deep ink.

The rule is now four tones per material, shadow toward purple, highlight toward yellow. Proven on
Spriglet, Emberling and Pebblit: the new palette with the old three-tone shading is just brighter and
still flat; the four-tone version is the one that reads. The other 148 species keep the old table
behind a per-species switch. See `docs/releases/0.76.56.md`.

## [0.76.55] — six faults fixed, and the Spriglet line on one base body

The six faults named last pass are fixed: Spriglet gets a chest curve and a shoulder line, Emberling
a chest that drops below the front legs and a belly that rises, Mossip two-segment arms and 2 px
wisps, Finlet a curved gill line, Pebblit four plates whose seams follow the dome, Shadeling a furry
tail in three clumps.

Thistlevine and Briarwold are rebuilt on the same Firefox base as Spriglet, so the line reads as one
creature growing: stage 2 stands up and opens a collar of hooked thorns, stage 3 turns that collar
into a bramble mantle with the stone heart showing. See `docs/releases/0.76.55.md`.

## [0.76.54] — six species rebuilt on Willibab base shapes

Our own shapes were mediocre, so six species are now built on hand-drawn base sprites from Willibab's
Retromon pack: Spriglet on Firefox, Emberling on Firehound, Mossip on Ghost, Finlet on Fish, Pebblit
on Turtle, Shadeling on Eel. Each base was read for its body plan - shoulder, hip, head join, ink
gaps - and our species was drawn on top in our palette and outline, not recoloured.

Credit for the base shapes is in `docs/ART.md` and on the sheet. Verdicts: Mossip, Finlet and Pebblit
pass; Spriglet and Shadeling pass weakly; Emberling does not, because its torso is still a rectangle.
See `docs/releases/0.76.54.md`.

## [0.76.53] — bodies, rim light and mood faces on the three study creatures

Spriglet, Emberling and Mossip get a body with a shoulder, a waist and a hip, a tail or leg built
from separate clumps, and a face that changes with mood: the brow comes down for an attack and the
eye half shuts when hurt.

The renderer gains a real rim pass: one 1 px line one step lighter than the body, on the top-left
edge only, one pixel inside the ink contour. It is opt-in per species, and a cell-by-cell compare of
the 155-species sheet shows only the three changed - the other 152 are byte-identical.

Verdict: Mossip passes, Spriglet and Emberling do not. See `docs/releases/0.76.53.md`.

## [0.76.52] — study pass: three creatures with a face

The owner said the creatures have no Pokemon or Coromon feel. This pass changes three only, and it
starts from the reference boards rather than from the parts library: the face is built first, with a
6 px white sclera, a 2 x 3 pupil, a highlight and a brow, and a mouth you can see.

Spriglet (squirrel sitting up, reaching), Emberling (coal badger cub crouched to spring), Mossip
(toad squatting). All three are drawn at 90 px of the 96 px sprite buffer, up from about 66, with the
head at two fifths of the height.

Mossip passes. Emberling's head passes and its body fails. Spriglet passes weakly. See
`docs/releases/0.76.52.md`.

## [0.76.50] — method pass: ten creatures built from a real animal

The owner said the shapes read as "AI pixel monsters", all one toy in different colours. That is a
method fault, so the method changes on ten species only: say which real animal it is, write the
silhouette, build one body from that, and put the eye, the feet and the front where that animal has
them. The parts helpers are now surfaces, not skeletons.

Ten species: Spriglet (squirrel), Emberling (badger cub), Finlet (minnow), Coilit (grass snake),
Mossip (toad), Pebblit (tortoise), Fluffin (sparrow), Bubblit (seal pup), Snowlet (arctic hare),
Shadeling (cat in shadow). The other 141 are untouched.

Renders: `C:\work\wildsign-reviewrt-0.76.50\`. Dup audit is unchanged, worst pair 0.872 and none
of the ten in the top eleven. See `docs/releases/0.76.50.md`.

## [0.76.49] — BL-096: React replaced with Preact, boot chunk 129 kB smaller

The boot chunk goes from 775.79 kB to **646.25 kB** (gzip 244.02 to 205.07) by aliasing React 18 to
Preact 11 through `preact/compat`. The renderer uses six React APIs and no portals, Suspense or lazy,
so the swap needs no component change: the alias lives in `vite.config.ts` and the JSX types stay on
`@types/react`.

Dead code was checked first: all 323 art functions are reachable.

The 600 kB contract is **not met**: 646.25 kB, over by 46.25 kB. No feature or species was cut; the
remaining options and their costs are a decision for the owner in HANDOFF.md.

Startup: 357 ms to the first usable frame before, 343 ms after. See `docs/releases/0.76.49.md`.

## [0.76.48] — Tidy-up: the review page covers all 151 species

The review page at `wildsign-review/gallery.html` now shows every species with a battle frame and a
world frame (151 of 151, 129 KB). Iciknight and Icikle's battle frame were captured for the first
time; the capture script also takes optional species names so one can be shot alone.

The text gate's real cause is recorded: `scripts/text-size-qa.mjs` needs a fresh dev server on port
3000, so the eight gates run green only with one up.

The whole-dex world montage, the Gloom world montage and the second half of the battle montage were
viewed at 1x. Nothing failed to read and nothing split.

See `docs/releases/0.76.48.md`.

## [0.76.47] — Closeout: no species on a generic plan

Cobblet is a three-stone cairn with cut faces where the stones rest; Icikle is a tapered icicle with
a chip, stub legs and a boot puddle that overlaps them, its darkest value a cold slate seam. Both
were the last two species on the plain generic plan, so **no species is left on one**.

The whole dex was reviewed in one montage per frame type; the only fault left was Cobblet's base
floating 2 px above the floor, now fixed.

`C:\work\wildsign-review\gallery.html` is rebuilt as one offline review page: every species by
element in dex order, battle and world frames at 1x and 8x, with the dup and motion numbers at the
top.

See `docs/releases/0.76.47.md`.

## [0.76.46] — Gloom finished, dex complete

The last element rule went in first: a shadow reads by its rim, one light line on the upper edge,
with a counted element holding the shape (mist, smoke, cloth or bone) and glow only inside a seam
or an eye. That keeps Gloom from becoming dark Ember, dark Frost or dark Stone.

Shadeling to Duskwisp grows by puff count, Hollowling to Hollowmaw by ribs and teeth, Veilpup to
Veilhound by slits, Dimmoth to Gloomwing by silhouette (a narrow folded moth against a 46 px spread
wing), and Sablet, Grimlet, Nocturne, Umbrawraith and Nightwarden are drawn.

142 of 151 species are now bespoke. See `docs/releases/0.76.46.md`.

## [0.76.45] — Volt finished

The Volt rule went in first: straight bolts at hard angles, the bright core inside the outline and
never on it, the solid body holding the silhouette, counted sparks, and a Volt plate that stands on
end so it cannot be read as a Stone plate.

Zaplet to Sparkspur grows by bolt segments, Coilit to Coilfang by turns and a jaw arc, Staticub to
Staticlaw by wire loops, Battic to Batticlaw by sail and code, Pylonlet to Pyloncrest by crown and
cell, Joulet to Joulefang by fang arc and fires. Thundershrike, Voltmane and Arcwyrm are drawn.
Capacitoad and Dynamo were checked and left alone. Every metal part is built from body and dark, so
the accent2 trap cannot make a Volt come out mauve.

See `docs/releases/0.76.45.md`.

## [0.76.44] — Stone finished

The Stone rule went in first: flat plate faces at hard corners, three values with the dark line at
the corner, a crack dark on both sides, boulders rooted to the ground, pebbles counted, and grey
never built from accent.

Pebblit to Titanslate grows by courses, Gritling to Bedrockon by slabs and a furnace seam, Flintlet
to Flintlance by blades, Marlbug to Marlcarapace by plates, Quarrycub to Quarryclaw by spoil
blocks, Gneissel to Sandwrithe by band count. Basaltine is the heaviest by width and courses.

Dup 0 pairs >= 0.90, worst 0.872 Basaltine/Monolith. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.44.md`.

## [0.76.43] — Ember finished

The Ember rule went in first: fire has no outline, so the solid part holds the silhouette, a flame
is a counted tongue, and the brightest value is inside a seam or a mouth.

Coalit to Magmafang grows by plate count and crack width, Wickling to Pyrelord by tongues and a
wider base, Ashling to Ashwarden by sheets, Sootling to Sootclaw by cracks, Kindlet to Kindlemaw by
the jaw, Charco to Charhide by shell plates. Scoria is a pile of hot stones and Cindertail a
counted trail of embers.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.43.md`.

## [0.76.42] — Gale finished: twelve species, one idea each

Krakenet goes to nine arms to match the dex text. Mothlet and Veilmoth are flat panels, Driftling
and Driftwing a hollow kite, Swifttail and Talonstorm the narrowest blades, Cloudpup and
Cloudhound a row of caps with a slate mask, Kitewing and Stormcrow the heavy pair with no crown.
Breezlet is the smallest thing in the dex and Aetherplume a plume of separate slates.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.42.md`.

## [0.76.41] — Tide singletons and the start of Gale

The Finlet ribbon family was checked and left alone: every stage reads and was not redrawn.
Krakenet is a hard mantle with eight counted arms; Foamwright is a row of round caps on a straight
line. The Gale rule went in, and Pipwing to Galecrest grows by barbs, a second feather tier and
crest slate.

A motion fault was found and fixed: Foamwright's base rim floated free of the foam on the hurt
warp, so two drips now reach the ground.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.41.md`.

## [0.76.40] — Verdant finished: oak, vine, flower, root, two singletons

Acorny to Timberlord grows by trunk width and canopy tiers; Vinesque to Vinewrithe by loop count
with 45-degree corners; Petalpuff to Petalash by wedge count and a stem. Stalklet shares
Stalkthorn's stem. Rootling and Rootgrave are the widest, lowest Verdant shapes. Sunbloom is a
radial disc on a stem and Boughbeast a bough animal that runs along.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.40.md`.

## [0.76.39] — Verdant starts: the thorn line and the frond line

The Verdant rule went in first: an outline made of blades, three values with the dark overlap
line, a leaf wedge or a frond, and growth as blade count.

Spriglet becomes a woody thorn creature and then a walking hedge with a stone heart. Fernick
becomes a fronded drake and then a grove on four legs. The first frond cut read as dinosaurs and
was redrawn.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.39.md`.

## [0.76.38] — Frost finished: three families and four singletons

Flurrit grows arms and shards, Chillcarapace grows plates and seams, Frostjaw grows a clear-ice
jaw wedge. Glacierine is a stack of ice blocks, Glaciern a cliff face, Permafrost a low ground
slab, Snowveil a hanging curtain with a cut hem.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.38.md`.

## [0.76.37] — Frost begins: the snow-fox family

Snowlet is a low wedge with a flat block tail and four ice facets along the spine; Frostail is
the same wedge stretched long with a five-blade broom tail and three icicles in its ruff. Both
are straight edges only, three ice values, and every shard rooted inside the mass.

The overworld frames were added to `art-shots` for this pass, because Frost is pale on pale; a
dark base rim keeps both off the ground.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.37.md`.

## [0.76.36] — The coral and the pond; the Tide line is finished

Coralit and Coralcrest were built in three steps to a new method: one solid mass with a ragged
edge, notches cut down into it to make trunks, then growths rooted inside each trunk. The mass
is one tone across both stages now, because accent2 is tinted by the second type.

Puddlet is a shallow pale cup on four legs and Marshwake the same bowl on wading stilts with a
reed bed. Both are two steps lighter than the moss line, checked with Mossip in the same frame.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.36.md`.

## [0.76.35] — The mouth family and the ray family

Gulpip is a wedge jaw with a small sack behind it and Mawtide is the same sack with a slot jaw
wider than its body, so the growth is the jaw taking over the silhouette. Rayfin is a flat soft
disc with a thin tail and Skatide is that disc with two upright sails, separated from the crab
by rim and corner rather than size.

Eelip's jaw now reads: a pale throat inside the hinge and a dark outline under the lower jaw.

Rejects: parallel jaw bars read as a crate, and Mawtide's eyes floated above its lip.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.35.md`.

## [0.76.34] — The crab and eel families

Crabble, Shellclaw and Deepcarapace are one wide, low, hard-cornered line that grows in width
only: 20, 34 then 48 across, from glass shards to pebble mosaic to a planked door. Eelip and
Slitherfin are one thick soft band with a jaw and no ribs, which grows by taking on plates:
a slanted back fin plate and a head plate.

Rejects: claws without a V cut read as fins, one mosaic seam crossed the brow pair, and an
electric arch over the back plate read as a basket handle, so the plate carries the charge as
a lit edge.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.34.md`.

## [0.76.33] — The Bubblit line in three stages

Bubblit is a melon of wet spikes with a ring mouth, Frothfin a long low pup with ice tufts
hanging under its belly, and Brinemaw a broad mass whose whole front is a gaping mouth with
spray leaving it. Each is its own plan, and the growth changes axis: round, horizontal,
frontal.

Rimecolossus and Capacitoad were checked in battle at 1x and both read from their notes;
Capacitoad gained a 1 px groove so its two cheek sacs read as a pair.

Dup 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.33.md`.

## [0.76.32] — Six blocks-and-bulk plans, both 0.87 pairs cleared

Monolith is now a squared standing slab and Rimecolossus a bulk with shoulders, so the
0.875 pair is two different drawings on two different axes of mass. Obsidrake became a
wedge of black shards and Capacitoad a toad whose cheek sacs are its widest point (0.873
cleared). Cobbleknight is a wall that walks, wider than tall; Iciknight a thin knight taller
than wide with one diagonal blade (0.873 cleared).

The pass found a real bug: bespoke species still ran the generic SHAPE knobs, which drew a
shelf over Monolith and a plume on Iciknight's helm. Every bespoke species must lose its
knob row.

Dup audit 0 pairs >= 0.90, worst 0.871 Dimmoth/Gloomwing. Motion 0 ink separated across
6200 frames. See `docs/releases/0.76.32.md`.

## [0.76.31] — Route 1 evolutions finished, two duplicate pairs cleared

Six evolutions, each a structural growth rather than a scale-up: Loamling's cushion rises
into a rimmed basin, Mossheart is a hill with a head on a neck and fern plumes, Skyswoop
replaces Fluffin's circle with a half-furled span, Tempestrel spreads that span across the
frame, Warblewing lengthens Chirpet into a bird with one wing open and a tail with mass,
and Songstorm is a heron. All six are their own plans.

Also: Depthlamp now carries its lantern high on a stalk with tentacles under a dark bell,
and Dynamo is a compact core with thick bolts breaking the outline — the 0.896 pair is gone.

Dup audit 0 pairs >= 0.90; worst 0.875 Monolith/Rimecolossus. The motion audit caught
Warblewing splitting on the hurt frames after the first commit — its neck and legs had one
pixel of overlap — so both now root three pixels inside the belly and the audit reads 0 ink
separated. See `docs/releases/0.76.31.md`.

## [0.76.30] — Route 1 wild lines get their own envelopes


Same method as the last three passes: flat ink at 1x before any detail, one render per
change, 30 minutes a species. Renders: `C:\work\wildsign-review\art-0.76.30\`.


See `docs/releases/0.76.30.md`.

## [0.76.29] — the back field actually draws, and Creepcap becomes a mushroom

shapeBody's ridge/spikes ornament drew one grid cell per spike on a grid sampled at
drawScale 2 — half a sprite pixel, which vanished at 64x64. Every spikes/ridge row was
therefore inert on narrow plans, which is why Oakenby/Stalkthorn sat at 0.905 for two
passes. Ornaments are now sized in drawn pixels.

Stalkthorn left the generic biped plan for `stalkThorn` (a tall narrow thorn stack with
its head capping it, against Oakenby's wide low stump) and Creepcap got `creepCap` (a
42 px plate, a 12 px stalk, root-feet and a gill band under the rim). The in-game frames
were read by eye for the first time: the Route 1 world roamer holds its envelope at 14 px,
and the Mossip battle frame showed Spriglet and Mossip as the same animal.

Dup audit 0 pairs >= 0.90; worst 0.896 Depthlamp/Dynamo. See `docs/releases/0.76.29.md`.
## [0.76.28] — the Finlet line is a rope of ice, and the Spriglet stands up

Silhouette-first again: flat ink at 1x before any detail, one render per change.

**Shipped:** Finlet, Shoalfin and Tidalisk are no longer three fish. They are one
cold body growing: a bead of water with a thread of tail (Finlet), the bead pulled
into a short ribbon with its first four ribs showing (Shoalfin), and an ice-boned
serpent in an open S — no legs, no caudal fin, ribs through pale skin, ice plates
along the back, a flat blade at the tail (Tidalisk). All three are built on one
`ribbon()` helper. Tidalisk's ribbon is 5 px at its thickest because at 8 px the
coil filled in and read as a boot, twice.

**Shipped:** Spriglet, after the note's form sentence changed. A horizontal loaf on
four legs is a quadruped at 1x whatever is drawn on it (three llamas as proof), so
the note now describes a seed standing on two split root-halves with the coat split
down its back and the cotyledons lifting off the front shoulder — and the sprite is
that: vertical, two root-feet, pale inner seed seam, two domed buds.

`coldEye` (two lit pixels under a dark lid) is shared by both lines.

Route 1 wild lines are the next pass.

## [0.76.27] — the Emberling line is a coal on legs

Method changed: silhouette first, in flat ink, judged at 1x before any interior
detail exists (`scripts/_sil.ts` renders the frame at 1x and 8x in Midnight).

**Shipped:** Emberling, Cinderpup and Pyrewolf, re-authored from their notes. They
were a wolf plan with a candle on the tail; they are now one heap growing — a cone
of grit on four stub legs with a broken top and a flame at the crown (Emberling), a
taller shoulder with a ridge of shed cinder and a seam across the chest
(Cinderpup), and a tall furnace on long legs with the chest cracked open and a mane
of flame (Pyrewolf). The mass is coal (`mix(p.dark, INK, 0.55)`), amber is only the
seam and the flame, and `coalEye` is the family eye: two lit pixels under one dark
lid pixel.

**Rejected:** the Spriglet line, third attempt, after four flat-ink silhouettes all
read as a llama. The reason is written down: a 12x8 mass on four legs with the
skull near the shoulder line is a quadruped at 1x, and the cotyledons dissolve into
the body. `creatureArt.ts` carries no Spriglet change.

## [0.76.26] — the field notes become the design document

The creature complaint traced to something worse than weak art: `creatureArt.ts`
never read a species' description at all. Sprites came from the type family and a
hash of the id, so notes described animals nobody had drawn — Spriglet's note says
"a sprout with two blunt buds where antlers will be" and the code drew a green deer
with branching antlers.

**36 field notes rewritten** (starters, first route, then id order) so each carries
form as a noun at 1x, scale against a person, and the one feature that makes it that
animal — with the wry turn kept and the animal put in front of it. Creepcap gains a
body; stage notes now read as growth in anatomy. The rule is the first section of
`docs/creature-art.md`.

**The Spriglet line was re-authored from its notes and then rejected.** Five 8x
renders, all reading as a green lump with legs, two stages without a face. Reverted:
`creatureArt.ts` is unchanged. The five findings (silhouette edge not interior, eye
size, floating hooks, loaf-plus-stubs is a pig, no neck to emote with) are written
up with the renders in `C:\work\wildsign-review\art-0.76.26\`.

## [0.76.25] — Android's back button goes back

Back was Capacitor's default and quit the app at any point. `src/main.tsx` now
listens for `backButton` and routes it to the game's own **cancel** action — a
synthetic keydown with the player's cancel binding, so back runs the same code as
Escape: close the sheet, advance the dialog, close the battle panel, leave the
credits. With nothing open it calls `minimizeApp()` instead of quitting.

The plugin is a dynamic import behind `window.Capacitor?.isNativePlatform?.()`,
because importing `@capacitor/app` statically put 9.4 kB into the web bundle for a
listener the browser never sees. Measured on the production build: the web loads
the main chunk only (679,008 B, +1.6 kB for the bridge check); a stubbed native
bridge also fetches the plugin's 8.2 kB chunk, with no errors.

The APK rebuilds at 5.44 MB with `AppPlugin` in `capacitor.plugins.json`.
**Unpressed**: no device and no emulator here, so the listener and its body are
verified, Android's delivery of the event is not.

## [0.76.24] — the battle sheet finally shows a fight

The phone and 560-wide tablet battle sheet drew both creatures **behind the HP
cards**: `.battle-foe` and `.battle-player` are positioned from the top of the
screen, which was right for the desktop columns and wrong for the restacked sheet.
Measured at 390×844: creatures 238–401, player's card 220–396, console 549. The
arena between the cards and the console was empty.

They now anchor above the console (`bottom: calc(34vh + 10px)` — the console's own
cap) at 128 px, which is what that strip holds. After: 408–547 at 390×844,
433–572 at 560×882, both between the cards and the console.

The previous handoff said it was *your* creature that was missing; it was the foe's
sprite that showed and the player's that was buried. Both are drawn now.

A wrapper div with a grid row of its own was tried first and reverted: the sheet
declares its grid in two portrait blocks, the later one wins with six tracks, and
the console's `auto` track sizes to its uncapped content (424 px for a 283 px
console), which collapses the spare row to zero. Both facts are now comments in
`styles.css`.

## [0.76.23] — the five calls, coral wings, and a phone-shaped tablet

Five feel questions sat parked for weeks as "the owner's call". They are decided and
shipped at the recommended value, each a single constant so it can be overridden in
a minute: **hitstop 55 ms + a 4-frame camera jolt** on a damaging hit, **battle speed
1× unchanged** (every line is skippable now), **trainer intro 2.8 s but any key or
click dismisses it**, **perfect window ±0.055 unchanged** (the bar now draws what it
scores), and **a miss now gets a 0.32 s dodge** — the third feedback channel it was
missing. All three motions honour the save's "Reduced" setting.

Found on the way: the player's sprite **turned round when hit**. Its flip is an
inline `transform` and the shake keyframe replaces it; the flipped copies of the
shake and the faint sink now carry `scaleX(-1)` through every frame.

**Coralcrest's wings were redrawn.** Its weakness was never colour: two flat tan
triangles at the ground's own value. Now a scalloped crystal fan per side with a dark
underside and lit points — same palette. Measured contrast is unchanged (48); this is
a shape and identity fix and `docs/ART.md` says so.

**The tablet is a phone now.** The phone CSS was keyed on 480 px while the board
switches at 660/409, so 560×882 drew the desktop menu at 0.281. The breakpoints now
match the board switch: the tablet gets the restacked menu, the full-window dialog
and the battle sheet. `test:text` 216 screens, 0 failing.

**Android packaging started (BL-094).** Capacitor 7 shell with the same bundle,
`android/` committed as source, icons at every density, and `npm run android:apk`
wrapping the toolchain check, the web build, the sync and Gradle. **A 5.44 MB debug
APK builds.** It has not been launched — no device and no emulator on this machine —
and the hardware back button still exits; both are recorded in `docs/ARCHITECTURE.md`.

**BL-096 stays open, measured.** The renderer is 675,898 bytes against 600 kB;
terser buys 3.0 kB, ESNext 0.9 kB, duplicated literals are 739 bytes. The weight is
authored content (React 145 kB, art 113, zones 48, store 48, and so on). Removing it
is a content or contract decision, recorded in `docs/ARCHITECTURE.md`.

## [0.76.22] — the art pass, finished by eye

The palette lock of 0.76.21 was measured but never looked at, and it had damaged
six species: five warm ones had their dark back saddle returned as a pale patch
(Frondrake, Fernick, Obsidrake, Capacitoad, Staticub) and Batticlaw's dark wing
came back bright orange. Three causes, all fixed in `palette.ts`: shading jumped
whole ramp steps (now targets the luminance the call asked for, on seven-step ramps),
shading was not monotonic (a shadow could come back lighter), and the hue shift took
the long way round the wheel (gold → orange; now gold → olive).

Also finished: the five genuinely low-contrast species (Mawtide, Duskwisp, Shadeling,
Deepcarapace, Coralcrest) get one ramp step away from the ground, a heavier cel band
and a wider pupil — 33/34/37/38/38 → 48/45/50/60/39. Animation frames audited: 58
colours across idle/attack/hurt/faint, 0 off-palette. Tiles audited: 624 colours of
their own, kept, but they now shade with the creatures' warm-over-cool rule so the
world and the roster read as one game.

Final: **1,160 → 58 colours, median 12 → 9, max 35 → 15, species over 16: 46 → 0**,
hard edges 546 → 526. Sheets in `wildsign-review/final-*`. Gates: typecheck, test,
battle:pass, play, play:trainers, test:text (216 screens), build, test:browser.

## [0.76.21] — one palette for 155 creatures

An art audit first (`docs/ART.md`), then one change. Every creature is procedural
and shaded by straight RGB scaling: counting every colour the roster paints gave
**1,160 unique colours**, median **12** per sprite, max **35**, **46 species over 16**
from **32** authored type colours. Silhouettes measured the same way — filled black,
trimmed, compared pairwise — are **155 unique masks with 0 duplicates and 0 pairs at
IoU >= 0.95**, so that was not the problem.

Changed: a shared palette module (`src/game/palette.ts`) with five-step hue-shifted
ramps (shadows -24 deg toward blue-violet, highlights +20 deg toward yellow) and a
**45-colour** palette that every derived colour snaps to. `creatureArt` imports the
ramp functions under the old `lighten`/`darken` names, so 237 call sites moved onto
the ramps untouched. **1,160 -> 45 colours, median 12 -> 8, max 35 -> 14, species
over 16: 46 -> 0**; hard edges per sprite 546 -> 522, so detail was recoloured, not
flattened. Two smoke checks now fail on an off-palette or over-budget sprite.

No silhouette redrawn, no tile or save change. The 24 near-pairs at IoU >= 0.80 are
listed for the owner. Gates: typecheck, test (828), battle:pass, play,
play:trainers, test:text (216 screens), build, test:browser.

## [0.76.20] — measured fun: four things the numbers said were broken

A feel audit first (`docs/FEEL.md`), then only what it called broken. Measured:
press-to-pixel latency 7.3 / 10.2 / 11.7 ms to walk, 20.7 ms digit to timing meter,
2.7 ms Space to close — no latency bug. One battle exchange was **4988 ms** from
last input to next, unsupported by any key. The timing bar's perfect window is
161 ms but was drawn **201 ms** wide. Perfect (1.75x) and good (1.25x) printed the
same line. A miss answered in text only.

Changed: battle lines advance on confirm/cancel/click (**4988 -> 1098 ms**, every
line kept, turn still cannot resolve early); the bright band now matches the
scored window (13.79% -> 10.84%, drawing only, no balance change); the 1.25x tier
says "Good timing. The hit lands true."; a miss raises a `miss` cue and a new
`sfx.miss()` (verified by forcing accuracy to 1%).

Left alone as taste: hitstop, camera shake, the 1x default speed, the 2.8 s
trainer intro, and how generous perfect should be — those are asked in the report.

## [0.76.19] — the first battle, bisected

The first wild battle of a session froze for ~340 ms. Bisected, not guessed: the
trace showed an almost empty main thread (longest event 45 ms) against a 353 ms
frame, with the work on the GPU raster worker, so the frame was waiting for the
first raster of a layer. Hiding parts of the battle screen one at a time put 90%
of it in the 1280x720 arena SVG: 339.2 ms full, 36.1 ms with that element hidden.
Four battles in four zones (337.9, 18.2, 36.0, 18.3) showed it is once per
session, not once per zone.

A warm-up that drew the arena behind the title screen was tried and **reverted**:
it cut the first battle 338.4 -> 213.8 ms but made the worst boot frame 249.3 ->
644.5 ms and left 214 ms of the stall anyway. A third of a second once per
session is the cheaper problem, so it stays a documented finding — nothing in the
game changed in this release.

`npm run perf:budget` gained a three-battle scenario so the finding stays
reproducible. Full detail and method in `docs/PERFORMANCE.md`.

## [0.76.18] — measured on the minimum-spec laptop

The frame budget measured for the first time on the 2014 Dell (i5-4200U, HD 4400,
1366x768). Steady state was already inside it everywhere — p95 18.1 ms, p99
18.2 ms, no frame over 20 ms, under 2 ms of main-thread work per frame. The cost
was the frame a screen opens on: `canvas.toDataURL` was 221 ms of a wild battle's
353 ms, because each 96x96 sprite encode read the canvas back from the GPU
(34.1 ms each, 13 of them).

One `ImageData`/`putImageData` and `willReadFrequently` on the sprite canvas:
34.1 ms -> 0.5 ms per encode. The guide mounts twelve shelves and fills in per
idle callback: 88.6 ms -> 69.7 ms to open. `willReadFrequently` was tried on the
map board and reverted — it made the seam crossing a 374 ms frame.

Still open: the first wild battle of a session is 353 ms (one-time; battles two
and three are 18.2 ms), and the bundle is 671 kB against a 600 kB contract.

Full numbers and method in `docs/PERFORMANCE.md`. Gates: 13 / 19 / 5 / 51 / 64 /
224 / 17 / 31 s = 424 s, all eight green.

## [0.76.17] — the phone menus, looked at tab by tab

The menus were already a phone layout at ≤480px (0.76.12 restacked them); what
was wrong was only visible by opening each tab. The bag and shop rows printed
the description over the item name and cut the price off the card; the guide's
three-across cards gave the first one 8px notes; the key list was still two
columns so combos were cut by up to 113px and Change buttons landed on each
other's rows; the title's foot line was cut at both ends.

All five are explicit layouts now. A new probe over ten screens at both phone
sizes — 20 screens, 0 findings — adds a text-on-text collision check, the one
the bag rows passed while being unreadable. All 20 captures looked at.

Desktop: 27-point harness, 0 differences. Gates: 13 / 19 / 5 / 51 / 64 / 226 /
18 / 31 s = 427 s, all eight green.

## [0.76.16] — BL-093 steps 4–5: the phone gets its own board

`frameFor()` gives a phone a 480x1040 board (1040x480 landscape) instead of
shrinking the 1280x720 one: 47 px tiles and 7.65 across at 390x844, where the
old board gave 15.7 px and 20 across on a 320x180 stamp. `WorldView` asks
`worldViewFor` for that board's window; the camera math is untouched and
`worldViewFor()` still returns the desktop constants exactly. Desktop: 0
differences on the 27-point harness.

The text audit gains 390x844 and 844x390 — 216 screens, 0 failing — and the
three faults it found are fixed: the zone plate pushing the money row off the
board at 1.3 text (keyed on the board, not the viewport), the credits scrolling
sideways, and the dialog sitting 77 px off the window in landscape because an
inline centring offset beat the phone rule.

All eight gates green in 429 s.

## [0.76.15] — the sheet, after looking at it

Five faults that 0.76.14's measurements could not see, found by opening all
sixteen captures: the console's buttons sat above the sheet's edge (a capped box
no longer stretches its grid row); `.trainer-tag` is absolute at `top: 392px` and
landed across the player card and the log; `.battle-weather` printed over the
trainer banner; the move cards wrapped into each other in two 170px columns; and
the FPS chip sat on the toast's first line.

24 phases at both sizes: 0 outside the viewport, 0 controls clipped, 0 under
anything else. Desktop: 0 differences. All eight gates green in 317 s.

## [0.76.14] — the battle restacks on a phone (the sheet)

**The move/ACT panel is a sheet with an explicit budget** —
`position: absolute; inset: 48px 6px 108px`, with the console collapsed to its
button row underneath — instead of a `1fr` grid row that could not promise the
height its controls need. Landscape measured 33.6% of the move grid and 100% of
the ACT rows clipped as two columns, so it takes the same sheet deliberately.

**The harness was fixed before it was believed.** It used to report 0 overlaps
while screenshots showed buttons cut mid-word; it now measures each element's
visible area against every clipping ancestor, its own content overflow, and
hit-tests the visible centre. 24 phases at 390×844 and 844×390: 0 surfaces
outside the viewport, 0 controls clipped, 0 controls under anything else, log at
15px with at least three lines. Desktop: the same 27 measurements, 0
differences. All eight gates green in 321 s.

A brace-balance check on `styles.css` is now part of `npm test`, because
0.76.12 shipped an unclosed `@media` block and every gate stayed green.

## [0.76.13] — the stylesheet closes, and the reflow gets a spec

**0.76.12 shipped a stylesheet that ended inside an unclosed `@media` block.**
Browsers tolerate it, so every gate was green, and every rule appended after it
silently became part of that block. Closed.

**The phone battle reflow is still not shipped.** The second attempt solved the
three faults it set out to solve — ACT rows printing over their copy, the
trainer banner floating over the player card, and the "hint panel" that is
really the toast covering the move grid — and the exact rules are recorded in
`HANDOFF.md`. What remains is a height budget that CSS cannot express: with the
panel's `1fr` row allowed to shrink its buttons are cut in half, and with it
kept at content height the console is pushed off the screen. `HANDOFF.md`
carries the two structural options for the next pass.

The failed attempt's captures are `battle2-*` in `C:\work\wildsign-review\`,
named apart from the shipped `battle-*` set.

## [0.76.12] — the battle leaves the frame

**The battle screen is its own layer, and the toast and meter moved with it.**
`.battle-stage` is now a sibling of `.frame` like the dialog and menu stages, so
the battle can be restacked at phone width. The toast and FPS meter had to leave
the frame in the same change: `.frame` carries `transform: scale()`, which makes
it a stacking context, so anything inside it paints below any later sibling at
*any* z-index. They keep the order they had inside the new layer, so no z-index
was needed.

Proven by hit-testing a live battle at 1440×900, 390×844 and 844×390:
`elementFromPoint` at the centre of the toast returns the toast and at the centre
of the meter returns the meter. Desktop is unchanged — 27 overlay measurements
and 48 battle measurements at three sizes, **0 differences**. All eight gates
green in 317 s.

**The phone battle reflow itself is not in this release**; the layer is its
groundwork. See `docs/releases/0.76.12.md`.

## [0.76.11] — the menu restacks on a phone

**Every tab now fits a phone by restacking, not shrinking.** The menu card takes
the window, the body scrolls, the grids collapse to one column and the controls
keep a 40px minimum. Measured per tab at 390x844 and 844x390: **14 tab/viewport
combinations, 0 with anything horizontally outside the viewport**, smallest tap
target 40px. Desktop is unchanged — the same 27 element measurements at
1440x900, 1366x768 and 1920x1080 report 0 differences.

Four surfaces needed their own shape rather than a column rule: the guide's
evolution shelves (cards share the row instead of holding 160px), the keepers
row (`flex: 1` with the default `min-width: auto` pinned three cards wider than
the column), the schematic map (stacks under its legend, SVG at 100%), and the
eight-type matrix (fixed layout, breaking words rather than spilling).

**Battle panels are not done.** They still render inside the scaled frame and
are unchanged at every size. That is the next step.

## [0.76.10] — the dialog leaves the board

**The dialog and the menus are no longer drawn inside the scaled stage.** They
render in sibling layers that mirror the frame's content box exactly, so the
desktop renders identically — checked by comparing 27 element measurements at
1440x900, 1366x768 and 1920x1080 before and after, with zero differences to
0.01 px. The layers exist because an overlay inside the frame can only ever be
cropped by it, and at phone width the frame is a 1280x720 board drawn at 0.25x.

**On a phone the dialog now lays out against the window.** Below 480 px wide, or
in any viewport shorter than 460 px for landscape, the dialog leaves the board
entirely: full width, 17 px text, choices stacked, its own shadow, and nothing
off-screen. Measured at 390x844 (382 px wide, 17 px, 0 elements outside the
viewport) and 844x390 (836 px, 17 px, 0 outside).

**The menu is not reflowed yet.** It keeps the mirrored desktop geometry. The
card is 904 px with twelve fixed grid templates and an 820 px shop table;
shrinking its box without restacking those clips content instead of adapting it,
so that is the next step rather than a half-applied one. Battle panels likewise
still render inside the frame.

## [0.76.9] — the stage scale becomes a function

**No player-visible change on a monitor.** The scale the stage is drawn at was
computed inside an effect in `App.tsx`, so the only way to learn what the game
did at a given window size was to open a browser at that size, and the numbers
the camera uses to decide how many tiles fit were literals that silently assumed
1280x720. Both are now pure functions with the desktop results pinned in the
smoke suite: 1440x900 fits at 17/16, 1366x768 at 15/16, 1920x1080 at 21/16, and
a 390x844 phone still falls to the 0.25 floor, which is the BL-093 defect
recorded as a check rather than a sentence.

**The camera window knows what frame it is filling.** `WORLD_VIEW_W` and
`WORLD_VIEW_H` were `20 / WORLD_ZOOM` and `712 / 64 / (WORLD_ZOOM * GROUND_DEPTH)`
— a tile count and a pixel height that only meant anything at one frame size.
`worldViewFor(frameW, frameH)` derives both, and at 1280x720 it returns exactly
the old constants (asserted to floating-point equality). A 480 px-wide frame now
reports 7.5 tiles across instead of 20, which is the arithmetic the phone layout
will stand on: fewer tiles, each drawn larger.

This is foundation only. Nothing renders differently yet; the compact layout
itself is BL-093's remaining steps and is not claimed here.

## [0.76.8] — turn before you talk

**A quick direction tap followed by A looked the wrong way.** The stride clock
from 0.76.5 applies a fresh press on the next animation frame, so a keypress
~16 ms before the confirm had not turned the player yet, and the confirm looked
past whoever they had just faced. Talking to Rook — ArrowLeft then Enter — missed
him, which is exactly what the browser smoke has been failing on since 0.76.5.
A fresh press now steps inside the same keydown; the clock still owns the cadence
for a held key, and the pad is unchanged.

**Covered by the gate that caught it.** `npm run test:browser` walks title → new
trainer → starter → Juno → journal with real key events, and its "title to
journal" test went red at 0.76.5 and stayed red through 0.76.6 and 0.76.7. This
release is the fix, not a green-washed run: the browser job has to pass on this
commit.

## [0.76.7] — the name on the screen, and a pad you can hold

**The title screen finally says Wildsign.** v0.76.4 renamed the product, but the
logo is a React component, not metadata: the title and credits kept drawing
`POKETALES / UNDERMON · a Vespera chronicle` for three releases. Both now read
**WILDSIGN / a Vespera chronicle**, and `content-audit` fails if any file under
`src/ui/` prints the retired title again.

**The on-screen pad walks when held.** It was four click handlers, so a thumb
resting on a direction stepped one tile. The pad now feeds the same `WalkInput`
stride clock as the keyboard (`src/ui/touchPad.ts`), so holding walks at the
real 190 ms / 112 ms cadence. Each pointer is its own hold: two thumbs can hold
two directions, or one direction twice, without cancelling each other. Pointer
capture keeps a finger that slides off the button wired to the hold, a keyboard
activation of a focused button still takes one tile, `touch-action: none` stops
the page scrolling or selecting mid-walk, and coarse pointers get a 64 px pad.

**Covered by tests.** Five new scheduler checks: two holds on one direction,
lifting one, a second-thumb tap queued at the next boundary, the first hold
resuming, and the last release stopping the walk. Content audit rejects the
retired working title in any UI source file.

**Docs reconciled.** KNOWN_ISSUES is `KI-###` with no duplicate numbers and a
Resolved section, HANDOFF/ROADMAP/BACKLOG/MASTER_PLAN match the tree, and the
missing 0.76.4–0.76.6 development-log entries are written.

## [0.76.6] — ground you can walk on

**Buried caches stop being invisible walls.** All thirty hidden caches — the
secret items in towns, routes and hub rooms — used to block the grass tile they
were buried in, so the map refused a step onto empty ground and only a small ✦
gave the tile away. A cache now sits *under* the walkable tile: the step that
crosses it reveals the sparkle and a toast (saved with the run), and A reads the
line and picks it up from where you stand. People, signs, barrels and counters
still block their tiles.

**Motes are dust, not graph paper.** The `motes` weather was a single 88 px dot
tile, which read as a printed white grid over bright grass. It is now three
speckle layers at 89, 53 and 139 px with mismatched offsets and lower alpha, so
no lattice is visible. It stays a static texture, keeping D23's frame-rate
budget.

**The movement pad sits on the left.** The d-pad shared the bottom-right corner
with A and B; it now owns the bottom-left, with the party strip lifted above
it, so a touch port gets the layout a thumb expects. Actions stay on the right.

**The interface gets out of the way.** The zone name plate fades out 2.6 s
after the step into a zone. The money/menu corner and the movement and action
buttons idle at 25% opacity and come back on hover, keyboard focus or a press;
the menu corner also stays lit while a menu is open.

**Covered by tests.** Smoke checks that every buried cache sits on walkable
ground, then walks one: step onto it, read the discovery line, pick it up.

## [0.76.5] — a steady stride

**Movement stops fighting the input.** The walk loop used to step only when a
16 ms interval found the cooldown over, so a tap that landed between steps was
dropped and releasing one direction stopped the others. It now runs on a
`requestAnimationFrame` stride clock: a fresh press steps at once, a tap is
queued for the next tile instead of vanishing, releasing the newest key falls
back to whatever is still held, and a key that already moved does not earn a
second tile on the way up.

**Camera and sprite share the clock.** `.map` and `.entity` had a fixed 180 ms
transition while the stride was 190 ms walking and 112 ms running, so at run
speed the sprite and camera trailed about two-thirds of a tile behind. Both now
read `--step-ms`, set from the same `stepMs()` constant the input loop uses.

**Covered by tests.** `src/game/walkInput.ts` holds the scheduler with no React
or DOM dependency, and the smoke suite drives it through a queued tap, a
held-key fallback, OS key-repeat and a release after a step.

## [0.76.4] — one name: Wildsign

**The working title is retired.** The page title, window title, `productName`,
installer and download filenames, prerelease titles and the README headline all
read *Wildsign*. The repository is `kidseib/wildsign`, and the workflow that
publishes a build is called `Wildsign prerelease`.

**Existing saves keep working.** Electron names its Chromium profile after the
product, and that profile is where the renderer keeps its localStorage save
slots, so a rename would otherwise open on an empty save list.
`electron/profile.cjs` copies the pre-rename `Poketales Undermon` profile once on
first launch: caches and lock files are skipped, it stands down when an old build
is still running, and it keeps using the old folder if the copy fails. `appId`
and the `wildsign-save-v2:*` keys are unchanged, so an upgrade installs over the
old copy and finds the same saves.

**Observed evidence.** `npx tsc --noEmit` clean; `npm test` (smoke checks,
content audit, act pass, collision sweep, gate parity, changelog check) clean;
`npm run battle:pass`, `npm run play` and `npm run play:trainers` green; the
Chromium text QA clean; `npm run build` clean. The release workflow re-downloads
every published asset and checks it against `SHA256SUMS.txt`.

## [0.76.3] — thirteen rooms, not one room thirteen times

**The shared kit grew axes.** `src/game/interiors.ts` still has one builder, but
each of the thirteen rooms now supplies its own floor plan, palette, wall and
floor treatment, light pools, trade furniture, ambient signature, want shape,
changed-after-flag consequence and keepsake. The room grammar is still a kit;
the identity is no longer shared.

**New authored content.** Seven new floor/wall glyphs (`1` flagstone, `2`
planks, `3` earth, `4` glazed tile, `5` iron catwalk, `7` plank stair, `8` stone
stair) and a blocked niche wall (`N`); thirteen trade props from a wick rack and
loom to a brine kettle, assay scale, dye vat, mold shelf, herb drier, reed
bundle, cider casks, grafting table, press screw and ossuary niche; thirteen
keepsake rewards, each with its own item id, name and description; thirteen room
music figures plus thirteen distinct 2.4-second WAV beds under
`public/audio/rooms/`. `ambience.ts` plays only the current room's bed and stops
on leaving; the Electron protocol now serves `.wav` with `audio/wav`.

**The audit rejects interchangeability.** Content audit now fails duplicate
floor plans, palettes, light/tint signatures, prop sets, want kinds, reward
identities, room names, repeated dialogue lines across rooms, placeholder or
unclosed copy, missing audio files and byte-identical audio. Every room's mat,
door approach, person, notice and hidden reward is reachability-checked from the
mat. **The audit passes because no two rooms are interchangeable, not because
the checks are absent.**

**Observed evidence.** `npx tsc --noEmit` clean. `npm test`: 781 smoke checks;
content audit 155 species, 190 objects, 13 authored rooms, 13 distinct ambient
beds, every visible door a warp into an enterable/exitable room; act pass
1,342/1,342; collision sweep **7,656 real steps over 36 zones, 190 objects, 0
sealed approaches, 0 unreachable doors**. `battle:pass` 3,992/3,992. Both
playthroughs complete with all **36 trainers**. `npm run build` clean; renderer
667.06 kB (213.96 kB gzip), CSS 55.78 kB. The six-room screenshot set and the
Chromium text QA are produced by the evidence workflow and recorded in
`docs/releases/0.76.3-evidence.md`; local Chromium cannot launch because the
container lacks `libglib-2.0.so.0`, the same limitation as v0.76.2. No human
playtest, audio mix, frame budget or packaged-binary execution was possible.

**Compatibility.** No creature, id, save key, zone id, trainer or Alder room was
removed or renamed. The v0.76.1 starter gate, the empty-party battle guard, the
151 guide creatures and 4 keepers are untouched. Existing saves load unchanged.

## [0.76.2] — every facade opens

**Thirteen sealed doors are now thirteen rooms.** The Bellwether, Saltmarch,
Coppervale, Highfen, Thornhollow and Bell Vault facades that printed a
sealed-door line now warp into authored interiors. `SEALED_DOOR_LINES` and the
sealed-door branch in `store.interact()` are deleted; no visible `D` tile is a
wall in disguise.

**One shared interior kit.** `src/game/interiors.ts` builds every room from the
same 11×8 shell, built-in furniture variants, lit landmark prop, ambient tint,
walkable doormat (`M`), and return warp. Each room adds a person with a concrete
want, a notice and NPC line that change after the local sigil is earned, and one
hidden reward. Bellwether gains The Lamp Room and The Wool Loft; Saltmarch The
Net Loft and The Brine House; Coppervale The Assay Office, The Dye Works and The
Mold Loft; Highfen The Fen Apothecary and The Reed Loft; Thornhollow The Cider
Cellar, The Grafting Shed and The Press Room; the Bell Vault gains The Bell
Ossuary behind its inner door.

**The audit enforces the promise.** Content audit fails any visible `D` without
a warp at its exact tile, a warp to a missing zone, a landing in a barrier, a
destination with no exit, or a kit room missing its want, changed notice or
hidden reward. Smoke walks all thirteen doors with the real store and verifies
both the room and the return doorstep, then checks every person's changed line.

**Verification.** `npx tsc --noEmit` clean; `npm test` 781 smoke checks, 190
objects, **36 zones, 7,303 collision steps, 0 sealed approaches, 0 unreachable
doors**, every visible door a warp into an enterable and exitable room, act
1,342/1,342; `battle:pass` 3,992/3,992; both playthroughs complete with all 36
trainers; build 650.82 kB (209.00 kB gzip), CSS 55.70 kB. Local Chromium could
not launch text QA (`libglib-2.0.so.0` missing); the release workflow's Gates
job ran it and passed. Human playtest, audio mix and frame budget remain
unverified.

**Release.** v0.76.2 is [release `462423018`](https://github.com/kidseib/wildsign/releases/tag/v0.76.2),
tag on `a7393cd0e6f6d10088554371ebdd0d60ddae76b4`, seven assets,
`draft:false`, `prerelease:true`. Run `46273799854` passed all five jobs,
including Chromium text QA and Publish-and-verify. The published
`SHA256SUMS.txt` digest `0f935848...` matches a 640-byte file reconstructed
from the six asset digests line for line; evidence in
`docs/releases/0.76.2-evidence.md`. The v0.76.1 tag and release were not
modified.

## [0.76.1] — the bridge holds, and the small doors answer

**The partnerless crash is closed.** Walking out of Alder Hollow before Rook
gave you a partner could start a wild battle with an empty party and crash on
`party[0]`. Mara now stops an unpartnered run at the bridge and points back to
the workshop; Juno says the same; and `beginBattle` refuses an empty party for
wild roamers, grass encounters, statics and trainers alike, returning a legacy
save to Rook's workshop instead of throwing. Smoke drives the real store through
the bridge gate and through `startWildBattle()` with no party.

**Alder Hollow's two dead doors now open.** The visible doors at `(15,5)` and
`(25,5)` had no warp behind them. They are now the **Bridge Office** (Mara, the
bridge log, a salve tin) and **The Cooperage** (Tace, drying hoops, a poultice).
Mender Ilse has moved off the Bridge Office doorstep. Every other visible
door in the valley is either a warp or prints an authored sealed-door line when
examined; `content-audit` now fails any `D` tile that is neither.

**NPCs have a voice.** A soft two-note `sfx.talk()` plays when a person, trainer,
mender, shopkeeper or script turns toward you. Signs and pickups stay quiet. The
synth is safe in headless test runs.

**Verification.** `npx tsc --noEmit` clean; `npm test` 651 smoke checks, 151
objects, 23-zone collision sweep **6,470 steps, 0 sealed approaches, 0
unreachable doors**, every visible door accounted for; `battle:pass`
3,992/3,992; both playthroughs complete; build 633.02 kB (203.07 kB gzip), CSS
55.70 kB. Local Chromium could not launch text QA (`libglib-2.0.so.0` missing);
the release workflow's Gates job runs it. The interaction blip has not been
heard by a human, and human playtest, audio mix and frame budget remain
unverified.

## [0.76.0] — the drowned shift, every stage, and a wild voice

**BL-006, batch seven, and the last shared note.** The final eight families
with a family-level note now give every stage its own: Snowlet / Frostail, Icikle
/ Iciknight, Flurrit / Flurrend, Chillbug / Chillcarapace, Frostcub / Frostjaw,
Hollowling / Hollowmaw, Veilpup / Veilhound and Dimmoth / Gloomwing — sixteen
species. Each line is written against the body the renderer draws and carries a
visible anatomy, a behaviour and a tell: the snow-fox kit sleeping a rib-print
into the ice, the icicle knight saluting gateposts, the snow-drift rebuilding a
roofless front room, the ice beetle answering its own echo half a beat late, the
bear breaking the lake with its face, the hollow coat practicing your name, the
fog hound whose fog stops when it stops, and the moth carrying the shape of the
last flame it ate. **All 53 multi-stage families are staged**, and **0 of 151
guide species still share a family note**: 155 distinct field notes across the
151 guide species and 4 keepers. A single-stage family had been counted in the
tally; it is removed, so `STAGED_FAMILY_FLOOR` is now the true **53**. The audit
still fails on byte-identical stage notes and on pairs that share 60% of their
content words after stage vocabulary is stripped.

**BL-004, the species line reaches the player.** `wildFieldNote(sp)` now feeds
the wild battle intro in the store: a wild encounter prints its type banter and
then the species' own field note, the same authored line the Guide and CHECK
read. There is one table, not a second drifting one, so anatomy, behaviour and
tell cannot disagree between the battle screen and the guide. The guide proof
prints the wild line for all sixteen new stages; the smoke suite asserts every
species has one.

**The Drowned Shift (BL-020, third optional area).** A fourth house on
Slagmoor's north row opens onto a flooded lower seam. Nell kept the shift books
until the spring came through the roof and the Ashguild took the pumps; three
sluice wheels still turn, and a black sump sits between them. Opening all three
drains the sump, pays out a Grand Elixir from a brass strongbox once, and wakes
a static Frostjaw (L26) in the silt. The room is optional, has no sigil gate,
and is a pump-and-flood puzzle, not another bell or sigil-ledger room. The
collision sweep now walks **21 zones, 6,338 real steps, 145 objects, 0 sealed
object approaches, 0 unreachable doors**; both playthrough scripts still finish.

**Verification.** `npx tsc --noEmit` clean; `npm test` green (625 smoke checks,
155 distinct notes, **53 families staged, 0 of 151 shared**, 137 authored acts,
1,342/1,342 act checks, 21-zone collision sweep, gate parity, changelog);
`npm run battle:pass` 3,992/3,992; `npm run play` and `npm run play:trainers`
complete; production build clean at 629.17 kB renderer (201.78 kB gzip), CSS
55.70 kB. The Drowned Shift proof printed the real dialogue, set all three valve
flags and the drained reward flag, and paid exactly one Grand Elixir. Human
playtest, audio mix and frame budget remain unverified.

## [0.75.0] — a bell below the market, and forty-six staged families

**BL-006, batch six.** Eight more families now give every evolutionary stage its
own field note: Sootling / Sootclaw, Kindlet / Kindlemaw, Charco / Charhide,
Gneissel / Sandwrithe, Coilit / Coilfang, Battic / Batticlaw, Pylonlet /
Pyloncrest and Joulet / Joulefang — sixteen species. Each stage is written
against the body the renderer draws and carries an anatomy, a behaviour and a
tell: the soot pup's embarrassed grey star, the kindling kit's green throat
flame, the charcoal cub shaking cinders onto boots, the stone snake that will
not move for a shadow, the live-wire coil that flickers lamps, the bat-winged
chick clicking at relay towers, the slate post waiting for the sky, and the
spark that apologises into a puddle. **46 of 84 families are fully staged**, up
from 38. `STAGED_FAMILY_FLOOR` is pinned at 46; byte-identical stages and
stage-word swaps still fail the content audit.

**The Bell Vault (BL-020, second optional area).** The east house in Bellwether
opens onto a cold stone room under the market. Ossa, the last ringer, explains
that the bell is veined with the same stone as the sigils and has been ringing
flat since you came down the stairs. A ledger records every birth, death and
road opening, ending with Aurel Vane's hand and a child's note that Cassiel is
not a bell. A hidden satchel holds a grand elixir; a Batticlaw roosts in the
frame and can be caught. The room is optional, has no sigil gate, and is 23
steps from the town's south gate. The collision sweep now walks 20 zones,
6,013 steps and 137 objects with zero sealed approaches and zero unreachable
doors; both playthrough scripts still finish.

**The guide shows the note.** Caught Guide cards now render the species'
`flavor` line under its homes and evolution line, so the newly staged notes are
readable where the player looks them up, not only on a party card.

**Verification.** `npx tsc --noEmit` clean; `npm test` green (608 smoke checks,
46 families staged, 137 authored acts, 1,342/1,342 act checks, 6,013-step
collision sweep, changelog); `npm run battle:pass` 3,992/3,992; `npm run play`
and `npm run play:trainers` complete; production build clean at 621.79 kB
renderer (199.22 kB gzip). Guide proof prints all sixteen new card texts.
Human playtest, audio mix and frame budget remain unverified; local browser
automation could not launch without Chromium system libraries, so the release
workflow's text QA is the layout gate.

## [0.74.0] — a cellar under the workshop, and thirty-eight staged families

**BL-006, batch five.** Seventeen more species have their own field note. The
Rayfin / Skatide line starts as a palm-sized skate rowing with its fins and ends
as a sail-backed animal that beaches itself to feel the wind; Coralit grows from
a knuckle of walking coral into a thicket that wades so its fish keep moving;
Puddlet carries a swallowed frog and Marshwake carries herons. Wickling is a
candle stub relighting itself badly, Torchling aims three separate flames, and
Pyrelord stands inside a ring of cold stones to remember rain. Ashling keeps
names in soot; Ashwarden wears them as armour. Marlbug is soft clay plates;
Marlcarapace is a segment of riverbank with a seam it opens to breathe. Quarrycub
digs and sneezes at quartz; Quarryclaw digs upward for the noise. Staticub sparks
when petted; Staticlaw walks the ridge before storms. **38 of 84 families are
fully staged**, up from 30, and `STAGED_FAMILY_FLOOR` is pinned at 38.

**The Hum Cellar (BL-020).** A new optional room under Rook's Workshop, reached
by a chalked hatch in the floorboards: no quest marker, no requirement, one door.
Ondine sleeps there and tells you what the hum is - the old millrace, still
running under Alder Hollow after the town forgot it - and what Rook did before he
mended kettles. A hidden tin of salve sits behind the racks, and a brick wall
carries hundreds of tallies with one word under the last of them: CASSIEL. The
room is walked by the collision sweep like every other zone, and both playthrough
scripts still finish.

**Verification**
- `npx tsc --noEmit` clean.
- `npm test` - smoke, content audit (38 families fully staged, 137 authored acts,
  131 objects each blocking its own tile), act pass 1,342/1,342, collision sweep
  over 19 zones with 0 sealed object approaches and 0 unreachable doors,
  changelog check.
- `npm run play` and `npm run play:trainers` complete.
- 151 guide creatures plus the 4 keepers, every id, name and save key unchanged.

Not verified here: human playtest, audio mix, frame budget.

## [0.73.0] — thirty families, and a changelog you can trust

**Eight more families have a note per stage (BL-006).** A family note describes
none of its stages, and the field guide opens one creature at a time. Chirpet /
Warblewing / Songstorm, Pipwing / Swoopclaw / Galecrest, Mothlet / Veilmoth,
Driftling / Driftwing, Swifttail / Talonstorm, Cloudpup / Cloudhound, Gritling /
Shalefist / Bedrockon and Flintlet / Flintlance now each have a line per stage,
grounded in that line's body plan: the squab with a gape wide enough to see
down, the fledgling whose plumes rise before thunder does, the hunter that drops
the weight of the moor on things it dislikes, the flint that strikes its own
elbow when it is bored. **30 of 84 families are fully staged**, up from 22.

**Distinct is not enough.** The audit used to require only that the strings
differ, which passes "A young thrush. It is small." followed by "An adult
thrush. It is large." It now compares each pair as bags of content words after
stage vocabulary is stripped, and fails at 60% shared content, so a stage-word
swap is a red build. Byte-identical stages fail by name. `STAGED_FAMILY_FLOOR =
30` is pinned in `scripts/content-audit.ts`, so coverage can grow and cannot
quietly shrink.

**A ledge is a hop, not a place to stand.** The collision sweep counted one of
127 object approaches as sealed: the tile in front of Hedge on Slagmoor Road is
a one-way ledge, which `blockedAt` correctly calls unblocked and the store
correctly refuses to stand on. `standableAt()` now answers "can a player be
standing here", the sweep asks that, and the count is **0 sealed approaches of
127, 0 door approaches unreachable, 5,670 real steps over 18 zones**. The
workshop doorstep and both playthroughs still walk.

**CHANGELOG.md repaired, and checked (BL-089).** The v0.69.0 release shipped
without a changelog section; it is restored from `docs/releases/0.69.0.md`. The
one heading that had fallen out of the bracketed form is normalised, every
historical entry is preserved verbatim, and the file is sorted to strictly
decreasing versions. `npm run changelog:check` now runs inside `npm test`: the
newest entry must match `package.json`, headings must decrease, and duplicates
or empty entries fail the build.

### Verification

- `npx tsc --noEmit` — clean.
- `npm test` — smoke, content audit, act pass, collision sweep, changelog check.
  Content audit: 155 species, 84 families, 30 families fully staged, 137 species
  with authored acts, 127 objects each blocking its own tile.
- `npm run play` and `npm run play:trainers` — both complete.
- 151 guide creatures plus the 4 keepers, every id, name and save key unchanged.

Not verified here: human playtest, audio mix, frame budget. No hardware for the
first, and the last two are not measurable from this machine.

### Saves

Installing a newer build over an older one keeps your progress: saves live in
the desktop app's user-data folder, separate from the browser build. Storage
keys are `wildsign-save-v2:*`. The in-game export writes a `.wsave` file you can
move between machines.
## [0.72.0] — the map and the rule agree

**Movement and the walk grid share one rule (BL-007).** `blockedAt()` in
`zones.ts` ignored zone objects, so people, signs, counters and buried
caches were blocked by the store alone while every model of the map said the
tile was open. It now takes an optional set of picked-up items and owns the
whole rule; `objectAt()` moved beside it; the store, the playthrough planner
and the content audit all stop keeping their own copy. Bumping a hidden
cache says so, once.

**`npm run collision:pass`** walks the world with the real `move()`: every
zone, a route to the tile in front of every door and every object, 5,670
real steps over 18 zones and 127 objects, 0 door approaches unreachable. It
runs inside `npm test`, and the content audit checks every object blocks its
own tile and has a walkable side.

**ACT covers 137 of 155 species** (33 before), authored one type file at a
time in `src/game/acts/`. Every option names a real effect; one always builds
calm, the other always costs the fight something. `AUTHORED_ACT_FLOOR = 137`
is pinned in the audit; `scripts/act-pass.ts` still passes 1,342/1,342
checks over every authored species.

**The two gate lists cannot drift.** `release.yml` cannot be rewritten into a
`uses:` caller from CI (GitHub refuses workflow edits from the Actions
token), so `npm run gate:parity` compares the commands in both workflows and
fails `npm test` if they disagree. It runs on every source push.

Not verified: human playtest, audio mix, frame budget.

## [0.71.0] — acts that cost something

**ACT moved from flavour to effect.** Every option used to be worth exactly one
point of calm whichever species answered it and whichever of the two buttons was
pressed; `actReaction()` picked a sentence by type and the numbers never looked
at which act was chosen. There are now eight effect ids (`calm`, `calm_deep`,
`guard_down`, `slow`, `reveal`, `mend`, `open`, `delay`), thirty-three species
with their own two options and their own two lines, body-plan defaults for the
rest of the roster, and one `resolveAct` in `src/game/act.ts` that returns the
narration and the state together. `open` is a second route to a spare: an opened
creature leaves at two calm instead of three. Trainers still cannot be calmed,
but guard down and slow still land on their team.

**The resolution path left the store.** `src/game/act.ts` owns ACT, the mercy
threshold and `spareReady`; `store.ts` keeps the turn order and the log and
delegates `act`, `soothe`, `canSpare`, `canSoothe` and `spare`; `acts.ts` is a
thin re-export. The refactor was applied by an anchored codemod
(`tools/apply-act-refactor.mjs`) in a workflow that ran the whole gate list on
the result before pushing it, because `store.ts` is 84 KB and this environment
cannot rewrite it safely.

**Gates.** `content-audit` now fails on an ACT with no effect, an effect no act
uses, two options of one species that do the same thing, a species that cannot
build calm, a spare cost no act can reach, or an authored table naming a species
that is not in the roster. `npm run act:pass` joined `npm test`: it presses every
authored act in the real store and asserts the state moved, completes the pacify
route for all thirty-three authored species, checks the early spare, the trainer
case and the refused spare. BL-090 is closed by
`.github/workflows/gates.yml`, which runs the gate list on every source push
rather than only on a version change; the Chromium text audit stays with
`browser-smoke.yml`, its only home with a server and a browser.

**Field guide, batch three.** Eight families and seventeen species got per-stage
notes: Fernick, Acorny, Vinesque, Petalpuff, Stalklet, Rootling, Eelip, Gulpip.
`AUTHORED_STAGE_FAMILIES` pins them.

Verified in the release run: typecheck, `npm test` (smoke 587 checks, content
audit, act pass 1053 checks), `battle:pass`, `play`, `play:trainers`, build,
and the published assets against their checksums. No save, id or name changed.

## [0.70.0] — the bench is where the door is

**BL-088 fixed in the map.** The bench outside Rook's workshop sat on the
doorstep tile, so the door could not be approached from the lane and the first
objective could be walked *through*. `LAYOUT_FIXES` in `campaign.ts` moves
`rook_bench` from (7,6) to (9,5) and the workshop approach is `L L U`.

**Two gates so it cannot regress.** The content audit now BFS-walks the first
objective and every door's approach from its zone's entry, and the browser route
asserts the walked length. Earlier sessions had the map right in the abstract and
wrong in the one place a player starts.

**Field guide, batch two.** Seven families with per-stage field notes, and two
species that had an empty `flavor` (`Kitewing`, `Stormcrow`) rewritten.

Evidence, including per-asset sizes and digests for the published build:
`docs/releases/0.70.0-evidence.md`.

## [0.69.0] — the roster stops repeating itself
> Development prerelease. Not a stable release. Read "Limitations" before you
> judge it as finished.

### What this release is about

Nothing in the game is new. What is new is that two creatures no longer have a
blank field note, and seven no longer describe themselves with somebody else's
sentence.

That sounds small. It is the difference between a roster of 155 creatures and a
list of 155 slots. `Kitewing` and `Stormcrow` shipped with `flavor: ''`: open
one in the field guide and the page was empty. `Monolith`, `Voltmane`,
`Arcwyrm`, `Glacierine`, `Rimecolossus`, `Umbrawraith` and `Nightwarden` each
reused a line that already belonged to a smaller relative \u2014 Monolith and
Cobbleknight were both "stands so still that moss mistakes it for a wall".

All eight are rewritten in the game's voice, and a gate now fails the build if
any field note is empty or if two unrelated families share one.

### ACT is no longer a button that does nothing

Every creature can be checked, and each body plan offers two things to try \u2014
Pet and Fetch for quadrupeds, Bow and Joke for bipeds, Hiss and Charm for
serpents, and so on. Both options were answering with the same sentence, because
the reply was keyed on the creature's *type* and never on the action. A player
who tried Pet, then Fetch, and got the same line twice, learned to stop pressing
Act.

Each of the ten acts now has its own reply, so the second option is worth
pressing. The type-flavoured reaction is still there as the fallback for any act
added later without a line.

### The browser suite tells the truth now

`browser-smoke.yml` has been red since before v0.68.0 and was never
investigated. It is diagnosed in this release:

- the failure reason went into a retained artifact and never into the log, so a
  red run said "exit code 1" and nothing else. The reason and a slice of the
  page snapshot are now published as check annotations;
- the spec asked the walker to stand *on* the doorway of Rook's workshop.
  `WALKABLE` in `zones.ts` is `. , g F f s ~ P v` and has never included `D` \u2014 a
door is a wall you step *into*. The harness was demanding a move the engine
  forbids;
- the walker pressed one direction fifty times. It now orders the four
  neighbours by distance, remembers edges it has bounced off, prefers tiles it
  has not stood on, and retries a step before calling the tile solid, because a
  press can be swallowed by the movement cadence.

### Gates

`npm test` now runs two things: the existing simulation smoke suite, and a new
`test:content` audit that checks the roster shape, every field note, every
learnset, every evolution link and every ACT reply. It is the gate that would
have caught all eight of the field-note defects on the day they were written.

### Limitations

- **The binaries are unsigned.** Windows SmartScreen warns on first run (BL-083).
- **No human playtest of this build.** The gates prove the game completes and
  the rules hold; they do not prove it feels good.
- **Audio and visuals are unverified by a person.** No audio device, no GPU here.
- Two stages of the same evolution family still share one field note. That is
  deliberate for now and tracked as BL-006; the gate only fails when two
  *unrelated* families collide.
## [0.68.0] — The coil is one animal, and a hit lands

**The coiled serpent was rebuilt from the spine up.** `serpentBase` (Gneissel, Coilit, Coilfang) used to
draw one horizontal trunk per evolution stage, so an adult was three stacked bars under a hood and read as a
pagoda at play scale. It is now a single spiral spine: a tail tip hooking out of the bottom of the loop, a
loop and a half of body, and the same tube leaving the last point to become the neck. The loop stays open —
the hole is the read — with the neck crossing in front of it and the hood above.

Three other constructions were built and looked at before this one, and each failed in a way worth
recording: a filled inward spiral (a sack with a face), a solid disc scored with a spiral seam (a snail
shell), and a hollow helix whose far pass was thinned, hidden or creased (a dark bar across the hole, i.e. a
mouth). See DECISIONS D71.

**The coil now rests on the floor.** Its lowest row no longer moves: the breath lives in the neck and head,
the silhouette heave is halved for the coil, and the tail trails sideways instead of down. Before this, the
idle loop's lowest ink travelled four pixels and the smoke suite caught the coil hovering.

**A hit lands at 1×.** `hurt` knocks the whole animal back two pixels and tips it three to five (hashed per
species), drops it two to three, and squeezes its eyes shut; `faint` keeps the squash and `attack` the
forward lean. At 1× the old one-to-two-pixel lean was inside the breathing motion, so a hit looked like a
breath.

**The coil line is in the field.** Coilit now roams Millrace Path, so the body has a walk pose where players
meet it instead of only in battle.

**Tooling.** `window.__game` is published in dev, because a module URL carrying a hot-reload stamp gave the
screenshot and text-size scripts a *second* store ("no save loaded" while the page was in the world); the
text-size audit drives the live game again. `art-shots` now captures a coiled serpent roamer at 1× and 2×
hurt frames for a serpent and a quadruped, waiting for the struck state instead of a fixed delay. The pose
sheet's blob group named two species that do not exist and silently rendered four rows instead of six.

Verified: `art:motion` 0 collisions ≥ 0.90 (worst 0.897) and 0 detached masses across 6,200 frames;
`tsc` clean; smoke 587 checks; playthrough reaches the credits; build 546.26 kB; text-size 108 screens,
0 failing.

# CHANGELOG

## [0.67.0] — bodies with weight, and motion authored per plan

Every creature in the game breathed the same one-pixel bob and answered a hit with the same flash. The
bodies had chests, withers, swayed spines, hunched shoulders and chitin plates, and none of that mass had
inertia. Motion is now authored per body plan, every carried structure trails the torso, and there is a
walk, an attack and a faint that a player can tell apart at 1×.

### Added
- **`motionFor(arch, form)`** — a motion preset per body plan: amplitude, a phase offset, how far the
  carried appendages lag, how much of the breath becomes a chest heave, how far the legs swing in a walk
  and how far the body leans in an attack. Blobs get the largest excursion with the slowest settle,
  serpents put the work in the spine, avians breathe high and quick, chitin *ticks* (0.5 px) instead of
  expanding, bipeds breathe from the shoulders up, and the four quadruped frames each move differently
  (sprint quickest, heavy slowest, sway with a phase offset along the spine, low barely at all).
- **`Motion` on `Ctx`** — `bob` (the breath), `lag` (the same breath, delayed, for carried structures),
  `stride` (walk) and `sway` (walk). Legs on the quad and biped plans now swing the near diagonal
  against the far one, with a per-creature gait offset.
- **Follow-through** on quad tails, the armoured frill fan, the avian tail fan, the serpent hood, the
  flower's root pads, the insect antennae and the scarecrow's boughs: they run a fifth of a loop behind
  the torso and settle, instead of being welded to it.
- **Four moods** — `idle`, `walk`, `attack`, `hurt`, `faint`. The attack is a lean (head down, tail up)
  applied across the whole silhouette; the hurt is a knock-back lean plus a short drop; the faint
  collapses (0.88 squash about the ground, a drop, a lean) with the eyes shut. The faint direction and
  distance are hashed per species, so two similar creatures do not fall identically.
- **Poses wired into the shipped screens**: roamers walk (world), the player's creature lunges while its
  move resolves, and a creature at 0 HP faints instead of standing.
- **`scripts/motion-audit.ts`** — the two gates over *every* shipped frame (5 moods × 8 frames × 155
  species = 6,200 frames): silhouette collisions in the same mood and frame, and ink masses separated by
  animation. It also reports motion by plan so "it moves" is a number.
- **`scripts/pose-sheet.ts`** — contact sheets of the same species across the moods at 6×–10×, with
  groups for each body plan, the plant lines, the arachnids and the evolved ornaments.

### Fixed
- **Poses were tearing ink.** A shear rasterises into diagonal steps, so a one-pixel stem could end up
  touching its body only at a corner, and a squash could open a seam. The pose pass now carries each
  drawn mass' label through the transform and bridges only the masses that were joined before the pose
  (6 px reach, in the mass' own colour) — authored floating decorations stay floating.
- **The pose ran before the scale.** `scaleAbout` resamples and can drop a one-pixel join, so the pose is
  now applied after it, in the pixels that ship, and the seam repair sees the whole loss.
- **Drops deleted ink.** A drop pushed rows past the bottom of the box, and a deleted row between a foot
  and a leg reads as a detached foot; the drop is clamped to the room below the lowest ink.
- **Hurt was squashed** and read as the creature shrinking to a smaller size — a scale change, not a hit.
  Squash is now reserved for the faint; a hit leans.
- **The stage-two crab was a pancake.** `evolveFront` drew a second, larger pair of claws on top of the
  crab's own, and the two pairs merged into a flat slab that ran to both edges of the 96 px box
  (measured: x 0..95). The ornament is now a carapace ridge inside the shell, the claws are narrower and
  sit clear of the carapace, and the grown crab carries one oversized fiddler claw — which is also what
  keeps two crab stages from being one silhouette at two sizes.
- **Mantis antennae were beads**, the serpent's dorsal ridge was a row of lit pixels, and the coil's belly
  scutes landed close enough to read as stripes on a cake. Antennae and ridge are continuous now, and the
  coil keeps the ridge and seam but no scutes.
- **Acorny and Stalklet were one figure in two greens.** Both sprout children on the scarecrow plan: they
  now differ structurally — Acorny grows a wide pair of side leaves, Stalklet one tall bare stalk.
- **The smoke check for the idle loop was measuring one arbitrary pair of frames.** With a per-creature
  breath phase, two frames a quarter-loop apart can round to the same offset; the check now compares the
  whole loop.

### Numbers
- `art:motion` (0.90 threshold, same mood + frame): **0 colliding frame-pairs** across 6,200 frames;
  worst pair **0.897** (Staticub vs Frostcub, idle f0), down from 0.917 for Cragjaw vs Sparkspur at the
  start of the pass. **0 masses separated by animation** (a frame fails only when it has more masses than
  the idle loop *and* the main mass holds less ink than any idle frame, so authored floating motes do not
  count; decoration-sized masses < 8 px are ignored).
- Motion per plan (median pixels of silhouette changed against the neutral pose): blob idle 469, quad
  idle 357–490, biped 357, serpent 347, avian 603, insect 440; attack 379–601; faint 1,082–1,622.
- `tsc` clean; `npm test` 586 checks; `npm run play` reaches the credits; `npm run build` 545.90 kB (176.23 kB gzip);
  `npm run test:text` 108 screens, 0 failing.

## [0.66.0] — quadrupeds, bipeds and insects get bodies

The blob, serpent and avian families were rebuilt on authored contours last pass; the quadrupeds (50) and
bipeds (29) still hung off an ellipse, and the insects off a mammal-ish body. All three are converted now,
and the two collisions the conversion introduced were fixed by changing *construction*, not size.

### Added
- **Four quadruped frames** on `torsoMass`: `sprint` (high withers, dip behind, tucked loin), `heavy`
  (deep chest over the forelegs, thin hips), `sway` (long body, backline dipping mid-span) and `low` (flat
  backline near the floor). Assigned per body plan: wolf/deer/frill sprint, boar and floof heavy, armoured
  sway, drake low — so the quad roster stops being one body with different heads.
- **`torsoColumn`** — the standing twin of `torsoMass`, sampling rows between a back and a breast, with
  `hunch`, `upright` and `slouch` presets and a `hipRatio` taper. Every biped plan now uses it: generic
  hunch, golem/knight upright taper, scarecrow/hooded slouch. Robe and sack hems keep ragged points.
- **`insectAbdomen` + `insectThorax`** — segmented abdomen with chitin plates and a separate rimmed thorax
  with shoulder spurs, used by the moth, spider, mantis, bee and crab plans. An insect no longer has a
  mammal ribcage.
- `Ctx.id` so a plan can derive a deterministic per-species difference; `torsoMass` gained a `variant`
  that slides its asymmetric bulges.

### Fixed during the pass
- The audit caught three new ≥0.90 collisions (two boars, two bats, and the legendary robe against the
  blob wraith). Each was fixed by a structural difference: a second boar frame, a tall-vs-wide bat body
  with a different wing span, and a narrower hooded robe. Shifting a bulge or a body height by 1–2 px was
  measured and did *not* move the score — the mask is resampled to 24x24.
- The robe's outer hem point detached when the robe narrowed; hem points now start inside the contour.

### Numbers
- Duplicate audit: **0** pairs at or above 0.90 across 155 species (3 appeared mid-pass, all fixed).
- Connectivity: **0** species with a detached mass.
- 586 smoke checks, playthrough to credits, build 541.51 kB (174.09 kB gzip), 108 text screens 0 failing.
- Evolution ornaments inspected directly at 10x on nine evolved species (Briarwold antlers, Elderfrond
  dorsal crest, Marshwake back spikes, Bedrockon crown, Pyrelord crest fan, Timberlord boughs, Stalkthorn
  horns, Shellclaw eye stalks, Veilmoth wing plates): every ornament still roots in a surface.
- 1x captures of Puddlet, Marshwake, Cloudpup, Acorny, Cobbleknight and Gritling; 2x captures per frame
  (`creature-battle-2x-quad-{hoof,claw,sway,sprint}`, `-biped-{sack,plate,stone}`).

## [0.65.0] — bodies, not ellipses

Every generic creature hung off `ellipse(body)` plus `ellipse(belly)`. The limb pass fixed the legs and the
silhouette pass fixed the outline, but the torso was still a circle with trim — which is why the blob
families read as "a shape with a face", the serpents shared one tube and the avians one body. This pass
replaces that with three body primitives and converts **50 species across 16 plans**: the whole avian
family, twenty of the twenty-nine blobs, and ten of the fifteen serpents.

### Added
- **`torsoMass`** — a body is a backline and a belly line, filled column by column, with seven contour
  presets (`slime`, `sag`, `drape`, `column`, `squat`, `bell`, `breast`). The top pixel of every column is
  lit, so the backline reads at 1x; the belly is an oval inside the mass, not a stripe across it; the slime
  and sag presets carry a crease where the mass overhangs its own base.
- **`serpentTrunk`** — an authored spine and thickness list, stamped into a tapering trunk with banded belly
  scutes, a lit dorsal ridge, a dark underside and a collar ring at the neck/shoulder break.
- **`wingFold`, `tailFan`, `avianFoot`** — folded wing mass behind the body, fan of tail feathers, and a
  three-pixel tarsus with three toes and a hind toe.
- Bands of species markings no longer cross a blob's face (Mossheart wore a blue moustache for two versions).

### Numbers
- Duplicate audit: **0** pairs at or above 0.90 across 155 species.
- Connectivity: **0** species with a detached mass (six were caught during the pass and fixed — floating
  bird feet and a floating sprig).
- 586 smoke checks, playthrough to credits, build 539.48 kB (173.79 kB gzip), 108 text screens 0 failing.
- New 2x in-game captures per body plan: `creature-battle-2x-{quad-hoof,quad-claw,blob,serpent,avian}.png`,
  plus regenerated `creature-sheet-*-0-65.png` at 2x.

## [0.64.0] — legs, not columns

Six creature plans drew every quadruped and biped leg as one rectangle with a pale paw. That is the
doll the art notes have been circling for three passes: silhouettes and faces were fixed, but every
animal still stood on the same limb. This pass makes the limb an articulated part — thigh, knee,
cannon, foot — with a different foot and stance per form, and gives three forms back the leg length
the joint needs to read.

### Changed
- **`limb()` replaces the column.** Thigh → knee crease → cannon two pixels narrower → foot. The
  knee breaks toward the animal's front or back, a digitigrade hind leg steps back two pixels at
  the hock, and the thigh carries a lit front edge so it has volume. `leg()` remains as the paw
  style, so every plan that did not need a change keeps its read.
- **Five foot styles, one per family idea:** cloven hooves on the boar, hock-and-nails on the base
  quadruped and the frill, wide flat paws on the floof and the biped boots, three raised raptor toes
  on the drake, and the original blunt paw on the shared plans.
- **Stance and mass are per form.** The base, drake and frill forms stand two design pixels higher;
  the boar and floof forms only one, because the heavy animals are supposed to stay low. A knee in a
  six-pixel leg cannot read at all, so the joint has to have room to exist.
- Biped base legs are booted plantigrade feet instead of the shared paw.
- **Kindlet's frill is a filled, ribbed fan.** Three shapes were tried against the 1x battle
  capture: separate blade wedges rooted inside the torso were swallowed by the body, thin blades in
  near-body tones vanished into the body colour, and only a filled sector with six dark ribs and a
  lit rim read as one structure at play scale. The frill is drawn after the body and before the
  head, so the head keeps a clean outline.

### Numbers
- Duplicate audit: **0** pairs at or above 0.90 across 155 species (unchanged; the pass was measured
  against it, not aimed at it). Pairs at or above 0.62: 2,053 → 1,881 (legs are a big share of a silhouette).
- Connectivity: 0 of 155 species carry a detached ink mass, same as the unshaped baseline.
- Animation geometry audit: every family's plant line, bottom, width and mass range clean.
- 586 smoke checks, `npm run play` complete (8 sigils → Provost → credits), build 536.48 kB
  (172.69 kB gzip), 108 text-size screens with 0 failing.
- `docs/screenshots/creature-sheet-*-0-64.png` regenerated at 2x; in-game captures extended to one
  species per limb style (Puddlet, Obsidrake, Snowlet, Pebblit, Acorny, Thistlevine).

## [0.63.0] — the last silhouette twin gets its own skeleton

v0.62.0 left one pair over the audit's line, Kindlet / Joulet at 0.907, and named the reason: two
first-stage quadrupeds whose authored masses converge, so no amount of bulk or lean could separate
them. This pass gives Kindlet its own plan instead, and the audit reaches **zero** pairs at or
above 0.90 across all 155 species — down from 89 two passes ago.

### Added
- **`quadFrill`, a seventh quadruped form.** Kindlet and Kindlemaw are a low hearth-fox under a
  fan of leaf blades: short legs, a long low body, a brush tail that flips up as a spark, a broad
  flat skull with a short muzzle, small upright ears in front of the frill and the shared
  sclera/pupil/catchlight eye. The frill grows from seven blades to eleven across the two stages
  and alternates the two accent tones for depth, with a lit tip on each blade. The body is
  published through `ctx.geo` like every other plan, so the evolution ornament layers still land
  on it.

### Fixed
- **Authored forms are no longer wrapped into the hash range.** `formFor` returned
  `chosen % FORM_COUNT[arch]`, so a seventh authored quadruped form became 6 % 6 = 0 and Kindlet
  silently drew the base animal again. Authoring a form now returns it as written. Bumping
  `FORM_COUNT.quad` to 7 was the obvious alternative and was rejected: it changes the modulus of
  the *hashed* fallback, which reshuffled forty species that have no authored form and created two
  brand-new 0.95 twins in the process.

### Numbers
- Duplicate audit (`scripts/dup-audit.ts`, threshold unchanged): **0 pairs at or above 0.90**
  inside one archetype and stage, from 1 at v0.62.0 and 89 at v0.61.0. Pairs at or above 0.62:
  2,062 → 2,053.
- Connectivity unchanged: 0 of 155 species carry a detached ink mass, the same as the unshaped
  baseline.
- 586 smoke checks, `npm run play` complete (8 sigils → Provost → credits), build 535.13 kB
  (172.26 kB gzip), 108 text-size screens with 0 failing.
- `docs/screenshots/creature-sheet-*-0-63.png` regenerated at 2x, plus fresh in-game captures
  including Kindlet and Kindlemaw at 1x and 2x.
- **`docs/creature-art.md`** — the art contract that was missing: the draw stack, the seven
  quadruped forms, what each silhouette knob actually does, the six eye constructions, how to
  prove a change, and the four traps that have already cost an iteration each.

## [0.62.0] — authored silhouettes, and a face that reads

The art audit said 89 same-archetype, same-stage pairs were the same animal twice. This pass
gives every species its own body plan instead of another table of pins: mass, stance, neck
angle, whole-body lean and the structure it carries on its back are authored per species and
applied to whatever plan drew it. **89 pairs at or above 0.90 became 1**, with the one that
remains named and explained below. Along the way the audit's own contact sheets exposed three
real drawing defects, and the green deer's eye — a nine-pixel dark block with one pale pixel in
it — was rebuilt on the same sclera/pupil/catchlight language as the rest of the cast.

### Changed
- **Species carry authored silhouette data.** `Silhouette` is `{ bulk, stance, neck, lean, back }`
  in `SHAPE_BY_NAME`, resolved per species over a line default, applied by one pass (`shapeBody`)
  after the plan draws and before the ornament layers — so bespoke family lines and the shared
  plans are shaped by the same code. `back` is a real structure, not a decal: `ridge` steps the
  top contour, `spikes` rise in steps along it, `hump` and `shell` sit on a stem on the contour,
  `fin` is a folded sail. `lean` shears the torso and head over planted feet, which moves the
  mass distribution — the thing a silhouette comparison actually sees.
- **Species with no entry are untouched.** `SHAPE_DEFAULT` leaves them exactly as v0.61.0 drew
  them; Pyrewolf is the control in every new capture and is unchanged.
- **The deer's eye is sclera, pupil, catchlight.** The stag family's `deerHead` drew a 3×3 dark
  block with three ink pixels and a single pale pixel in it: eight-ninths shadow, which read as a
  smudge beside the wolf's white eye. It is now a 4×4 pale sclera with a two-pixel pupil, a
  catchlight, a lid and a brow that clears the lid, at every stage.
- **The shared quadruped face draws its ears behind the face.** On a late stage the skull is
  small enough that the far ear's base covered the far eye, so the animal read as one-eyed
  (Thistlevine was the visible case). Both eyes are also four pixels wide at every stage now: a
  three-pixel eye is two thirds pupil once the lid is drawn.

### Fixed
- **Detached parts.** The audit's contact sheets showed a floating fin on every third first-stage
  quadruped (`feature === 1` drawn at a fixed x behind the body), the boar's curled tail as a
  separate ball (`quadBoar`), the floof family's tail lobes, and the quad tail's stacked-block
  build. All are rooted on the body now, and the shaping pass ends with a **seam repair** that
  bridges any mass left within four pixels of the body. Measured across all 155 species, the
  number with a detached mass larger than 20 px is now the same as with no silhouette data at
  all: zero.
- The shaped body geometry (`geo.rx`, `geo.cx`) is published to the ornament layers, so markings
  and evolution ornaments land on the body they can see instead of in the air beside a narrower
  one.

### Numbers
- Duplicate audit (`scripts/dup-audit.ts`, threshold unchanged at 0.90): **89 → 1** pairs.
  Per archetype: quad 50 → 1, biped 21 → 0, blob 8 → 0, avian 5 → 0, serpent 3 → 0, insect 2 → 0.
  Pairs at or above 0.62 went 2,144 → 2,062.
- The pair that remains is **Kindlet / Joulet at 0.907**: both are first-stage `quad` animals whose
  authored masses (Kindlet 2/1/1/2, Joulet −2/3/2/3) converge after shaping, and they already
  differ in back structure (`ridge` vs `hump`). Nudging bulk or lean moves the score by less than
  0.01 and then swings a neighbour over the line instead. The concrete next step is to move one of
  them off the shared `quad` plan onto a form of its own, which is a redraw, not a knob.
- Sheets: `docs/screenshots/creature-sheet-{avian,bespoke,biped,blob,insect,quad,serpent}-0-62.png`
  at 2x, plus fresh `scripts/art-shots.mjs` captures of the former twins and the Pyrewolf control.
- 586 smoke checks, `npm run play` complete, build 533.84 kB (171.81 kB gzip), 108 text-size
  screens with 0 failing.

## [0.61.0] — the mouth moves, and the audit stops lying

v0.60.0 proved five animation frames on one battle. This pass proves every frame of
every reworked family, gives the serpent jaw real motion, carries the faces into the
phone layout, and rebuilds the duplicate audit — which then contradicted the number the
last pass wrote down.

### Changed
- **The serpent mouth moves.** `serpentJawGap(stage, frame, mood)` is a pure function:
  the idle loop breathes the jaw 0,0,1,1,2,1,1,0 and a struck serpent gapes 3/4/5 by
  stage. The head draws a throat and a tongue into the gap, and the lower jaw is body
  tone with a lit top edge instead of a pale plate, so it reads as a jaw rather than a
  bleached skull. Sandwrithe and Coilfang open visibly between frames in
  `anim-loop-serpent-sand-x4.png`; smoke asserts the numbers instead of trusting an eye.
- **Art can see the beat now.** `creatureGrid(species, frame, mood)` takes
  `'idle' | 'hurt'`; the context carries it; the battle view passes `hurt` to whichever
  sprite is struck. Nothing else reads it, so no plan can depend on battle state.
- **Gneissel and Coilit were one cobra in two palettes.** Same posture, hood and head.
  The build knob now shapes this family: the stone cobra is low with a long snout and no
  crest, the dune cobra stands upright under a wide hood with one.
- **The duplicate audit was too kind to itself.** New `scripts/dup-audit.ts` resamples
  every silhouette to 24x24 over its own bounding box and compares by IoU: **155
  species, 2,144 pairs at or above 0.62, 91 at or above 0.9, and 89 of those are the
  same archetype at the same stage.** The real number is not forty; it is that one plan
  plus one form plus one stage is one silhouette, and only palette and ornament differ.
  Fixed what a knob could fix: avian stance and wing span (`build` now reaches
  `avianBase`), slime aspect (wide puddle vs tall jelly), the cobra head split. The rest
  is recorded as the top art item with the plan, not declared done.

### Added
- `scripts/anim-sheet.ts` — every frame of every reworked family from the art code, with
  a geometry audit per cell: plant line (median of the lowest ink per column), bbox, ink
  mass, and edge contact. All 16 rows clean; the whole creature breathes up to 3 px at
  1.5x, which is the design bob rather than a jump.
- `scripts/anim-shots.mjs` rewritten: 46 filmstrips from the running game — the live
  sprite for each of the 14 reworked families across all eight idle frames at 1x and 2x
  (4x for serpents), plus the hurt beat — and scenario frames for attack, faint,
  evolution, catch, 2x window scale, phone width, party and bestiary.

### Verified
- `npx tsc --noEmit` clean; `npm test` **586 checks** (4 new animation assertions);
  `npm run play` reaches credits; `npm run build` **526.35 kB** (169.12 kB gzip);
  `npm run test:text` 108 screens, 0 failing. Sheets regenerated as
  `creature-sheet-*-0-61.png`.
- Read, frame by frame: `anim-loop-*-x1/x2` (14 families), `anim-loop-serpent-*-x4`,
  `anim-battle-phone`, `anim-battle-2x`, `anim-party`, `anim-dex-phone`.

## [0.60.0] — six faces, a hinged jaw, and a faint you can see

The last pass rebuilt the biped bodies and the serpent coils and wrote down what was
still wrong with them. This pass closes those three items and adds a fourth check the
project did not have: the battle shot frame by frame while it animates.

### Changed
- **Every biped family has its own face, in shape rather than colour.** A small face
  vocabulary — `faceEye(kind)` with six eye geometries (`round`, `slit`, `socket`,
  `lens`, `button`, `pinprick`), `stitchedMouth`, `jawLine` — is applied once per plan:
  `bipedBase` gets round eyes, cheeks and a smile; `bipedGolem` two machined `lens`
  eyes under an overhanging brow with a seam for a mouth; `bipedKnight` one visor slit
  split by a nasal bar with two `pinprick` glints; `bipedScarecrow` two `button` eyes
  (one a pixel lower) with a stitched grin and straw wisps; `bipedBrute` deep `socket`
  eyes under a heavy dark brow with a lipped `jawLine`; `bipedHooded` two `pinprick`
  points inside a void, with a cloth fold and no mouth at all. Scarecrow and hooded no
  longer share a language. Read at 2x in `creature-sheet-biped-0-60.png` and at 1x in
  `creature-battle-2x.png`.
- **The serpent head is a skull with a jaw, not a wedge.** `serpentHead` (shared by the
  cobra and dune plans) draws a cranium, a lit snout, an INK mouth line, a jaw slab that
  drops further at each stage (`open = [0, 1, 2][stage]`), two hinge pixels, fangs
  (1 / 2 / 4 by stage), a nostril and slit eyes under a brow ridge. Sandwrithe's
  mushroom-cap "spade" is now a low crest behind the skull. Gneissel, Coilit, Coilfang
  and Sandwrithe all read as reptiles at 1x and each stage's head differs.
- **The duplicate audit found a systemic bird bug, not five bad sprites.** Silhouettes
  resampled to 24x24 over their own bounding box and compared by IoU (shape, not size)
  listed 42 pairs over 0.72; the visually real cluster was the stage-three avians.
  Cause: `avianBase` grew an 18 px wing, a long tail and a crest at stage three whatever
  the form, and `evolveBack` gave forms 0, 4 *and* 5 the same five display streamers, so
  five lines ended as one fan bird in five palettes. Growth is now form-driven (wing
  spread, tail length, crest presence), the streamers belong to the phoenix only, and
  the duplicate pins moved: Tempestrel is a storm crow, Songstorm a membrane-winged
  storm bird, Wander keeps the phoenix display, Swifttail is a swift, Rayfin a flat
  glider, Thundershrike a kite. Judged genuinely distinct and left alone: Glacierine
  (antlered stag) / Permafrost (ice bear), Quarryclaw / Basaltine, Gneissel / Coilit.
- **A fainted creature now visibly faints.** The battle sprite used to stay standing
  while the log said it had fainted. `battle-foe`/`battle-player` gain a `fainted` class
  on zero HP and `faint-sink` sinks and dims the sprite where it stands, then holds.
  Found by watching the battle frame by frame, not by reading the code.

### Added
- `scripts/anim-shots.mjs` — drives a real battle and screenshots the idle loop, a
  move and its hurt flash, a faint, an evolution and a capture throw (17 frames into
  `docs/screenshots/anim-*.png`). This is the first animation evidence that is
  inspectable rather than asserted.

### Verified
- `npx tsc --noEmit` clean; `npm test` **582 checks**; `npm run play` reaches credits;
  `npm run build` **525.58 kB** (168.80 kB gzip); `npm run test:text` 108 screens,
  0 failing. Sheets regenerated at 2x as `creature-sheet-*-0-60.png`.

## [0.59.0] — five bipeds that are five animals, and the truth about the band

The last pass recorded five art weaknesses instead of fixing them. This pass fixes
four and a half of them, and the fifth turned out to be a different bug than the
one written down.

### Changed
- **The five specialised biped plans are rebuilt on a jointed skeleton.** A shared
  `taperedLimb` / `jointedArm` / `jointedLeg` pair draws every limb as a tapered
  segment with an elbow, a knee, a hand and a foot, and each plan places its own
  joints from its own stage. They now read as five species by outline:
  `bipedGolem` is a hard-edged slab with a wedge head and square fists (nothing
  round above the knee); `bipedKnight` is tall, narrow-waisted, with a bell helm,
  crest, layered pauldrons, greaves and sabatons; `bipedScarecrow` is a crossbar of
  poles with straw at the wrists and stake feet; `bipedBrute` is a shoulder mass
  with a small head under it and knuckles that reach the ground at the last stage;
  `bipedHooded` is a cloth cone with bell sleeves and a void where a face should
  be, and no legs at all.
- **Ashwarden's horizontal band was not a fill bug.** It was two dark ellipses in
  `evolveBack` — the *old* golem's fists, left at x=7 and x=57, where the arms hung
  before growth moved them onto the torso. Two orphaned balls at the cell edges
  read as a band straight across a wide final form. Deleted; the golem's fists are
  now drawn by its own arm, at the hips, in the plan's colours. This also explains
  why disabling the crown changed nothing, which is what confused the last pass.
- **Glacierine and Permafrost are two animals.** Both are lone Frost quadrupeds, so
  both drew the same stag frame in two palettes. Permafrost is now a shaggy ice
  bear (`quadFloof`) on the short-and-tall build; Glacierine keeps the antlered
  stag. The `build` knob now reaches `quadBase` (body length, height, leg length,
  neck), so any two lone species of the same arch can be separated without a new
  form.
- **The serpent coil is stacked, not mounded.** `serpentBase` draws one loop per
  stage, each its own tube with a dark underside, belly scutes and a seam where the
  next loop passes behind it; the tail leaves the bottom loop and hooks upward past
  the stack. The hood now exists from the first stage as a collar and spreads with
  each stage, its coordinates fixed (the old hood passed `headY` as an *x* value,
  which is why it sat on the body). The snout is a blunt muzzle with a jaw line
  instead of a beak triangle, which is what made every cobra read as a goose.
- **Sandwrithe is a dune serpent, not a cobra.** `serpentDune` is a sixth serpent
  form: one long S on the floor with a dorsal ridge of plates and the head raised at
  the far end. Coilfang keeps the cobra but gets a rattle; Coilit stays the small
  cobra.
- **Quarryclaw stopped carrying a crate.** Two things made it: the boar mane was a
  row of parallel oblique bars (`evolveBack` form 2) and the Stone shell was a
  filled dome with dots on it. The mane is now a row of single spikes and the shell
  is three angular slabs down the spine. `markings` takes `geo` and stops its bands
  at `geo.markTop`, so the banded markings no longer cross the armour.
- **The serpent back-sail is gone.** `evolveBack` form 0 ran a polygon out to x=64,
  so the cell clipped it into a flat sheet of card behind the head. The hood does
  that job now.

### Added
- Fifteen idle-loop alignment checks in the smoke suite: for seven of the reworked
  species, all eight frames must share one ground line (<=1 px) and one width
  (<=2 px). This is the automated form of "no misaligned frames".

### Verified
- **Looked at** the seven 2x contact sheets again, plus 4x close-ups of
  Quarryclaw, Glacierine, Permafrost, Coilfang, Coilit, Gneissel and Sandwrithe
  while working, and fifteen fresh in-game frames at 1440x900 with no page errors
  (`errors []`): battle for Ashwarden, Cobbleknight, Thistlewick, Acorny,
  Nightwarden, Glacierine, Permafrost, Coilfang, Sandwrithe, Quarryclaw and
  Pyrewolf as the untouched control, the party and field-guide lists, and the
  battle and party frames at 2x window scale.
- What those frames show: Ashwarden is a blocky construct with purple arms and one
  waist band and **no horizontal band**; Cobbleknight is a plumed knight with a
  cape; Thistlewick is a hunched green mass with its head above the chest; Acorny
  is a stick effigy with straw hands and an acorn cap; Nightwarden is a hooded
  cone with a crown; Glacierine is a slim antlered stag and Permafrost a broad
  shaggy bear; Coilfang is a coil under a spiked hood with one fang; Sandwrithe is
  a low plated serpent with its head raised; Quarryclaw is a tusked boar with a
  gold crest and no crate; Pyrewolf is a flame-tailed fox. No frame shows clipping,
  a sprite off its shadow, or a wrong scale.
- `npx tsc --noEmit`, `npm test` (**582** checks, up from 567), `npm run play`
  (full 8-sigil playthrough to credits), `npm run build` (524.15 kB js, 168.27 kB
  gzip) and `npm run test:text` (108 screens, 0 failing).

## [0.58.0] — the roster grows up, and a band that should not have been there

The art was still drawn a body at a time: a first stage and its final form were
the same animal with a new horn, because every plan was authored at adult size and
`detail` only added decoration. This pass makes evolution change the animal, and
fixes two sprites that were broken rather than merely plain.

### Changed
- **Evolution changes build, not just ornaments.** `quadBase`, `bipedBase`,
  `serpentBase`, `blobSlime` and `avianBase` now read `ctx.evoStage` for their
  proportions: body mass, leg length, head size and neck all move with the stage,
  so a first stage is a big head on short legs and a final form is a small head
  over a heavy chest. Spriglet → Thistlevine → Briarwold now reads as cub →
  yearling → stag by silhouette alone.
- **`ctx.geo`: the base plan publishes where it put its masses.** The ornament
  layers (antlers, plates, tufts, wings) previously used hard-coded coordinates
  that only fit one body. They now read `ctx.geo` after the base plan has written
  it, so antlers root on the skull that was drawn. A destructured `geo` captured
  before the call was the first bug this found (an empty object and `NaN` pixels);
  the rule is to read it after.
- **Flurrend is a creature again.** Its frost aura was drawn in `evolveFront` as an
  ellipse with the middle erased, i.e. a ring painted over the body it circled:
  the species rendered as an empty hoop. The aura is now drawn behind the body in
  `evolveBack`, with five motes in front. In battle it reads as a pale wisp inside
  a ring of ice.
- **The third-stage crown no longer cuts the sprite in half.** Every final form
  drew eight rays of light over a half-circle; the first and last ray are
  horizontal, and a 3–4 px horizontal line at the body's own height read as a
  band straight across the creature (Magmafang, Quarryclaw, and every other stage
  three). The sweep is inset so no ray is horizontal.
- **The armoured plans stop carrying cargo.** `quadArmored`'s three overlapping
  slabs read as a basket strapped to the back; it is now a short ridge of
  separated plates. The stage-three stone mantle behind it was redrawn as two
  ellipses with three spikes instead of one five-point polygon.
- **Snowveil is no longer Flurrit.** Both were the wisp plan with the same
  signature, so two frost stage-twos were one sprite in two palettes. Snowveil is
  pinned to the haloed wisp (D54's signature table).
- **Eelip gets a head.** The ribbon ran through the skull; it now stops short of
  it, and the head has a jaw line and gill slits.

### Added
- `npm run art:sheet` and `scripts/spritesheet.ts`: renders every species (or one
  arch, or a named list) to a 2x contact sheet in `shots/art/`, compositing the
  colour grid into a PNG with no browser. Art review can now look at the whole
  roster instead of describing it.
- `scripts/art-shots.mjs`: captures battle, party, guide and 2x window shots of
  chosen species from the running game into `docs/screenshots/`.

### Verified
- **Looked at**: seven 2x contact sheets (quad 50, biped 29, serpent 15, avian 20,
  blob 29, insect 12, bespoke 22 — 155 plus the legendaries) and eight in-game
  shots at 1440x900: `creature-battle-{pyrewolf,flurrend,quarryclaw,snowveil}.png`,
  `creature-party-list.png`, `creature-guide-list.png`, `creature-battle-2x.png`,
  `creature-party-2x.png`. The battle frames show Pyrewolf as a flame-tailed wolf,
  Flurrend as a wisp inside a frost ring, Snowveil as a haloed frost wisp (no
  longer Flurrit's antlered twin) and Quarryclaw as a four-legged stone beast
  whose banded markings still sit on top of its back plates and read as a crate —
  recorded in KNOWN_ISSUES 31, not fixed. Party and guide thumbnails agree with
  the battle renders. No frame shows a clipped or mis-scaled sprite.
- `npx tsc --noEmit`, `npm test` (567 checks, including the silhouette-distance
  and one-shape-per-plan checks), `npm run play` (8/8 sigils, Provost, credits),
  `npm run build` (519.60 kB js, 166.42 kB gzip) and `npm run test:text`
  (108 screens) are green.

## [0.57.0] — the rails read the way the rules behave

0.56.0 made the collision rule single and proved it. It left the art: a rail line
was still drawn tile by tile with a post at both ends of every tile, so a run read
as a row of panels rather than one barrier, a vertical run had a visible joint at
every row boundary, a short run looked like a stick lying in the grass, and two
2x2 rail blocks at the Vesper Keep courtyard edge guarded nothing.

### Changed
- **Rails run.** `drawFence` is run-aware: it walks the row to find where the run
  starts, then spans rails from the tile's edge to its other edge when the run
  continues, and stops short with a capped **end post** where it ends. Interior
  posts land on a two-tile rhythm from the run's start, so posts read as a rhythm
  along a fence instead of four per tile.
- **Vertical runs are one receding line.** The depth-direction rail is drawn from
  the base line of the row below (or from this tile's top when the run starts
  here), so consecutive rows meet exactly: no joint at a row boundary.
- **Short runs are braced panels.** A one- or two-tile run gets a diagonal stay
  at each capped end. Two posts and a rail now read as a fence someone built,
  which is what Bellwether's two-yard rails and Coppervale's three-tile rail are.
- **A lone fence tile is a post, not a panel.** Nothing in the world has an
  isolated fence tile today; if a level edit makes one, it draws a single post
  with a leaning stay instead of a two-post panel.
- **A run that follows a terrace break steps with a cap.** Where a run crosses a
  change in ground height the rail is capped on both sides of the break, so the
  step reads as a fence built on a bank rather than two fences that end near each
  other (Alder's garden and Millrace's roadside rail both do this).
- **Timber belongs to its zone.** Rail colour is the timber brown mixed a third
  of the way to the zone's own wall colour, so Vesper Keep's rails read as slate
  timber instead of a warm-village fence standing in a stone courtyard.
- **The dead rails are gone.** Vesper Keep's two 2x2 rail blocks (which enclosed
  nothing at the courtyard edge) were deleted, leaving the gate lane's four rails.
  Thornhollow's two-tile rail was deleted as well: the house at (3,14) draws its
  roof over rows 12-13, so the rail was a barrier the player could see but not
  judge, and it guarded no boundary.

### Verified
- **Barrier probe, in the running game**: 1398 approaches (every walkable tile
  facing a fence or hedge, all zones, four directions) via the real `game.move`.
  **0 walk-throughs**, 6 legitimate world-seam crossings.
- **Walk feel, in the running game**: along a run (bump, slide one tile, come
  back, step away), into an inside corner (blocked both ways, escape both ways),
  through the Alder pen gate at (9,14) and back, and around Bellwether's barrel at
  (8,7) with the rail beside it — the barrel blocks, the rail beside it blocks,
  the grass beside them walks. No stuck state.
- **Looked at 2x**, in the running game: Alder Hollow's pen (long horizontal run,
  vertical side, gate opening), Slagmoor's crop pen (all four sides plus its gap),
  Vesper Keep's gate lane (capped gate piers, no dead blocks), Bellwether's braced
  short rails beside the market stall, Millrace's roadside rail over a terrace
  break, and Coppervale's rail. Screenshots in `docs/screenshots/fence-*-0-57.png`.
- `npx tsc --noEmit`, `npm test` (567 checks), `npm run play`, `npm run build`
  (517.15 kB js, 165.00 kB gzip) and `npm run test:text` (108 screens) all green.

## [0.56.0] — the fences mean it, and only one rule decides

Fences already blocked in the tile layer. What did not exist was *proof*, a
single rule, or art that told the truth about where the barrier is.

### Changed
- **One source of truth for collision.** `blockedAt(zone, x, y)` in `zones.ts` is
  now the only answer to "can the player stand here": not a walkable tile
  (walls, water, hedges, every fence post and rail run) or a standing prop. The
  player's step, the world-seam step, roamer wandering, the smoke reachability
  model and the playthrough route planner all call it, so runtime and test can
  no longer drift (they had, for props, and the harness walked into a barrel for
  4000 steps).
- **Fence art is confined to its own tile.** Rails used to run four to fourteen
  pixels past the tile edge (only ever into another fence tile, but the join was
  invisible to anyone reading the code). Rails now stop exactly at the edge when
  a run continues, and short of it when a run ends, where a capped **end post**
  makes the opening legible. A contact shadow seats the run on the grass.
- **North-south fence runs read as fences.** Without a rail in the depth
  direction a vertical run drew as a stack of detached horizontal sticks. Each
  tile now draws a short vertical connector, one row up, into the next fence tile
  only.
- **Vesper Keep's gate is a lane.** The two 1×2 fence panels either side of the
  keep gate floated in the courtyard; they now continue as rails along the
  approach row, so they frame the way to the gate instead of standing loose.

### Verified
- **Barrier probe, in the running game**: 1405 approaches — every walkable tile
  that faces a `'='` fence or a `'T'` hedge, in all 18 zones, from all four
  directions — stepped into with the real `game.move`. **0 walk-throughs.** The
  6 cases that changed zone are world-seam crossings onto the neighbouring map's
  own tile, which is the tile that map draws.
- **Walk feel, in the running game**: walking into a run stops the player and
  sliding along it moves exactly one tile; walking into an inside corner leaves
  the player free to step out both ways (no stuck state); the tile beside the end
  of a run walks while the run itself does not.
- **New smoke checks** (567 total): `every barrier drawn is a barrier` (every
  fence, hedge, boulder, wall and water tile is a barrier under `blockedAt`),
  `every fence tile borders reachable ground` (a fence may not pinch a lane
  shut), `the towns still have fences`, and `every door lands on standable
  ground` (a warp may land on the far side's own doorway, never inside a fence,
  wall, water or prop).
- `npx tsc --noEmit` clean; `npm test` **567 checks**; `npm run play` completes
  with all eight sigils and the Provost; `npm run build` clean; `npm run
  test:text` **108 screens, 0 failing** after a dev-server restart.
- Looked at the result on rendered pixels at 2×: Aldermoor's garden rows and the
  Vesper Keep gate lane (`docs/screenshots/fence-along-0-56.png`,
  `keep-gate-0-56.png`).

## [0.55.0] — the world obeys its own street furniture

Two things a player notices in the first minute: barrels you walk straight
through, and a deer whose eye floated on its forehead.

### Fixed
- **Street props are solid.** Barrels, crates, benches, planters, wells, market
  stalls and laundry lines all stood on walkable ground and were walked through.
  They now occupy their tile in the player's movement, in the world-seam step and
  in roamer wandering, so the town matches what it looks like.
- **No prop may stand where a player has to walk.** The planter in Slagmoor sat
  in the only gap of the crop pen and walled four tiles off from the town; it is
  now on the verge south of the field. The Alder Hollow crate stands against the
  workshop's stone, where it is inert.
- **Lamps stay non-blocking on purpose.** Every town hangs its lamp on a one-tile
  lane; the playthrough could not reach Millrace Path with a solid lantern post
  in the road. A thin post you walk past is a smaller lie than a road that ends at
  a lantern (DECISIONS D52).
- **The deer's eyes.** `deerHead` drew a corner-pixel beast eye at the top-back of
  the cranium, above the skull's midline and behind the ear: at sprite scale it
  read as a floating dark chip with a white corner, on the face that carries the
  title screen. The eye now sits on the face plane one row above the muzzle root
  as a 3 × 3 dark almond with a centred glint and a lit lower lid, for Spriglet,
  Thistlevine and Briarwold.
- **The fawn's antlers grew out of thin air.** The two budding tines were pale
  rectangles stacked above a separate pale triangle, so the cel contour cut them
  into floating chips. They are body-coloured shafts that start two rows inside
  the skull with pale tips, so head and antler read as one silhouette.

### Verified
- `npx tsc --noEmit` clean; `npm test` **563 checks** (a new prop-placement
  check); `npm run play` completes the whole chapter with props solid (the route
  planner now knows about them); `npm run build` **516.40 kB** js
  (164.66 kB gzip); `npm run test:text` **108 screens, 0 failing** after a
  dev-server restart.
- Walked the towns after the change: `zone-bellwether.png`, `zone-thornhollow.png`,
  `zone-alder_hollow.png` and the title critter row, all with no page errors.

## [0.54.0] — a mantis that stands up, and a bee

The last two insect plans are hand-built. `insectMantis` drew Marlbug and
Marlcarapace as a stick with a head and two bent arms; `insectBee` drew
Hearthbug as a striped blob with two pale ovals pasted on. Both read as insects
now, and neither uses the shared doll.

### Added
- **A mantis family** (`mantisFamily`, `MANTIS_LINE`) for **Marlbug** (Stone,
  stage 1) and **Marlcarapace** (Stone/Tide, stage 2): the abdomen hangs down and
  back off a tall upright thorax, a short thick pronotum carries a wide
  triangular head with mandibles, corner-mounted compound eyes with catchlights
  and swept-back antennae, and a raptorial foreleg pair — coxa, femur up, tibia
  folded back — with a spined inner edge and a hooked claw. Marlbug crouches with
  the trap tight; Marlcarapace stands taller, grows wing cases and opens the trap
  above the head.
- **A bee family** (`beeFamily`, `BEE_LINE`) for **Hearthbug** (Ember, stage 1,
  the only species the dex puts on the plan): a banded abdomen with seam shading,
  a lit top and a stinger that swings with the frame; a thorax with a fur collar
  and collar plates; a head with two compound eyes, mandibles and bent antennae;
  six jointed legs on the ground; and two wing pairs hung inside the thorax, each
  a lens filled by distance to its axis with a dark leading edge, two veins and a
  lit tip. Wings furl, half-open and spread across the three builds, and the band
  count climbs 3 → 4 → 5.

### Changed
- Both families animate on `Ctx.frame`: antenna sway, a foreleg flex, a head
  twitch, a stinger swing and a wing shimmer, instead of the shared bob alone.
- Both dispatch on `Ctx.evoStage`. Re-checked the D47 class of bug across every
  hand-built family: none reads `detail`; only the generic `evolveBack` path does.
- `beeWing` fills its membrane by distance to the root-tip axis. A scanline fill
  of a thin quad produced a one-pixel sliver at sprite scale.

### Verified
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` completes
  the critical path (8/8 sigils); `npm run build` **516.05 kB** js
  (164.55 kB gzip), CSS 55.18 kB; `npm run test:text` **108 screens, 0 failing**
  after a dev-server restart.
- Contact sheets with eight frames per species plus pure-black silhouette passes:
  `docs/screenshots/mantis-bee-sheet.png`, `mantis-bee-silhouettes.png`.
- In game at 1440 × 900: `battle-mantis.png`, `battle-bee.png`, plus
  `battle-hoofed.png` (the build knob), `battle-drake.png` (v0.53.0 art) and
  `title-row-0-54.png` (the starter row and the aquatic shadow).
- Silhouette distances, max over eight frames: Marlbug → Marlcarapace **1,053**
  (guard 300); Hearthbug ↔ Chillbug **723** and Hearthbug ↔ Marlbug **1,397**,
  measured to prove the bee does not collide with the other stage-one insects.
  The bee family has no consecutive stage pair to measure: Hearthbug does not
  evolve.
- No type, stat, evolution level, learnset, ACT set or balance number changed.

## [0.53.0] — the beetle, the drake, and two boars that stop being the same animal

The last two shared body plans big enough to notice are gone. `insectSpider` drew
two frost species as a ball with eight straight sticks, and `quadDrake` drew ten
road species — every young drake, pup, cub and toad on the first half of the map
— as one smooth barrel with a fin of loose triangles and a head stuck on the end.
Both are hand-built now. The hoofed family also got the per-species proportion
knob it needed, because Titanslate and Brinemaw were still one animal in two
palettes.

### Added
- **A chitinous family** (`family` dispatch `spiderFamily`, species list
  `SPIDER_LINE`) for **Chillbug** and **Chillcarapace**: a domed elytra with a
  centre seam, ribs, a lit top and a pale rim; a pronotum plate between shell and
  head; a head with a compound eye, a mouth line, mandibles and two clubbed
  antennae; six articulated legs drawn with a coxa at the body, a femur out to a
  knee block and a tibia down to a flat tarsus on the ground; and an ice crest on
  the pronotum whose shards grow and lean further back per stage.
- **A draconic family** (`drakeFamily`, `DRAKE_LINE`) for **Fernick, Frondrake,
  Elderfrond, Marshwake, Cloudhound, Obsidrake, Zaplet, Staticub, Capacitoad and
  Frostcub**: a hip, a barrel and a chest with a lit back line and a shoulder
  blade over the front leg; four legs with a tapered thigh, a knee seal, a shin
  and three claws; a curved neck to a skull with a snout, jaw, teeth, nostril and
  a dark eye with a brow; a brow horn and a dorsal crest that grow per stage; and
  a leathery wing hung from the shoulder — leading edge, elbow joint, wrist,
  three spars with a scalloped web between them — folded at stage one, half-open
  at two, spread at three. The crest follows the type (frond lobes, a fin, angular
  spines, fur tufts), so the ten species still read apart at a glance.
- **`BUILD_BY_NAME` and `Ctx.build`**: a per-species proportion knob. `0` is the
  default build, `1` is long and low, `2` is short and tall. Titanslate is `2`,
  Brinemaw is `1`.

### Changed
- **`beastGreat` honours the knob**: leg height, body depth, head height, skull
  size, muzzle length, tusk height, tail length, shell size and fin height all
  move with it (plus a 3 px crouch or lift of the neck). Titanslate and Brinemaw
  were **163 px** apart in silhouette — recolours — and are **970 px** apart now.
  Every consecutive stage in the family clears the 300 px guard by a wide margin
  (Puddlet → Brinemaw 1,560 px).
- **The boar tusk is a tusk again.** It was a 4 × 10 pale slab on the jaw; it now
  tapers from three pixels to one, curves up and back, and carries a lit edge and
  a dark base ring.
- **Beetle crest colour** comes from a pale tint of the body rather than
  `accent2`, which is tan in Stone palettes and read as a brown blotch on a teal
  shell.
- **`vite.config.ts`** sets `build.chunkSizeWarningLimit: 540`. The hand-authored
  sprite module is now roughly 10 kB of art tables in a single boot chunk; the
  build sits at 507.99 kB against Vite's advisory 500 kB. This is a documented
  threshold, not a suppressed error — DECISIONS.md D50 has the reasoning and
  TODO.md the plan if the chunk has to come down for real.

### Verified
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` completes
  the critical path; `npm run build` **507.99 kB** js (161.94 kB gzip), CSS
  55.18 kB; `npm run test:text` **108 screens, 0 failing** after a dev-server
  restart.
- Contact sheets, every species × eight frames at 144 px, plus a pure-black
  silhouette pass: `docs/screenshots/beetle-drake-sheet.png` and
  `beetle-drake-silhouettes.png`.
- In game at 1440 × 900: `battle-beetle.png`, `battle-drake.png`,
  `battle-hoofed.png` (the new build knob) and `title-row-0-53.png` (the starter
  row, still grounded on the v0.52 shadow).
- Silhouette distances, max over eight frames: Chillbug → Chillcarapace **1,260**;
  Fernick → Frondrake **1,453**; Frondrake → Elderfrond **1,330**;
  Titanslate ↔ Brinemaw **970**; Puddlet → Brinemaw **1,560**.
- No type, stat, evolution level, learnset, ACT set or balance number changed.

## [0.52.0] — the boar and the bird, and the fish touch the ground

The three starter lines are bespoke, but one screen from the title the shared
dolls were back: five species drew from the `quadBoar` plan (one barrel, a mane
laid on top, a head parked on the torso) and three from `avianBat` (flat bat
wings beside a ball, no shoulders, no legs). Both plans are now real animals.

### Added
- **A heavy-hoofed family** (`beastFamily`, `BOAR_LINE`) for **Puddlet,
  Brinemaw, Cloudpup, Titanslate and Voltmane**: a deep chest heavier than the
  haunch, a back that rises to the withers, a seam where the two masses meet, a
  short thick neck carrying a head with a jowl, a wedge snout ending in a flat
disc with nostrils, a pale lower jaw and a dark eye with a catchlight, four
  stout legs with knees and cloven hooves, and a thin tufted tail. Stage growth
  is mass, not scale: a round piglet, a barrel-chested young boar, a great boar
  with a heavy neck.
- **Type ornaments that change the outline**: a dorsal fin and spine shards for
  water and frost beasts (Puddlet, Brinemaw), a bristle ridge from shoulder to
  crown for storm and volt beasts (Cloudpup, Voltmane), a domed stone shell and
  a brow horn for the slate titan (Titanslate). Two stage-three boars were 64 px
  apart in silhouette before this — recolours; they are 163 px apart now.
- **A perched bird family** (`birdFamily`, `BIRD_LINE`) for **Chirpet, Skatide
  and Galecrest**: a breast and back with the wing hanging from a shoulder —
  leading edge, covert band, then primaries fanning back off the wrist with
  feather separations and lit tips — a short neck to a skull with a beak (short
  cone, needle, or hooked), a dark eye, cheek and throat, three-toed legs (webbed
  for the water bird), and a three-feather tail. The chick's wings are folded,
  the fledgling half-open, the raptor's are wide and layered, and the Stone type
  grows a crest.
- **A contact shadow for the fish family.** `Finlet`, `Shoalfin` and `Tidalisk`
  have no legs, so they hovered beside creatures that stand. They now cast a
  soft three-row shadow at the ground line, drawn after `finish()` so the ink
  contour does not harden it and only into empty pixels so it never paints over
  a fin. This settles KNOWN_ISSUES 18.

### Fixed
- **The deer's eye** is a dark eye with a catchlight and a brow instead of the
  shared white block that read as a badge on a small skull.
- **The fawn's antler buds** are a forked pair of pale tines, large enough to
  read as the first set rather than two bumps.
- **Tidalisk's crest** is one sail — a membrane with spine ribs rooted on the
  back — instead of a row of separate spikes that read as coral.
- **No flat fills**: every new family shades with a lit back, a mid body, a
  shadowed underside and a pale belly, from one light direction (the cel pass in
  `finish()` adds the rim light and contour on top).

### Verified
- **Contact sheets at 144 px**, every species × eight idle frames, plus a
  pure-black silhouette pass: [boar-bird-sheet.png](docs/screenshots/boar-bird-sheet.png),
  [boar-bird-silhouettes.png](docs/screenshots/boar-bird-silhouettes.png).
  Three revisions were rendered and rejected on the pixels; the reasons are
  recorded in `DECISIONS.md` (D49).
- Silhouette distance: Puddlet → Brinemaw **1,547 px**, Chirpet → Skatide
  **1,166 px**, Skatide → Galecrest **1,406 px**, Chirpet → Galecrest **2,064 px**
  (guard: 300). Dispatch keyed on `Ctx.evoStage` for both families, as in D47/D48.
- **In game at 1440×900**: the title row (unchanged trio, now with the fish
  grounded — [starters-title-grounded.png](docs/screenshots/starters-title-grounded.png)),
  [Puddlet vs Brinemaw](docs/screenshots/boar-battle.png) and
  [Chirpet vs Galecrest](docs/screenshots/bird-battle.png).
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` complete
  (8/8 sigils); `npm run build` **498.59 kB** js (158.82 kB gzip), CSS 55.18 kB
  (11.91 kB gzip); `npm run test:text` **108 screens, 0 failing** after a
  dev-server restart.

## [0.51.0] — the other two starters get their own bodies

v0.50.0 rebuilt the Emberling line on its own wolf skeleton, which left the
trio lopsided: a player who picked Finlet got the shared serpent plan (a coil
under a snout, which at sprite size is a spiky ball with a face) and a player
who picked Spriglet got the shared quadruped with a horse's head on a stretched
neck under a cluster of antlers. Both lines are now drawn from bespoke
skeletons, so all three starters are hand-built animals and one in three runs no
longer starts on the generic doll.

### Added
- **A stag family** in `creatureArt.ts` (`stagFamily`): small cranium carried
  forward on a narrow neck, a wedge muzzle with a nose pad and jaw, a long ear
  swept back off the skull, a slim leg with a knee and a hoof, the short upright
deer tail, and antlers as *beams* (4 px wide so the cel finish leaves a lit core)
  with a brow tine and up to three upper tines — rooted in the cranium, with sky
  between them. Growth is a deer's: Spriglet is a spotted fawn with budding tines
  and short legs, Thistlevine is a lean young stag with a first mane, Briarwold
  is broad with stone shoulder plates, a moss-crested mane and a five-tine crown.
- **A fish family** (`fishFamily`): a tapering body with a real caudal peduncle,
  a forked tail hung off that waist, a dorsal sail, an anal fin and paired
  pectorals (the far one darker), a gill arc, an eye and a mouth on the front of
  the head, and a pale belly under a dark waterline. Finlet is a round-headed
  juvenile, Shoalfin is longer with a scalloped sail and frost shards on the
  brow, Tidalisk is a deep-bodied adult with a tall notched crest and the mass to
  fill the frame.
- **Idle motion from `Ctx.frame`**: the caudal fins flex two or three pixels on
  the eight-frame cycle, the deer's tail sways, the antler tips twitch on the
  far tine, and both families keep the shared breathing bob.

### Changed
- `FORM_BY_NAME` no longer pins Spriglet or Finlet to a body-plan form; neither
  line uses one. Types, stats, evolution levels (16, 32), learnsets, catch rates
  and ACT sets are unchanged — a redesign, not a rebalance.

### Fixed
- **Stage dispatch.** Both families key on `Ctx.evoStage` (0, 1, 2), not
  `Ctx.detail`, which clamps at 2 and cannot tell stage two from stage three —
  the bug that drew Pyrewolf with Cinderpup's sprite last pass. Verified per
  stage: the silhouette distance between every consecutive pair is above the
  300 px guard (see Verified), so no stage is drawing another stage's art.
- **Antlers floated above the head** in the first pass; the beams now start
  inside the cranium. Antlers also ran to the frame's top edge (a clipped sprite
  reads as a glitch in the guide), so the beam length and the roots were pulled
  in until every stage keeps a margin.
- **The fish had no waist**, so the caudal fin read as a stub glued to a slab;
  the peduncle now narrows to a third of the body height before the tail starts.

### Verified
- **Contact sheets at 144 px, three stages × eight frames, for both lines**,
  inspected across five revisions; the rejected passes are in `DECISIONS.md`
  (D48). Before/after: [docs/screenshots/starters-before.png](docs/screenshots/starters-before.png)
  and [docs/screenshots/starters-after.png](docs/screenshots/starters-after.png).
- **In game at 1440×900**: the title card's starter row (deer, wolf, fish — three
  distinct animals instead of a horse, a doll and a spike ball) and one battle
  per new line: [starters-battle-fish.png](docs/screenshots/starters-battle-fish.png),
  [starters-battle-stag.png](docs/screenshots/starters-battle-stag.png).
- Silhouette distance: Spriglet → Thistlevine **1,761 px**, Thistlevine →
  Briarwold **1,226 px**, Finlet → Shoalfin **1,651 px**, Shoalfin → Tidalisk
  **1,025 px** (guard: 300).
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` complete
  (8/8 sigils); `npm run build` **490.15 kB** js (156.19 kB gzip), CSS 55.18 kB
  (11.91 kB gzip); `npm run test:text` **108 screens, 0 failing**.

## [0.50.0] — the Emberling line is a wolf

One in three players meets this game by choosing Emberling in Rook's workshop,
and the creature they got was a rounded upright doll with ears: the shared
`biped` body plan that also draws the humanoid species. Emberling, Cinderpup and
Pyrewolf are named for a wolf, their evolutions were the plan's generic
decorations (horns, then bat wings) rather than one animal growing up, and their
ACT buttons offered **Bow** and **Joke** to a quadruped. All three stages are now
drawn on their own skeleton, and the line is quadruped in the data too.

### Added
- **A bespoke three-stage wolf** in `src/game/creatureArt.ts`, bypassing
  `evolveBack` / `DRAW` / `evolveFront` / `markings` for these three names.
  One skeleton across the family: head carried forward of the shoulders on a
  short neck, a wedge muzzle with a stop under the brow, nose and jaw line,
  upright ears with a flame lining, a lean barrel over four legs, a mane ridge
  from shoulder to nape, and a crescent brush of a tail ending in fire. The
  stages differ in mass and ornament — the pup is round with a head too big for
  it, Cinderpup is leaner with a taller brush and a first mane, Pyrewolf carries
  a purple ruff, ember cracks down the flank and the tallest pyre.
- **`Ctx.frame`** on the art context, so these sprites can animate something
  other than the shared bob: the tail sways on a slow sine, one ear flicks on
  two frames, and the flame lifts and dims in a two-frame flicker. `bob` alone
  repeats every eight frames, which is why the earlier animations read as a
  bounce rather than breathing.

### Changed
- **`LINES` in `creatures.ts`**: the Emberling line is `arch: 'quad'`, so its ACT
  options read **Pet** and **Fetch** (`ARCH_ACTS`) instead of bowing and joking.
  The type pair (Ember / Gloom), the evolution levels (16, 32) and every stat are
  unchanged — this is a redesign, not a rebalance.
- `FORM_BY_NAME` no longer pins Emberling to form 0; the bespoke art does not use
  a body-plan form.

### Fixed
- **Stage three drew stage two.** The first cut dispatched on `Ctx.detail`, which
  is `min(2, stage)`, so Cinderpup and Pyrewolf produced the identical 0-pixel
  silhouette (the smoke suite's 300-pixel evolution guard caught it). Dispatch is
  now on `Ctx.evoStage`, the 0-based index.
- The first two attempts at this line are recorded in `DECISIONS.md` (D47) so the
  next artist does not repeat them: a chain of overlapping ellipses as a tail
  read as a bone with a spark on the end, and a bigger version of the same read
  as a fist.

### Verified
- **Contact sheet at 144 px**, three stages × eight frames, inspected across six
  revisions: the doll became a wolf, the tail became a brush, and the three
  stages now read as one animal at three ages rather than three recolours.
- **In game**: the title card's starter row (Emberling now a wolf pup between the
  deer and the fish) and a Lv. 6 Emberling against a Lv. 30 Pyrewolf, both
  screenshots inspected at 1440×900.
- Silhouette distance: Emberling → Cinderpup **1,747 px**, Cinderpup → Pyrewolf
  **1,348 px** (guard: 300).
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` complete
  (8/8 sigils); `npm run build` **482.14 kB** js (153.95 kB gzip), CSS 55.18 kB
  (11.91 kB gzip); `npm run test:text` **108 screens, 0 failing**.

## [0.49.0] — the title card is a place

The first screen a player sees was a gradient, a dot grid and a silhouette
strip: it said the name and nothing about the world. It is now a drawn night
view of Vespera — the old moon ringed by seven of the eight sigils with the gap
at the north, three low-poly ridge lines, fog in the valley, pines on the near
crest, the road north tapering up to a lit pass, and the three starter creatures
standing on the hillside below it.

### Added
- **`src/ui/TitleArt.tsx`**: the title card, drawn as one static SVG — sky
gradient, pixel stars, the moon with craters and glow, the sigil ring, far, mid
and near ridges, two fog bands, pines, the road drawn as a tapering ribbon
rather than a stroked line, the pass rocks and its lantern. Static on purpose:
no animation, so it costs nothing on the frame budget and needs no
reduced-motion variant.
- **`logo-gap` check in the audit**: the wordmark's 12 px drop shadow must never
reach the subtitle at any text step, measured in stage pixels rather than the
scaled ones the frame transform reports. The logo's gap is now `22 px × text
scale`.

### Fixed
- **The subtitle collided with the wordmark's drop shadow at Largest text** — on
the very first screen of the game. The gap now scales with the text setting.
- The old title's clipped silhouette strip and dot-grid sky are gone, along with
their CSS.

### Verified
- Screenshots inspected at 1440×900 (Default and Largest) and 560×882. The card
  holds a steady ~60 FPS because nothing on it animates.
- `npm run test:text`: **108 screens, 0 failing**, including the new logo-gap
  check at all six window/text combinations.
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` complete
  (8/8 sigils); `npm run build` 478.46 kB js (152.81 kB gzip), CSS 55.18 kB
  (11.91 kB gzip).

## [0.48.0] — the map is a map, and the battle panels show your health

Two screens a player opens constantly were failing them. The Map tab drew the
thirteen outdoor stretches at a fixed six pixels per tile, so its 540 × 1,200 px
drawing was clipped to the top third of a dark panel: opening it in Alder Hollow
showed four unlabelled brown rectangles, no roads and no "you are here". And
every battle panel was drawn straight over the player's own card, so a player
picked a move, an item or a Spare without being able to see their HP.

### Changed
- **The Map tab is a drawn schematic** (`src/ui/MenuOverlay.tsx`, `src/styles.css`).
  One card per outdoor stretch, placed from the zones' own world offsets and
  sized by their tile extents, so the shape of the road north is the data's own
  shape. Cards are tinted by kind (town, route, foundry); a stretch you have not
  walked is dashed and unnamed; the stretch you are standing in has a gold border
  and a marker; a walked stretch is named; and a Warden town that has handed over
  its sigil carries a gold diamond. Roads are drawn between stretches whose
  world rectangles share an edge — exactly what walking across a boundary does —
  so the drawn roads cannot drift from the real ones, and an optional branch
  reached by a warp gets a line to its nearest card. A legend, a one-line note
  and the indoor list sit beside the map, the header counts walked stretches and
  sigils, and the tab uses the wide menu card so the whole valley fits beside the
  legend at every text step.
- **Battle panels carry the active creature's vitals.** Moves, Act, Bag, Party
  and Mercy now show the creature, a health bar and the numbers in the panel
  head; Act and Mercy show the foe's vitals too, because those panels cover the
  foe's card as well. This is the item that had been sitting in `TODO.md` as
  "the moves panel covers the player's HP panel".

### Fixed
- **The Mercy header at Largest text** pushed the player's health under the Back
  button — a 31 px row overflow found by the audit's new check. The panel head
  keeps Back in its corner and wraps the vitals inside the meta instead.
- **The map's labels ran into the sigil diamond** ("THE FOUNDRY YAR"). Names are
  one line inside a 200 px card, and the card label drops a leading "The"
  ("Foundry Yard").
- The old map drew nothing but a dark slab at every window size; it is now
  measured, not assumed: the audit fails if a label leaves its card or the map
  reaches below the fold of its tab.

### Verified
- `npm run test:text`: **108 screens, 0 failing**, exit 0 — 18 screens per run
  (the Mercy panel is new) over the same two windows × three text steps. New
  checks: a flex row whose children spill past it, an SVG map label that leaves
  its card, and a map that sits below the fold of its tab. The map is recorded
  with the whole valley walked, so every name and every sigil mark is drawn at
  every step.
- Both new checks were proved live, not assumed. Forcing the map labels to 26 px
  produced 10 label-overflow findings; the Mercy head measured a 31 px row
  overflow before the wrap fix and 0 after it.
- Screenshots inspected at 1440×900 and 560×882: the map with one stretch walked,
  the map with every stretch walked at Default and Largest, the moves panel and
  the Mercy panel at Largest.
- `npx tsc --noEmit` clean; `npm test` **562 checks**; `npm run play` complete
  (8/8 sigils, credits); `npm run build` 473.83 kB js (151.23 kB gzip), CSS
  55.56 kB (12.01 kB gzip).

### Known limit
- The map is a schematic: it shows which stretches touch each other and where
  you are standing, not the terrain inside a stretch. Indoor rooms are listed by
  name, not drawn.

## [0.47.0] — the text-size matrix, and what it caught

v0.46.0 verified text size on one 1440×900 window. The audit is now a permanent
matrix — two window sizes × three text steps × seventeen screens — and running
it at full strength found one more real defect that the looser audit had passed.

### Added
- **`npm run test:text`** (`scripts/text-size-qa.mjs`) now runs **102 screens**:
  wide (1440×900) and narrow/phone (560×882), each at Compact, Default and
  Largest, over title, dialog, the dialog's choice state, every pause tab
  (journal, party, bag, map, help, help scrolled to the type matrix), the field
  guide (top and mid), Settings (top and bottom), the credits (top and bottom),
  battle and the four-move grid. It exits non-zero on any finding and prints the
  failing viewport, step, screen and element.
- The checks are stricter than v0.46's: text clipped inside its own box
  vertically as well as horizontally, a control whose own label does not fit its
  hit area, a panel that scrolls sideways instead of wrapping, and ellipsis
  truncation are all findings now, not notes.

### Fixed
- **The party card cut its flavour line off.** `-webkit-line-clamp: 2` with
  `overflow: hidden` trimmed "…a new thorn every time it is startled." to two
  lines at every text size — 24 px short at Compact, 70 px short at Largest. The
  clamp is gone; the card grows and the menu body scrolls.
- **Two party cards per row became one at Large and Largest**, so the stat row
  stays on one line and a one-sentence flavour wraps to two instead of four.

### Verified
- `npm run test:text`: **102 screens, 0 failing**, exit 0, over the full matrix.
  Stage scales were 1.063 (wide) and 0.375 (narrow).
- Screenshots at both extremes were inspected: dialog with choices at Largest
  (wide and narrow), battle at Largest narrow, credits at Largest (wide and
  narrow), party at Largest, Settings at Compact and Largest.
- `npx tsc --noEmit` clean; `npm test` **561 checks**; `npm run play` complete
  (8/8 sigils); `npm run build` 470.59 kB (150.00 kB gzip), CSS 54.23 kB
  (11.74 kB gzip).

### Known limit
- The frame is a fixed 1280×720 stage scaled by CSS transform, so the narrow
  window exercises the same layout at 0.375 — the matrix proves nothing is
  cropped or off-window at that scale, not that a responsive relayout would
  hold. The 'whole' and '2×' window-scale modes are not in the matrix.

## [0.46.0] — readable at every size

The frame could be scaled, but the words could not: a player who cannot read
16px pixel type had no option except a bigger window, which is not the same
thing. Text now has its own size, and everything that assumed one glyph metric
was measured at both extremes and repaired.

### Added
- **Text size** in Settings → Text: Compact (0.9×), Default (1×), Large (1.15×)
  and Largest (1.3×), with a live sample so the choice can be judged before
  leaving the panel. It is a machine preference, stored beside the volume
  sliders and snapped on load, so a hand-edited `textScale: 7` becomes Largest
  rather than 700% type.
- **One lever.** Every font size in the stylesheet — the ten `--t-*`/`--l-*`
  tokens and sixty raw `px` declarations — now multiplies a single
  `--text-scale` variable set on `<html>`, so dialogue, menus, the field guide,
  the battle HUD, tooltips and the settings panel move together. Nothing is
  scaled per screen, and the window scale is untouched.

### Fixed (found by measuring the game at 0.9 and 1.3)
- **The battle hint toast covered the log and the command buttons.** Toasts now
  sit above the console in battle, left-aligned and wrapping, instead of across
  the bottom strip.
- **The weather strip slid under the foe panel.** It is capped at the gap
  between the two info panels and wraps to two centred lines at the largest
  size instead of running beneath the foe's name and HP.
- **Help's type list ran type names under their descriptions.** The rows are a
  three-column grid at normal sizes and stack the name over the description at
  Large and Largest, keyed off `data-text-size`.
- **"SLOT 1" wrapped onto two lines** in Settings because its column was a fixed
  58px; the label column now sizes to its words.
- **The pause menu kept its scroll offset across tabs**, so Settings could open
  halfway down its page. Each tab starts at the top.

### Verified
- `npx tsc --noEmit` clean; `npm test` **561 checks** (3 new: text size snaps to
  the offered steps and clamps 99 → 1.3 and −4 → 0.9, the steps span compact to
  largest, and the choice is remembered).
- A new harness, `scripts/text-size-qa.mjs`, walks **39 screens** at 0.9, 1 and
  1.3 — title, dialog, journal, party, bag, map, help (top and type matrix),
  field guide (top and mid), Settings (top and bottom), battle, four-move grid —
  and audits each for text clipped inside its own box, panels leaving the
  1280×720 frame, and opaque panels overlapping each other. **45 audits, 0
  findings.** Screenshots at both extremes were then looked at, not just
  measured.
- Browser: clicking Largest set `--text-scale: 1.3`, wrote `1.3` to
  `wildsign-prefs-v1`, and a reload restored it; a hand-edited `7` loaded as
  `1.3`. No page errors on any screen.
- `npm run play` still completes 8/8 sigils; build 470.59 kB (150.00 kB gzip).

## [0.45.0] — every town gets its own tune

The soundtrack was seven loops covering eighteen areas: one `town` figure played
in all eight settlements, so Alder Hollow, Highfen and Vesper Keep sounded
identical. The music now has its own map, and there is a volume control.

### Added
- **Eight settlement motifs.** Alder Hollow walks a warm major figure, Slagmoor is
  slower and minor, Bellwether is bright, Saltmarch rolls in fifths, Coppervale is
  rustic, Highfen sits high and airy, Thornhollow turns a little modal, and Vesper
  Keep is a low, slow organ-like figure with a held root under each bar.
- **A second voice.** Every fourth step of a theme can add a quiet harmony, and
  the older places (`vesper`, `cairn`, `battle_boss`, `credits`) hold a low pad
  under the bar, so a loop is no longer one oscillator repeating.
- **Fight music follows the trainer.** Wild fights keep the wild theme and drop to
  `mercy` when calmed; Ace and Pilgrim fights get a faster `battle_trainer`; Warden
  and Provost fights get a low, slow `battle_boss`. Keeper encounters use the boss
  theme even though they begin as wild encounters, and the credits have their own
  resolving figure instead of silence.
- **Music and effects volume**, 0–100% in 5% steps, in Settings → Sound, with a
  Test button for the effects. Stored with the other machine preferences, clamped
  on load, and read per note so dragging the slider is audible on the next beat.

### Changed
- `App.tsx` no longer builds its own theme chain: `themeForZone` and
  `themeForBattle` decide, so a new zone cannot fall through to the generic route
  loop unnoticed.

### Verified
- `npx tsc --noEmit` clean; `npm test` **558 checks** (7 new: every settlement has
  its own motif, every zone resolves to a defined theme, wild/calm routing,
  trainer/warden/keeper routing, every theme stays in a singable range, volumes are
  clamped rather than trusted, volumes persist).
- Browser (Chromium, 1440×900): the live theme reported by the running game changed
  to `town_alder` → `town_highfen` → `cairn` → `foundry` → `gate` → `interior` →
  `town_slagmoor` as the party warped, with the AudioContext in `running` and no
  page errors.
- Browser: the two sliders render, keyboard-drag to 30% writes `0.3` to storage,
  the Test button plays without error, and a reload restores 30%.
- **Not audibly monitored.** The container has no speakers; levels, loop seams and
  the actual sound of each motif are asserted structurally (root, beat, step range,
  routing), not heard.

## [0.44.2] — the seams, the banks and the north edge

The defects v0.44.1 left documented as open, closed in the renderer and the maps.

### Fixed
- **Doubled hedge at every zone seam.** Both maps drew a tree row against the
  border, so a join showed two trunk rows with a lane between them. Border trees
  are now owned by one side only (`drawsSeamHedge`): the west/north map keeps
  the treeline and the other side paints undergrowth, so the seam reads as one
  forest edge with a brushy margin.
- **Banks were green slabs.** The south face had a lip but no falloff, and the
  east face was a flat green strip. Both faces now have a sunlit grass lip with
  hanging tufts, a contact shadow under it, an earth-toned face with three tonal
  bands, and grass fringe down the east side.
- **Roofs cut at the world's north edge.** The camera cannot scroll past a map's
  top and a pitched roof stands about three tiles above its base, so a house in
  the first rows lost its ridge. The offending placements moved down: Alder
  Hollow's three houses (rows 2–4 → 3–5, with the workshop warp and the two
  front objects), Slagmoor's three (2–4 → 3–5, with its three door warps and
  Tamsin's return warp), and Vesper Keep's north wall (row 2 → 3). Measured at
  maximum northward camera: the highest painted pixel is 18.7 px inside the
  frame in Alder and 40 px inside in Vesper Keep.
- **Slagmoor overlapped Slagmoor Road by two rows.** The town repeated the
  road's two northern border rows, so both maps drew that ground and the town's
  last rows were buried. The town is trimmed to 18 rows and abuts the road; the
  town gate now meets the road gate at one shared row. Walking south from the
  town square crosses cleanly: `slagmoor (15,15) → slagmoor_road (15,1)`.

### Verified in a browser (Chromium, 1440×900)
- Seam at 3×: one treeline, brush instead of a second trunk row, path crossing
  intact — Alder Hollow → Millrace and Slagmoor → Slagmoor Road.
- Banks at 3×: grass lip, fringe, earth face and contact shadow on both the
  south and east faces; a road with a bank alongside no longer reads as a slab.
- North edge: Alder Hollow, Vesper Keep and Highfen at maximum northward camera
  with no clipped ridge; the previously verified Highfen thatch, Alder climb and
  seam frames still hold, with no black bands or tears.
- `scripts/visual-qa.mjs` now also captures the 2× seam, bank, Slagmoor-crossing
  and max-north scenes (`20-`…`27-`).

### Checks
- `npx tsc --noEmit` clean; `npm test` **551 checks** (new: every seam hedge is
  drawn by exactly one of its two maps; no outdoor maps overlap; no building sits
  in the first three rows of a northernmost map); `npm run play` completes 8/8
  sigils; `npm run build` **466.04 kB** JS (148.50 kB gzip).


## [0.44.1] — the projection, actually looked at

The v0.44.0 camera had never been rendered in a browser. Chromium now runs in the build container,
the four scenes that mattered were driven with real input and screenshots, and each defect they
showed was fixed and re-shot.

### Defects found and fixed
- **The camera snapped eleven tiles at every zone seam.** `cameraFor` clamped to the current zone
  first, so the frame pinned to Alder Hollow's east edge and then jumped a whole screen when the
  player stepped into Millrace. It now clamps against the union of the zones the frame would show,
  and the boundary test is inclusive, so a third map that merely touches the frame still counts.
  Measured across the seam: the camera moves exactly 64 px, one tile, per step.
- **A ten-pixel black band ran down every east seam.** Each baked map leaves a shear-shaped wedge
  unpainted at its east edge (`height * KX`), and the viewport's dark stage showed through it. Each
  outdoor map now bakes one column of the neighbouring zone into the wedge (`WORLD_BLEED`).
- **A bank-height black band ran along every south seam.** Raised last rows hid their own front
  face. Each map now bakes one row of the southern neighbour below itself (`WORLD_BLEED_Y`).
- **Streets sat in canyons.** Ground three terraces high beside a path threw a 33 px rock bank across
  the walkway, so the road read as passing underneath the land. Ground touching a path, step or
  bridge is now at most one terrace up, and the one-step rule is re-applied afterwards.

### Verified in a browser
- Seam: walked Alder Hollow → Millrace at 1440×900. The border is solid, the road crosses it without
  a step or crack, and the camera pans one tile per step.
- Terrace: stepping up a bank sampled the lift transform every 20 ms — `-11 → -17.5 → -19.5 → -21.8
  → -22.4 → -22` px, a 200 ms climb with a small overshoot, not a snap with the tile step.
- Stairs and depth: walked the Alder houses, bridge and fences; actors sort correctly in front of and
  behind buildings, trees and water.
- Tall roofs: Highfen's thatch and its two-row forest boundary render without tears, stretched
  strips or a strip drawn over a foreground actor.

### Checks
- `npx tsc --noEmit` clean; `npm test` **549 checks** (new: crossing a zone seam never moves the
  camera more than one step); `npm run play` completes 8/8 sigils; `npm run build` **464.72 kB** JS
  (147.93 kB gzip), **50.51 kB** CSS (11.26 kB gzip).
- `scripts/visual-qa.mjs` drives the game in Chromium and writes the scene set to `shots/visual/`.


## [0.44.0] — the valley has one ground

The overworld still read as a stepped board: each zone chose its own terraces, the join between
Alder Hollow and Millrace opened a seam, and an actor's height jumped with the same transition as
the step it was taking.

### Projection
- The outdoor camera is pushed further. Ground depth is compressed to **0.72** of a tile while the
  height axis is drawn at full size, and the south-east shear is **0.49** px left per pixel up, so
  roofs and side walls lean visibly instead of sitting flat on the grid.
- Tall scenery is now pre-stretched about each tile's base by the same factor, so trees, rocks and
  roofs keep their authored height under the depth compression instead of shrinking with the ground.
  The per-row strips gained headroom for the tallest pitch (Highfen's thatch).
- Characters are counter-scaled by the same factor, so the ground is foreshortened but people are
  not squashed.

### Town identity
- Every settlement has its own roofing and street detail instead of a palette tint on one house:
  Alder's warm timber gables, Slagmoor's low slate and stone plinths, Bellwether's striped market
  awnings, Saltmarch's rope swags, Coppervale and Foundry Yard's exposed pipes and brackets,
  Highfen's steep reed thatch, Thornhollow's flower boxes and Vesper Keep's hanging banners.
- Ridge pitch varies per town (14–53 px) with a stable per-house variation, so a street reads as one
  place built by the same people without every roof being a copy.
- Front doors are painted at the authored `D` tile rather than always in the middle of the facade.

### Ground continuity
- `terrainHeight` now reads the zone on the far side of a world seam instead of returning zero for
  out-of-bounds coordinates. The zero fallback painted a phantom cliff down every zone border, even
  where both sides were level.
- All outdoor elevation fields are solved together, and ground cells claimed by two maps share one
  height. Slagmoor and Slagmoor Road overlap by two world rows; they used to disagree there.
- Adjacent zones keep their own relief: a path meeting a tree bank is still a real step. Only the
  false edge and the shared-cell disagreement are gone.

### Climbing a step
- Actor height moved out of the grid transform into a `.lift` wrapper with its own **200 ms** spring.
  Walking a tile stays on its 180 ms linear cadence, while crossing a terrace now eases vertically
  with a slight overshoot, so it reads as climbing rather than popping. Collision, input and camera
  bounds are untouched.

### Checks
- `npx tsc --noEmit` clean; `npm test` **548 checks** (new: overlapping outdoor maps agree on one
  ground height, and zone edges read their neighbour instead of dropping to zero); `npm run play`
  completes **8/8 sigils** with the party at Lv. 100; `npm run build` **464.02 kB** JS
  (147.83 kB gzip), **50.51 kB** CSS (11.26 kB gzip).
- Not re-reviewed in a browser this iteration. The cloud browser play-through timed out and the
  local Chromium build in this container is missing system libraries, so the new camera, seams and
  lifted actors are build- and invariant-checked only.


## [0.43.1] — the long road follows the party

The long road used the strongest party member as its anchor. One Lv. 100 partner therefore made
every post-credits wild Lv. 99–100, so a newly caught creature could not be trained without boxing
the partner or fighting at the cap.

### Scaling
- Added `partyAnchorLevel`: the median of the party's levels, rounded for an even party and clamped
to 1–100. One high-level carry no longer pulls the whole road to the cap.
- `postgameWildLevel` and `startWildBattle` now use that anchor; the authored rarity offset, ±1
  wobble and Lv. 100 cap are unchanged.
- A solo Lv. 100 party, or a fully capped party, still anchors at 100; the last wild route keeps
  Lv. 100 reachable. An empty party is treated as level 1.
- Added a post-game route ramp: early routes ease down by up to six levels once the party is above
  Lv. 20, while the last route keeps the full anchor. At a Lv. 100 party, Millrace now rolls
  **92–96**, and Thornhollow still rolls **98–100**; the easing is capped by party level so a mixed
  training party at anchor 12 still sees 10–14.
- The one-time hint and journal note now say **median level** and explain the route ramp. Story wild
  bands and trainer rematches are unchanged.

### Browser playtest
With a credits-cleared save and six Lv. 100 creatures, caught Finlet, Rayfin, Driftling, Sunbloom and
a route-eased Finlet at phone width (560×882): three of five catches took one throw at full HP, one
took two attacks plus a throw, and the rare Sunbloom took two tuned throws and dealt 72 damage on
the miss. The loop was responsive, but the flat 98–100 band made early-route catches read as cap
fights, so this pass changed the route ramp and deliberately left catch rates alone.

### Browser smoke
- Added Playwright and a **single browser smoke test** that drives the real first-session UI:
  title → new trainer → Rook’s starter choice → Juno → journal. It clears `localStorage`, uses instant
  battle speed, asserts the trainer tag, the starter goal, the stage-one journal and that no page
  errors were raised.
- `npm run test:browser` starts a dedicated Vite server on port **4173**, so it does not collide with
  the normal dev server on 3000. `npm run browser:install` downloads Chromium once. Failure traces and
  screenshots land in `test-results/` (ignored).
- Added `.github/workflows/browser-smoke.yml`, which installs Chromium with system dependencies and
  runs the test on pushes, pull requests and manual dispatch.
- The local run passed in **13.8s** against the cloud Chromium build.

### Checks
- `npx tsc --noEmit` clean; `npm test` **546 checks** (new: median anchor, mixed-party training
  band, route easing, last-route cap and solo/full cap); `npm run build` **461.13 kB** JS (146.60 kB
  gzip), **50.17 kB** CSS (11.19 kB gzip); `npm run play` completes **8/8 sigils** with the party at
  Lv. 100.
- Integration smoke starts a post-credits wild battle in Millrace with a Lv. 100 party and asserts a
  foe in the Lv. 92–96 guard band (Lv. 93 in the browser), then checks a mixed party at anchor 12
  still sees Lv. 10–14. A helper check keeps Thornhollow at Lv. 97–100, so the cap remains reachable.
- `npm run play:full` now runs the exhaustive species sweep **with the long road enabled** instead of
  temporarily clearing `creditsSeen`: **89** wild species caught at Lv. 93–100 in **194.8s**, **0
  failed**, all **151** dex species obtainable, **201s** wall time, exit 0. The sweep asserts the
  postgame flag is still set before it starts.
- `npm run test:browser` passes **1 test in 13.8s** (title → starter → Juno → journal). CI installs
  Chromium and runs it separately from the headless data suite.

## [0.43.0] — every stage has its own four

Base and middle stages had no late identity of their own. In all 15 three-stage families they
shared the same four Lv. 100 moves, and two two-stage families without a secondary type had the same
problem between base and final. The family signature was doing useful work; the rest of the set was
not.

### Stage capstones
- In evolving families, the base stage now learns the family's **t3** move at level 76, and a
  three-stage middle evolution learns the **t4** move at level 76. These are existing moves moved,
  not duplicated, so no new move IDs or PP values were introduced.
- A final evolution keeps its established set: a secondary-type **type2.t3** at 78 when the family
  has one, or the primary **t5** when it does not. The shared **signature** at 72, late utility at 74
  and **t6** finisher at 86–92 remain in every stage's set.
- The resulting four shapes are: base `{t6, t3, late, signature}`, middle
  `{t6, t4, late, signature}`, final with secondary `{t6, type2.t3, late, signature}`, and final
  without secondary `{t6, t5, late, signature}`. Every stage therefore keeps the family identity
  while owning its fourth move.
- All **155** max-level sets are now distinct, not just the final forms, and every ordinary species'
  set contains exactly one shared family signature. Final-form sets and all move PP/data are
  unchanged; only base and middle learn levels moved.

### Checks
- `npx tsc --noEmit` clean; `npm test` **541 checks** (new: all max-level sets distinct and every
  family signature preserved); `npm run battle:pass` **3,992 checks** (new: per-family stage-set and
  signature checks); `npm run build` **460.39 kB** JS (146.28 kB gzip), **50.17 kB** CSS (11.19 kB
  gzip); `npm run play` completes **8/8 sigils** with the party at Lv. 100.
- Native max-level coverage rises from 118 to **123/172** move IDs now that the base/middle capstones
  appear in default sets. The browser label/PP check from v0.42.1 is unchanged; this release changes
  learn order and set composition, not battle UI.

## [0.42.1] — the battle pass

The campaign now reaches Lv. 100, so the move table needs a check that goes beyond the story bot:
every species' final four moves and every move's battle effect must be executable, and the foe must
obey the same PP rules as the player.

### Verification
- Added **`npm run battle:pass`**, a deterministic store-level pass. It builds all **155** species at
  Lv. 100, executes all **620** entries in their native four-move sets, and executes every one of the
  **172** move-table moves. The set run uses controlled PP and a stationary target so status, stage,
  heal, drain, recoil and finisher assertions are not hidden by turn order.
- The pass checks **PP spends exactly once per use**, zero-PP moves are refused, the AI never selects
  an empty move, a fully depleted AI falls back to Struggle, and Struggle itself is free. It also
  checks move names, power, accuracy, PP and descriptions for all 172 labels.
- **AI PP bug fixed.** The foe's `performMove` calls were still passing `spendPp = false`; the AI could
  therefore select a move forever and never reach Struggle. All foe action paths now spend PP, while
  Struggle remains the free exception.

### Coverage boundary
- A native Lv. 100 set is still the last four learned moves. Status, early buff and drain techniques
  are taught earlier and are normally replaced by the signature, late utility and finisher moves, so
  the pass exercises those moves in controlled sets rather than changing the final-set design. Native
  final sets cover **118/172** move IDs; the pass covers all **172**.

### Checks
`npx tsc --noEmit` clean; `npm test` **540 checks**; `npm run battle:pass` **3,990 checks**; `npm run
build` **460.27 kB** JS (146.21 kB gzip), **50.17 kB** CSS (11.19 kB gzip); `npm run play` completes
**8/8 sigils** with the party at Lv. 100. A browser QA battle showed the real move labels, a status
move changing PP from 15/15 to 14/15 and applying poison, the AI spending PP on its reply, all four
moves disabled at 0 PP, and the Struggle button appearing; the browser console had no errors.

## [0.42.0] — the long climb

The authored campaign topped out around Lv. 27 while the battle system, the move tables and the
post-game long road all supported Lv. 100. The result was a level cap that only mattered after the
credits. The story curve now climbs to the cap during the normal run, and the wild bands still sit
two to five levels below each area's strongest trainer.

### The trainer curve
- **One target table, not ninety hand edits.** `src/game/campaign.ts` lists a peak for each story
  area. At zone construction, every trainer team and static keeper in that zone scales around its
target, preserving the authored gaps between route aces, Wardens and keepers.
- **Peaks:** Millrace **10**, Slagmoor Road **16**, Cairn Hollow **24**, the Ashgate **32**, Foundry
  Yard **40**, Bellwether **48**, Saltmarch **56**, Coppervale **64**, Highfen **72**, Thornhollow
  **80**, Vesper Keep **100**. Juno is now Lv. 10. The final Warden team spans Lv. 89–100.
- **Wilds are unchanged relative to the boss.** `levels.ts` still generates the local band at
  boss **−2…−5**, and the authored min/max still chooses the rare spawn inside that band. The target
  table only moves the trainer peak.
- **The cap is real everywhere.** Rematch levels are clamped at 100 instead of adding three levels
  past it.

### XP and the run
- `xpNeeded` is now `18 + 44L + 0.12L²`, and `xpGain` adds a `1 + enemy.level/22` depth term
  (wild ×1.35, trainer ×2.2). Early routes still take a few fights per level; late trainers and wilds
  carry enough XP to keep the story moving.
- The whole party learns from a finished battle. The active member gets the full share and every
  other party member gets **75%**, including a member who fainted; a reserve can catch up instead of
  being stranded twenty levels behind the partner who actually fights.
- **Measured normal run:** Carver **16/17/17**, Serle **34/37/34/34/36**, Coyle **45/47/46/50**, the
  five Warden towns **52–57 → 84/83/82/89**, and the Provost party **100/100/100/100**. The bot still
  fights only the required story, not the optional route sweep.

### Checks
- `npx tsc --noEmit` clean; `npm test` **540 checks** (including the story-peak table and trainer cap
  guard); `npm run build` **460.25 kB** JS (146.19 kB gzip), **50.17 kB** CSS (11.19 kB gzip);
  `npm run play` completes 8/8 sigils and the credits with exit 0; `npm run play:trainers` beats all
  **36** trainers with exit 0.
- Balance-only change: no battle layout, sprite or HUD presentation was changed, so there is no new
  browser visual check in this section.

## [0.41.0] — trainers arrive with a class

Every trainer used to enter the same arena with the same visual framing. The class existed only as
a log sentence, so a Warden, a pilgrim and a route ace felt like the same fight with different team
data.

### Trainer identity
- **Persistent class tag.** The foe card now carries `Warden`, `Pilgrim` or `Route ace` above the
  trainer's creature. Rematches add their tier beside it. The existing footer still shows the
  trainer and remaining team count.
- **First-meeting title card.** A short card in the sky presents the class, the trainer's authored
  title and the class-specific frame line. It clears after 2.8 seconds and is skipped on rematches,
  so the ceremony stays a first-meeting beat rather than a banner over every grind.

### Checks
- `npx tsc --noEmit` clean; `npm test` **538 checks** pass; `npm run build` **459.54 kB** JS
  (145.90 kB gzip), **50.17 kB** CSS (11.19 kB gzip); `npm run play` completes **8/8 sigils**.
- Browser-checked Ace (Mira), Warden (Iris) and Pilgrim (Ost) battles: the intro card names the
  correct class and trainer, the class tag sits above the foe name, and the existing trainer footer
  remains intact. The initial class-tag CSS collided with the older footer selector; it is now
  `trainer-class-tag` and the collision is gone. The transient card uses no new arena artwork, so
  the field composition and frame budget are unchanged after it clears.
- **Rematch path walked.** Mira's tier-2 rematch opened without the first-meeting card, kept the
  `Route ace` tag and showed `Rematch 2` in the foe card. Phone-width and reduced-motion
  presentation remain unverified.

## [0.40.0] — the town stops reading as a stage flat

The fixed-camera overworld had a coherent idea but the scale and surface treatment fought it. The
town houses were 112 px walls under 58 px roofs, nearly four person-heights tall, and the roof plane
was painted after the front gable so it covered the face that should have carried the silhouette.
The ground also varied its colour and triangle split per tile, producing a checkerboard that
competed with paths and props.

### Massing and silhouette
- **Houses calibrated to the street.** Walls are now **84 px** with **42 px** roofs, roughly 2.9
  person-heights in total instead of 3.9. The footprint, door tile, warp, collision and two-storey
  window rhythm are unchanged. Windows, siding, foundation and corner boards were respaced to the
  shorter wall.
- **The front gable is in front of the roof.** The roof is drawn first and the southern gable face
  second, so the timbered triangle reads as the front of the building instead of being buried under
  a dark roof plane. The roof tone was lifted one value so it no longer becomes a black slab.
- **Doors have a lintel and a stone threshold.** Small pieces of architecture at the entrance make a
  door read as an opening rather than a brown rectangle painted on the facade.

### Ground and paths
- **Broad ground tone replaces per-tile dice.** A low-frequency world-space wash carries colour
  across tile boundaries; the grain is now a small fraction of its old strength. The facet split is
  fixed to one diagonal so the board reads as one lit plane rather than alternating triangles.
- **Paths carry wear.** Long paths get two faint wheel ruts aligned to their direction, and occasional
  loose stones. The road now has a direction and a human scale without adding collision props.

### Checks and measurement
- `npx tsc --noEmit` clean; `npm test` **538 checks** pass; `npm run build` **458.67 kB** JS
  (145.64 kB gzip), **48.54 kB** CSS (10.85 kB gzip); `npm run play` completes **8/8 sigils**.
- Alder Hollow browser check at the play camera shows the shorter two-storey front, the gable and
  timbering over the roof, door thresholds, smoother grass and faint path ruts. A 1.5 s sample read
  **45 FPS** with Auto performance choosing `LITE`; this is a cloud sample, not a 60 FPS guarantee.
- The houses still occupy a large part of the frame because the map footprint is broad and the
  camera is close. The next step is a **projection-consistency spike** (foreshortened ground plane
  and one shared camera pitch), not another cosmetic height tweak.

## [0.39.0] — the guide only animates what you can see

The shared eight-frame creature clock was waking every mounted sprite, including the 151 cards in
the field guide that were outside the scroll viewport. Each wake-up rendered a new data-URL image
and forced the browser to decode it again.

### Creature idle cost
- **Visible-only subscription.** `CreatureSprite` now watches its own intersection with the
  viewport through one shared `IntersectionObserver`. A sprite only joins the idle clock while it is
  on screen; off-screen cards use a static zero snapshot and are not re-rendered on ticks. The clock
  still stops automatically when no visible sprite is subscribed.
- **Cheap guide layout.** `content-visibility: auto` and intrinsic sizes on guide and box cards let
  Chromium skip layout and paint for shelves outside the scroll viewport. Visible cards look the
  same, and the guide's scroll height remains stable.
- **No sprite-sheet cache.** A per-species 8-frame sheet would make first-open generation worse for
  all 151 guide entries. The gate removes the measured long tasks, so the sheet was not warranted.

### Measured at 1120×630 in the cloud browser
- **Field guide, 151 seen:** before the gate, **1325 `src` changes per 2 s** (all cards, including
  off-screen ones), **3 long tasks / 719 ms**, and a **13 FPS cold** reading. After, **70 changes**
  from visible cards only, **0 off-screen changes**, **0 long tasks**, and **32 FPS** in the same
  sample. With the clock stopped the guide sampled 29 FPS, so the remaining menu-shell cost is not
  the creature clock.
- **Party:** **52 → 18** changes per 2 s, with frame pacing improving from 27 to 34 FPS in the same
  noisy cloud sample.
- **Battle:** 2 sprites, **18 changes per 2 s**, **0 long tasks**, **36 FPS**.

The cloud browser's readings vary between samples and the guide still does not hold 60 FPS; the
change removes the clock's render/decode burst and off-screen work, not the menu's base DOM cost.

### Checks
`npx tsc --noEmit` clean; `npm test` **538 checks** pass. Build **457.90 kB** JS (145.36 kB gzip),
**48.54 kB** CSS (10.85 kB gzip). `npm run play` completes **8/8 sigils** and credits.

## [0.38.0] — the houses get walls

Town houses read as buildings, not oversized roof lids. The footprint, door tile, warp and
collision map are unchanged; only the way a house is drawn changed.

### Massing
- **Real storey height.** The visible wall is raised from 86 px to 112 px, with two rows of windows, a
  stone foundation, horizontal siding and corner boards. A person now reaches roughly halfway up a
  house wall instead of almost to the eave.
- **Pitched gable roof.** Each house has one ridge running front-to-back, two separately shaded roof
  slopes, shingle courses, depth seams, a ridge cap and eave boards. The front is a triangular gable
  with a tie beam, king post, braces, vertical battens and an attic vent. The roof is no longer a flat
  plane laid over the footprint.
- **Visible side geometry.** The east wall is drawn as its own darker plane with a corner board and
  foundation, so the building reads as a solid volume from the fixed south-east camera. Roof overhangs
  and bargeboards cast a line down onto the wall.
- **Building scale corrected.** Tall scenery strips gained enough top margin for the taller gable and
  wider shear; the wall/roof proportions now read at the 1120×630 play size. Collision, doors, warps,
  input and camera bounds are untouched.

### Checks
`npx tsc --noEmit` clean; `npm test` **538 checks** pass. Build **457.30 kB** JS (145.13 kB gzip),
**48.42 kB** CSS (10.81 kB gzip). `npm run play` still completes **8/8 sigils** and credits. Browser
check at 1120×630: gable, separate roof slopes, front windows and the darker east wall are visible;
Tall scenery strips still sort against actors. The cloud browser sampled **33–60 FPS** around the
Alder houses, so the same low-end GPU caveat remains.

## [0.37.0] — the valley stands up

The overworld now has a floor you can read: raised grass, cut paths and a fixed three-quarter camera,
without moving a single collision boundary.

### Terrain and camera
- **Terraced ground.** Outdoor zones get a cosmetic elevation field, cut to three 11 px terraces. Paths,
  bridges and water stay at grade; open grass rolls between levels; tree and rock banks sit one step
  higher. South and east cliff faces are faceted and make the camera angle legible from any tile.
- **One camera.** The board is sheared toward a fixed south-east view (`KX = 0.34`): tall surfaces lean
  left, south/east faces are visible, and high ground drops a soft contact shadow onto the terrace
  below. Movement, collision, warps and the camera rectangle are untouched.
- **Buildings rebuilt.** A house is now one roof plane over one front facade, rather than a stack of
  per-row blocks fighting for the same pixels. Roofs use a slate tone, shingle courses, a ridge cap
  and an eave shadow; doors are person-sized openings instead of full-height slots.
- **Scale and grounding.** Townsfolk and the player are drawn at 68% of the old overworld size, so a
  person no longer towers over a door or a tree. Buildings stand at 86 px, contact shadows follow the
  new sun direction, and the trainer mark sits on the scaled sprite.

### Depth
- **Tall scenery lives at actor depth.** Trees, rocks and buildings are baked into one transparent strip
  per map row. An actor north of a tree is covered by its canopy; an actor south of it draws in front.
  Border trees stay in the ground bake because collision keeps the player off their tile, which removes
  most full-width strips and the frame cost that came with them.
- **No interaction changes.** `WALKABLE`, warps, NPC/object coordinates, keyboard/touch input and the
  camera bounds are unchanged. The elevation field is presentation-only and never rewrites zone data.

### Checks
`npx tsc --noEmit` clean; `npm test` **538 checks** (four new relief invariants: step grid, determinism,
map immutability and actual raised ground). Build **454.27 kB** JS (144.03 kB gzip), **48.42 kB** CSS
(10.81 kB gzip). `npm run play` completes **8/8 sigils** and credits. Browser-checked Alder Hollow and
Bellwether at 1120×630: stepped ground, visible cliff faces, roof/facade depth, scaled people and
occluding trees all render. A 60 FPS reading held in Bellwether; the dense Alder tree edge sampled
33–54 FPS in the cloud browser, so low-end GPU profiling is still open.

## [0.36.0] — the long road

The credits are not a wall. After the Provost, the valley starts keeping pace with you.

### Post-game levels
- **The long road:** after `creditsSeen`, grass encounters and visible roamers generate at the
  strongest party member's level, preserving each route's authored rarity spread with a small offset
  and capping at **100**. The campaign's boss-relative bands are unchanged before the credits, so no
  story fight moves under the player.
- **Journal:** the post-game chapter now has six aims, including **Raise a partner to Lv. 100** and
  **Win 10 wild battles after the credits**. The sidebar shows **Highest Lv** (party or box) and
  **Long-road wins**, and the chapter carries a line explaining the changed wild rule.
- **Feedback:** the first post-credits wild battle explains the rule once; the Cairn acknowledges the
  valley moving at your height once the Wildsign is home. Post-credits wild wins are counted in the
  save, and a captured or imported level-100 partner sets the level-100 flag when the battle closes.

### Narrow windows
- **Fit now fits.** The minimum display scale dropped from 0.5 to 0.25, so a narrow window shows the
  whole 1280×720 frame instead of cropping its right-hand menus. The browser check at 568×1600 showed
  the complete post-game journal and HUD; at that size the text is small, but nothing is off-screen.

### Checks
`npx tsc --noEmit` clean; `npm test` **534 checks**; renderer build **450.03 kB** JS (142.29 kB gzip),
**48.16 kB** CSS (10.73 kB gzip). `npm run play` completes **8/8 sigils** and credits. `npm run
play:full` beats all 36 trainers, obtains all 151 guide species, reaches **Lv. 100**, and records
post-credits wild wins. The exhaustive species sweep temporarily uses the authored bands because it
is a reachability check; the long-road rule itself is covered by smoke and the full run's final
state. Browser-checked the new journal at 568×1600; phone-width battle controls and the title art
remain open.

## [0.35.0] — the game leaves the browser

The game is still a browser game at heart. It now has an `.exe`, a front door, and a tiny diamond
icon that makes it look like it knows where it is going.

### Desktop builds
- Added a sandboxed **Electron** shell. The same Vite build is served from a private `app://` origin,
  so relative asset paths work and desktop saves get their own stable localStorage home instead of
  sharing the browser's. Node APIs stay out of the renderer; external links open in the system
  browser.
- **Windows:** NSIS installer, single portable `.exe`, and an unpacked zip suitable for an itch.io
  Windows upload. **Linux:** AppImage and `.tar.gz`. The app icon is the gold sigil.
- F11 toggles fullscreen. F12/devtools are not part of the player-facing build.
- Bumped the runtime to Electron 45.5.0, with `asar` packaging and no duplicate `node_modules` in the
  app archive.

### Offline presentation
- Bundled Pixelify Sans and Silkscreen through Fontsource instead of loading Google Fonts at launch.
  The desktop game now looks right with the network unplugged, and the browser build stops calling a
  third-party font host.
- The build uses relative asset URLs, so the same `dist/` works from a web root, `app://`, or a static
  file host.

### Releases
- Replaced the source-only tag workflow with a matrix build: `windows-latest` produces the installer,
  portable exe and zip; `ubuntu-latest` produces the AppImage and tarball. A release job attaches
  those plus a source archive to the GitHub release.
- `INSTALL.md` now covers downloads, SmartScreen, itch.io uploads, save locations and desktop
  packaging. The Windows builds are unsigned: SmartScreen will be suspicious, because it is paid to be.

### Checks
`npx tsc --noEmit` clean; `npm test` **524 checks**; renderer build **448.02 kB** JS (141.73 kB gzip),
**48.05 kB** CSS (10.71 kB gzip). Local `npm run package:linux` produced a 121 MB AppImage and 115 MB
tarball; local `npm run package:win:zip` produced the Windows zip. The full NSIS installer needs Wine
on this Linux host and is built on the Windows runner. The shell was syntax-checked and its asar
contents inspected; it could not be launched in this headless Linux container (missing GUI libs), so
first-launch behaviour is for the Windows CI build and the user to confirm.

## [0.34.0] — the frame rate strikes back

The counter never left. It was standing very still in the “off” position, hoping nobody would ask.

### The little green critic
- The FPS counter now starts **on**, including on existing machines: old preference files stored the
  old default (`false`) whether or not anyone chose it, so the first load after this update turns it
  on. Choosing **Hide** now records that choice and survives every later load.
- **Auto performance** is a new setting, on by default. If four half-second samples land under
  48 FPS, the game parks ambient decoration and the counter reads e.g. `58 FPS · LITE`. Once the
  fireflies sit down they stay seated for the session; flapping quality back and forth would be its
  own performance problem. Turn Auto performance off to keep every effect, GPU opinions permitting.
- One shared sampler drives both the counter and the automatic brake, so watching the number does
  not add a second animation loop. It pauses while the tab is hidden.

### What was actually eating the frames
- The fifteen arena fireflies animated **inside the full 1280×720 SVG**. Every twinkle and drift
  forced the whole board to repaint; an idle battle measured about **30 FPS**. They are now static
  lights with varied brightness — same mood, no per-frame tax — and the battle measures **60 FPS**.
- Persistent `drop-shadow` filters on 224px battle sprites and every 64px world sprite were another
  offscreen pass per frame. The existing contact shadows already ground the art, so the filters are
  gone. The world went from about **55** to **60 FPS**.
- The world viewport, battle screen and arena now use paint/layout containment so a camera step or
  ambient prop cannot invalidate the whole stage.

### Checks
`npx tsc --noEmit` clean; `npm test` **524 checks** (including counter defaults, explicit Hide
persistence and old-pref migration); build **448.02 kB** JS (141.73 kB gzip) and **46.92 kB** CSS
(10.47 kB gzip); `npm run play` completes **8/8 sigils**. Browser-measured at 1440×900 in a real
Millrace wild battle: **60 FPS** (p95 frame 16.7 ms), world **60 FPS**. Under an artificial 22 ms
main-thread block the counter read 38 FPS, switched to `40 FPS · LITE`, then recovered to 58 after
the load ended. Physical low-end hardware and phone widths remain unmeasured.

## [0.33.0] — a little more Undertale in the turn

The battle keeps its tight turn order, but the player now has a reason to pay attention during their
own move and a second social verb beside Soothe.

### Timing strikes
- Damaging moves open a sweeping light bar. Stopping it in the bright centre lands a **perfect** hit
  (1.75× damage); a near stop is **good** (1.25×); a late or early stop is a **glancing** hit (0.65×).
  The multiplier never reaches zero, so a bad stop still advances the fight instead of stalling it.
- Status, buff, heal and debuff moves resolve immediately: timing is only for attacks that trade HP.
- The move panel's **1–4** shortcuts now open the same bar; **Space / Enter** strikes, **Esc** goes
  back. The once-per-save battle hint explains the new flow.

### ACT
- The console has a fifth command: **ACT**. Every species offers **Check** plus two actions chosen
  from its body plan — Pet/Fetch for quadrupeds, Bow/Joke for bipeds, Hiss/Charm for serpents,
  Whistle/Compliment for avians, Poke/Joke for blobs, Admire/Poke for insects. The actions are
  intentionally species-adjacent rather than a per-species script.
- ACTing on a wild Undermon adds one calm pip, just like Soothe, and the foe still gets its turn until
  it is fully calm. Trainer teams accept the gesture but take the opening.
- **Check** is a free readout: level, current/max HP, types and the species flavour line, followed by
  your turn again. It is the inspect button Undertale players reach for first.

### Battle personality
- Wild encounters open with a type-specific banter line — Pebblit watches a pebble roll away like an
  old friend; Ember types pop sparks that are probably a laugh.
- The five-command console uses three columns, so Fight/Act/Bag and Party/Mercy stay on two rows at
  the 1440×900 battle layout.

### Checks
`npx tsc --noEmit` clean; `npm test` **521 checks** (ACT data for all 155 species and CHECK text, plus
all prior guards); build **445.96 kB** JS (140.95 kB gzip) and **47.53 kB** CSS (10.56 kB gzip);
`npm run play` still completes **8/8 sigils**. Browser-checked a real Pebblit fight: banter, the
five-button console, ACT panel with Check/Pet/Fetch, a CHECK readout, and a glancing timing strike.
Phone-width timing/ACT and reduced-motion behaviour are not yet reviewed.

## [0.32.0] — the long climb

Creatures can now reach **level 100**, starters begin at **level 6**, and wild encounters are tied to
the strongest trainer in their area: each area's wild band is **two to five levels below its local
boss**. The band carries forward through the walk order, so the northern roads do not drop back below
the fights the player has already cleared. The XP curve was smoothed for the longer climb.

Every normal species now has a body-plan learn order, a secondary-type coverage route for final
forms, a family signature move at level 72, a late defensive or healing technique at 74, and
level-86 to 92 finishers. At level 100 all **87** final forms have distinct four-move sets; the
starter has two attacks by level 6. Keepers and the Wildsign also keep learning past the old level
32 ceiling, and the late sets include utility rather than four copies of the same attack.

### Checks
`npx tsc --noEmit` clean; `npm test` **515 checks** (level cap, XP curve, starter level, wild-band
bounds, distinct final movesets and all species learning past evolution); build **438.53 kB** JS
(138.61 kB gzip) and **45.78 kB** CSS (10.24 kB gzip); `npm run play` completes 8/8.

## [0.31.1] — the field guide follows the walk

The guide's 151 entries are now numbered in encounter order instead of internal species-id order.
Every evolution family stays on one shelf, in stage order; the starter families come first because
they are chosen at Rook's bench, and the rest follow the first zone they can be met in, with the more
common wild slot first inside that zone. Card numbers are now guide numbers, so #001 is the first
creature a player can meet rather than an internal id. The filters keep families together.

### Checks
`npx tsc --noEmit` clean; `npm test` **504 checks** (new: every one of the 83 evolution families is
whole and stage-ordered); build **428.03 kB** JS (135.81 kB gzip) and **45.78 kB** CSS (10.24 kB
gzip); `npm run play` completes 8/8. Browser-checked the first guide shelves and the 151-count header;
filter and phone-width layouts are not fully reviewed.

## [0.31.0] — a low-poly valley, 96-pixel creatures

The art direction moves from 64-pixel creatures on flat, hand-painted 2D sets to **96×96
authored pixel sprites** on **faceted low-poly terrain**. The creatures are still entirely generated,
no borrowed assets, and the collision maps are unchanged.

### Creatures
- Creature drawing now renders through a 1.5× primitive scale into a **96×96** grid. Curves, eyes,
  claws and outlines get real extra pixels instead of a nearest-neighbour resize.
- Every creature has an **eight-frame idle loop** at 140 ms: a breathing rise and fall plus a closed-eye
  blink. One shared clock keeps battle, party, box, guide and title sprites in sync without a timer
  per sprite.
- Removed the old CSS `bob` animation from battle sprites, roamers and title creatures; the animation
  is now in the sprite frames themselves. The title screen also uses the new 96-pixel art.

### Overworld
- Outdoor zones are baked as **low-poly boards**: triangular ground facets, faceted trees with angular
  shadows, chunky rocks, fence posts and rails, stepped water, and low-poly building blocks with
  pitched roof planes, eaves, walls, windows and doors.
- The tile grid, collision, camera, NPC positions and interaction code are unchanged. Props and people
  remain 2D pixel sprites standing on the low-poly terrain.
- Interiors deliberately keep the original pixel tile art, where the furniture and room detail read
  better than simplified blocks; all 18 zone maps (outdoor and indoor) generate without errors.

### Battle
- Replaced the smooth SVG horizon with a faceted **low-poly diorama**: layered mountain ridges, lit and
  shadowed faces, biome-specific ridge colours, angular conifers, monoliths, factories, town roofs and
  hall columns, plus a perspective ground shelf and path. Sky, weather, fireflies, mist and the
  foreground frame remain.

### Checks
`npx tsc --noEmit` clean; `npm test` **503 checks** (including 96×96 sizing and a moving idle frame);
build **426.66 kB** JS (135.22 kB gzip) and
**45.68 kB** CSS (10.21 kB gzip); `npm run play` completes 8/8 sigils. Browser-reviewed the 155-species
sheet at 96 px, Alder Hollow, Millrace Path, Rook's Workshop and a Mossheart vs Briarwold battle;
confirmed the battle sprite source cycles through distinct 96×96 frames. Not tested: phone width,
low-end frame rate, every zone at battle size, or screen-reader presentation of the new art.

## [0.30.1] — the player stands lower

The player's battle sprite was anchored at `top: 116px` while the command console starts at `500px`,
leaving a large strip of empty ground beneath its feet. It now sits at `top: 200px`, leaving a small
breathing gap above the console so the active creature reads as standing in the foreground rather than
floating in the middle of the arena. The opponent keeps its raised back position.

No gameplay, sprite or trainer changes. `npx tsc --noEmit` clean, `npm test` 500 checks, build
**417.27 kB** (132.07 kB gzip), `npm run play` completes 8/8 sigils. Browser-checked a Mossheart vs
Briarwold battle at 640×360: player feet sit **21 px** above the console instead of **63 px**; no
console errors. Not retested: every biome frame or a phone-width layout.

## [0.30.0] — evolutions change bodies

A second or third form used to be the same creature with a small scale and colour shift. Evolution is
now staged anatomy: the first form stays simple, the second grows a new outline, and the final form
gets a third silhouette with its own crown, wings, hood or armour. All 83 evolution lines keep their
family, but no evolution is a palette swap.

### Evolution growth
- **Back layers:** wings, capes, leaf mantles, tails, dorsal fins, hoods and canopies are drawn before
the body, so they sit behind the face instead of covering it.
- **Front layers:** horns, crowns, shields, larger claws, scythes, chest cores and root limbs are drawn
  on top. The two layers are driven by `evoStage`, not the raw species stage, so first forms receive
  no free upgrades and single-stage species stay clean.
- **Final-form crown:** every third form carries a distinct crown of light behind the body, making the
  final silhouette unmistakable even where a family shares a broad base pose.
- **Examples:** Mossip grows leaf arms and a sprout, Loamling becomes a mantled sage, Mossheart grows
  a blue leaf-wing mantle. Spriglet gains antlers, Thistlevine spreads thorn branches, Briarwold grows
  a canopy. Cinderpup grows horns and a tail, Pyrewolf grows bat wings. Finlet gains a dorsal fin,
  Tidalisk a crest and crown. Crabble grows claws and shell spikes, Deepcarapace a tower shell.

### Checks
`npx tsc --noEmit` clean; `npm test` **500 checks** (new: every evolution edge must change at least
300 silhouette pixels, so a future edit cannot quietly turn an evolution back into a scale change);
build **417.27 kB** (132.07 kB gzip) JS and **45.80 kB** (10.23 kB gzip) CSS; `npm run play` completes
8/8 sigils and credits. Browser-reviewed the blob, quadruped, biped, serpent, avian and insect
sheets at 96 px and a real battle with third-form Mossheart against Briarwold; no console errors.
Art-only change; no frame-rate benchmark was rerun.

## [0.29.0] — a valley of silhouettes

Wild encounters were sharing one body per archetype: a Creepcap and a Sunbloom were both the
same green blob with the same antennae, feet and face. Every body plan now has several distinct
silhouette families, and a species keeps its family through evolution.

### Silhouette families
- **Blobs (9):** slime, mushroom, flower, jelly, crystal, wisp, lantern, root, wraith. Creepcap is
  now a capped mushroom with gills and a short stem; Sunbloom is a petal-ringed flower on a stem.
- **Quadrupeds (6):** wolf, stag, boar, drake, armoured, floof.
- **Bipeds (6):** imp, golem, knight, scarecrow, brute, hooded.
- **Serpents (5):** cobra, eel, wyrm, vine, kraken.
- **Avians (6):** songbird, owl, crow, bat, kite, phoenix.
- **Insects (6):** beetle, moth, spider, mantis, bee, crab.

### Per-line identity
A second, line-stable trait varies creatures that share a family: Breezlet carries a halo, Driftling
trails ribbons, Flurrit grows antlers; Hollowling keeps a lantern, Grimlet wears a crown; Acorny
wears an acorn cap while Stalklet wears a field hat; the three kite lines use streamers, a forked
tail or a broad fan. Evolution keeps the trait, so families stay coherent while neighbouring lines
do not become palette swaps.

### Checks
`npx tsc --noEmit` clean; `npm test` **499 checks** (8 new art checks: at least four silhouettes per
body plan, a different Creepcap/Sunbloom silhouette, and every species non-empty); build **406.42 kB**
(129.36 kB gzip) JS and **45.80 kB** (10.23 kB gzip) CSS; `npm run play` completes 8/8 sigils and
credits. Browser-checked a 155-species contact sheet and a real Millrace battle with Sunbloom facing
Wild Creepcap; both read as different creatures at battle size. Art-only change; no frame-rate
benchmark was rerun in this pass.

## [0.28.0] — the arena breathes

Battles used to open on a flat vertical gradient with a static dot grid. They now open on a
layered, zone-aware arena: a type-coloured sky and sun, drifting clouds, ridges, biome silhouettes,
static ground mist and drifting fireflies, with the existing static rain/ash/mote texture restored
on top. Forest routes get a treeline, Slagmoor gets standing stones, the Foundry gets stacks and
lit windows, and towns get roofs; interiors get pillars. The foe's first type supplies the accent,
so a Verdant fight breathes green while an Ember fight burns red even in the same zone.

Combatants now slide in from their sides, both idle-bob, and the newest console line steps in.
Long foe names shrink instead of crowding the level, and the arena name sits quietly above the
console. The HUD and command cards remain fully opaque.

### Performance
The first version used DOM particles and a moving mist layer; measured at 24 FPS on the cloud
browser against a ~52 FPS static baseline. The shipped version keeps the mist static, moves the
fireflies into three SVG groups and animates only those groups and the clouds. Cloud transforms use
`transform-box: view-box`, which measured 60.2 FPS where `fill-box` measured 38.2. Final fresh-load
battle measured **60.3 FPS** in Millrace Path; the static weather decision (D23) still stands.

### Checks
`npx tsc --noEmit` clean; `npm test` **491 checks**; build **383.04 kB** (122.19 kB gzip) JS and
**45.80 kB** (10.23 kB gzip) CSS; `npm run play` completes **8/8 sigils** and credits. Browser-checked
forest motes, moor rain and Foundry ashfall at 1440×900; no console errors. Trainer, town, hall and
reduced-motion arena variants were not visually exercised; those are listed in `TESTING.md`.

## [0.27.1] — README media that actually ships

The README's only screenshot pointed at `shots/seam-boundary.png`, but `shots/` is deliberately
ignored, so the image was broken on the GitHub page. Replace it with a current `1360×766` capture of
the actual title screen under the tracked `docs/screenshots/` directory. The image is generated from
the build, contains no third-party art and adds 108 kB to the repository.

### Checks
No runtime change. Version/docs updated; the release gate is rerun (typecheck, 491 checks, build,
playthrough) before the tag.

## [0.27.0] — the third door

Slagmoor's third house had a painted door and no room behind it. It is now a real interior with a
resident, a warm room, a shelf item and a return warp, closing a dead interaction rather than hiding
it.

### Added
- **Tamsin's House.** The third Slagmoor door at `(22,4)` now enters a `12×9` interior. Tamsin, a
  quarry cook, talks about the yard closing and the people who still come down; a shelf jar gives
  two poultices; a slate-lidded pot and a careful hand make the room feel lived in.
- **Warp pair.** Entering places the player one tile inside the door (`6,6`), so the exit is a normal
  step down onto the door instead of spawning on the warp. The interior returns to `(22,5)` outside.
- **Reachability checks.** Smoke asserts the door, return warp and resident exist; the existing
  world-graph BFS covers the new interior and its doorway.

### Checks
`npx tsc --noEmit` clean; `npm test` **491 checks** (up from 480); build **374.41 kB** (119.26 kB gzip)
JS and **42.27 kB** (9.38 kB gzip) CSS. Browser-checked the real doorway, interior scene, return
warp and labels at 1440×900.

## [0.26.0] — the fight breathes out

The Mercy path had no audio identity: a calm turn sounded exactly like a battle turn. Soothe and
Spare now have their own cues, and a calmed wild fight drops into a slower, quieter soundtrack.

### Added
- **Mercy theme.** `music` has a seventh theme, `mercy`: root 196, a slow open-fifth arpeggio and a
  quiet bass, deliberately lower and slower than the 165 ms battle loop. A wild battle switches to
  it as soon as calm rises above zero and stays there for the rest of that encounter; trainer
  battles keep the battle theme.
- **Soothe cue.** A soft two-note sine answer (392 → 523 Hz) plays on the Soothe button, separate
  from the hit and heal kits.
- **Spare cues.** A successful Spare plays a rounded rising triangle phrase; a Spare attempted too
  early plays a two-note descending sine phrase. Both respect the existing effects preference.

### Checks
`npx tsc --noEmit` clean; `npm test` **480 checks** (up from 479); build **373.28 kB** (118.94 kB gzip)
JS and **42.27 kB** (9.38 kB gzip) CSS; `npm run play` completes 8/8 sigils and credits. Browser-checked
a real wild Creepcap battle: Soothe raised calm to 1, `music.theme` became `mercy`, and the console
had no errors. The audio itself was not audibly monitored; the cue calls and theme state were verified.

## [0.25.0] — a ledger for the long road

The post-game chapter now has a route ledger: every authored trainer, where they stand, what class
they are, whether they have been beaten and how far their rematch ladder has climbed.

### Added
- **Route ledger.** After the eighth sigil, the journal shows a collapsible `Route ledger` with all
  36 trainers in two columns. Each row names the trainer, class and zone, shows a beaten mark and a
  `Tier 1–5` (or em dash) rematch value, and starts with the `8 of 36 beaten` count so the post-game
  aim is legible without opening it.
- **Accessible row labels.** Rows are a real list with `aria-label`s that spell out class, zone,
  beaten state and rematch tier; the visual check glyph is decorative. The summary remains a native
  `<details>` disclosure, so keyboard and screen-reader users get the same collapse behaviour.
- **Ledger data helper.** `trainerLedger(flags)` is derived once from the same authored `ZONES` roster
  used by the journal counts, with a tier cap at 5 and a zone name on every entry.

### Checks
`npx tsc --noEmit` clean; `npm test` **479 checks** (up from 475); build **372.76 kB** (118.78 kB gzip)
JS and **42.27 kB** (9.38 kB gzip) CSS. Browser-checked the collapsed and expanded ledger at 1440×900:
summary `8 of 36`, Mira at `Tier 3`, Carver at `Tier 5`, Coyle's row green-checked, and rows scroll
inside the menu. The injected save was restored afterwards.

## [0.24.0] — the long road

The journal now has a real post-game chapter instead of ending at the eighth sigil, and its trainer
counts are based on the actual roster rather than every `beat_` flag in the save.

### Added
- **Post-game journal chapter.** After all eight sigils, the journal opens `Post-game — the long
  road`: fight any trainer again, climb one rematch ladder to tier 5, beat all 36 trainers, and
  complete the 151-species field guide. The chapter is data in `journal.ts`, not a one-off screen.
- **Chapter title in the journal.** The active chapter name now appears above the progress meter;
  previously it was authored but never rendered, so every chapter looked like the same undifferentiated
  checklist.
- **Rematch peak in the journal sidebar.** After the Wildsign is made, the sidebar shows the highest
  rematch tier reached (`0/5` to `5/5`) alongside sigils, catches and Wardens.

### Fixed
- **Wardens count only Wardens.** The journal sidebar and Warden aims previously counted every
  `beat_` flag, including route Aces; the count now comes from the authored trainer roster and
  `trainerClassOf`. The stage-two aim is honestly labelled `Win five trainer battles` rather than
  claiming five moor battles.
- **Field-guide completion counts guide species.** The new post-game aim uses `guideCaughtCount()`
  (151 ordinary species) instead of raw caught length, so the four legendaries cannot close the guide
  early. The journal header's `recorded` number uses the same count.
- **Journal grid can shrink.** Long post-game labels no longer force the sidebar out of the menu:
  the grid uses `minmax(0, 1fr)`, and goal labels/notes have explicit min-width/nowrap rules.

### Checks
`npx tsc --noEmit` clean; `npm test` **475 checks** (up from 463); `npm run build` clean at **371.59
kB** (118.39 kB gzip) JS and **41.26 kB** (9.17 kB gzip) CSS; `npm run play` completes 8/8 sigils
and credits. Browser-checked the post-game journal at 1440×900 with a loaded late-game save;
`WARDENS 2` and `REMATCH PEAK 5/5` matched the injected flags while the trainer aim read `7/36`.

## [0.23.1] — edge cases around Mercy

A QA checkpoint rather than a feature change. The trainer-battle Mercy screen and both repeat paths
are now covered by tests and a browser pass.

### Added
- **Repeat-spare suppression coverage.** After a first spare pays its survey note, a second calm
  encounter with the same species pays nothing. The smoke suite now proves that and that the second
  encounter is still spareable.
- **Trainer Mercy refusal coverage.** Smoke asserts a trainer battle exposes neither Soothe nor Spare
  and that calling Soothe on a trainer team leaves calm at zero.
- **Browser pass.** The trainer Mercy panel reads `This trainer's team is not wild. There is nothing
  here to calm or spare.`, both action buttons are disabled, and Run logs
  `There is no running from a fight you started!` without leaving the battle.

### Checks
`npx tsc --noEmit` clean; `npm test` **463 checks** (up from 459); build unchanged at **370.28 kB**
(117.97 kB gzip) JS and **41.08 kB** (9.15 kB gzip) CSS; `npm run play` completes 8/8 sigils and
credits. No runtime behaviour changed in this release.

## [0.23.0] — readable at a glance

Battle status is now readable without relying on colour, and every move button names its keyboard
shortcut. The status icons live in the same `STATUS_INFO` table the battle already uses, so a new
status cannot be added without a shape.

### Added
- **Status icons.** Burn `▲`, poison `◆`, sleep `☾`, paralysis `ϟ` and frostbite `❄` sit beside the
  label in the same chip; status still carries its written name, so colour and shape are redundant
  cues rather than the only cue. Each chip has a tooltip with the status's actual effect.
- **1–4 badges on the move panel.** Every move button shows its number, so touch players can see the
  shortcut instead of learning it from Help.

### Checks
`npx tsc --noEmit` clean; `npm test` **459 checks** (up from 458); `npm run build` clean at **370.28 kB**
(117.97 kB gzip) JS and **41.08 kB** (9.15 kB gzip) CSS; `npm run play` completes 8/8 sigils and
credits. Browser-checked the burn chip (`▲ BURN`) in a trainer battle and all four number badges in
the move panel at 1440×900. Not checked on a physical touch device or with a screen reader.

## [0.22.0] — every battle opens in character

Trainer battles now open with a class-specific framing before the trainer's own authored lines, and
team members are labelled by their owner. The second half fixes a stale battle label: when a trainer
sent out their next creature, the HUD and log still used the previous creature's name.

### Added
- **Warden / Pilgrim / Ace framing.** Each first trainer battle prepends one class line (`A hush
  settles…`, `A pilgrim sets their staff aside…`, or `A route ace steps onto the field…`) before the
  trainer's authored intro. Rematches skip the framing and get straight to the fight.
- **Class derivation without duplicate data.** `trainerClassOf` reads the existing title, name and
  sigil fields: sigils, Wardens and the Provost are Warden business; Pilgrims are pilgrims; the rest
  are route aces. Smoke asserts all three classes occur and the three frames are distinct.

### Fixed
- Trainer creatures are no longer labelled `Wild …`. The HUD reads `Coyle's Slagmaw`, and the label
  follows the active creature when Coyle sends out Charhide. Faint and switch lines use the updated
  name.

### Checks
`npx tsc --noEmit` clean; `npm test` **458 checks** (up from 453); `npm run build` clean at **370.05 kB**
(117.88 kB gzip) JS and **40.75 kB** (9.09 kB gzip) CSS; `npm run play` completes 8/8 sigils and
credits. Browser-checked a Foundry-warden battle: the HUD read `Coyle's Slagmaw`, the Warden frame
appeared before the authored intro, and forcing the first faint changed the label to
`Coyle's Charhide`. Not hand-tested: Pilgrim and Ace battles, and the rematch skip through the UI.

## [0.21.0] — the maths on the table

Help now shows the battle maths instead of only describing it. The full eight-type matrix is rendered
from the same `typeMult` function the engine uses, and Run states its exact wild and trainer rules.

### Added
- **Full 8×8 type matrix** in Help. Attacker is the row, defender the column; cells read `2×`, `½×`
  or `·` in text, so the table does not depend on colour. The surrounding copy explains dual-type
  multiplication and that the table is the engine's own. A compact key follows the grid.
- **Run formula** in Help: a flat 80% chance in wild battles, a failed attempt spends the turn and
  lets the foe answer, and trainer battles cannot be run from at all.

### Fixed
- The playthrough report labelled a playtime value as `moves used`; it now prints `playtime`.

### Checks
`npx tsc --noEmit` clean; `npm test` **453 checks**; `npm run build` clean at **369.48 kB**
(117.67 kB gzip) JS and **40.75 kB** (9.09 kB gzip) CSS; `npm run play` completes 8/8 sigils and
credits. Browser-checked Help at 1440×900: all eight rows and columns are present, Verdant/Tide and
Ember/Verdant match the engine, the table no longer collides in the header, and the legend is
readable. Not checked at phone width or with a screen reader.

## [0.20.0] — builds are choices

A creature's four moves are now its own, not a window derived from its level. When a fifth move
arrives the player is asked which old move to forget, or whether to leave the new move unlearned.
The answer is stored in the save and survives a reload; evolution no longer erases a build.

### Added
- **Stored per-creature moveset.** A new `moves` field keeps the active four IDs, with PP per move.
  The first four level moves still form a new creature's starting set, but later moves no longer
  silently retire the oldest one.
- **A real forget/replace dialog.** At the end of a battle, each queued move opens a dialog with the
  four current moves and a fifth `Keep … unlearned` choice. Replacing reports
  `Sunbloom forgot Spore Cloud and learned Sprout Tap.`; skipping says so without changing the set.
- **Queued choices survive a reload.** `pendingMoves` is serialised with the creature. Loading a
  save with a pending move opens the same choice from the world instead of losing it.
- **Evolution preserves the build.** `refreshMoves` no longer rebuilds the set from the new species.
  Old moves stay put; moves the evolved body can uniquely learn are added to free slots or queued.
  Moves the old species could already learn are not re-offered after being skipped.

### Changed
- Old saves and hand-edited creatures are normalised on load: a missing `moves` array gets the old
  derived four-move set once, and PP is filled in for every stored move.
- The final battle's move choice waits until the credits are closed rather than appearing underneath
  them.

### Checks
`npx tsc --noEmit` clean; `npm test` **453 checks** (up from 445); `npm run play` completes 8/8
sigils and credits. Browser-checked a level-26 Sunbloom with a full set and a queued move: the dialog
showed four `Forget …` choices plus `Keep … unlearned`; choosing slot 1 replaced Spore Cloud with
Sprout Tap and cleared the queue. Separately, a pending move written into the autosave reopened on
Continue after a page reload, and choosing `Keep … unlearned` cleared it with the moves unchanged.
Not yet hand-tested: the dialog arriving from a natural battle level-up, the post-evolution prompt,
and the credits-delay edge case.

## [0.19.0] — the wild can be spared

The battle loop now has an Undertale-shaped choice inside it. A wild Undermon can be calmed with
Soothe instead of damaged, then left alive with Spare. It is deliberately a slower route than
fighting or catching, and the first peaceful observation of each species pays a small survey note.

### Added
- **Mercy panel.** The old Run button opens Mercy. Soothe builds calm for three turns; while a foe
  is wary it still gets a turn, but at full calm it lowers its guard. Spare ends the encounter
  peacefully and returns to the world without a faint, capture or XP award.
- **Type-specific calming prose.** Verdant gets moss, Tide a hum, Ember lowered shoulders, Volt a
  slow beat, Stone patience, Gale breath, Gloom eye contact and Frost open hands.
- **A first-spare survey note.** Each species pays once for a peaceful observation, tracked with a
  `spared_<id>` flag, so pacifism has an economy without becoming a grind.
- **First wild-battle teaching line.** The battle log explains Soothe and Spare once per run.

### Checks
`npx tsc --noEmit` clean; `npm test` **445 checks** (up from 438); browser-checked the Mercy panel,
the three-step calm meter, the gold-ready Spare button and a `Spared` result. The party took damage
during the wary turns, confirming Soothe is not a free action; a Spare at 0/3 calm logged that the
foe was not ready and returned to the choose phase. Trainer-battle Mercy and the repeat-spare
currency guard remain unhand-tested.

## [0.18.0] — controls that fit the player

Movement, confirm, cancel, menu and run were fixed in the input handler and documented as the only
way to play. They are now eight remappable actions with conflict handling, a full reset, working
Help text and machine-level persistence.

### Added
- **Settings → Controls.** Movement in all four directions, confirm/talk, cancel/back, menu and run
  each show their current key and can capture a replacement. A key already used by another action is
  refused with the owner's name; it is not silently stolen, swapped or cleared.
- **Reset defaults** restores the original aliases: arrows + WASD, Space + Enter, Esc + X +
  Backspace, M + I, and both Shift keys.
- **Reload persistence.** Bindings live in `wildsign-prefs-v1`, so they work on the title screen and
  survive a reload. Old preference files without a `keys` block load the defaults.
- The Help tab and opening hint now read the active bindings instead of hardcoded key names.

### Behaviour
- Bindings use physical `KeyboardEvent.code` values, so WASD stays WASD on non-QWERTY layouts and
  either Shift key maps to the single visible “Shift” default.
- Cancel still opens the journal from the world, preserving Escape's old shortcut. It also backs out
  of dialogs, menus and battle panels after remapping.
- Capturing a key suppresses the game input for that keydown, so a new binding cannot also walk,
  open the menu or run. Digits 1–9 remain reserved for the fixed dialog and battle choices.
- Duplicate keys in a hand-edited preference file are repaired on load.

### Checks
`npx tsc --noEmit` clean; `npm test` **438 checks** (up from 429), including defaults, conflict
rejection, reserved digits, normalisation, persistence and reset; `npm run play` still completes all
eight sigils and the credits; build **350.01 kB** (111.27 kB gzip), CSS **39.04 kB** (8.77 kB gzip).
In the cloud browser, M was refused while rebinding Move up, 1 was refused as reserved, then Up→K,
Confirm→F, Cancel→G, Menu→H and Run→J were saved. ArrowUp stopped moving while K moved and J+K ran
six tiles in 600 ms versus four walking; H opened the journal, M no longer did, and G closed it; F
opened a dialog and G advanced it; a reload kept every binding; Reset defaults restored ArrowUp, M
and Escape and made K/G/H no-ops; and a battle moves panel closed with remapped G. No console errors
were logged.

## [0.17.0] — room for more than one run

One autosave was the biggest remaining way to lose a run: starting over replaced it, and a bad
patch could take the only copy with it. There are now three manual snapshot slots beside the
autosave, and the title screen shows every slot before you load it.

### Added
- **Three manual slots + autosave.** Settings → Save file saves a snapshot to Slot 1, 2 or 3, with
  a confirmation before overwriting an occupied slot. The autosave keeps following the live run;
  manual slots only change when the player asks.
- **Title-screen slot picker.** “Load a run” lists the autosave and all three slots with trainer,
  playtime, zone, sigils, caught count and save time.
- **New Game is immediate and guarded.** A new run writes its autosave at the character-creator
  finish, so a closed tab does not lose the name; if an autosave already exists, the title asks
  before replacing it and confirms that manual slots are untouched.

### Migration
- The old `wildsign-save-v1` key is read once and moved to the v2 autosave slot. If a v2 autosave
  already exists, a differing legacy copy is preserved in an empty manual slot instead of being
  deleted. Saves without a settings block still receive the defaults.
- Export/import still use `WILDSIGN1:` files and load into the autosave without touching manual
  slots.

### Checks
`npm test` **429 checks** (up from 406), including slot switching, manual-vs-autosave isolation,
legacy key migration, export/import and slot summaries; `npm run play` still reaches all eight
sigils and the credits; build 346.03 kB (109.65 kB gzip), CSS 38.24 kB (8.60 kB gzip). In the cloud
browser the title picker listed the migrated autosave, Settings saved and confirmed-overwrote Slot
1, loading Slot 1 restored its 500₽ snapshot while Slot 2 stayed at 2,222₽, and New Game showed the
autosave-replacement guard.

## [0.16.1] — a walk that faces forward, and a camera that keeps up

The walk cycle was wrong in both directions: the side-view art faces right, but it was mirrored on
`right`, so every step moonwalked. Movement also inherited the operating system's key-repeat delay,
which made a held direction lurch. The camera now moves on composited transforms and the world no
longer repaints the whole scene every frame.

### Fixed
- **Characters face the way they walk.** Only `left` mirrors the side-view sprite now; facing right
  is the unflipped art.
- **Held movement is steady.** A 16 ms tick steps every 190 ms walking or 112 ms running, with an
  immediate first step; keyup, window blur, dialogs, menus and battles clear the held direction.
- **The camera no longer stutters.** Map layers and entities use `translate3d` with linear
  transitions instead of stepped `left`/`top`; the walk frame is held for the full tile transition.

### Performance
- Each zone's tile field is **baked into one image** and drawn as a single background. Only the
  animated water/flower tiles remain as small overlays; idle breathing no longer reconciles 500+
  divs.
- Removed the full-map `saturate/contrast` filter and the `soft-light` mood blend, both of which
  forced a full-scene repaint every frame.
- Weather is now a **static** particle texture. Animating it, by background-position or a transformed
  oversized layer, roughly halved the frame rate on software rendering.

### Added
- **Toggleable FPS counter** in Settings → Picture. It samples animation frames twice a second, is
  off by default, and is remembered in the machine preferences.

### Checks
`npx tsc --noEmit` clean; `npm test` 406 checks; `npm run play` completes all eight sigils and the
credits; build 340.33 kB (108.06 kB gzip), CSS 36.33 kB (8.30 kB gzip). In the cloud browser Alder
Hollow rose from ~11 FPS idle before the pass to **60 FPS idle / 55 FPS while holding a direction**;
a held ArrowRight moved four tiles in 630 ms with alternating walk frames, Shift-run moved five tiles
in 560 ms; right computed to `transform: none`, left to `matrix(-1, 0, 0, 1, 0, 0)`; and the Settings
toggle removed/re-added the meter and persisted the choice.

## [0.16.0] — an ending, and documents that tell the truth

The campaign now closes on a screen instead of a dismissed battle panel, and the source-of-truth
documents have been rebuilt around the eight-sigil build instead of the old two-sigil one.

### Added
- **Chapter-two credits** after the Provost falls, shown once. It reports the run's own trainer name,
  playtime, sigils, guide count, lead Undermon and Wildsign state, then returns to the valley.
  `creditsSeen` is saved; a completed save from before this version sees the ending on its next
  continue.
- **Title copy corrected** from “Two sigils…” to “Eight sigils, three keepers, and a road north”.
- `GOAL.md` rewritten around the actual product, with 20 measurable acceptance criteria covering the
  campaign, trainers, weather, box, moves, save and ending; `ROADMAP.md`, `PROGRESS.md`, `TODO.md`,
  `KNOWN_ISSUES.md`, `README.md` and `NEEDS_USER.md` brought in line with the build.
- **Replayable credits** from the journal after the ending has been seen.
- Help now lists each type's **weaknesses** as well as what it beats.
- `DECISIONS.md` records the credits, box-release and weather-visibility calls.

### Checks
`npm test` 406 checks; `npm run play` completes to the credits and asserts `creditsSeen`; credits
screen rendered and dismissed in the browser; build clean.

## [0.15.0] — room in the box

The full playthrough ends with nearly a hundred creatures in the box and no way to find or shed
the duplicates. The party screen's box section now has both.

### Added
- **Sort**: `Dex`, `Level` and `A–Z`, applied over the whole box. The choice is remembered in the
  machine preferences, so it survives closing the menu and reloading.
- **Release**: every card has a Release button. It arms an inline confirmation (`Release Gulpip?
  This cannot be undone.`) with Release/Keep before anything is removed; a successful release
  reports `Gulpip was released.`
- **Story pieces are locked**: the three keepers and the Wildsign show a disabled Release button
  and are refused by the store, so the Cairn fusion cannot be stranded by accident.

### Checks
`npm test` stays **406 checks**. The full bot run still reaches the box overflow check and now
releases a spare, keeping the keepers safe. In the browser a four-card box was sorted by level and
name, a duplicate released through the confirmation, and the keeper's Release button was disabled;
a seeded **96-card box** rendered all 96 cards, scrolled to the bottom and sorted by Level and Dex.

## [0.14.2] — the sky is in the fight

Weather already reached the damage formula (1.5× to both sides since 0.13.1), but a battle only
mentioned it in one log line after a matching hit. It now looks and reads like a battlefield
condition instead of scenery.

### Changed
- **Battle HUD badge** names the sky and its types (`Motes · Verdant / Gloom ×1.5`), with a
  colour-coded border for rain, ashfall and motes.
- **The world's rain, ash and motes drift over the battle screen too**, dimmed beneath the HUD.
- **Every fight opens by stating the condition**: `Rain is falling. Tide and Frost moves hit 1.5×
  harder here.` Trainer and wild fights both get it.
- **Matching damaging moves are marked in the move panel**: `×1.5 boosted` and a gold border, so
  the choice is visible before committing to it.
- **Boost log lines carry the number**: `The motes boosts Verdant moves (1.5×)!`

No multipliers changed; the story balance was tuned with the same 1.5× both ways.

### Checks
Smoke is **406 checks**, now covering all three skies and both favoured types each, plus the
existing dry-versus-wet damage comparison. `npm run play` still finishes 8/8 sigils and
`npm run play:trainers` still beats all 36 trainers. Forced browser fights in Slagmoor Road,
Foundry Yard and Millrace Path showed the matching badges, overlays and opening lines; a Verdant
move in the motes logged `The motes boosts Verdant moves (1.5×)!`.

## [0.14.1] — nothing lost quietly

Moves can still fall out of the four slots, but the game now says so everywhere it happens.

### Fixed
- **Evolution no longer swaps a moveset silently.** `refreshMoves` reports both what the new body
  learned and what it forgot, using the moves known before the species changed, and the evolution
  dialog adds e.g. `It forgot Vine Snap and Mend in the change.`
- **Level-up drops read plainly**: `Spriglet forgot Sprout Tap.` instead of `set aside`.
- **Learned moves print names, not ids**: `Spriglet learned Root Quake.`, not `learned root_quake.`

There is still no forget/replace prompt — the four most recent level moves remain the set — but
neither path drops one without naming it. A choice prompt would need a stored per-creature
moveset; it is listed in `TODO.md`.

### Checks
Smoke is **400 checks**, including a real evolution that reports every move it forgot. Forced in
the browser: a Lv. 25→26 win shows `Spriglet learned Root Quake.` / `Spriglet forgot Sprout Tap.`
in the win panel, and Thistlevine→Briarwold shows `It learned Rock Slam.`,
`It learned Quarry Crush.`, `It forgot Vine Snap and Mend in the change.`

## [0.14.0] — the roads have a second shift

Every route gets another pair of trainers, so each road now has four new faces of its own on top
of the people who were already there.

### Added
- **Millrace Path**: **Hollis** (lock-keeper, L6–7) and **Rill** (boat-hand, L6–7).
- **Slagmoor Road**: **Corrigan** (cartwright, L12–13) and **Nessa** (switchback scout, L12–13).
- **Cairn Hollow**: **Pilgrims Ash and Morn** (L14–15).
- **Foundry Yard**: **Cinder** (slag-clearer, L16–17) and **Bolt** (wire-runner, L16–17).
- **Ashgate**: **Hesk** (fence-walker, L14–15) and **Marla** (gate-watch, L14–15).
- Each has a short intro, defeat, win and after-line, and a team whose levels sit above the first
  pair on that road but below its story fight.
- **`npm run play:trainers`**: the full campaign, then a sweep of every trainer in the valley,
  without the every-species marathon. It asserts `beat every trainer (36)`. `play:full` shares
  the same sweep, so a completionist run still covers everyone.

### Checks
`tsc` clean; `npm test` **397 checks** (36 trainers, unique ids, every route carries at least
four); build clean; `npm run play` completes in about five seconds; `npm run play:trainers`
completes and reports `beat every trainer (36)`; `npm run play:full` completes in about 74
seconds with every trainer and every wild species.

## [0.13.1] — the sky takes a side

Weather was scenery: rain, ashfall and motes tinted the map and did nothing else. Each now
boosts two matching types in battle, for both sides, and the log says when it happens.

### Added
- **Weather boosts**: rain favours **Tide** and **Frost**, ashfall favours **Ember** and
  **Stone**, and the motes over the hollows favour **Verdant** and **Gloom**. A matching move
  does **1.5×** damage; everything else is unchanged.
- The boost comes from the zone's own `mood.weather`, so it applies to wild fights and trainer
  fights alike and to the foe's moves as well as yours. A boosted hit logs, for example,
  `The rain boosts Tide moves!`.
- `src/game/weather.ts` holds the three skies, their favoured types, the labels and the
  multiplier; zones import the type from it instead of keeping a second copy.

### Checks
`tsc` clean; `npm test` **387 checks** (the mapping, a dry-versus-rain damage comparison with a
fixed RNG, and the existing zone/weather data); build clean; `npm run play` still completes with
8/8 sigils. Browser: Gulpip's Ripple Slap on Slagmoor Road logged the rain boost and did 29.

## [0.13.0] — the roads get company

Travel between towns was a corridor: a handful of one-off fights and then empty grass. Every
route now has more people on it, and everyone you beat can be fought again.

### Added
- **Ten new trainers**, two on every route: **Sedge** and **Orla** on Millrace Path, **Brannoc**
  and **Tilda** on Slagmoor Road, **Pilgrims Ost and Vey** at Cairn Hollow, **Grit** and **Anvil**
  in the Foundry Yard, **Fen** and **Corvin** at the Ashgate. Each has a written intro, defeat,
  win and after-line, and a team in its road's level band.
- **A five-tier rematch ladder** for every trainer. A beaten trainer offers a rematch; each win
  moves them up a tier, adding three levels to every creature and 35% to the purse. Tier 5 is
  repeatable, so a route stays worth walking after the story has moved on.
- The playthrough bot takes two rematches and asserts the tier counter.

### Checks
`tsc` clean; `npm test` **381 checks** (new: 26 trainers, unique trainer ids, every route carries
at least two, the ladder clamps at five); build clean; `npm run play` completes with 8/8 sigils
and the rematch ladder verified.

## [0.12.1] — a cleaner speed, guide and save file

A review pass over the three systems added late in 0.12.0. No content changed.

### Changed
- **Instant battle speed is now instant**: it drains the whole exchange in one frame instead of
  stepping a line every 155 ms. Normal and Fast are unchanged. The setting also moved out of the
  save-only section into an always-visible **Battles** card, because it belongs to the machine,
  not to one run.
- **`.wsave` files are plain JSON** after the `WILDSIGN1:` header, so a save can be opened and
  read in any editor. Files downloaded by v0.9.x–v0.12.0 (base64) still import; anything else is
  refused with the same notice.
- **Guide counts are species counts**: the header, filters, journal and catch milestones now
  count the 151 ordinary Undermon and never the four legendaries. Before this, catching the
  Keepers could push "Caught" past 151, show a negative Missing count and trigger the 151-entry
  milestone early.
- Battle speed options and labels come from one place (`BATTLE_SPEEDS`), typed so the setting
  and the buttons cannot drift apart.

### Removed
- `continueGame` and `importSave` had two copies of the save-adoption sequence; both now use
  `adoptSave`, with one `sanitiseSave` for the fields that can break a run.
- A redundant deep clone on every save write, the unused `dexList`/`seenList`, the dead Struggle
  branch in the move picker, and the duplicated turn loop (moves and Struggle now share
  `takeTurn`).

## [0.12.0] — eight towns, eight sigils, one Provost

The game had two towns and two of its eight named sigils. Chapter two now exists end to end.

### Added
- **Six new towns**, each a complete stop on the northern road: **Bellwether** (market and
  bell), **Saltmarch** (tide flats and boardwalks), **Coppervale** (smelter and scree),
  **Highfen** (ponds and reeds), **Thornhollow** (orchard rows) and **Vesper Keep** (the
  Ashguild seat). Every one has a **shop** (all 18 stock kinds), a **mender**, three people
  with their own lines, a sign, a hidden cache, wild grass with its own encounter table, and a
  **Warden** who holds a sigil.
- **The sigil loop**: each town's north gate is a warp that refuses until that town's Warden is
  beaten (`sigilBell`, `sigilSalt`, `sigilCopper`, `sigilFen`, `sigilThorn`). The HUD and journal
  count them automatically.
- **The final boss**: Provost **Aurel Vane** in Vesper Keep, a six-creature team from level 24 to
  27, with a written intro, a defeat that ends chapter two, and the eighth sigil (`sigilKeep`).
- **The north road** opens from the Foundry Yard only after the counting-room ledger is closed
  (`endingChapterOne`), with a refusal notice before that.
- **Journal stage four** tracks the north road, each of the five sigils and the Provost.
- The playthrough bot now walks the whole thing: north road → five Wardens → Vesper Keep →
  Provost, and asserts `sigils 8/8`.

### Checks
`tsc` clean; `npm test` **368 checks** (the zone invariants now cover all 17 areas: exits,
object tiles, item ids, weather kinds, reachability); build clean; `npm run play` completes the
full story including all eight sigils in one run, ending at Vesper Keep with a level 25-29 party.
Browser: Bellwether renders with its shop, mender, three NPCs, Warden and gated north road;
shop opens 18 kinds, the mender heals a wiped party, and the box takes a seventh creature and
refuses to withdraw into a full party.

### Known gaps
The new towns are functional and written but visually plain (flat house blocks, no interiors);
a landmark pass is next.


## [0.11.0] — Poketales: Undermon

The game and its creatures get the names they will ship under.

### Changed
- **Title screen** reads **POKETALES** with **UNDERMON · a chronicle of Vespera** beneath it;
  the browser tab and README follow.
- **The creatures are called Undermon** in every player-facing line: item descriptions, the
  journal's first-catch aim, mender and warden dialogue, the guide's catching help, the empty
  party message, and the “can't catch another trainer's …” refusal.
- Grammar was adjusted rather than blind-replaced: “an Undermon”, “Tuned for Verdant
  Undermon”, plural unchanged.
- The **Wildsign** keeps its name: it is the legendary the story is about, not the product
  title. Save keys (`wildsign-save-v1`), prefs keys and filenames are untouched, so existing
  runs and exports still load.

### Decision note
“Poketales” sits close to a certain trademark; see D18 in `DECISIONS.md`. The name is one
component (`TitleScreen.tsx`) plus `index.html`, so a rename remains a ten-minute change if
it is ever needed before release.

### Checks
`tsc` clean, 267 smoke checks, build, and a title-screen screenshot at 1440×900.


## [0.10.1] — the survey pays

Catching 151 creatures cost orbs and returned nothing but a number going up.

### Added
- **A first-catch bounty**: ₽40 + 6×level for any species not already in the guide, announced
  in the battle log with its guide number. Duplicate catches pay nothing extra (verified).
- **Guide milestones** at 25 / 50 / 100 / 151 entries, paying ₽600 / ₽1,500 / ₽3,500 / ₽9,000
  once each, tracked with `dex_milestone_*` flags in the save, so a completionist run funds
  itself instead of grinding wild purses.
- The catch is saved immediately, so a browser closing mid-battle cannot lose the entry.

### Checks
`tsc` clean, 267 smoke checks, build 300.3 kB. Browser: a level-5 Creepcap paid ₽70 on a first
catch (line included `#022`), a duplicate Spriglet paid ₽0, and crossing 25 entries in one catch
paid ₽70 + ₽600 with the milestone flag set.


## [0.10.0] — the roads get busier

The review's top item: five trainers in eleven zones meant the main verb of a creature RPG
happened roughly five times in a whole run, and never again afterwards.

### Added
- **Five more trainers**, doubling the valley to ten: Wat the line-fisher and Pell the
  mill-runner on Millrace Path, Hedge the bank-keeper and Sarn the switchback walker on
  Slagmoor Road, and Merrit the gate-runner in the Ashgate. Each has a team tuned to the
  route it guards, its own intro, defeat and after-battle lines, and a purse.
- **Rematches.** Once the Wildsign walks (`wildsignMade`), talking to any beaten trainer offers
  a rematch: the same person six levels deeper, paying 1.6x. Five repeatable fights became ten,
  with no new maps, which gives the post-fusion stretch something to do besides catch.
- **Moves set aside are named.** `giveXp` now reports which moves fell out of the four-slot set
  when a new one arrived, and the battle log says so instead of silently dropping them.

### Fixed
- Pell's first placement sat on a ledge landing in Millrace Path; the existing map invariant
  in `npm test` caught it before it shipped. She now stands on the lower path at (10, 13).

### Checks
`npx tsc --noEmit` clean; `npm test` 267 checks (new: ten trainers, two per early route, no
trainer on a warp/object/non-walkable tile, overflow level-ups name a dropped move); build
300.0 kB; `npm run play` and `npm run play:full` both complete. Browser: two new trainers
present at their coordinates with valid teams, and the rematch dialogue offers its choices and
starts Mira at level 11 (from 5) for 1.6x the purse.


## [0.9.1] — a run you can carry out of the browser

One `localStorage` key was the only copy of a playthrough. Settings now has a **Save file**
card: *Download run* writes a small `wildsign-<name>.wsave` text file, and *Load a run* reads
one back. The file is the save plus a `WILDSIGN1:` header; anything else is refused with a
toast rather than half-loaded, and a loaded run is written straight back to storage and marked
with a confirmation.

### Checks
- Store round-trip in the browser: export → change money 1234 → 1 → import → 1234 restored.
- Malformed input rejected twice (`WILDSIGN1:not-base64` and plain text) with the run intact.
- Through the UI: *Download run* fires a download, and loading the 342-byte file through the
  real file input restored money 777 over 5, closed the menu, and toasted “Loaded Wren's run.”
- `tsc` clean, 258 smoke checks, build 296.2 kB.

## [0.9.0] — battle pacing and a field guide that helps

Two of the highest-value items from the improvement review: the thing players feel every
thirty seconds, and the thing that turns the 151-species guide into a plan.

### Added
- **Battle speed**: Normal / Fast / Instant, in Settings. Battle lines used to take 620 ms
each, so a single exchange cost two to three seconds; Fast halves it, Instant quarters it. It
is remembered per machine with the other display preferences.
- **The field guide now lists all 151 species**, not only the ones caught. Unseen species are
a numbered `???` slot, seen ones show their art, and caught ones show **where they live**,
**what they evolve into and at what level**, or which species they evolved from. All of it is
built from the zone tables at load, so it can never drift from the encounter data.
- **Guide filters**: All / Caught / Missing with live counts.

### Changed
- Seen-but-uncaught entries explain themselves (`Evolves from Thistlevine`) instead of saying
  “not found”.

### Checks
`npx tsc --noEmit` clean, `npm test` 258 checks, build 294.3 kB js / 94.1 kB gzip. Browser at
1440×900: 151 cards render, 145 `???` slots, habitat and evolution notes read correctly for
caught species, and the Caught filter narrows the grid to 4.

## [0.8.0] — the playtest pass

A bot now plays the whole game the way a completionist would: blackout, shop, box, every
trainer, every wild species. It found three things that made the game unfinishable, and two
that made it feel unfinished.

### Fixed
- **The Foundry Yard was a cell.** Every border tile is a tree and the only warp in was the
  Ashgate gate, so a player who walked into the yard could never leave: no way back to a
  mender, no way home. There is now a gate in the south tree line back to the Ashgate, and the
  playthrough walks from the counting room to Alder Hollow to prove it.
- **106 of the 151 dex species could not be obtained at all.** Sixty-six evolution lines had no
  wild home — every Frost and Gloom line among them — and the Ember starter's line only
existed as a gift you cannot pick twice. The five encounter tables now carry every line's base
  form, level-banded to their zone; the Field Guide can be finished on one save.
- The bot's own story loop called `talk('carver')` from wherever it happened to be, which is
  Alder Hollow after a blackout. Caught by the new loss test.

### Added
- **The box, with a face.** Caught creatures past six went to a box nobody could see. The Party
  tab now lists them with a Take button, and each party member has a Box button; the header
  reports the count, and the party can never be emptied.
- **Wild battles pay a purse** (₽6 + 2×level). Trainer money alone could not fund a field guide.
- **`npm run play:full`**: the same bot with the completionist pass — take a blackout on
  purpose, buy from the stall, box and withdraw, beat all five trainers, catch every wild
  species, then check the dex closes by evolution.

### Changed
- Field Orb ₽90 → ₽60, so a catch costs a purse rather than a chapter.
- Party cards are two-column with a four-button action row; the old three-column card collapsed
  once a fourth button existed.

### Checks
`npx tsc --noEmit` clean, `npm test` 258 checks (was 188), build 292.8 kB js / 93.6 kB gzip.
`npm run play`: complete, exit 0. `npm run play:full`: **complete, 0 failures** — 5/5 trainers,
103 species caught, 96 in the box, `endingChapterOne`, all 151 dex species obtainable.

## [0.7.3] — settings

The pause menu's Options tab was four buttons in two columns. It is now a settings screen for
the options this build actually has, and it says plainly which one it does not.

### Added
- **A full settings screen**: Picture, Sound, Text and Motion, in four cards that fit the menu
  without scrolling. Reachable from the pause menu (M → Settings) and from the title screen,
  where it works before any save exists.
- **Window scale** — fit, whole pixels, 1× or 2× — clamped so the 1280×720 frame never spills
  past the window. **Pixel smoothing** swaps nearest-neighbour for a soft upscale.
  **Fullscreen** uses the browser's own API.
- **Music and effects are now separate switches**, saved per machine in
  `wildsign-prefs-v1`. Saves from before the split that had sound muted migrate to both off.
- **Frame sync** is stated, not faked: there is no render loop to cap, so the browser presents
  every frame and there is no V-sync switch. The picture card says exactly that.

### Changed
- Title screen gains a Settings button, so scale and volume can be set before starting a game.
- The HUD speaker button still mutes everything at once; the menu is where the two split.
- Text speed and motion stay in the save (they describe a playthrough); display and audio moved
  to `prefs`, which is global and readable on the title screen.
- Removed `sfx.muted`, `sfx.toggle()` and `Game.toggleSound()`; the audio modules read `prefs`.
  `music.update` now remembers the track while muted and resumes it on unmute.

### Checks
`npx tsc --noEmit` clean, `npm test` 188 checks (was 185), build 288.3 kB js / 92.8 kB gzip.
Browser, at 1440×900: every control clicked — 1× gave a 1280 px stage, whole pixels 1280,
Instant set `textSpeed` 3, Reduced set `frame.reduced`, Smooth gave `image-rendering: auto`,
music off survived a reload. The in-game panel measured 542/542 and the title-screen panel
455/455 scroll height, so neither scrolls.

## [0.7.2] — tile review: fence, ledge, scree, flowers, steps

A pass over the five outdoor tile types, looking for drawing code that did the same thing twice
and for map authoring that had quietly gone wrong.

### Fixed
- **A one-tile hole in the Millrace tree line.** A single path tile sat at (22,7), walled in by
  trees on all four sides: invisible in play, but a tan gap in a green clump. Now trees.
- Nothing else. The audit found no ledge without a landing, no orphan fence post, no step that
  leads nowhere, and no walkable tile that cannot be reached from the start — including one-way
  ledge hops, which could have stranded a pocket.

### Changed
- `'F'` (meadow) and `'f'` (planted bed) each drew their own flower. They share one `bloom`
  routine now; the difference is only how many are scattered, and F's are a little taller.
- Nine cases opened with the same "fill the tile, then dust it" pair. That is one `fill(color,
  n, spread)` helper.
- `tileImage` and `tileStrip` each repeated the cache lookup, key format and store; both go
  through one `cached(key, build)`.
- Which tiles move and how fast lived in two places (`ANIMATED` plus a duration ternary in
  `WorldView`). It is one `TILE_ANIM` map now, and the same idea for neighbour-aware art is
  `TILE_EDGED`.
- The throwaway `scripts/audit.ts` is gone. Its useful invariants are five checks in `npm test`,
  so a bad map fails the suite instead of needing a script to be remembered.
- `variant` 3 means "lit window" on walls; that overload now says so where it is set.

### Checks
`npx tsc --noEmit` clean. `npm test` 185 checks (was 180). `npm run build` 284.60 kB js,
91.80 kB gzip. `npm run play` complete, exit 0. Tile art looked at in Alder Hollow (fenced bed,
scree, bridge) and Millrace (tall grass, ledge, scree, flowers): no seams, no stray ground.

## [0.7.1] — game-feel review

A fresh-eyes pass over the battle juice. It was doing more work than it needed to and
animating less than it looked like it did.

### Fixed
- **Your own creature never showed a damage number.** One exchange changes both sides' HP in
  the same render, and the effect picked `foe` first, so the player's hit was always skipped.
  Both sides are compared independently now.
- **Healing shook the creature like a hit.** A positive delta ran the same flash-and-shake as
  damage. Green numbers no longer shake.
- **A trainer's next creature could produce a phantom hit.** HP was compared across different
  creatures, so sending out a fresh one with lower HP than the last one's remainder flashed and
  printed damage that never happened. Comparisons are keyed by creature uid.
- **The hit sound fired on the button press**, before the move was known to land, so it played
  on misses and status moves. It now plays when damage actually lands.
- Keying the sprite to restart its shake leaked an `<img>` into the DOM on every hit (1 → 2 → 3
  visible sprites). The key was unnecessary: the pop unmounts on its own, which restarts it.

### Changed
- The flash/pop effect is one state object, one sweep timer and one effect, down from two
  states, two timers, a cleanup and a ref. Cue playback is a `Record<BattleEvent, fn>` instead
  of an if-chain whose `else` meant "heal".
- Removed five sounds nothing calls: `confirm`, `cancel`, `heavy`, `coin`, `encounter`.
- Removed the dead first `.battle-screen` rule and its `@keyframes battle-in` — both were
  overridden by a second definition later in the file.
- `music.update` takes a `MusicTheme` union, so the unreachable `if (!t) return` is gone.
- Dropped the impossible `cues.length < played` reset, the redundant `spent || outOfPp`
  disabled check, and a doubled battle-panel condition.

## [0.7.0] — autonomous session 1, iteration 8: the playthrough pass

A bot now plays the game from the title screen to the end of the built content in one command
(`npm run play`), using the real store: real movement, real gates, real battles, real catch
maths. Everything below was found by running it, not by reading code.

### Added
- **The Counting Room**, the finale the last two iterations kept promising. The foundry door
  that used to warp you back to the Ashgate now opens onto Cassiel's office: a ledger with the
  Wildsign already written into it, a cache, and Cassiel himself. He is not a warden and does
  not fight \u2014 he offers \u20b95,000 for the Wildsign and means it. Selling it takes the creature
  and pays; keeping it earns three Warden Seals and his resignation. Either way the chapter
  ends (`endingChapterOne`), and the journal rolls on to **stage three**.
- `scripts/playthrough.ts` + `npm run play`: a seeded bot that walks the actual maps with BFS,
  heals at menders, buys devices, grinds when a fight is out of reach, catches the keepers,
  fuses them, opens the Ashgate and finishes the chapter. 21 assertions, exits non-zero on any
  failure.
- Warden Seal is now obtainable: Rook hands one over with the Hollow Sigil. It was in the item
  table from the start and never appeared in a real save.
- Playtime is tracked (a once-a-second tick that deliberately does not re-render) and shown in
  the journal.

### Fixed
- **The keepers were effectively uncatchable.** Their `catchRate` was 3/255, which with a Field
  Orb at one HP is 1.2% \u2014 clamped to the 2% floor. The fusion that ends the game sat behind
  roughly thirty-five orbs. They are 60/255 now: a tuned device at half health is about 47%,
  a plain orb about 16%.
- **Tuned devices were sold nowhere.** The eight type devices existed, and only the starter's
  five ever reached a player. Both shops now stock all eight, plus Panacea and Spark.
- **The journal's sigil count was hardcoded** to `flags.sigilHollow ? 1 : 0`, so the Foundry
  Sigil showed as 1/8 there while the HUD correctly said 2/8. It reads `game.sigilCount()`.
- Field Orbs cost \u20b990 instead of \u20b9120: the ending needs three mandatory catches and the
  economy has no repeatable income.
- Cassiel stands beside the counter, not behind it \u2014 two tall sprites on one column read as
  one person with two heads.

## [0.6.0] — autonomous session 1, iteration 7

### Added
- **Map tab.** A schematic of the outdoor world drawn straight from each zone's grid offset, so
  it is always geographically honest: Alder Hollow bottom-left, the Millrace east of it, the
  moor road climbing north, Slagmoor and the Ashgate, and the Foundry beyond. Visited zones get
  their names, the current one is outlined in gold with a marker at the player's tile, and the
  interior list appears underneath.
- Battle juice: floating damage/heal numbers over whichever creature lost health, a flash as the
  battle screen opens, and a puff of leaves whenever you step into tall grass.

## [0.5.0] — autonomous session 1, iteration 6

### Added
- **The Foundry Yard**, behind the Ashgate. The gate was barred scenery; it is now a door that
  refuses you until the Wildsign exists and lifts the bar itself once it does. Beyond it: a
  soot-dark yard with its own palette, ash weather, encounters at 14–18, a forge-mender, a
  prentice who explains Cassiel, two hidden caches and **Foundry-warden Coyle**.
- **A second sigil.** Trainers can now carry `sigil` data; beating Coyle records
  `sigilFoundry`, hands over the token in the battle summary, and the HUD counts sigils from
  flags instead of assuming there is exactly one (2 / 8 after Coyle).
- Journal: stage two gains "Open the Ashgate and take the Foundry Sigil".

### Fixed
- **Camera could drift into empty space.** When two zones shared an x range but not a y range,
  the band clamp used both and let the view sit in the gap between them (visible as a black
  band in the Foundry Yard). Bands now only widen a limit with zones that also cover the other
  axis.
- The world viewport is 712px inside the frame border, eight short of eleven 64px tiles, which
  left a sliver of background at map edges. Camera bounds now keep one spare tile.

## [0.4.0] — autonomous session 1, iteration 5

### Added
- **Atmosphere.** Every zone now carries a mood: a soft-light colour wash, a vignette, and
  one of three particle layers — pollen in the hollows, drizzle on the moor road, drifting
  ash over the moor and the Ashgate. Tints stay under 0.2 alpha so the tiles keep their own
  colours.
- **Procedural soundtrack** (`src/game/music.ts`): one looping arpeggio per kind of place —
  town, route, moor, gate, interior — and a faster theme for battles. Built from oscillators
  on the existing audio context, so there are still no audio files. Follows the sound toggle
  and stops on the title screen.

### Fixed
- **The game was half size on ordinary laptops.** Scaling snapped to 0.5 / 1 / 2, so a
  1366×768 window (1.0 would not fit) dropped all the way to half. It now fits the window in
  sixteenths and stays crisp through nearest-neighbour rendering: 1366×768 renders at 0.9375
  and fills the screen.
- The HUD sound button now goes through the store, so muting stops the music too.

## [0.3.0] — autonomous session 1, iteration 4

### Added
- **Options tab.** Text speed (Slow / Normal / Fast / Instant), reduced motion, and sound — all
  reachable from the menu without leaving the game.
- Settings live inside the save, so they travel with the slot; saves written before this
  version merge in the defaults instead of failing to load.

### Fixed
- The tab row fits six tabs on one line; the guide grid columns can shrink, so long notes wrap
  instead of running under the card's edge.

## [0.2.2] — autonomous session 1, iteration 3

### Added
- **`npm test`** — a headless smoke suite (`scripts/smoke.ts`) that runs the real store in
  node with a localStorage stub: 126 checks covering species data (151/155, the 83-line
  30/38/15 split, every evolution pointing one stage forward), every warp target and object
  placement, every encounter and roamer species name, journal chapter progression, the fusion
  maths, the moor gate in both states, seam movement in both directions, and the save format.

### Fixed
- The suite immediately caught the developer's own test assumptions (intro dialog blocking
  movement, `beat_*` flag needed for the stage-one journal chapter) — recorded so the checks
  stay honest.

## [0.2.1] — autonomous session 1, iteration 2

### Added
- **Brann's House** and the **Quarry Office**: Slagmoor's doors now lead somewhere. Brann
  moved inside (a second healing point behind a roof), Clerk Vell and a ledger in the office,
  hidden poultices.
- Interior furniture tiles `b` (bunk) and `k` (crate/counter), replacing outdoor boulders used
  as furniture.
- Dev-only `window.game` handle and `debugGrant()`, stripped from production builds, so
  automated playtests can set up state.

### Fixed
- Leaving an interior no longer skips the fade; any transition involving an interior wipes,
  outdoor seams still do not.
- **Verified** the Keeper fusion end to end: three keepers in the party + the Cairn produces
  the Wildsign and sets `wildsignMade`.

## [0.2.0] — autonomous session 1

### Added
- **Slagmoor** (town, 30x20): quarry settlement with a fenced stack-yard, terrace and ledge,
  second mender (Brann), shop (Seppa), Foreman Odda, Greta, Warden Holt, sign, hidden cache.
- **Cairn Hollow** (shrine, 30x18): fenced plateau, the Cairn of stacked slate with three
  hollows, Pilgrim Mab, encounter table, hidden device cache.
- **The Ashgate** (route, 30x16): road, grass, barred gate, Gate-warden Serle (trainer),
  Warden at the gate, sign.
- **The Cairn script**: explains the sigils, fuses Sunder + Hush + Wander into the Wildsign
  when all three are held, otherwise names the missing Keeper.
- **Three static Keeper encounters** rendered as creature sprites, cleared once caught.
- **Stage gate**: the moor road refuses passage until the Hollow sigil is earned, with the
  Ashguild barricade dialogue.
- **Journal chapter two** (six aims) as data only.
- `visited_<zone>` flags recorded on every zone change.
- **First-time hints**: tall grass, battle controls.
- Full documentation set: GOAL, ROADMAP, PROGRESS, CHANGELOG, TODO, NEEDS_USER,
  KNOWN_ISSUES, TESTING, DECISIONS.

### Changed
- Outdoor zones now carry `world` offsets in one shared tile grid; boundary warps replaced by
  real walkable seams; `move()` continues into the neighbouring zone in world space.
- `WorldView` renders every zone the camera can see; the camera settles against the band of
  zones that fills the view on both axes; `.map.world` pans in 3 steps over 180ms.
- Keeper levels rebalanced 16/15/18 → 14/13/16 for the stage-two curve.
- Fence tile joins runs (edge bits inverted from the water-shore logic).

### Fixed
- Battle sounds no longer depend on regex-matching log text; the engine raises explicit cues.
- Z-index regression where the HUD painted over menus.
- Cairn rendered as a person sprite; now a stone sprite with three hollows.

## [0.1.x] — earlier sessions
- Creature guide regenerated to the agreed 30/50/19 evolution split (83 lines).
- Starter trio differentiated (quadruped / biped / serpent silhouettes).
- Animated tiles, game-feel pass (HP tween, hit shake, wipes, vignette), journal, sfx kit.
- Millrace Path redesigned; Slagmoor Road added; Alder Hollow widened to 30x18.
- One-way ledges implemented and verified.
