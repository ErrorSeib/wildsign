# DECISIONS

## D62 — The art gets a mood; a beat is not a frame number

The serpent jaw needed to open on an attack and a hurt reaction, and a plan cannot know
what the battle is doing from `frame` alone. `CreatureMood` is part of the art context:
`creatureGrid(species, frame, mood)` and a `mood` prop on `CreatureSprite`. The battle
view passes `hurt` to the sprite that was struck. Only the serpent head spends it today;
the point is that art reacts to the beat explicitly instead of inferring it from a frame
index and hoping the two stay in step.

## D61 — `build` is the silhouette lever, and every base plan must read it

Two species on one plan at one stage used to be one shape with two palettes, which is the
recolour problem wearing a different hat. The `build` knob (0 default, 1 long/low, 2
short/tall) now reaches every base plan that needed it: `quadBase`, `serpentBase`,
`avianBase`, `blobSlime`. Form pins (`FORM_BY_NAME`) remain the coarse lever for "which
body", build is the fine lever for "which animal on that body", and ornament hashes are
the last 10%. When a new plan is written, it reads build on day one.

## D60 — Evidence before verdict

Three passes in a row wrote down an art problem, fixed something, and recorded a number
that the next pass could not reproduce, because the measurement was a scratch script. The
audit and the animation sheets are committed tools now (`scripts/dup-audit.ts`,
`scripts/anim-sheet.ts`), and the numbers in KNOWN_ISSUES name the tool that produced
them. A claim about the art that no committed tool can re-derive is treated as unproven.

## D59 — A fainted creature must visibly faint

The battle log has said "Wild X fainted!" since v0.1 while the sprite kept standing,
which reads as a rendering bug rather than a design choice. Faint is a state the player
should see, not infer: `faint-sink` drops the sprite 26 px, tilts it six degrees and
holds it at 25% opacity over half a second. It is keyed off `hp <= 0` on the battle
view, so it cannot drift from the health bar, and it is CSS-only so the reduced-motion
path can shorten it without touching the store.

## D58 — The form decides how a creature grows; overlays may not decide its silhouette

The avian duplicate cluster happened because two rules collided: `avianBase` grew the
stage-three body the same way for every form, and `evolveBack` handed the same five
streamers to three different forms. The result was one fan bird in five palettes, and
it looked like five bad sprites. Growth knobs (wing spread, tail length, crest) now live
in the base plan and read `ctx.form`; ornament layers may add to a form, never define
one. This is the art-side twin of D55 (growth is geometry and the base plan owns it) and
D56 (overlays may not place body parts).

## D57 — One face vocabulary, six languages

Six biped plans needed six faces without six private drawing routines that would drift.
`faceEye(kind)` provides six eye geometries, `stitchedMouth` and `jawLine` provide the
two mouths, and each plan spends exactly one combination, placed on its own head
geometry and at its own height. Colour is deliberately not part of the vocabulary:
palette already carries type, and a face that only differs by hue is the recolour
problem again. Reading order is eye geometry first, mouth second, placement third —
which is also the order they survive being scaled down to 64 px.

## D56 — Limbs belong to the plan; overlay layers may not place body parts

The orphaned fists that read as a band across Ashwarden were not a drawing mistake,
they were an architectural one: `evolveBack` drew the golem's fists at fixed
coordinates because, when it was written, the arms were at those coordinates. Then
growth moved the arms, and the overlay kept drawing the old ones.

**Decision: only the plan that owns a limb draws it, and it derives the joints from
its own stage.** Overlay layers (`evolveBack`, `evolveFront`) may draw things that
hang off the body — a crest, a mantle, a plume, a crown — and must position them
from `ctx.geo`, never from a coordinate measured off one stage. Anything that is
*part of the animal* (arms, legs, tail, head) is the plan's job.

The general form of this failure is worth watching for: an overlay that was correct
for the body it was written against silently becomes an artifact when the body
changes, and because the artifact is a normal-looking shape in the right palette it
reads as an art problem rather than a stale reference. The band was diagnosed twice
as a fill bug before the trace showed two ellipses from a different layer.

## D55 — Growth is geometry, and the base plan owns it

Every creature plan was authored once, at adult size. `detail` could add a horn or
a second row of spines, so an evolution line was one animal wearing more
decoration — visible in any contact sheet as nine foxes with nine tail ornaments.
The fix is not more ornaments: it is that proportions belong to the stage.

**Decision: the base plan computes its masses from `ctx.evoStage` and publishes
them on `ctx.geo`; ornament layers read `ctx.geo`.** Body radius, leg length, head
radius and neck length are the four numbers that make a line read as growth, and
they are the four the base plans now vary. An overlay that draws antlers, plates,
a mane or a wing roots itself on `geo.hx`/`geo.hy`/`geo.hr` rather than on the
coordinate the author measured off one stage.

Two traps this created, both worth remembering:

1. **Read `geo` after the call, not before.** `const { geo } = ctx` captures the
   object reference; `quadBase` assigns a *new* object to `ctx.geo`, so the
   captured reference is still the empty one and every derived number is `NaN`.
   `put` silently ignores `NaN` and the sprite loses half its pixels instead of
   crashing, which is why this looked like an art change and not a bug.
2. **Keep the masses on the authored band.** The overlays in `evolveBack` and
   `evolveFront` were tuned against a body centred near y=40 with the head near
   y=20–28. Growth is expressed inside that band — wider bodies, shorter legs,
   smaller heads — rather than by moving the animal up the cell, which would have
   detached every hand-tuned ornament at once.

## D54 — Fence art is composed from the run, not from the tile

Collision is settled (D53). The art has to agree with it, and a tile at a time
cannot: a post at every tile edge says "something ends here" four times per tile,
which is false, and a horizontal rail that stops at every tile edge says the same.
So `drawFence` reads the run before it draws. It walks the row to the run's start
and end, then decides per tile: rails to the edge when the run continues, rails
stopping short with a capped end post when it ends, and a post on a two-tile
rhythm measured from the run's start (so post spacing is stable along a long run
instead of resetting per tile). A vertical run draws its depth rail from the base
line of the row below so consecutive rows meet exactly.

Two rules behind the details: **a short run gets a brace**, because a one- or
two-tile run is a panel and an unbraced panel reads as a stick; and **a lone tile
gets a single post with a stay**, never two posts, because two posts at a lone
tile is the only composition that lies about how much fence is there. Where a run
crosses a terrace break the rail is capped on both sides of the step, because a
rail drawn at each tile's own ground height otherwise appears to break in mid-air.

The consequence to keep in mind when editing levels: **do not put a fence tile in
the two rows under a house roof or a tree canopy**. Tall scenery is drawn by row
depth above the ground image, so a rail two rows north of a roof is painted over —
a barrier the player cannot see. Thornhollow had one; it was deleted rather than
preserved.

## D53 — One barrier rule, and the fence art stays inside its tile

The world had three answers to "can I stand here": `WALKABLE` in the tile layer,
`propAt` for street furniture, and a copy of both inside the smoke test and again
inside the playthrough's route planner. They disagreed once already (props were
solid in the runtime and not in the tests) and the harness spent 4000 steps
walking into a barrel. They cannot be allowed to disagree about a *fence*, which
is the one barrier a player reads as decoration.

**Decision: `blockedAt(zone, x, y)` is the only rule.** It is
`!WALKABLE.has(tile) || propAt(...)`. The step handler, the world-seam step,
roamer wandering, the smoke reachability sweep and the playthrough planner all
call it. Nothing else may test walkability directly — `grep -rn "WALKABLE.has"
src/` finds exactly one call site, inside `blockedAt` itself.

**Decision: every tile drawn as a barrier is a barrier.** `BARRIER_ART` lists
the tiles whose art is a wall: fence post and rail run (`=`), border tree and
hedge (`T`), boulder (`c`), water (`w`), building (`H`, `D`), interior bunk and
bench (`b`, `k`). A smoke check walks every such tile in every zone and asserts
`blockedAt` is true, so a future tile character that looks solid and walks will
fail the build rather than ship.

**Decision: fence art never leaves its tile.** `drawFence` used to draw rails
from `X - 4` to `X + 69` to join neighbouring runs, which meant a fence painted
five pixels over the tile next to it. It only ever did so when that neighbour was
also a fence, so nothing walkable was ever covered — but the rule "the fence tile
is the barrier, everything outside it is ground" was not true in the code, and the
join was invisible to anyone reading it. Rails now run from the tile's own left
edge to its own right edge, end exactly at the edge when the run continues, and
stop at `X + 5 / X + 59` behind a capped end post when it does not, so an opening
between two runs reads as an opening you can walk through.

**Rejected: making fences decorative again.** The cheapest way to clear every
"unreachable" report would be to drop `'='` from the barrier set. It was rejected
on principle and would have been a lie: a player who meets a rail and walks
through it stops trusting every wall in the game.

**Rejected: blocking on the rail's drawn pixels.** The art is a 4 px rail on a
64 px tile; collision follows the tile, not the pixels, because sub-tile
collision in a 64 px grid either needs per-pixel pathfinding or produces the
worse bug — a 40 px wide hole in a fence you cannot fit through.

**The seam case, deliberately.** Stepping over a world seam consults the
*neighbouring map's* tile at that world coordinate, because that is the tile the
neighbour draws. Six of the 1405 probe approaches switch zone instead of blocking
for exactly this reason; they are not walk-throughs, they are the seam.


## D52 — Props block, lamps do not, and a face gets a face

The towns are dressed with `TOWN_DECOR`: barrels, crates, benches, planters,
wells, stalls and laundry lines, deliberately kept out of `zone.objects` so they
could never block a route. The cost was that the player walked *through* every
one of them, which reads worse than a blocked tile: the art promises a solid
object and the movement disagrees.

**Decision: standing props are solid.** `propAt(zone, x, y)` is the single rule,
and the player's step, the world-seam step and roamer wandering all consult it.
The smoke reachability model consults it too, so the runtime and the test agree
about what a wall is (they did not, and the first run of the playthrough walked
into a barrel forever — the harness has its own `blockers()`).

**Decision: lamps are not solid.** With lamps solid, the playthrough could not
leave Alder Hollow: every town places its lamp at the centre of a one-tile lane
(`x: 12-13` on the road row), and a lamp post there cuts the street in half. The
prop is 6 px wide and 20 tall; walking past it is a much smaller lie than a road
that stops at a lantern. Benches, barrels and stalls are wide enough that the
opposite trade is right.

**Consequence: placement is now a real constraint.** A solid prop in the gap of a
fence pen or in a lane corner can seal floor. Two placements were wrong and are
fixed: Slagmoor's planter sat in the crop pen's only opening (four walkable tiles
stranded) and is now on the verge at (5,13); Alder Hollow's crate sat on the
workshop's wall, which is inert, and stays there because moving it into the yard
at (2,6) walled the yard, the workshop door and the whole workshop interior off
from the street. New smoke check: no prop may stand on a door, an interactable or
the start tile, and no prop may strand floor.

**The face.** `deerHead` called the shared `beastEye` — a 3 × 3 dark square whose
lit pixel is its *corner* — at `hx - 1, y - 4`: one pixel behind the skull's
midline and three rows above the muzzle root, which on a deer cranium of 16 × 14
put it on the forehead, next to the ear, detached from every facial landmark. On
the title screen, where Spriglet sits at 200 px, it read as a floating chip. The
eye is now placed by anatomy instead of by offset: `hx + 1` (the face plane,
behind the muzzle root), `y - 2` (one row above the muzzle line), as a 3 × 3 dark
almond with the glint in its middle cell and a lit lower lid. `beastEye` is left
alone for the boar and wolf skulls, where a wide dark eye with a corner light is
correct.

**Rejected: pale antlers.** The fawn's first tines were drawn in `p.belly` (the
light tone) as two separate primitives, and the cel finish contoured each one
into a floating chip above the head. Rejected in favour of body-coloured shafts
rooted two rows inside the skull, pale only at the tips: the finish then wraps the
whole head-and-antler mass in one silhouette.


## D51 — A mantis has to stand up, and a wing is not a sliver

D50 named `insectMantis` and `insectBee` as the next two plans. The dex puts
**Marlbug** (Stone, stage 1) and **Marlcarapace** (Stone/Tide, stage 2) on the
mantis plan, and **Hearthbug** (Ember, stage 1) — a single species that does not
evolve — on the bee plan.

**Rejected pass 1 — the camel.** The first mantis had the abdomen horizontal at
mid height, a long thin pronotum rising to a small head, and the arms tucked
against the neck. Every mass sat on one diagonal, so the silhouette read as a
quadruped with a giraffe neck and the arms read as ears. Rejected.

**Rejected pass 2 — the saw.** The second pass dropped the abdomen lower and
brought the arms forward, but kept a 15 px pronotum and drew five 2 px spines in
a row along the tibia: at 96 px that is a saw blade floating beside a long neck.
Rejected. The fixes that stayed: a **short, thick** pronotum (10 px, 5 wide, so it
reads as a neck joint rather than a neck) and a **wide triangular head** with the
eyes on its corners.

**Rejected pass 3 — the detached head.** Overlap matters more than spacing. The
head was placed 5 px above the pronotum's top and floated; the same mistake
detached the bee's wings from its thorax twice. The rule taken from this: every
appendage is rooted 2–3 px *inside* the mass it belongs to and drawn before that
mass when the mass should cover the root.

**The mantis that shipped** stands up: the abdomen hangs down and back off a tall
upright thorax, the thorax carries a short pronotum, the pronotum carries a wide
triangular head, and the raptorial pair folds in front of the chest — coxa,
femur up-forward, tibia back down with a spined inner edge and a hooked claw.
Marlbug crouches with the trap tight (arm elbow at 47,26); Marlcarapace stands
taller, grows wing cases and opens the trap above the head (elbow at 44,20). That
is a posture change, not a scale change, and the pair measures **1,053 px** apart.

**Rejected pass 4 — the sliver wing.** The bee's first wing was a thin quad
filled by scanline: at a 1–3 px width the fill degenerates and the wing is a
dotted line. Rejected pass 5 put a dark rim inside the lens, which for a 4 px lens
is *mostly rim*, so the wing became a black arc over a winged bee. The shipped
`beeWing` fills the membrane by distance to the root-tip axis (`d <= width *
sin(pi t)`) so the panel is solid from root to tip, and draws the dark edge along
the axis only. The rim inside the fill is a light shade, not the contour colour.

**What is still weak, on the record.** The bee's mesh still reads as dots at 96
px (KNOWN_ISSUES 23), and the mantis is the thinnest of the ten families (22).
Both are named rather than hidden; the fix for each is written down in TODO.md.

**Dispatch, re-checked.** Ten families now dispatch on `Ctx.evoStage`. A grep over
every family function for `detail` returns nothing outside the generic path, so
the D47 class of bug (a family keyed to the detail layer) is absent by
construction, not by luck.


## D50 — A beetle is not a spider, a build knob beats an ornament, and ten drakes need a wing

D49 left the boar and bird families hand-built and named `insectSpider`,
`quadDrake` and `bipedHooded` as the worst silhouettes left. This pass took the
first two, plus the knob D49 promised for the two stage-three boars.

**The species, from the dex.** The shared `insectSpider` plan drew **Chillbug**
(Frost, stage 1) and **Chillcarapace** (Frost/Stone, stage 2). The shared
`quadDrake` plan drew **Fernick, Frondrake, Elderfrond, Marshwake, Cloudhound,
Obsidrake, Zaplet, Staticub, Capacitoad and Frostcub** — ten species, stages one
to three, six types, including a toad and three cubs. (Thistlevine is listed on
the drake form in the data but the deer family claims it first; the dispatch
order matters and is asserted by the silhouette runs below.)

**Rejected pass 1 — a spider.** The first build was eight legs with the femur
raised above the back and a long tibia back down to the ground. At 96 px the two
long legs on each side met high over the body and the silhouette read as a
creature with **horns**, and eight 2 px legs read as noise rather than anatomy.
Rejected pass 2 moved the knees outside the body; it read as a wide blob on
stilts. The species are named *Chillbug* and *Chillcarapace*, so the third
approach abandoned the spider: a beetle has one dominant mass, a plate and a head
— the same three reads that make the bird family work — and six legs is exactly
what an insect has. That is the version in the game, and it is the reason the
file still says `spiderFamily`: the plan name is the data's, the animal is the
dex's.

**Rejected pass 3 — a birthday crown.** The beetle's ice crest was initially
centred over the pronotum with three equal shards on a bar; at sprite scale it
read as a party hat. The crest is now asymmetric, leans further back per stage
and is rooted on the pronotum behind the head, and its colour is a pale tint of
the **body**, not `accent2` — `accent2` is tan in Stone palettes and turned into
a brown blotch on a teal shell.

**Rejected pass 4 — the paper wing.** The first drake wings reused `birdWing`,
which is built for feathers: at this scale a five-primary fan over a quadruped
became a plain triangle that read as a sheet of paper laid over the back, and in
stage one the shoulder root sat above the back line so the wing floated. The
drake now has its own `drakeWing`: leathery membrane, a lit leading edge, an
elbow joint, a wrist, three spars with a claw on each and a scalloped web
between them, rooted inside the chest so the body overlaps the root. The pose
carries the stage: folded against the flank, half-open over the back, spread.

**Rejected pass 5 — floating crest and a stitched belly.** The dorsal crest was
drawn one pixel above the back line, so all ten drakes had floating triangles
above the spine, and the belly band alternated two colours per column and read
as stitching. The crest is rooted two pixels inside the back; the belly is a
solid two-row band with a dark line under it.

**The build knob.** D49 recorded Titanslate and Brinemaw 163 px apart — the same
skeleton with different ornaments — and said a per-species knob was the next
step. `Ctx.build` reads `BUILD_BY_NAME`: `1` is long and low (Brinemaw), `2` is
short and tall (Titanslate). The knob moves leg height, body depth, head height,
skull size, muzzle length, tusk height, tail length, shell size and fin height,
and adds a 3 px crouch or lift of the neck, so the two read as a hippo-ish water
boar and a stocky slate titan rather than two paint jobs. 163 px → **970 px**.
The rule is now in TESTING.md: a plan that hosts two same-stage species gets a
knob or a per-species variant, never an ornament.

**The tusk.** The 4 × 10 pale slab that passed as a tusk in v0.52 read as a
white flag on Titanslate once his skull grew. It is a tapered tusk now: three
pixels at the jaw, one at the tip, curving up and back with a lit edge, a shaded
side and a dark base ring.

**The chunk threshold.** The build crossed Vite's advisory 500 kB (507.99 kB) as
the art module grew. Rather than hide it, `chunkSizeWarningLimit` is set to
540 with the reason in the config: this is a warning, not a cap, the whole game
is one boot chunk by design, and the real fix if it needs to come down is to
load `creatureArt.ts` dynamically at the first screen that needs a sprite. That
is written down in TODO.md and KNOWN_ISSUES 21 so it is a decision, not an
accident.


## D49 — A beast with two masses, a wing with a joint, and shadows for swimmers

D47 and D48 gave the starter lines their own skeletons; the shared plans still
drew most of the roster, and the first two a player meets after the title were
the boar plan (`quadBoar`, five species) and the bat plan (`avianBat`, three).
Both are now hand-built, still from the shared vocabulary (`ellipse`, `poly`,
`leg`-style limbs, `finish()`), and stay untouched in data: no type, stat,
evolution level, learnset, ACT set or balance number changed.

**Boar anatomy.** The old plan was one barrel with a mane laid over the top and
a head parked on the torso. The new one draws the body as three overlapping
masses — haunch, barrel, chest — with a seam where the haunch meets the barrel
and the back rising to the withers, because "heavy animal" is a silhouette of
two humps, not a bigger ellipse. The neck is short and thick and the head is
carried **low**, level with the shoulder; the first pass had a tall neck with the
head on top and read as a llama, which is why the head now overlaps the chest.

**Ornaments must change the outline.** After the first pass, Titanslate and
Brinemaw — both stage-three boars in different lines — were **64 px** apart in
silhouette: recolours, which the art direction forbids. Type now drives
silhouette, not paint: a dorsal fin and spine shards for Tide/Frost, a bristle
ridge for Volt/Gale, a domed shell and brow horn for Stone. That took the pair to
**163 px**. It is still the weakest number in the family and is recorded as
KNOWN_ISSUES 19; a per-species build knob is the next step if more species land
here.

**Wings need a joint and a membrane.** The old bat wing was two flat polygons
beside a ball with no shoulder. The first attempt at feathers drew each primary
as its own 2 px beam and the result read as scratches on the flank; the second
drew a membrane from shoulder to wrist to the primary tips and put the feather
separations *inside* it, with a lit leading edge and a covert band. That is the
version in the game. The wrist position is the stage difference: folded along the
flank for the chick, half-open above the back for the fledgling, wide for the
raptor.

**Three named blemishes from v0.51.0.** (1) The shared `eye()` draws a white
sclera block that reads as a badge on a small skull; the deer and both new
families now use `beastEye()` — a dark eye with a catchlight and a brow. (2) The
fawn's antler buds were two 3 px bumps; they are a forked pair of pale tines now.
(3) Tidalisk's crest was a row of separate spikes that read as coral; it is one
sail with spine ribs rooted on the back.

**Grounding rule.** A legless creature must cast a contact shadow. The fish
family gets a three-row soft shadow at the ground line, drawn after `finish()`
(so the ink contour does not harden it) and only into empty pixels (so it never
paints over a fin). Any future water or flying creature should reuse this rather
than growing stick legs.

**Dispatch.** Both families key on `Ctx.evoStage`, never `detail` (see D47).
Silhouette distances are above the 300 px guard for every stage pair tested:
Puddlet → Brinemaw 1,547; Chirpet → Skatide 1,166; Skatide → Galecrest 1,406.

## D48 — Deer and fish, not body plans with antlers or spikes

After D47 the trio was lopsided: Emberling was a bespoke wolf while Finlet and
Spriglet still came off the shared `serpent` and `quad` plans. Both now have
their own draw functions (`stagFamily`, `fishFamily`) that still build from the
shared vocabulary — `leg`-style limbs, `ellipse`, `poly`, and the same `finish()`
cel pass — so the guide keeps one shading language while the animals stop being
one shape with different stickers on it. `arch` was deliberately **not**
changed this time: the ACT set belongs to the plan, and the brief was a
redesign, not a rebalance.

**What was wrong with the old renders.** The stag plan put a horse's head on a
neck as wide as itself; ears, antlers and mane all came out of the same cluster,
so the crown read as a hat and the head as a ball. The fish plan drew a coil
under a snout, which at 96 px is a spiky ball with a face: no pectoral, no
caudal, nothing that says "this swims".

**Rejected passes (both families).**
1. *Antlers as 2 px rects* (the inherited style): the `finish()` outline marks any
   pixel with an empty neighbour as ink, so a 2 px beam turns entirely black and
   the crown reads as wire. Fixed by drawing beams 4 px wide in the bone tone
   (the belly colour), which leaves a lit core and an ink contour.
2. *Antlers rooted above the skull* — they visibly floated. The beam now starts
   inside the cranium. They also hit the frame's top edge on stages 2 and 3
   (clipped sprite = bug), so beam length is `5 + tines` rather than `6 + 2·tines`
   and the roots moved in.
3. *A pale shoulder plane* on the stag read as a stain on the flank. Replaced
   with a dark shadow under the blade plus two body-coloured pixels to break it up.
4. *The white belly patch* on all three deer read as a bib; the belly is now
   `mix(belly, body, 0.35–0.4)`, which is a pale underbody instead of paper.
5. *Fish fins in `p.accent` (the type's light accent)* looked like separate
   sheets of pale plastic, and the Frost accent made Tidalisk's fins mint green on
   a blue body. Every membrane is now `p.accent2` — the body's own key — with a
   light rib line, so the fins belong to the animal.
6. *One wide polygon per fish* left no waist, so the caudal fin was a stub glued
   to a slab. Each stage now narrows to a caudal peduncle at about a third of the
   body height, and the forked tail hangs off that.
7. *Floating frost shards* above Shoalfin's brow read as debris. They are now
   rooted on the crown.
8. *A light jaw wedge* on Tidalisk read as a white bib; it is a dark jaw with a
   1 px body-coloured lip.

**Stage dispatch.** Both families key on `Ctx.evoStage` (0/1/2), never `detail`,
which clamps at 2 (see D47). The smoke suite's 300 px silhouette guard is the
regression test: every consecutive pair is well above it, so no stage is drawing
another stage's art.

**Known flaw, recorded rather than hidden.** Fish have no legs, so they hover.
In battle the bubbles under them sell it; in the title card's starter row it
reads as a floating sprite (KNOWN_ISSUES 18). The fix is a shared hover shadow
for water creatures, not a per-line hack.

## D47 — One bespoke skeleton for the Emberling line

`Emberling`, `Cinderpup` and `Pyrewolf` were drawn by the shared `biped` plan,
which is built for people: a rounded body, a small head, two arms. With ears and a
snout it read as a doll, and its ACT options announced **Bow** and **Joke**. The
line is now drawn by `emberWolf()` on its own wolf skeleton — head forward of the
shoulders, wedge muzzle, four legs, brush tail — and is `arch: 'quad'` in
`creatures.ts` so the ACT words match the animal. Stats, types and evolution
levels were not touched: this is a redesign, not a rebalance.

The alternative was to add a `wolf` body plan to `DRAW`. It was rejected because
the plan map exists to keep silhouettes distinct across 83 lines; adding one plan
per animal family would turn it into 83 plans with no shared shading vocabulary.
A per-line function that still uses `leg`, `ellipse`, `poly` and `finish` keeps
the cel-shading, rim light and outline identical to the rest of the guide.

**Dispatch on `evoStage`, not `detail`.** `Ctx.detail` is `min(2, stage)`, so it
cannot tell stage 2 from stage 3. The first cut used it and Cinderpup and
Pyrewolf came out as the same sprite (0 px silhouette difference); `evoStage` is
the 0-based index (`stage - 1`) and is the right key for anything that needs to
count evolution steps.

**Two rejected tail shapes.** A chain of overlapping ellipses (a "bushy" tail)
read as a bone with a spark on it; a bigger version at the rump read as a fist.
The crescent polygon with notches on its outer edge, a lit upper edge and the
flame overlapping the tip, is the one that reads as fur at 96 px. The same
lesson applies to any future animal tail: at this scale a tail is a silhouette
first and a volume second.

**Frame counter.** The idle used `bob`, which is a repeating 8-frame sine, so
every part of a sprite moved together. `Ctx.frame` is now available and this
family uses it for tail sway (opposite phase to the bob), a two-frame ear flick
and a flame that lifts a pixel on even frames.

## D46 — Compress the ground, not the buildings

A three-quarter camera only reads as depth if the ground plane is foreshortened while upright
things stay upright. Scaling the whole map layer vertically shortened houses and trees along with
the ground, which made the world look like a flattened sticker. The map layer now receives a 0.72
depth scale and a 0.49 px-per-pixel-up shear, while tall scenery is pre-stretched about its tile
base and character sprites are counter-scaled with `--sprite-height`. The ground recedes; the
architecture keeps its authored proportions.

The tradeoff is more canvas work in the per-row strips (each tile is drawn inside a save/restore
with a 1/0.72 scale) and strips that must be tall enough for the tallest pitch. Both are one-off
bake costs: the strips are cached per zone and never redrawn per frame.

Elevation stays cosmetic. `terrainHeight` reads the neighbouring zone across a world seam and all
outdoor fields are solved together, so a border cell cannot be level on one side and a cliff on the
other. Adjacent zones deliberately keep their own relief — a path meeting a tree bank is a real
step — and only shared cells (Slagmoor and its road overlap by two rows) are forced to one height.
Characters get their height from a separate `.lift` wrapper with a 200 ms spring, so a terrace
change is a climb rather than a pop while tile movement keeps its linear cadence.

## D45 — Lift the story curve to the cap instead of adding a second campaign

The authored trainer teams were tuned for a campaign that ended around Lv. 27. The battle system,
move tables and post-credits long road all supported Lv. 100, so most of that range was unreachable
during the story. Adding a second region or a battle facility would be a different product; the
authored route already has enough trainers and wild slots if their levels are lifted.

`src/game/campaign.ts` now applies one target peak per story area at zone construction: Millrace
Lv. 10, then 16, 24, 32, 40, 48, 56, 64, 72 and 80, ending at Vesper Keep Lv. 100. Every trainer team
in a zone scales by the same factor, so the authored gaps between route aces and Wardens survive;
static keepers scale too but are clamped to the target, so an optional keeper cannot make the local
wild band disagree with the Warden. Juno is built outside a zone table and is Lv. 10. Rematches stay
at +3 levels but are capped at 100.

Wild levels are deliberately not authored again. `levels.ts` already derives the local band at
boss−2…boss−5 from the strongest trainer, so lifting the trainer peak moves the wilds with it and
keeps the relationship the game already promised. The authored encounter min/max still chooses which
species is rare within the band.

XP was re-curved rather than multiplied by a flat amount. `xpNeeded = 18 + 44L + 0.12L²` is gentler
at the top than the old quadratic, and `xpGain` gets a `1 + enemy.level/22` depth term so late
battles are worth more without making the first route grant several levels per fight. The whole
party now shares a finished battle: active full, reserves 75%, including fainted reserves. That last
part is a deliberate fix for the observed failure mode where one strong partner carried the run and
the rest of the team stayed twenty levels behind.

The bot is the measurement, not a guarantee of human pacing. Its normal route reaches Carver at
16/17/17, Coyle at 45/47/46/50, the Warden towns at 52–57 through 84/83/82/89, and the Provost at
100/100/100/100. A human with different swapping and item habits may finish a few levels lower; that
is acceptable as long as the story no longer stops at 27 and the cap remains the end of the road.

## D44 — A trainer's class should be visible before the first turn

The battle engine already classifies every trainer as `warden`, `pilgrim` or `ace`, and the opening
log line names the class, but the screen itself treated all 36 trainers as one blue trainer arena.
The class is now carried into presentation: a persistent class tag sits above the foe name, and a
first-meeting card presents the class, authored title and the existing frame line. The field art
stays untouched: class identity belongs in the HUD and the entrance beat, not in extra scenery that
competes with the creatures or needs a new draw-order pass.

The card is skipped when `rematchTier` is set. That is deliberate: the first meeting is the moment
worth staging, while a rematch is about the fight and the ladder, not a repeated ceremony. The tag
remains for every trainer battle so the class never disappears. Everything is static CSS except the
240 ms card entrance, and the existing reduced-motion frame disables even that animation. No battle
data, turn order, dialogue or balance was changed.

## D43 — Calibrate the town to the street before reaching for a 3D renderer

The fixed south-east camera is a deliberate constraint: screen-up remains north, collision and
movement stay on the rectangular 64 px grid, and the board is baked because it never rotates. The
last two house passes treated the facade as a drawing problem, though. At 112 px of wall under a 58
px roof the building was almost four person-heights tall, and the roof was painted after the front
gable, so the dark roof plane buried the face that should have carried the silhouette.

The town is now calibrated against the street instead. The wall is **84 px**, the roof rise **42 px**,
and the ridge sits **126 px** above the ground (about 2.9 person-heights). The footprint, door tile,
warp and collision are untouched. The roof is drawn first, then the southern gable, so the timbered
triangle reads as the front of the building; the roof tone is lifted one value so it does not become
a black lid. Entrance lintels and stone thresholds give the door an architectural edge. Paths get
directional wheel ruts and occasional stones, and ground colour now comes from a low-frequency
world-space wash with one fixed facet diagonal instead of per-tile dice. That removes the
checkerboard without changing the logical map.

A real 3D renderer, a pre-rendered 3D plate and a rotating isometric camera were all considered and
rejected for this step. The camera is fixed, so baking is the correct runtime architecture; the
remaining problem is projection consistency (square tile tops under upright walls, and a close
camera making broad footprints dominate), not the bake itself. The next art decision is a one-block
projection spike with a foreshortened ground plane and one shared camera pitch, measured before
anything is migrated. A house ridge can still leave the frame near a map's north edge, and the
broad town footprints still fill a street; those are framing/composition issues to fix in that
spike, not reasons to replace the renderer.

## D42 — Idle creatures subscribe only while visible

The eight-frame creature idle is one shared 140 ms clock, not a timer per sprite. That kept the
clocks in sync but still woke every mounted sprite, including all 151 field-guide cards outside the
scroll viewport; each wake re-rendered a new data-URL image and triggered another decode. The fix is
a visibility gate rather than a global change to the art pipeline. One shared
`IntersectionObserver` reports whether a sprite is actually in the viewport; off-screen sprites
subscribe to a static zero snapshot, and only visible sprites join the idle clock. The clock still
stops when the last visible sprite unmounts.

A per-species, eight-frame sprite sheet was considered and rejected. It would let CSS animate every
sprite without React, but generating 8 frames for all 151 guide entries on first open is a larger
burst than the current lazy per-frame cache. The measured guide after the gate had zero long tasks
and the same frame pacing as a stopped clock, so the remaining cost is the menu shell (151 cards,
scaled panel, scrollbar), not the animation. `content-visibility: auto` on guide and box cards lets
the browser skip their layout/paint while they are outside the scroll viewport as a complementary
measure. This keeps the clock's behaviour on screen unchanged and avoids warming artwork nobody has
scrolled to yet.

## D41 — Town houses are gable-fronted masses, not roof tiles

The town houses were using the same visual height as a person and a footprint-sized flat roof, so
their walls read as a thin band under an oversized lid. Raising the collision height would change
how the map feels and could hide actors or doors; the fix belongs entirely in the renderer. Every
`H`/`D` footprint is now drawn as one building: a 112 px wall with two storeys of openings, and a
pitched roof whose ridge runs front-to-back. The south end is a gable, which is the face the fixed
south-east camera sees; the east wall is a separate darker plane. The roof is split into two shaded
slopes with courses, a ridge cap, eave boards and bargeboards, and the gable gets timber framing and
an attic vent.

The building is still painted one 64 px depth slice at a time into the existing per-row tall strips,
so actor occlusion keeps working. Only the west-most tile of each building row draws the slice; the
footprint bounds are read from the `H`/`D` tiles themselves. That keeps the map, door tiles, warps and
collision untouched. `TALL_TOP` grew to 184 px and `TALL_PAD` to 72 px to hold the taller gable and
its shear. The resulting houses are deliberately taller than the old 86 px block; when a house sits
near the top map edge its ridge can leave the camera frame, which is a framing limitation rather than
a collision or scale change.

## D40 — The overworld is a 2.5D stage set, not a second engine

The overworld needed readable height, a consistent camera and real prop/actor depth without changing
the tile collision or the four-direction controls. A rotating isometric camera would make screen-up
stop meaning north and turn every route into a control-remapping project; a true 3D renderer would be
a new engine. Instead the existing 64 px board is sheared toward a fixed south-east view (`KX = 0.34`)
and lifted through a cosmetic, smoothed elevation field. Paths, water, bridges and buildings stay at
grade; open ground gets three 11 px terraces; south/east faces are faceted and shaded. Every position
function still reads the same logical tile coordinates, so collision, warps, input and camera bounds
are unchanged.

Tall scenery is split into one transparent strip per map row, sorted with actors by row. That gives
occlusion (a character behind a tree is covered) without a 3D scene graph. Border trees stay in the
ground bake because collision keeps the player off their tile and their canopy cannot reach the next
column; this avoids twenty full-width strips per zone for scenery that never needs live sorting.
Buildings are one roof plane over one front facade rather than per-row full blocks, which removes the
wall-over-roof artifact. People are drawn at 68% of the old size and buildings raised to 86 px so a
door, a tree and a person share a plausible scale. The elevation field is explicitly visual: hills do
not block, slow or redirect movement, and smoke asserts that it never rewrites a zone map.

## D39 — The post-game long road follows the party, not a new region

Before v0.42.0 the campaign ended around Lv. 27 while the battle system supports Lv. 100. Adding a
battle tower or a second region would be a different product and contradict the two-chapter scope.
Instead, after the credits, wild encounters generate from the party's median level, preserving the
authored rarity offset (a rare route spawn stays one level above a common one), with a small wobble
and a hard cap at 100. The story now has its own trainer peak curve to the cap (D45); this
post-credits rule remains separate from the story's boss-relative wild bands.

**Revision (v0.43.1).** The original v0.36.0 rule used the strongest party member. That pinned every
post-credits encounter to Lv. 99–100 as soon as one partner reached the cap, so a newly caught
creature could not be trained without boxing the carry. The anchor is now the median of the party's
levels: one high-level carry does not drag the road up, while a solo or fully capped party still
anchors at 100. A browser loop then showed that a flat band still made every early-route catch read
as a cap fight, so early routes now ease down by up to six levels once the party is above Lv. 20;
Thornhollow keeps the full anchor, preserving Lv. 100 encounters. The easing is capped by party
level, so the mixed training band still stays near its own level. The authored rarity offset,
wobble, cap, story bands, journal aims and rematch rules are unchanged.

This is a wild rule, not a trainer rule: rematch ladders keep their authored +3 levels and +35% purse,
so earlier promises about the ladder still hold; rematch levels now clamp at 100. The journal exposes the new rule and two aims (reach
Lv. 100, win ten post-credits wild battles) rather than hiding the change in a tooltip. The exhaustive
species bot runs with the long-road rule enabled and checks the route-scaled levels as part of the
same sweep; the long-road rule also has its own smoke and integration checks.

## D38 — Authored 96-pixel sprites on faceted low-poly sets

Creature art is authored on a 64-unit drawing grid but rendered through a 1.5× primitive scale into
96×96. This keeps all existing anatomy code and readable proportions while giving curves, eyes and
contours real extra pixels; a 64→96 bitmap resize would just make thicker pixels. The idle is eight
frames (breathing plus a blink) on one shared clock, so dozens of sprites animate in sync without
one timer each. CSS bob is removed from creatures so the motion comes from the art.

Outdoor overworld maps and battle arenas are now faceted low-poly scenes. The overworld bake is
deliberately still on the 64-pixel tile grid so collision, camera and NPC coordinates do not change:
terrain, trees, water, fences and building blocks are drawn as flat-shaded polygons, and people and
props remain 2D pixel sprites on top. Interiors keep the hand-detailed pixel tile art because a
low-poly room loses more than it gains. Battle sets use the same faceted language at 1280×720.

## D37 — Evolution is a change of anatomy, not a scale multiplier

An evolution should be readable as a new creature before the name appears. The silhouette generator
now has two evolution layers: back anatomy (wings, capes, leaf mantles, tails, fins, hoods, canopies)
is drawn before the body, and front anatomy (horns, crowns, shields, claws, scythes, cores) after it.
The layers key off `evoStage = species.stage - 1`, so the first form is never decorated as if it had
already evolved, and single-stage species remain untouched.

Final forms also get a crown of light behind the body. It is deliberately common across families: the
body plan and secondary trait still carry identity, while the crown gives every third stage a final
silhouette that cannot be confused with its second form. The smoke suite enforces a minimum 300-pixel
silhouette difference on every `evoInto` edge, which is stricter than checking that stages merely have
different labels.

## D36 — Silhouette families before bespoke sprites

One generated body per archetype made every Verdant blob a palette swap: Creepcap and Sunbloom
shared a cap, antennae and face. Drawing 155 unrelated sprites would solve that by hand, but it
would also make evolutions visually unrelated and turn every balance addition into an art task.

Instead each of the six body plans has several complete silhouette families (blob 9, quadruped 6,
biped 6, serpent 5, avian 6, insect 6). A species maps to a family by name or by a stable line/id
hash, and every evolution in a line maps to the same family. Flavour-specific families are pinned:
Creepcap is a mushroom, Sunbloom a flower, Krakenet a kraken, Crabble a crab.

A second trait is derived from the **first species in the line**, not the current species, so an
evolution does not suddenly grow a halo, lose its lantern or swap a hat. The three kite lines are
explicitly pinned because their first ids happened to produce the same trait. This keeps the
repository asset-free and code-reviewable while making neighbouring routes read differently.

## D35 — Battle arenas are layered SVG, not a wall of animated DOM

The battle screen needed to stop reading as a single gradient, but it cannot spend the game's frame
budget doing it. The arena is therefore one decorative, `aria-hidden` SVG landscape plus two static
mist bands and the existing static weather texture. The scene derives its sky from the zone palette
and its accent from the foe's first type; biome silhouettes come from the zone: forest treelines,
Slagmoor standing stones, Foundry stacks with lit windows, town roofs, interior pillars. The battle
HUD, sprites and console stay outside the arena layer and keep their opaque cards.

Motion is deliberately narrow: three cloud paths, three firefly groups and the combatant idle bobs.
The first draft used sixteen DOM firefly spans and two animated mist layers; it measured 24 FPS
against a 52 FPS static baseline, and pausing those layers restored the frame rate. Sixteen SVG
circles grouped into three transforms recover the atmosphere without repainting sixteen layers.
Clouds initially used `transform-box: fill-box`; that measured 38.2 FPS, while `transform-box: view-box`
with a zero origin measured 60.2 FPS. The static weather texture from D23 remains — it is
readable, cheap, and now sits under an arena that supplies the motion.

The location label is part of the decorative arena, not a second HUD. Long foe names get a smaller
name style rather than an ellipsis-first layout, because the level and species identity matter more
than a fixed display size. Trainer, town, hall and reduced-motion variants still need a visual pass.

## D34 — A visible door should open, and the entrance should not spawn on the exit

Slagmoor's third house had a door tile purely as scenery. Deleting the door would hide the
inconsistency, but a town row where two houses open and one does not is exactly the sort of dead
interaction the release bar forbids. The third house is now Tamsin's House: a cook, a hearth, a
shelf jar and a line about the yard closing, using the same interior palette and warp rules as
Brann's House and the Quarry Office.

The entry warp lands on `(6,6)`, one tile inside the doorway, not on the exit tile. If the player
spawns directly on the warp, pressing toward the wall cannot trigger it and the room's first moment
is figuring out that the exit is behind them. Spawning inside makes `down` a normal step onto the
door, which fires the existing warp; the return target is `(22,5)`, just below the front door.

## D33 — Mercy gets its own quiet theme, not a victory fanfare

A calmed fight is not a won fight: the foe is still present, the player still has to choose Spare,
and the scene should feel like the room has lowered its voice. The `mercy` theme is therefore
slower (640 ms), lower (root 196) and quieter than the 165 ms battle loop, using an open-fifth
arpeggio rather than the battle theme's chromatic run. The switch is driven by `calm > 0` on a wild
battle in the one existing soundtrack effect; trainer battles never enter it, and a new unpacified
encounter starts back on `battle`.

The cues live in the same WebAudio kit as hits and heals and obey the effects preference. Soothe is
a soft two-note answer; a successful Spare rises but stays on a triangle wave; an early Spare falls
rather than buzzing, because it is a declined invitation rather than a failure buzzer. The cue is
fired by the UI action, not by the engine, so a disabled trainer-battle button cannot make a Mercy
sound.

## D32 — The route ledger is generated, collapsed, and labelled for machines

The post-game aim is `Beat every trainer on the road`, but a player cannot reasonably search five
routes from memory for 36 names. The ledger is generated from the same authored `ZONES` roster as
the Warden count, so a new trainer automatically appears with its zone and class rather than needing
a second hand-maintained list. It is a native `<details>` disclosure and opens collapsed: the
summary already carries progress, and the 36-row body should not push the journal's main aims below
the fold before the player asks for it.

Each entry's visual mark stays decorative, and the row itself has an accessible label with the
class, zone, beaten state and rematch tier. This is more useful than making the checkmark an
unlabelled glyph: a screen reader should hear `Mira, ace, Millrace Path, beaten, rematch tier 3`
without having to infer it from punctuation. The ledger is shown only after `sigilKeep`, because
before then it would spoil the later roster and Warden names.

## D31 — Post-game progress is a chapter, and counts come from authored data

The journal already treats chapters as data, so the post-game is a fifth chapter rather than a
separate screen. It appears only after every earlier aim closes, which makes it a reward for the
campaign instead of a second checklist competing with the main story. Its four aims are the loop the
game already supports: rematch, climb a ladder, beat the roster, finish the guide. No new currency or
separate post-game map is invented for them.

Trainer counts now use the actual `ZONES` trainer roster and `trainerClassOf`; counting every
`beat_` flag was convenient but wrong, because it counted route Aces as Wardens and made a
`WARDENS` label lie. The stage-two aim was renamed `Win five trainer battles` rather than pretending
the flags know which route they came from.

Field-guide progress uses `guideCaughtCount()` (the 151 ordinary species), not raw `caught.length`.
Legendaries are recorded for the collection but are not field-guide entries, so a player who catches
all four should not see `155/151` or finish the guide early. The same split applies to the journal
header and the sidebar.

## D30 — Status cues are redundant, and their glyphs live with the status data

Status chips keep their written label and gain a shape: `▲` burn, `◆` poison, `☾` sleep, `ϟ`
paralysis and `❄` frostbite. The glyph lives in `STATUS_INFO` beside the colour and blurb, so adding
a status without a shape is visible in the same table and the smoke suite can assert every entry has
one. This is deliberately redundant with colour, which is a mood cue rather than the only way to read
a battle.

Move buttons carry their 1–4 keyboard shortcut as a visible badge. The number is decorative for
screen readers (`aria-hidden`); the button's accessible name remains the move and its PP, so the
shortcut does not become confusing duplicate content.

## D29 — Trainer class is derived from authored data, not a second roster field

The 36 trainers already carry titles, sigils and names that say what they are: every sigil holder is
Warden business, the Provost is the Ashguild's Warden, the four Pilgrims say so in their title, and
the route roster is the ace class. `trainerClassOf` reads those existing fields instead of adding a
hand-maintained `class` property that could drift from the title. The three class frames are distinct
authored lines prepended only to a first battle; rematches skip the ceremony because the player has
already heard it and wants the fight.

Foe labels are part of the same fix. A trainer's creature is `Coyle's Slagmaw`, not a wild encounter,
and the label is refreshed when the next creature is sent out so the HUD, faint line and log cannot
name a creature that is no longer on the field.

## D28 — Moves belong to the creature, and a skipped move stays skipped

A moveset is now persisted on each creature as four move IDs plus PP. The old derivation from
species and level was convenient, but it made any forget/replace prompt dishonest: there was no
stable set to keep. New creatures still start from the first four level moves, and older saves are
normalised once on load into that same set.

When a fifth move is crossed, it goes into `pendingMoves` and the player chooses a slot or explicitly
leaves it unlearned. The dialog uses the existing choice machinery rather than a second battle UI,
and `pendingMoves` is saved so closing the tab cannot throw the choice away. A skipped move is
removed from the queue and is not re-offered on later level-ups; it is also not re-offered after
evolution just because the evolved species lists it, because the old body could already have learned
it. Evolution only offers moves unique to the new body. This preserves the player's build and avoids
nagging.

The final battle is a special case: the credits screen owns the screen until it is closed, so a move
choice earned there waits for `closeCredits()` instead of rendering underneath the ending.

## D26 — Mercy spends turns, not a separate pacifist save

The battle system is still Pokémon-shaped, so Mercy had to live inside its turn economy. Soothe is a
non-damaging action that raises a visible calm counter; a wary wild Undermon still takes its turn,
and at three calm it lowers its guard. Spare is then a second action, not a free escape. This makes
the peaceful route a deliberate slower choice rather than a button that skips encounters.

Spare does not award XP or a capture, because those are the rewards for the other two routes. It
pays a small first-observation survey note per species and records `mercySpared`, so pacifism has an
economy without becoming a repeatable grind. Trainers never build calm: their team is recalled, not
wild, and the panel says so. The first wild battle teaches the verb once per run.

## D27 — Detail is generated, not imported

The v0.19 art pass stayed inside the existing procedural pipeline: species markings and stage-one
features in `creatureArt`, deterministic skin/hat variation for townsfolk, timber/stone facade and
roof detail in `tileArt`, and a separate non-colliding `decor` list with a small prop generator.
Nothing depends on an external sprite sheet, so the repository remains asset-light and every change
is reviewable as code. Street props deliberately do not enter collision: a barrel beside a door must
not close the route, and scenery is not worth a reachability regression.

## D25 — Keys belong to the machine, and a conflict is refused

Movement, confirm, cancel, menu and run were fixed in `App.useKeyboard`, the Help copy and the
README. They are now eight remappable actions. The bindings live in `wildsign-prefs-v1` beside the
display and audio settings rather than in a save: keyboard layout belongs to the person at the
machine, and Settings has to work on the title screen before a run exists.

Bindings are stored as `KeyboardEvent.code` values, so WASD stays physical on a non-QWERTY layout and
ShiftLeft/ShiftRight are one visible "Shift" binding. The original aliases remain the defaults:
arrows + WASD, Space + Enter, Esc + X + Backspace, M + I, and both Shifts. Capturing a replacement
sets that action to the one key pressed. If another action already owns the key, the capture is
refused and names the owner; keys are never silently stolen or swapped. Digits 1–9 are reserved for
the fixed dialog and battle choices, because binding one would make a press ambiguous. Reset restores
every alias. Stored bindings are normalised on load, dropping duplicates and reserved digits from
hand-edited preference files so one press can never trigger two actions.

Two integration details preserve old behaviour. Cancel still opens the journal from the world, which
is how Escape worked before the menu key was separable. While Settings is listening for a key, a
module-level lock makes the global input handler ignore that same keydown; otherwise binding W could
also walk and binding M could also close the menu. Help and the opening hint read the current
bindings rather than hardcoded key names.

## D16 — The keepers are story catches, not legendary dice rolls

At `catchRate: 3` a keeper at one HP with a Field Orb was a 1.2% throw, clamped to the 2%
floor. The fusion is the end of the game, and the game asked for roughly thirty-five orbs to
see it. Keepers are now 60/255 (≈16% per Field Orb at half health, ≈47% with the tuned
device), and Rook hands over one Warden Seal — an item that existed in the table and was
never obtainable — so a player who has done the work is not stopped by a coin flip.

## D17 — The playthrough bot is part of the test suite, not a demo

`npm run play` runs the real store in node: real `move()`, real warps, real gates, real battle
resolution, real catch maths. `Math.random` is seeded and the battle queue is flushed off the
event loop, but nothing is mocked. It found six shipping defects on its first runs (catch rate,
unsold devices, the journal's hardcoded sigil count, a dead `playtimeSec`, an unreachable
ending, an unobtainable item). It is the only check that proves the game can be finished.

## D18 — The chapter ends with a choice, not a boss

Cassiel does not fight. He offers ₽5,000 for the Wildsign and means it; selling removes the
creature and pays, keeping it earns three Warden Seals. Both set `endingChapterOne`, both open
the north road, and neither is "wrong". A game about whether a creature is a creature should
not answer that question with a damage roll.

Significant technical and design calls, with the reasoning. Later entries supersede earlier
ones where they conflict.

## D1 — Original game, not a reskin of a commercial ROM
Considered and rejected: recompiling a GBA title and reskinning it. It cannot ship legally and
inherits upstream constraints. Instead the whole engine is original: 16px tiles at 4x,
generated pixel art, no borrowed assets.

## D2 — Generated art, no binary assets
All tiles and creatures are drawn procedurally in `pixel.ts` / `tileArt.ts` / `creatureArt.ts`
into data URLs and cached. Consequences: no licensing questions, tiny repository, and adding a
tile is code rather than an asset pipeline. Cost: art changes are code review, not painting.

## D3 — Animation by pre-baked strips, not React state
Animated tiles are rendered once as a 3-frame horizontal strip and played with CSS
`background-position` + `steps(1)`. A 60x20 map never re-renders per frame for animation.

## D4 — The world is one grid (supersedes the original per-zone camera)
Outdoor zones declare `world: {x, y}` offsets into a shared tile grid. A step that leaves a
zone continues into whichever zone owns the next tile (`stepIntoWorld`), so there is no
teleport and no wipe at outdoor seams. The camera settles against the band of zones that fills
the view on both axes — clamping to a single zone's rectangle is what produced a 20-tile snap
at a boundary. Interiors keep the old fade.

## D5 — Ledges hop over, they are never stood on
A ledge tile refuses entry from every direction except down, and the move lands the player on
the tile beyond it. That makes the one-way rule structural rather than a special case for
walking up.

## D6 — Journal aims are data, chapters are the extension point
`journal.ts` holds chapters of goals; each goal names a flag or a counter plus a threshold.
`journalState(ctx)` shows the first unfinished chapter. Adding stage three is a data edit; no
UI change. This was a deliberate prerequisite for the eight-sigil arc.

## D7 — Battle sounds are engine events, not text matches
`BattleState.events` receives `levelUp | faint | heal | capture` at the moment the effect is
applied; the view plays the ones it has not played yet. Rewording a log line cannot break it,
and repeats cannot double-fire.

## D8 — Stage gating lives on the zone, not in a script
`Zone.requires = {flag, lines}` is checked in `stepIntoWorld`. The moor road needs
`sigilHollow`. This keeps the gate next to the map it guards instead of buried in a dialog
tree, and it applies however the player approaches.

## D9 — Keepers are static encounters, not roamers
Roamers despawn after 16 player steps; a legendary must not. Keepers are map objects with
`species`/`level`, rendered as creature sprites, cleared when caught, repeatable until then.

## D10 — Story voice
Rook is warm, practical and tired; the Wardens speak in institutional certainty; the Ashguild
is present mostly as absence (a shut road, a fenced foundry). No chosen-one framing.

## D11 — Balance defaults (open to change)
Starters at level 5, rival at 7, first route 3-6, moor 7-15, keepers 14/13/16. The intent is
that a player who fights the four optional trainers arrives at the Keepers around level 12-13.

## D12 — A dev-only handle for automated playtests
`window.game` and `debugGrant()` exist only when `import.meta.env.DEV` is true, so production
builds carry neither. It lets an automated session set up state (grant keepers, jump zones)
without hand-editing save JSON, which is what made the fusion verifiable.

## D13 — Settings belong to the save, not the browser
Text speed and reduced motion are stored in the save file rather than in `localStorage`,
except for sound, which already had its own key. The trade-off: settings do not apply on the
title screen before a save is loaded. The benefit: a fresh save always starts from known
defaults, and `continueGame()` merges missing fields so older saves keep working.

## D14 — Fractional display scale beats whole-number scale
Pixel art usually wants integer scaling, but at 1366×768 an integer scale is 1.0 and does not
fit (the frame is 1320×770 with margins), so the old code fell to 0.5 and shrank the game to a
postage stamp. Snapping to sixteenths with nearest-neighbour rendering keeps pixels sharp
enough while filling the window, which matters far more on a laptop.

## D15 — Per-warp requirements, not per-zone gates
`Zone.requires` blocks a whole seam; that was right for the moor road but wrong for the Ashgate,
where the gate is one tile in a zone you can still walk around. `WarpDef.requires` lets a single
door argue with the player, so the rest of the zone keeps working and the refusal can be narrated
in the fiction (the bar lifting on its own) rather than as a locked door.

## D16 — Battle speed lives with the display preferences, not the save
Text speed is per-save because it is a reading preference for that run. Battle speed is a
machine-level patience setting: someone replaying the game on the same laptop should not have
to set it again. It sits in `wildsign-prefs-v1` with window scale and audio, and the battle
flush reads it each time a queue starts, so a change applies to the current battle.

## D17 — The guide shows every species from the first minute
A guide that only lists what you already caught cannot tell you what is left, which is the
only question a completionist has. All 151 slots are always drawn: unseen ones are a numbered
`???`, seen ones show their art, caught ones add habitat and evolution. Habitat text is derived
from `ZONES` encounter tables at module load instead of being written into the species data, so
moving a species to a new route updates the guide automatically and the two can never disagree.

## D18 — Named Poketales: Undermon, while the Wildsign stays a creature
The product is **Poketales: Undermon**; in-world the animals are Undermon. The Wildsign was the
old title and is also the legendary at the end of chapter one, so renaming it would rewrite the
story's central noun for no player benefit — it stays a creature name. Player-facing “creature”
became “Undermon”, but internal names (`Species`, `creature.ts`, `wildsign-save-v1`,
`wildsign-prefs-v1`) were deliberately left alone: changing the save key would strand every
existing run and every exported `.wsave`.

Note for release: “Poketales” is close to a well-known trademark. Nothing is published, so this
costs nothing today; if the game is ever released, get a name check first. The whole brand lives
in one logo block and the page title, so a swap is small.

## D19 — The northern towns are one screen each, gated by sigil warps
A town needs a shop, a mender, people and a Warden; it does not need a maze. Each northern town
is a single 30x20 screen with a four-tile high street, houses to either side, a landmark, and the
gate at the top of the road. The gate is a `WarpDef` on the border tile with `requires`, which
the movement code checks before walkability, so the road can end in a tree-that-is-a-gate and
refuse with in-fiction lines. This reuses three systems that already existed (warps with
requirements, town palettes, the trainer/sigil payload) instead of inventing a new travel layer.

Maps are generated from a base street plus rectangular patches. That guarantees 30-wide rows and
a continuous south-to-north road, which the smoke suite verifies by flood fill from the arrival
tile: no town can ship with an unreachable shop, mender or cache.

## D20 — The story closes on a credits screen, not another dialog

The Provost's defeat already prints `END OF CHAPTER TWO.` in the battle panel, but that panel is
dismissed with one button and the moment leaves no mark on the run. The credits screen is shown once,
after the battle is dismissed, and it is built from the save rather than a canned list: trainer name,
playtime, sigils, guide count, lead creature and whether the Wildsign was made. It is also the only
place the game addresses the player directly. `creditsSeen` is a save flag, so continuing an old run
never replays it. A journal entry to revisit it is still on the TODO.

## D21 — The box can release, but never the story pieces

Box management without release just moves the hoarding problem around. Release is per card with an
inline two-step confirmation, because deletion is the one irreversible action in the game. The store
refuses KEEPERS and any `legendary` species before touching the array, so a stale UI or a future
caller cannot strand the Cairn fusion. Sorting is a view, not a reorder of the saved box, and the
chosen order lives in machine prefs because it is a reading preference rather than a property of the
run.

## D23 — The tile field is baked, and the weather holds still

A 540-div tile field carrying a full-map `saturate/contrast` filter and a full-screen animated
weather layer measured 10–13 FPS idle in the software-rendered cloud browser. The static field is now
one zone-sized image (16px tiles upscaled 4× with pixelated sampling) with only animated water/flower
tiles as overlays; the filter is gone and the mood tint composites normally. Weather no longer
drifts: both background-position animation and an oversized transformed layer roughly halved the
frame rate. The particle texture still distinguishes rain, ash and motes, and the game is smooth.
If a later device budget allows, motion can return as a small canvas particle system rather than a
full-screen paint.

## D24 — Four saves: one live autosave, three manual snapshots

The single autosave was both the recovery copy and the only run. A write error, a new game or two
tabs could take it. The autosave now stays the live run, while Slots 1–3 are explicit snapshots
that autosave never touches; loading a snapshot mirrors it forward into the autosave without
rewriting the snapshot. New Game announces and guards autosave replacement, and writes the new run
at the creator finish so a closed tab does not lose the character. Storage moved from one
`wildsign-save-v1` key to `wildsign-save-v2:auto|1|2|3`; the old key is copied to the autosave on
first read. If a v2 autosave already exists and differs, the legacy copy goes into an empty manual
slot rather than being deleted. Export/import remain the off-machine path and load into the
autosave only.

## D25 — Desktop is Electron around the same renderer

The game was already a complete Vite/React application, and the build host has no Rust/Android
toolchain. Electron lets the shipped renderer run unchanged on Windows and Linux with a real window,
icon, F11 fullscreen and an independent save store. The renderer runs sandboxed with no Node API;
the shell serves `dist/` from a private `app://` scheme so localStorage has a stable secure origin
and `file://` path quirks cannot break saves. The app is packaged as an asar with no duplicate
`node_modules`. The tradeoff is download size (~115–147 MB), accepted for this testing release;
Tauri or a native wrapper can replace the shell later without touching the game.

## D22 — Weather is a rule with a face

The 1.5x multiplier existed in `calcDamage` before the battle screen acknowledged it, which made it
feel decorative. The HUD badge, opening line, arena overlay and move markers all read from the same
`WEATHER_BOOST` table as the damage formula, so the explanation cannot drift from the rule. Boosted
moves are marked only when they deal damage; status moves are unaffected. The multiplier applies to
both sides and is unchanged from the balance the playthrough was tuned against.

## D63 — Silhouettes are authored per species, not pinned per form

The duplicate audit found 89 same-archetype, same-stage pairs at or above 0.90 IoU because one
plan plus one form plus one stage draws one shape. Pins (a horn, a crest, a marking table) change
the outline by a few pixels and cannot separate eight species per plan. The fix is data:
`SHAPE_BY_NAME` carries `bulk`, `stance`, `neck`, `lean` and a `back` structure per species, and a
single pass applies it after whichever plan drew the animal — so a bespoke family line and the
shared plans are shaped by the same code and cannot drift apart. Species with no entry resolve to
`SHAPE_DEFAULT` and are untouched, which is also the control guarantee the art checks rely on.
Cost: a species list to maintain, and a shaping pass whose edge cases (truncated tails, one-eyed
skulls) had to be found in rendered output, not reasoned about.

## D64 — Seam repair instead of weaker silhouettes

Narrowing a torso can trim its edge back off a tail stem, a mantle or a held weapon, which leaves
a part floating beside the animal. Weakening the knobs until nothing can detach took the audit
from 6 pairs straight back to 18, so the shaping pass instead ends with `repairSeams`, which
flood-fills the grid and bridges any separated mass within four pixels of the body. That keeps the
silhouette strength and buys connectivity, and it is measurable: across all 155 species the count
of sprites with a detached mass is now identical to the unshaped baseline (zero).

## D65 — One eye language, per family expression

Every family keeps its own eye shape (round, slit, socket, lens, button, pinprick) but they share
one construction: a pale sclera, a dark pupil and a catchlight. The stag family's nine-pixel dark
block with one pale pixel broke that rule and read as a smear beside the wolf's eye; the shared
quadruped's far eye was hidden behind the far ear on late stages. Both are rebuilt on sclera,
pupil and catchlight, and the quadruped now draws its ears before its face.

## D66 — Authored forms bypass the hash modulus

`formFor` picked a form from `FORM_BY_NAME` and then returned `chosen % FORM_COUNT[arch]`, a wrap
that only ever mattered for the hashed fallback. Adding a seventh quadruped form therefore turned
`6 % 6` into `0` and quietly drew the base animal — the change looked implemented and changed
nothing on screen. Authored forms are now returned as written. Raising `FORM_COUNT.quad` to seven
was the obvious alternative and was rejected on measurement: the same modulus feeds the hash for
every species with no authored form, so it reshuffled about forty sprites and produced two new
0.95 twins. Lesson recorded because the failure mode is silent: an authored value that passes a
modulus looks like a working assignment until you look at the render.

## D67 — Limbs are articulated parts with a style, not rectangles with numbers

Every quadruped and biped in the game stood on the same column: `leg()` drew one rectangle, a dark
far side and a pale paw. That is why families read as one doll even after silhouettes, shapes and
faces were separated — the silhouette audit normalises overall outline and never answered the
anatomy question. The limb is now thigh → knee crease → narrower cannon → foot, with the knee
breaking forward or back, a hock step on digitigrade hind legs, and a foot drawn per style (cloven
hoof, hock-and-nails, flat paw, raptor toes, boot, or the original paw). Stance and leg length are
per form, so the boar stays the low heavy animal while the base, drake and frill forms stand taller.
Rejected: varying only width and height per species (that is the doll); reaching it through the
silhouette knobs (moves IoU, not anatomy); one uniform leg lengthening (flattens the family
contrast). Cost: proportions moved on five plans at once, so the animation geometry audit and the
1x battle captures are now part of the check for any limb edit, not just the contact sheets.

## D68 — A torso is a backline and a belly, not an ellipse

After the limb pass every creature still hung off `ellipse(body)` + `ellipse(belly)`. Those two calls are
the "shape with a face" criticism in code: whatever the palette, the family shared one construction. The
body is now sampled per column between an authored backline and an authored belly line (`torsoMass`, seven
presets), and serpents are stamped along an authored spine with a thickness list (`serpentTrunk`), so the
contour itself is the anatomy — a pooled slime with a crease, a ragged shroud, a bird's withers and breast.
Rejected: linear ramps (read as a tilted plane), flat-fraction bellies (a pale stripe / visor), drawing the
folded wing on the chest (a bib), two-pixel bird tarsi (wire legs), and tuning width and height knobs, which
is what the two previous passes did. Cost: every body change can detach a limb or a sprig, so the ink-mass
connectivity sweep is now part of any body or foot edit, alongside the audit. Next: the quadrupeds (50) and
generic bipeds (29) still use the ellipse stack.

## D69 — Standing creatures sample rows, and a plan difference must be structural

Quadrupeds are horizontal, so their body is a backline sampled per column. Bipeds are vertical: their
backline is the *back* and their breast is the front, and sampling columns cannot express a hunch — that is
why `torsoColumn` samples rows instead, with `hunch`, `upright` and `slouch` presets plus a `hipRatio`
taper. Insects get their own construction (`insectAbdomen` + `insectThorax`): chitin plates and a rimmed
hard thorax, because a mammal body with six legs is the exact failure the art notes keep naming.
Rejected: expressing the biped frames by reshaping the old trapezoid polys (that keeps the slab and only
moves its corners); giving every plan one preset and letting species differ by width (measured: a 1–2 px
aspect change does not move the audit at all, because masks are resampled to 24×24). The rule that came out
of the three collisions this pass: when two species share a plan, the difference must be **structural** —
a second frame, a different wing span and sweep, a narrower silhouette — never a shifted bulge. Cost: any
plan that narrows a contour must also pull its ornaments and hems inside it, or the connectivity sweep
finds a detached fragment. Next: motion with mass — breathing and follow-through per body plan.

## D70 — Poses are raster transforms with a label-exact seam repair, and motion is per plan

Four moods beyond idle (`walk`, `attack`, `hurt`, `faint`) and a motion preset per body plan, applied as a
warp of the finished sprite rather than by re-authoring every plan's geometry. The warp is a vertical
drop, a squash about the ground line, a lateral sway and a shear across x; it is applied **after**
`scaleAbout`, because the scale resamples and can drop a one-pixel join, and it is followed by a repair
that carries each drawn mass' label through the transform and bridges only the masses that were joined
before the pose. Rejected: (a) per-plan hand-posed fragment geometry — 25 plans × 5 moods, and every plan
would need its own limb poses for a walk; (b) gluing every mass within N pixels — it also welds the song
notes, spores and motes that were authored to float; (c) a whole-body squash for `hurt` — measured and
looked at: it reads as the creature shrinking to a smaller size, not as taking a hit, so squash is
reserved for the faint and a hit leans; (d) a two-pixel travelling breath for the heaviest frames — it
tears one-pixel stems across the plant lines and the crab's stalk eyes, so travel is capped at one pixel
and the extra mass becomes a chest heave (a shear of the whole silhouette); (e) deriving the breath phase
from `id % 8` — sibling species differ by multiples of eight and ended up posed identically, which the
frame-wide audit caught as 0.90+ collisions in *idle* frames; the phase now comes from a mixed hash.
Cost: the pose must be measured over every shipped frame, not one, so `art:motion` evaluates 6,200 frames
and takes ~16 s. Next: the serpent's coiled body — three stacked loops still read as a tower at 2×; the
plan is one continuous spiral spine sampled as a single tube, with the head carried on the last third.

## D71 — The coil is one open spiral loop, and a hit is a knock-back plus a flinch

**Chosen.** `serpentBase` draws one continuous spiral spine with `serpentTrunk`, sampled once and stamped
once: a tail tip hooking out of the bottom of the loop, 1.25 turns at stage one to 1.75 at stage two, and the
same tube leaving the last point of the coil to become the neck and carry the head. The loop's pitch is
wider than the tube, so the turns are separated by background rather than merged, and the neck crosses the
loop on its way up so the eye reads "this body goes round itself". The coil's lowest row is fixed (no `bob`
on `cy`, half `heave`), and the tail trails sideways.

**Rejected, each after rendering and looking at the frame.**
(a) *Per-stage stacked loops* (the v0.67.0 body): at 10× it is a three-tier pagoda with fins, because each
loop is a horizontal bar rather than a curve.
(b) *A filled inward spiral*: the tube is as wide as its loop, so the hole closes and the animal is a sack
with a head on it.
(c) *A flat spiral with radial gaps*: at this sprite size the pitch needed to separate three turns leaves a
body thinner than the ink line, and the wandering centre ends at radius zero, where the passes pile up into
an ink knot.
(d) *A rising helix whose far pass is drawn*: thinned to a highlight it is a two-tone bar across the hole —
a mouth; zeroing its width instead leaves inked holes between the crescents; hiding it behind a shallower
nose leaves floating arcs.
(e) *A solid disc with a spiral seam scored through it*: legible as a spiral, but it reads as a snail shell,
not a snake, and the seam wobbles into a scribble at 1×.
(f) *Two-pixel tail lag* (vertical): the tail tip is the coil's lowest ink, so a vertical trail moved the
ground line and the smoke suite caught four pixels of foot travel across the idle loop. The trail is lateral
now, which is also what a tail does when a body settles.
(g) *A whole-body squash for `hurt`* (re-confirmed this pass): it still reads as the creature getting smaller.

**Hurt pose.** A hit is a knock-back of two pixels, a lean of three to five (hashed across two bit fields so
the direction and the magnitude are independent), a drop of two to three, and eyes squeezed shut via the
existing `blinking` flag — the flinch rides every face type for free. At 1× the old 1–2 px lean sat inside the
breathing motion; the knock-back and the shut eyes are what make a hit distinguishable from a breath, and the
numbers agree (hurt changes 878 px of silhouette on a biped against 363 for the attack).
Cost: `blinking` is global per frame, so the shut-eye flinch also applies to creatures whose faces are mostly
eye geometry; no plan needed a special case, but a future pose with a *partial* squint would need a second
flag. Next: the remaining 0.897 pair (Staticub vs Frostcub) and the field's roamer density.

## D72 — A buried cache is under the ground, not standing on it

Thirty hidden caches blocked the tile they were buried in. The bump was meant to be the
discovery, and a sparkle was meant to give the tile away, but at 64 px with a bobbing 8 px glyph
the result read to a player as empty grass that refuses a step — the invisible object report.
Standing objects have to own their tile (BL-007); a cache is *under* the tile, so it no longer
does. The rule in `blockedAt` now exempts `kind === 'item'` with `hidden`, the step onto the tile
sets the `hint_` flag and raises a toast (a dialog stopped the walk between tiles, which the
collision sweep caught), the sparkle is drawn only once that flag is set, and `interact()` looks
under the player before the tile in front so the cache can be picked up on the spot. The content audit keeps the old promise for everything else and asserts the new
one for caches: standable, approachable, not a wall.

The static `motes` weather had the same shape of problem on the eye rather than the grid: a
single 88 px dot tile is a lattice at 1280 px wide, especially over bright grass. Three layers
on coprime spacings (89, 53, 139) at lower alpha break the repeat without animating anything, so
D23's frame-rate budget is intact.

## D51 - React 18 becomes Preact 11 in the renderer (0.76.49)

BL-096 needed 176 kB off a 775.79 kB boot chunk without cutting content. The renderer uses six React
APIs - `useState`, `useEffect`, `useRef`, `useSyncExternalStore`, `useCallback` and `createRoot` - and
no portals, Suspense or lazy, so React 18 is aliased to Preact 11 through `preact/compat` in
`vite.config.ts`. `preact` is a new runtime dependency; `react` and `react-dom` stay installed only
for the JSX types, and every component file is unchanged. Measured saving: 129.54 kB raw, 38.95 kB
gzipped, startup 357 to 343 ms. The 600 kB contract is still over by 46.25 kB; HANDOFF holds the
options and their costs as a decision for the owner.
