import io

def wr(path, text, mode='ab'):
    with io.open(path, 'wb') as f:
        f.write(text.replace('\r\n', '\n').encode('utf8'))

rel = u"""# 0.76.44 - Stone is finished

Renders: `C:\\work\\wildsign-review\\art-0.76.44\\`.

## Checked first, not redrawn

Cobbleknight, Obsidrake and Monolith already had bespoke plans. Their battle and world frames were
checked: Cobbleknight reads as a plated stone figure with a helmet, Obsidrake as a low dark
quadruped with scales, Monolith as a tall face slab. **None of the three was touched**, and the
Stone rule was derived in part from what they prove: a stone reads when it is built from plates.

## The Stone rule (written before drawing)

**A rock mass is flat plate faces meeting at hard corners** - three to six quads, never a rounded
blob. **Three values**: a lit face, a mid face and a shadow face, with the dark line at the corner
and under every overlapping plate. **A crack is a dark line on both sides**, never a channel of
background. **A boulder is rooted to the ground**: the base plate or two feet reach the ground line.
**Pebbles and gravel are spaced and counted**: three, five or seven, in a row or a fan. **Growth
adds plates, courses or block count.** **Watch the accent2 trap**: grey comes from `belly`,
`lighten(body)` and `dark`, never from accent.

## Pebblit -> Cragjaw -> Titanslate

- **Pebblit** - one loose cobble with five faces and four legs too short to be useful, a flat face
  as its brow.
- **Cragjaw** - hearth-sized, three courses of plate, and a jaw fused into a three-layer rock
  wedge used as a plough.
- **Titanslate** - a walking quarry face: five courses, two cracks with a dark line on each side,
  and three flat stones shed at its base.

## Gritling -> Shalefist -> Bedrockon

- **Gritling** - a knuckle of grit with two-segment arms and three counted pebbles at its feet.
- **Shalefist** - five loose shale plates along the back and two flat slab fists.
- **Bedrockon** - **two squat courses with two heavy arms** and a furnace seam down the chest.

**First cut of Bedrockon was a stepped pyramid and repeated Titanslate at another size.** It was
rebuilt as a squat boxer with two courses and arms, so the two families differ.

## Flintlet -> Flintlance

A sharp flint chip with one spark inside the outline, then long crossed blades with a spark on each
tip.

## Marlbug -> Marlcarapace

Soft chalk: four thin silt plates, low contrast, and then six plates packed with bricks and reeds
with one seam open. The plates are thin and pale, so they do not read as the Frost plate (dark
seams, hard dome) or the Verdant carapace (blade edges).

## Quarrycub -> Quarryclaw

A stone-furred cub with shovel paws, then breaker-bar forelegs with four counted spoil blocks on
the back.

## Gneissel -> Sandwrithe

Banded stone: three rope-thick bands, then seven bands in a shallow arc. Checked against Eelip (a
fish with fins) and the ice ribbon (thin, plates): this is a braid of blocks, so it reads as
neither.

## Basaltine

The heaviest read in Stone by **width and course count**: four courses of the same width on a wider
plinth, 34 px across, no legs. It is a column, not a pyramid.

## Faults caught in the sheets

- **Basaltine repeated Titanslate** as a stepped pyramid; it is a straight column now.
- **The motion audit caught Sandwrithe as two masses** on the hurt and faint warps: bands that only
  touch split apart. Each band now overlaps the next by 1 px, the head overlaps the last band, and
  two feet of stone reach the ground line.
- **Basaltine / Monolith is the new worst dup pair at 0.872** - under the 0.90 gate, but it is the
  top pair now and the next pass should watch it.

## Audits

- **Dup: 0 pairs >= 0.90. Worst 0.872 `Basaltine / Monolith`**, then `Dimmoth / Gloomwing` 0.871
  and `Glaciern / Monolith` 0.868. Cragjaw's nearest pair is Slagmaw at 0.788 (it was Charhide at
  0.823), so the Charhide separation holds.
- **Motion: 0 ink separated**, 155 species x 5 moods x 8 frames = 6200 frames.

## Still on generic plans

Stone is finished. Volt and Gloom are still generic, in that dex order.
"""

cl = io.open('CHANGELOG.md', 'rb').read().decode('utf8')
i = cl.index('## [0.76.43]')
add = u"""## [0.76.44] \u2014 Stone finished

The Stone rule went in first: flat plate faces at hard corners, three values with the dark line at
the corner, a crack dark on both sides, boulders rooted to the ground, pebbles counted, and grey
never built from accent.

Pebblit to Titanslate grows by courses, Gritling to Bedrockon by slabs and a furnace seam, Flintlet
to Flintlance by blades, Marlbug to Marlcarapace by plates, Quarrycub to Quarryclaw by spoil
blocks, Gneissel to Sandwrithe by band count. Basaltine is the heaviest by width and courses.

Dup 0 pairs >= 0.90, worst 0.872 Basaltine/Monolith. Motion 0 separated over 6200 frames.
See `docs/releases/0.76.44.md`.

"""
with io.open('CHANGELOG.md', 'wb') as f:
    f.write((cl[:i] + add + cl[i:]).replace('\r\n', '\n').encode('utf8'))

dl = u"""
### Entry 53 - 0.76.44: Stone finished

Cobbleknight, Obsidrake and Monolith were checked and left alone. The Stone rule was written from
what they prove: plates not blobs, three values with the corner line, cracks dark on both sides,
a rooted base, counted pebbles, and grey never built from accent.

Fifteen species drawn. Two faults caught: Bedrockon repeated Titanslate as a stepped pyramid, and
the motion audit caught Sandwrithe splitting into two masses because the bands only touched.
Basaltine/Monolith is the new worst dup pair at 0.872, under the gate but worth watching.
"""

wr('docs/releases/0.76.44.md', rel, 'wb')
wr('docs/DEVELOPMENT_LOG.md', dl)

old = io.open('HANDOFF.md', 'rb').read().decode('utf8')
i = old.find('## Current build: v0.76.43')
head = u"""# Handoff

Updated 2026-12-09 (v0.76.44). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.44 - Stone is finished

Done: every Route 1 line, the six stone figures, all of Tide, all of Frost, all of Verdant, all of
Gale, all of Ember, and **all of Stone** (Cobbleknight, Obsidrake and Monolith were already drawn
and were left alone; Pebblit/Cragjaw/Titanslate, Gritling/Shalefist/Bedrockon, Flintlet/Flintlance,
Marlbug/Marlcarapace, Quarrycub/Quarryclaw, Gneissel/Sandwrithe and Basaltine are new).

Dup audit: **0 pairs >= 0.90, worst 0.872 `Basaltine / Monolith`**, then `Dimmoth / Gloomwing` 0.871
and `Glaciern / Monolith` 0.868. Cragjaw's nearest pair is Slagmaw at 0.788. Motion: **0 ink
separated**, 6200 frames. Renders: `C:\\work\\wildsign-review\\art-0.76.44\\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant,
Tide, Gale, Ember, Stone and Frost are done. **Volt is next**, then Gloom.

**Stone rules (in `docs/creature-art.md`):** flat plate faces at hard corners; three values with
the dark line at the corner; a crack dark on both sides; boulders rooted to the ground; pebbles
counted, not scattered; growth by plates, courses or blocks; grey never built from accent.

**Lessons that keep paying:** anything drawn as separate pieces must overlap by at least 1 px or it
splits into two masses on the hurt warp (Foamwright, Scoria, Sandwrithe). A base rim must touch the
body. Build grey from belly, light and dark.

**Next, Volt in dex order:** Zaplet/Sparkspur, Coilit/Coilfang, Staticub/Staticlaw, Battic/
Batticlaw, Pylonlet/Pyloncrest, Joulet/Joulefang, plus Thundershrike, Voltmane and Arcwyrm.
Capacitoad and Dynamo are already drawn. After Volt: Gloom.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet, and rebuild the dup bundle before auditing.

"""
wr('HANDOFF.md', head + old[i:], 'wb')
print('docs ok')
