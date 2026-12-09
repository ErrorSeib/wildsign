# Wildsign creature style

The contract for every creature that enters the game. Since 0.76.84 the creatures are **not drawn in code**.
The owner draws each one as full-size art in his reference style; `scripts/art-intake.ts` reduces it to a game
sprite. This file is the rule set for that pipeline.

## The pipeline

1. The owner delivers full-size art into `refrence/incoming/`, one file per creature, named for the species
   (`spriglet.png` -> Spriglet).
2. `npx tsx scripts/art-intake.ts` runs every file in that folder.
3. The tool writes `src/game/art/generated/<key>.png` and the loader index beside it.
4. `creatureGrid()` prefers the generated sprite and falls back to the old drawn code when a species has none.
5. Nothing enters the game without the 1x and in-world proofs (see the last rule).

## Intake rules

- **Find the creature.** The background is the most common colour on the border. Flood it in from the edge,
  so a pale belly inside the creature is not eaten. A grey that is only a little darker than the background
  is the art's soft shadow, and it goes too.
- **Trim with air.** Cut to the content box and keep 2px of air on every side.
- **Reduce in two steps, no dithering.** A box filter with fractional coverage, then a palette clean. Never
  a nearest-neighbour squash, never a dither pattern.
- **Keep the proportions.** The content box is fitted into the sprite box; it is never stretched to fill it.

## Palette lock

- Every pixel is quantised to the nearest entry of `SPRITE_SLOTS` in `src/game/palette.ts`. That is the same
  list `art:audit` checks, so an off-palette pixel fails the gate instead of shipping.
- The distance is weighted so chroma counts more than value: a saturated colour never snaps to a grey.
- The colour count is capped at **14** per sprite. The fourteen most used stay; the rest join the nearest of
  them. A 64px sprite cannot carry thirty colours without turning to mush.

## The ink rule

- The outermost ring of the sprite is the ink tone, unless that pixel is a highlight.
- A second ring on the shadow side makes the line 1px on the light and 2px away from it.
- The ink tone is the darkest neutral in the palette, not black, and not a colour of its own.

## The eye rule

- A pixel brighter than 0.9 luminance is a highlight, not a body tone: it is forced to the palette white
  before the quantise, so the eye keeps its glint.
- A highlight on the edge is never overwritten by the ink ring.

## The game-size rule

- The sprite is authored at **64x64**. That is the size the world draws: a 64px CSS box, and the map is
  scaled 0.98, so a creature is about 63px tall on screen.
- The 96x96 grid the renderer and the audits use is the 64 art scaled up by 1.5 with nearest sampling. The
  browser's own nearest downscale lands back on the authored pixels exactly.
- A generated sprite is a still drawing, so motion is applied in `generatedArt.ts`: a small offset and squash
  per mood and frame. The animation gates still have to pass.

## The rule that closes it

Nothing enters the game without two proofs in the review folder: the sprite at 1x, and the sprite in the
world frame at the size the game draws it. A sprite that only looks right at 4x does not ship.

## The ten faults this pipeline exists to fix

1. No pose: standing square with the weight on nothing.
2. Mirrored symmetry: the left half is the right half.
3. A uniform 1px outline ring.
4. One flat eye with no iris and no highlight.
5. No expression: the mouth is a line or nothing.
6. Flat fills with bands instead of light.
7. Wrong proportions: the head is a third of the height and the body is a barrel.
8. No detail where the eye looks.
9. No silhouette test.
10. One template for every creature, resized.

## The colour cap

14 colours for a creature with one plane. 18 for a creature with a second plane worth keeping — a stone, a
metal, a glow, a liquid — because that plane needs its own ramp and it will read as mud at 64px without one.

At 18: Emberling (flame), Zaplet (spark), Bubblit (bubbles), Pebblit (stone), Mossip (its wet moss),
Finlet (the water bead and its pale spine-bead), Acorny (leaves over bark, and the dark hollow), Crabble (bottle
glass on the shell), Eelip (the charge along its fins), Gulpip (the wet mouth), Coralit (the hot tips),
Puddlet (the glass and the water), Depthlamp (the lantern and its light), Foamwright (the wet foam),
Pipwing (the stone it carries), Driftling (jelly and its gloss), Cloudpup (the thunder in its chest),
Breezlet (the gloss on the wind), Coalit (the lava seams), Wickling (the flame), Ashling (the ember in its
chest), Sootling (ember seams on its toes), Kindlet (the green flame), Charco (the warm grit in its belly),
Basaltine (the stone shell), Obsidrake (gloss on obsidian), Coilit (the sparkles), Staticub (the sparks),
Battic (the copper fangs), Pylonlet (the live wire), Icikle (the boot), Chillbug (the ice shell),
Frostcub (the ice disc), Rimecliff (frost and moss), Snowveil (the scarf), Permafrost (the ice plates),
Shadeling (the lantern), Veilpup (the fog in its fur), Dimmoth (the pale wing panels),
Petalpuff (the gold seed heads), Stalklet (the wooden legs and the pink mouth), Rootling (the moss),
Sunbloom (the stem and leaves), Boughbeast (the canopy and the apples), Thistlewick (the purple flower),
Kitewing (the blue kite wings), Aetherplume (the slate plume fan), Hearthbug (the seam glow),
Scoria (the lava), Cindertail (the flame in its tail), Gritling (clay on stone), Cobblet (the moss),
Flintlet (the pale chipped face), Marlbug (the plates along its back), Quarrycub (the stone plates),
Gneissel (the bands), Capacitoad (the storm in its sacs).
At 14: Spriglet, Fluffin, Chirpet, Creepcap, Fernick, Rayfin, Krakenet, Mothlet, Swifttail, Flurrit,
Hollowling, Sablet, Vinesque.

## Sparks

A detached piece under 20 px of area is a spark, not the creature, and it is dropped. The cut is by size only,
never by shape, so a tail flame or a plume that is part of the animal always survives.

## The shadow outline

A flat grey shadow on a flat grey background is removed by the mask: a neutral grey that close to the
background is background. The one-pixel dark outline around that shadow is not, and if it touches the feet the
island rule keeps it. The result is a bar or a wedge at the base. The intake cuts a dark foot line with one row above it when it is
more than 50% wider than the feet; that catches nine sprites and misses a bar that is only a little wider than
the feet, which is what Cobblet, Scoria and Cindertail have.

## The mouth

A mouth is drawn, never guessed. The intake lifts near-black features to ink so a pale body keeps its eyes and
its mouth, but it has no step that invents a mouth the art does not show. When a mouth is the same value as the
face behind it, redraw it with a lighter interior.

## The ground shadow

No generated sprite keeps one: the game draws its own. A shadow that stands alone is dropped by the island
rule; a shadow that touches the body is cut off the source before the intake.

## The mask

The background is flooded in from the border, so an interior pale area is never background. A neutral
background and a cream body can be within 30 of each other in every channel, so the mask also asks whether
the pixel is neutral: a tinted pale body is the creature, a neutral pale pixel is background. Without that
test a cream creature loses its whole body and comes out as a ring.

## Value

Every intake run prints a sprite's value gap: its lightest body colour minus its darkest, out of 255. A gap
under 46 is thin, and the intake then moves the darkest body colour one palette step darker and the rim with
it. On a pale body it also forces the near-black features to ink, so the eyes and the mouth stay at full
contrast. The print is the check: a sprite whose gap drops is losing its form at 64 px.
