
# Frost, part two: the rest of the line (0.76.38)

**Growth is the count, never the size.** Flurrend gets arms and longer shards, Chillcarapace gets
two more plates and seams, Frostjaw gets a jaw. If two stages differ only in scale, the family is
not finished.

**A family needs one separating idea from its neighbours.** Chillcarapace is separated from the
crab families and from Icikle by segmentation and six legs, not by size. Check the neighbour in
the same frame before commit.

**The jaw of a jaw species is a wedge, and it is the largest single thing on the head.** Frostjaw's
clear-ice jaw is 12 px deep, the mouth line inside it is dark, and the ice on it roots inside it.

**Give every singleton its own silhouette idea.** Four pale ice creatures in one line collapse
into one animal at four sizes unless each is told what it is: a block stack, a wall, a slab, a
curtain. Check them beside the nearest member of the same element in one frame.

**The lowest silhouette is a design tool.** Permafrost is 10 px tall and 46 wide; it is the only
Frost creature below knee height, and that is what makes it Frost.

**A soft idea can be drawn with straight folds.** Snowveil is the only soft Frost creature and it
still has vertical edges and a cut hem. If the straight-edge rule breaks for it, the idea is
wrong, not the rule.

# Verdant: blades, not blobs (0.76.39)

**THE FIRST RULE: a Verdant outline is made of blades.** Every edge of the mass is a leaf tip, a
stem side, or a thorn notch. A Verdant creature is never one smooth green shape, and if a first
cut reads as a bush with no structure, the mass is wrong. This is the line that stops the element
from becoming eight green lumps at different sizes.

**Three values, and the dark line is the overlap.** A pale leaf face (`belly`), a mid leaf body
(`body`), and a dark meeting line under every leaf that sits on another leaf or on the stem
(`mix(dark, INK, 0.55)`). Without that line the leaves merge into one flat panel, exactly as a
Frost facet turns to glass. Every family carries it on every overlap.

**A leaf is a wedge with a midrib; a frond is a stem with paired leaflets; a thorn is two
straight segments.** Pick one of the three for a family and keep it: the thorn line (Spriglet,
Thistlevine, Briarwold) and the frond line (Fernick, Frondrake, Elderfrond) must never mix.

**Every leaf, frond and thorn roots 2-3 px inside the stem or the mass.** A leaf that does not
touch the body is a second mass, and the motion audit will find it on the hurt warp.

**Stage growth adds blades, stem length and canopy layers, never leaf size.** Spriglet has two
cotyledons and two buds; Briarwold has five leaf faces and eight thorns on a mass four times as
wide. If a stage 3 is a stage 1 enlarged, the family is not finished.

**Do not let it read as a moss cushion, a mushroom cap, or a plain cone.** Mossip is a low
cushion with eyes and no blades; Creepcap is a cap on a stalk. A Verdant creature needs leaf tips
on the outer edge to be its own animal.

**One tone per family.** `accent2` follows the second type, so it tints fruit, a stone heart or a
flower - never the leaf mass. If two stages of one family differ in green, that is the fault.

**Green on green.** Verdant is checked in a world frame as well as a battle frame, and every
family carries a dark base rim under the feet.

**Check the nearest finished Verdant creature in the same frame before commit,** the way
Chillcarapace was checked against the crab.

# Gale: swept edges and stepped barbs (0.76.41)

**THE FIRST RULE: a Gale outline is swept. Nothing round.** The leading edge is one long straight
line and the trailing edge is a stair of straight barbs. Wind has a direction, so a Gale creature
**leans**: the leading side is longer than the trailing side and the silhouette is asymmetric on
purpose. If a first cut is symmetrical, it is a static bird, not a Gale creature.

**Three values, and the dark line is the leading edge and every overlap.** A pale underside
(`belly`), a mid upper surface (`body`), and a dark meeting line under the leading edge of every
wing and under every feather that sits on another (`mix(dark, INK, 0.55)`). Without it the swept
wing reads as a paper plane.

**A feather is a barb: 2 px out and 3 px back, a straight stair.** Never a rounded plume. The
count of barbs along a wing is the count of the creature's age, so a wing is legible at 8x and at
1x.

**Stage growth adds barbs, a second tier of feathers, and crest slate - never wing size.**
Pipwing has one row of three barbs and a pebble; Galecrest has two rows per wing, five upright
slate shards on the crown, and stones at its feet.

**A carried weight must touch the body.** Pipwing's pebble is bigger than its head and sits
against the chest with the dark line where they meet, or it is a second mass and the motion audit
will say so.

**Do not let it read as a cloud, a paper plane, or a closed-wing static bird.** If it does,
change the sweep, not the colour.

**One tone per family.** `accent2` follows the second type (Stone here), so it tints the pebble,
the beak or the crest slate - never the body.

**Check the nearest finished Gale family in the same frame before commit,** the way Verdant was
checked against Mossip and Creepcap.

# Ember: fire has no outline, so the solid part holds it (0.76.43)

**THE FIRST RULE: fire has no fixed outline, so the silhouette is held by the solid part.** Rock,
wick, ash sheet, jaw or a counted trail makes the edge. A flame never forms the outer edge of an
Ember creature: it sits inside a crack, above a stand, or in a mouth. If a first cut is a round
blob with a flame on top, the mass is wrong.

**A flame is a tongue: a straight-sided wedge with a flat base and a pointed tip.** 3-5 px wide at
the base, never a circle and never a teardrop. A tongue is counted, so a stage can be read by how
many it has.

**Three values, and the brightest is inside.** Dark plate (`dark`), mid body (`body`), and the
heat line (`accent` lightened). The heat line is **always inside a seam or a mouth**, never on the
outline, because a bright edge reads as a glow and loses the shape.

**The dark line is a heat line: bright at the joint, dark on the plate edge.** Where two plates
meet, a 1 px bright line sits inside a 1 px dark line. That pair is what makes a rock read as
cracked and hot instead of as a grey lump.

**Stage growth adds plates, tongues or trail pieces - never a bigger flame.** Coalit has three
plates and one tongue; Magmafang has seven plates and a 4 px crack. Wickling has one tongue;
Pyrelord has four and a wider base, not more height.

**Ash is the dull exception.** Flat overlapping sheets, a dark line under every sheet, and one
ember at most. It must not read as smoke or as a cloud creature: Cloudpup is a row of round caps,
Ashling is a stack of flat sheets with square corners.

**Check the second type before trusting a grey.** `accent2` follows the second type, so a "slate"
or "ash" part on a Tide or Ember creature comes out blue or red. Build grey from `belly` and
`dark` instead. This is the same fault that hit the coral and Talonstorm's chest.

**Check the nearest finished Ember creature in the same frame before commit,** and check any new
rock shape against Cragjaw on the dup gate.

# Stone: flat faces at hard corners (0.76.44)

**THE FIRST RULE: a rock mass is flat plate faces meeting at hard corners.** Every face is a quad
with a straight edge, and a rock has three to six of them. A rounded stone is a pebble, not a
creature. This is what Cobbleknight, Obsidrake and Monolith already prove: each is built from
plates, and each reads at 1x.

**Three values, and the dark line goes at the corner.** A lit face (`lighten(body)`), a mid face
(`body` mixed with `belly`) and a shadow face (`dark`). The dark meeting line runs **where two
faces meet**, and under every plate that overlaps another. A stone with one value is a grey lump.

**A crack is a dark line on both sides, never a channel of background.** Two dark lines with the
mid face between them, or one dark line with a lit edge beside it. A crack that shows the
background through the sprite reads as a hole, and a hole is a different creature.

**A boulder is rooted to the ground.** The base plate reaches the ground line, or two feet of the
same stone do. A base rim that floats under the mass counts as a second mass on the hurt warp -
that fault has now been caught three times (Foamwright, Scoria, and the rule stands).

**Pebbles and gravel are spaced and counted.** Three, five or seven pieces, each 2-4 px, in a row
or a fan, never scattered. A scatter reads as noise at 1x.

**Growth adds plates, courses or block count - never a bigger copy of the same rock.** Pebblit is
one cobble; Titanslate is five courses of a quarry face. Cragjaw's jaw is three layered courses;
Titanslate sheds flat stones at its base.

**Watch the accent2 trap.** Stone's second type tints `accent`, so a grey rock built from accent
comes out green, red or cream. Grey is built from `belly`, `lighten(body)` and `dark` only. The
accent is allowed on one small thing: a spark, a furnace seam, a reed in a marl plate.

**Check the nearest finished Stone creature in the same frame before commit,** and check any new
shell or plate against Charhide (Ember), the Verdant carapace and the Frost plate.

# Volt: straight bolts, counted (0.76.45)

**THE FIRST RULE: a bolt is straight segments meeting at hard angles.** Two to four segments, each
1 px wide, at 90 or 45 degrees to the last. A wiggly line of single pixels is a fuzzy smear at 1x,
and a smear is not lightning. A bolt that is 2 px wide is a rope.

**A bolt has three values, and the brightest one sits inside the bolt, never on its outline.** The
outline is `mix(dark, INK, 0.5)`, the body is `mix(accent, light`, 0.4)` and the core is
`lighten(accent, 0.5)` on **one** pixel at the elbow of the bolt. A bright core that touches the
outline breaks the silhouette and the bolt reads as a white blob.

**The solid part holds the silhouette, as with fire.** A creature that is all arc has no outline:
the body must be at least two thirds of the ink. Volts ride on fur, cable, plate or wing - the arc
is a detail on a dark shape, never the shape itself.

**Sparks, arcs and beads are counted and spaced.** Three, five or seven. Sparks sit on a rhythm -
the same 4-6 px gap, along one line or a fan. A scatter of bright pixels reads as noise at 1x and
as a glitch at world scale.

**A coil, a cell, a plate and a rod are four different things, and none is a Stone plate.**
- a **coil** is a spiral of 1 px turns around a gap, wound tight at the head, never a tube;
- a **cell** is a small rect with a lit cap and a dark base, taller than it is wide;
- a **plate** on a Volt creature is thin - 3 px - with a bright rim, and it is always standing on
  end or angled, unlike a Stone plate which lies flat;
- a **rod** (a pylon, a pin) is vertical, 2-3 px wide, with a bead at the top.

A Volt plate must not copy a Stone plate (flat, wide, three-value) and must not copy a Gale swept
slate (long, thin, tilted back). Check both in the same frame.

**Growth adds bolt segments, arcs or bead count - never a longer or thicker single bolt.** Zaplet
carries two segments; Sparkspur carries six in three forks and a bead at each fork. Two stages of
the same family must differ in the number of pieces, not in the size of one piece.

**Watch the accent2 trap.** Volt's second type tints `accent`, so an arc built from accent on a
Volt/Stone comes out green and on a Volt/Ember comes out cream. Build the body from `belly`,
`lighten(body)` and `dark`, and keep the arc to one small piece - or accept copper on a Volt/Ember
and say so.

**Check the nearest finished Volt creature and the nearest Stone creature in the same frame before
commit.** Capacitoad and Dynamo were already drawn, and what they prove is the rule above: both
hold a solid silhouette and carry a small, counted arc.

# Gloom: a shadow reads by its rim (0.76.46)

**THE FIRST RULE: a shadow reads by its edge, not its fill.** A dark mass on a dark field needs one
**rim light**: a single 1 px line, two steps lighter than the fill, along the **upper** edge only.
No rim and the creature is a hole in the screen. This is the last rule and the one that separates
Gloom hardest: **a Gloom creature is a solid black shape with a light edge and one hot point**, and
it is never "dark Ember" (no underlight), "dark Frost" (no curtain teeth) or "dark Stone" (no flat
plate faces).

**Three values, and a wide gap between them.** Fill = `mix(body, dark, 0.55)`, inner = `dark`,
rim = `lighten(belly, 0.25)`. The fill must be **darker than the background** and the rim **lighter
than the background**, so the silhouette is legible against both a bright world tile and a dark
battle sky. A dark creature with one value is a smear; two values is a smudge; three values plus a
rim is a shape.

**One counted hard-edged element holds the shape**, the way fire is held by its flame tongues and
electricity by its bolts. For Gloom it is one of four, and each has its own build:
- **mist** - two or three soft puffs, each with the rim on **top only** and no even teeth. Never the
  Frost curtain (vertical icicle teeth, even spacing) and never the Ember ash sheet (sparks along
  the top plus an orange underlight).
- **smoke** - rising puffs that break into **one** torn edge, not a fan of tongues.
- **cloth** - a hem with a **ragged vertical** edge and 3 or 5 tears; no panel joints, so it cannot
  be read as a Gale slate (long, thin, swept back, jointed).
- **bone** - a curved solid with a bright tip and a 1 px dark line along the shaft. Never a quad, so
  it cannot be read as a Stone plate.

**Glow goes inside, never on the outline.** The eyes are the hot point: 1-2 px of `lighten(belly,
0.35)` set **inside** the head, with a dark pixel above. A seam may glow between two plates, but a
glowing outline erases the silhouette edge, which is the one thing holding the creature.

**The counted element is 3, 5 or 7 per family** and it is the thing that grows: 3 puffs to 5, 3
tears to 5, 3 ribs to 5, 3 eye-spots to 7. Growth adds parts - **never size, and never darkness**.
A stage 2 that is only a bigger, blacker stage 1 fails this rule.

**Check the pair before commit.** Gloomwing and Dimmoth were the worst pair in the dex at 0.871
because both rode the shared moth plan; after this pass they must differ in silhouette, not in
shade. Check every new stage 3 against the other drawn stage 3s in the same frame.

**Watch the accent2 trap.** Gloom's second type (Frost, Gale) tints `accent`, so glow built from
accent comes out pale blue or green. Glow is built from `belly` only.
