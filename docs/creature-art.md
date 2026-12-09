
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
