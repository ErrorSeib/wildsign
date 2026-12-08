# Creature art — the contract

How a Wildsign creature becomes pixels, in the order the code runs, and the rules that keep the
cast coherent. Read this before touching `src/game/creatureArt.ts`; it is the map that stops the
next pass re-deriving decisions that already cost a whole iteration.

Colour discipline (shared palette, hue-shifted ramps, <=16 per sprite) is audited in
`docs/ART.md`; `src/game/palette.ts` enforces it. Read that before changing shading.

## The field note is the brief (0.76.26)

`src/game/creatures.ts` is the design document, not the flavour text. Every note is
the brief for that stage's sprite, and it was written *before* the art on purpose:
the pass that fixed the notes found that `creatureArt.ts` never read a species'
description at all. A sprite was a function of its type family and a hash of its id,
so a note could say "a walking hedge with a stone heart" and the code drew a green
deer — which is what it did for four releases.

**Before a note may be drawn to, it must carry three things:**

1. **Form** — what shape the animal is at 1x. A walking hedge, a rope of a thing, a
   pod on stilt roots. Not "a plant creature": the silhouette statement has to be a
   noun you could draw with four rectangles.
2. **Scale** — relative to a person, in plain words (knee-high, the size of a cart
   wheel, longer than a lane). This is what sets the 96×96 composition: how much of
   the box the animal fills and where its ground line sits.
3. **The one feature** — the single thing that makes it that animal and not its
   cousin: two blunt buds where antlers will be, a shell of river glass, a jaw of
   thorns it keeps shut.

Behaviour comes after the shape, never instead of it. "A mushroom with opinions. Do
not eat." is a line about a character with no animal in it: the note now says the
stalk, the plate-wide cap, the root feet and the gills first, and keeps the opinion
as the last turn. A note that is all behaviour is not a brief.

**Stage notes read as growth**, in the body: stage 1 small and unformed, stage 3 the
same animal with its structure finished. The visible change between stages must be
anatomy — leg length, body mass, where the head sits, what the buds have opened
into — not an accessory bolted on at level 32.

Current state (0.76.26): **36 notes rewritten** across the starters, the first route
and the next lines in id order. The rest of the guide still carries family-level or
behaviour-only notes; they follow the same rule when their turn comes.

## The stack

```
species (creatures.ts)
  → arch            quad | biped | serpent | avian | blob | insect
  → form            formFor(): FORM_BY_NAME, else a stable hash of id and line
  → plan            DRAW[arch] → e.g. quad() → quadDrake / quadFrill / quadBase
  → silhouette      shapeBody(): bulk, stance, neck, lean, back   (SHAPE_BY_NAME)
  → ornaments       markings(), evolveBack(), evolveFront()
  → finish()        cel shading, eyes on the shared language, contour
```

**Nothing may depend on a later stage of this list guessing geometry.** A plan writes
`ctx.geo = { cx, cy, rx, ry, hx, hy, hr, legTop, ground, … }` while it draws, and every overlay
reads that instead of hard-coding a coordinate. Growth is geometry, not decoration: stage changes
leg length, body radius, head size and neck length, so the three stages of a line read as three
animals.

## The seven quadruped forms

| form | plan | idea |
| --- | --- | --- |
| 0 | `quadBase` | the general quadruped: wolf-ish body, big head, shared face |
| 1 | `quadStag` | long legs, antlers rooted in the skull, pale throat |
| 2 | `quadBoar` | heavy two-mass body, shaggy shoulder mane, tusks, curled tail |
| 3 | `quadDrake` | low drake, ridge and folded wing |
| 4 | `quadArmored` | domed shell, slab plates, short legs |
| 5 | `quadFloof` | short and tall, fur lobes, fluffy tail |
| 6 | `quadFrill` | low hearth-fox under a fan of leaf blades (Kindlet line) |

Specialised forms exist because one plan plus one stage draws one silhouette. When a cluster of
species still reads as the same animal **after** silhouettes, the answer is a form of its own —
not another knob. That is exactly how `quadFrill` came to exist.

## Authored silhouettes

`SHAPE_BY_NAME` gives a species (or its line) an optional `Silhouette`:

| field | range | what it actually does |
| --- | --- | --- |
| `bulk` | −5…5 | widens or narrows the torso per ink run; **never** applied to runs under 12 px |
| `stance` | −4…4 | shears the legs outward in a band around the torso only |
| `neck` | −4…4 | shifts the head band up or down; the neck follows |
| `lean` | −3…3 | shears torso **and** head over planted feet — the strongest knob, because it moves mass |
| `back` | `none ridge spikes hump shell fin` | a real structure on the top contour, on a stem, skipping empty columns |

Rules:

- Species with no entry resolve to `SHAPE_DEFAULT` and are **pixel-identical** to their plan. Any
  art check that needs a control uses one of those (Pyrewolf is the standing control).
- Narrowing can cut a torso edge back off a tail stem or a held weapon. `shapeBody` therefore ends
  with `repairSeams`, which bridges any mass within four pixels of the body. Do not weaken the
  knobs to avoid this — that was tried, and the duplicate audit went from 6 pairs to 18.
- Two knobs that both flatten mass toward the middle will converge. Spread a dense cluster across
  *different* axes (one wide and low, one narrow and tall and leaning) rather than nudging one.

## Bodies

A body is a **backline and a belly**, not an ellipse with trim. `torsoMass(g, p, cx, cy, rx, ry, preset, belly)`
samples a contour per column and fills between the two lines, so the shape is the anatomy instead of
a radius. Presets are different animals, not different sizes:

| preset | contour | plans |
| --- | --- | --- |
| `slime` | shoulder hump, mass overhanging its base on the far side, a crease where it pools | blob slime (5) |
| `sag` | bottom-heavy, hanging past its own base, crease under the overhang | blob flower (3), root (2) |
| `drape` | narrow shoulders, gathered ragged hem, hem points | blob wisp (6), bat (5) |
| `column` | waist, broad shoulders, wider base | mushroom stem (1), phoenix (2) |
| `squat` | low and wide, weight on the floor | lantern (2), kite (2) |
| `bell` | gathered skirt under broad shoulders | jelly (1) |
| `breast` | high withers behind, full breast in front, tucked belly | every songbird/owl/crow (11) |
| `sprint` | withers high behind the neck, a dip behind them, belly tucked over the loin | wolf/deer/frill frames, `quadBase` |
| `heavy` | deep chest over the forelegs, thin hips, backline falling to the rear | boar, floof (15) |
| `sway` | long body, backline dipping in the middle, belly slung under it | armoured quad frame, frill (14) |
| `low` | flat backline carried near the floor, wide heavy belly | drake (11) |

Two structural rules fell out of building it:

- **The lit backline is not decoration.** The top pixel of every column is drawn in `p.light`. A backline
  in body tone is invisible at 1x, and the contour is the whole point of the primitive.
- **The belly is an oval inside the mass, not a band across it.** Filling a flat fraction of each column
  drew a pale stripe right through the animal — two blob families spent a render looking like they were
  wearing a visor. The belly now tapers to nothing at the flanks.

`serpentTrunk(g, p, spine, thick, {scutes, ridge})` is the same idea along a path: an authored spine, an
authored thickness list, body stamped along it, then belly scutes on the horizontal runs, a lit dorsal
ridge, a dark underside, and a **collar ring** where the trunk ends and the neck begins. The collar is the
neck/shoulder break — without it a snake reads as a sock. Used by the coiled cobras, the frilled eels
(a real tapering trunk instead of a 2 px ribbon) and the sand serpent.

Birds get three more masses so the family is not an ellipse with a fan: `wingFold` (covert mass, feather
tips, lit leading edge, drawn **before** the body), `tailFan` (tapering feathers spreading back) and
`avianFoot` (three-pixel tarsus with a lit front edge, three toes and a hind toe, nails only at the tips).

**Rejected, with the reason measured:**

- Linear ramps for the backline. `top += ry * u` reads as a tilted plane — the first slime render looked
  like it was wearing a hat. Bulges have to be bell curves.
- Flat-fraction bellies (the visor).
- Drawing the folded wing on top of the chest. The feather tips lay across the breast and read as a pale
  bib; it goes behind the body.
- A two-pixel bird tarsus. The outline pass inks both sides and the bird stands on wire.
- A leg that starts at the body's lowest line. The body tapers at the flanks, so the foot floats: this
  detached six species and the connectivity sweep is what caught it. The tarsus clamps to `ground - 6`
  and the thigh block starts inside the mass.
- Tuning width and height knobs instead of the contour. That was the previous two passes.

### Standing bodies: `torsoColumn`

A quadruped's backline runs along x, so `torsoMass` samples columns. A biped stands up, so its backline is
its **back** (the left edge) and its breast is the front (the right edge) — sampling rows is the only way
to author a hunch. `torsoColumn(g, p, cx, cy, rx, ry, preset, belly, hipRatio)` does that:

| preset | contour | plans |
| --- | --- | --- |
| `hunch` | shoulders rolled forward, chest pushed out ahead of the hips | `bipedBase`, brute (3) |
| `upright` | broad shoulders, narrow waist, small flare at the hips | golem (8), knight (7) |
| `slouch` | hangs over its own stance: chest sags forward, hips trail | scarecrow (6), hooded (5) |

`hipRatio` sets hip width as a fraction of shoulder width, so a knight tapers harder than a golem without
either becoming a trapezoid again. Robe and sack hems keep their ragged points, but the points start
*inside* the contour — a point hung past a narrowed hem is a detached fragment.

### Insect bodies are segmented, not mammalian

`insectAbdomen` draws an upright egg from the column primitive and then lays **chitin plates** across it
(dark seam, lit lip per segment); `insectThorax` is a separate hard mass with a rim across the shoulders
and a short spur each side. That is the difference between an insect and a mammal ribcage with legs. The
moth, spider, mantis, bee and crab plans all use both.

### What is still an ellipse stack

Nothing generic. What is left is deliberately bespoke: the blob crystal (5) is a faceted polyhedron, the
blob wraith (4) is a cloak polygon, the serpent vine (3) is a leaf-covered body and the serpent kraken (2)
is a tentacled mass. Those four constructions are their own answer and were left alone.

### The coiled serpent: one spiral, not stacked loops (v0.68.0)

`serpentBase` (form 0 — Gneissel, Coilit, Coilfang) is one continuous spiral spine sampled once and
stamped once with `serpentTrunk`. It starts at a tail tip that hooks out of the bottom of the loop,
winds 1.25–1.75 turns, and the *same tube* leaves the last point of the coil and rises into the neck:
the neck and head are the last stretch of the body, not a separate part parked on top.

What makes it read as an animal at 40 px is the **open hole** plus a **body crossing in front of it**.
The neck deliberately crosses over the loop on its way to the jaw, and the loop's pitch is wider than the
tube is thick, so the turns are separated by ground rather than merged into mass. Stage adds *winding*,
not height: a hatchling is one and a quarter turns, an adult one and three quarters.

Three constructions were built, rendered and thrown away before this one; each is recorded in
`DECISIONS.md` D71 with the frame that killed it. In one line: stacked per-stage loops read as a pagoda,
a filled inward spiral read as a sack with a face, and every hollow variant whose far pass was drawn —
thinned, hidden, or scored with a seam — put a two-tone bar across the hole and the coil read as a mouth.

The coil rests on the floor: its lowest row does not breathe. `bob` is not applied to `cy` at all, the
breath lives in the neck and head, and the silhouette heave is halved for this plan, because a pile of
body lying on the ground cannot rock as far as a standing one. The tail trails *sideways* — it is the
lowest ink on the coil, so a vertical trail moved the ground line and the idle loop was four pixels of
foot travel.

### Next target

**The worst remaining silhouette pair.** Staticub and Frostcub still sit at 0.897 in idle frame 0, and the
frame-wide audit's next pairs are all lookalikes on the same plan rather than anatomy faults. The fix is
structural — a different carried shape on one of each pair (a rime shelf against a static coil, a tail
against a mane) — not another round of width and height.

## Limbs

`limb(g, p, x, y, w, h, style, dir, far)` is the whole lower half of every quadruped an
articulated animal part, not a column: **thigh → knee crease → narrower cannon → foot**. The
knee breaks toward `dir` (`+1` forward, `-1` back); a digitigrade hind leg steps two pixels back
at the hock, which is the zig-zag that reads as "hound" rather than "pony" at 1x. The cannon is
two pixels narrower than the thigh on purpose — a one-pixel step disappears into the 1.5x pixel
grid.

| style | foot | family |
| --- | --- | --- |
| `ungulate` | pastern, then a cloven hoof in the accent tone with a dark divide | boar |
| `digitigrade` | hock pad, toe block, two nails | base quadruped, frill |
| `plantigrade` | wide flat paw, wrist crease, three toes | floof, biped boots |
| `raptor` | three raised toes and a spur | drake |
| `paw` | the original blunt paw | everything still on the shared plan |

Stance and mass are per form, not per species: the body sits higher on the base, drake and frill
forms (+2 px of leg) than on the boar and floof forms (+1 px), so the heavy animals stay heavy and
the light ones stand tall. Leg length is the single most readable proportion change at 1x, which is
why the pass moved `cy` per form rather than only redrawing feet.

**Rejected while doing this**, so it is not re-tried:

- Varying only limb width and height per species. That *is* the doll: six plans, one rectangle,
  different numbers.
- Getting there with silhouette `bulk`/`stance`. Measured earlier: it moves the IoU but not the
  anatomy — the animal still has one straight column per corner.
- Lengthening every form by the same two pixels. The boar is supposed to be the low, heavy animal
  in the set; giving it the same leg as a fox flattens the family.

## Faces

Six eye constructions, one shared idea: pale sclera → dark pupil → catchlight.

| construction | used by | reads as |
| --- | --- | --- |
| round (`eye`) | quad, blob, serpent, avian, generic biped | the default animal eye |
| slit | serpent plans | reptile, amber iris, vertical pupil |
| socket | brute biped | a recess with a point of light |
| lens | golem/construct biped | a machined aperture |
| button | scarecrow biped | sewn on, thread cross |
| pinprick | hooded biped | two points in a void |

Hard lessons, both paid for in rendered output:

- **A dark block with one pale pixel is not an eye.** The stag family's 3×3 `p.dark` block read as
  a smudge beside the wolf. It is sclera, pupil, catchlight now.
- **Draw ears, frills and antlers before the face.** On a late stage the skull is small enough that
  the far ear's base covered the far eye, and the animal read as one-eyed.

## Proving it

| check | what it answers |
| --- | --- |
| `scripts/dup-audit.ts` | do two species in the same archetype and stage share a silhouette? 24×24 normalised IoU, printed pairs. Threshold is **0.90** and must not be lowered. |
| `scripts/spritesheet.ts` (`node node_modules/.cache/sheet.mjs "A,B,C" 5`) | what does it look like at 5×–14×? |
| `scripts/art-shots.mjs` | what does it look like **in the game** at 1×/2×, in battle, party and guide? |
| `scripts/anim-sheet.ts` | every frame of the reworked families plus a per-cell geometry audit |
| connectivity sweep | does the shaped sprite carry a detached mass the plan did not intend? Compare ink-cluster counts against the unshaped baseline |

Current state: **0** pairs at or above 0.90 across 155 species (worst 0.897) and 0 species with a mass
separated by animation, measured across every shipped frame — 5 moods × 8 frames × 155 species= 6,200
frames (v0.67.0). Limbs are articulated on the six shared plans (v0.64.0), bodies are authored contours
(v0.66.0) and motion is authored per plan (v0.67.0). The next target is the serpent's coiled body: see the
Motion section and D70.

## Traps that have already bitten

1. `formFor` used to wrap authored forms with the hash modulus, so form 6 became form 0 and a new
   plan silently drew the base animal (D66).
2. A plan that draws its tail **before** the body loses the tail to any later silhouette narrowing;
   draw limbs after the body and root them inside it.
3. `markings()` and `evolveBack()` place themselves from `geo`; if shaping does not publish the new
   `rx`/`cx`, ornaments hang in the air beside a narrower body.
4. Palette strings are not a reliable way to test "does this creature have an eye" — cel shading
   remaps them after drawing. Read the plan, or measure clusters, not colour literals.
5. A structure drawn **before** the body is a structure the body will eat. Blades rooted inside the
   torso became a few specks; the frill only read once it was drawn after the body, before the head,
   as a filled sector. Draw order is anatomy: body → carried structure → head → face.
6. A near-body tone is not a colour. Anything meant to read as a separate structure at 1x needs
   either a dark accent, a lit rim, or a silhouette edge — the first frill and the first raptor toes
   both disappeared into the body.
7. Bundled scratch tools cache. `node node_modules/.cache/sheet.mjs` after an edit rebuilds nothing;
   esbuild first, or you will judge a stale render and "prove" a change did nothing.
8. A contour is a backline plus a belly. Anything sampled from one radius is a circle, and `top += k * u`
   is a tilted plane, not a mass. Bulges are bell curves.
9. A structure attached at the *lowest* line of a tapered body floats. The connectivity sweep is the test:
   run it after any change that moves a limb's start, a wing's base or a carried ornament's root.

## Motion: mass, lag and poses (v0.67.0)

Every creature used to breathe the same one-pixel bob and answer a hit with the same flash. Bodies carried
chests, withers, swayed spines, hunched shoulders and chitin plates, and none of that mass had inertia.
Motion is now a preset per body plan, every carried structure trails the torso, and each plan has a walk,
an attack and a faint.

### The presets (`motionFor`)

| plan | amp (px) | phase | appendage lag | heave | stride | attack lean |
| --- | --- | --- | --- | --- | --- | --- |
| blob | 1.4 | 0 | 1.1 / gain 1.0 | 0.9 | – | 1 |
| serpent | 1.2 | 0.4 | 1.4 / gain 0.9 | 0.5 | – | 1 |
| avian | 1.0 | 0.8 | 1.2 / gain 0.9 | 0.4 | – | 1 |
| insect | 0.5 | 0 | 0.5 / gain 0.4 | 0.2 | – | 1 |
| biped | 1.1 | 0.2 | 1.1 / gain 0.7 | 0.5 | 1 | 2 |
| quad sprint (0,1,5) | 1.3 | 0.3 | 0.9 / gain 0.7 | 0.6 | 1 | 2 |
| quad heavy (2) | 1.3 | 0 | 1.1 / gain 0.8 | 0.8 | 1 | 2 |
| quad low (3) | 0.8 | 2.1 | 0.8 / gain 0.6 | 0.3 | 1 | 1 |
| quad sway (4,6) | 1.4 | 0.6 | 1.3 / gain 1.0 | 0.7 | 1 | 2 |

`amp` is where the mass is: a soft blob has the largest excursion, a chitin shell does not expand at all,
it *ticks*. `heave` turns the part of the breath that would need a second pixel of travel into a shear of
the whole silhouette, so a deep chest heaves without a hop. `phase` and the per-creature hash offset stop
the roster breathing in lockstep.

### The poses

| mood | construction | what it reads as |
| --- | --- | --- |
| `idle` | breath `bob` (±1 px) + `heave` shear | breathing; the chest leads on heavy frames |
| `walk` | `stride` on near/far diagonal legs + ±1 lateral `sway` | a gait, tail and hems trailing |
| `attack` | shear of `prof.lean` across the body | head down, tail up, a lunge |
| `hurt` | 1–2 px drop + 1–2 px shear, direction hashed per creature | knocked back |
| `faint` | 0.88 squash about the ground + 3–5 px drop + ±1–2 shear, eyes shut | collapsed, fallen forward or rolled back |

Every pose is applied **after** `scaleAbout`, so the seam repair works in the pixels that ship. The pose
pass carries each drawn mass' label through the transform and bridges only masses that were joined before
it (6 px reach, in the mass' own colour); authored floating decorations (song notes, spores, motes) stay
floating.

The poses are wired to real screens: roamers use `walk` in the world, the player's creature uses `attack`
while its move resolves, and anything at 0 HP uses `faint`.

### Follow-through, by plan

| carried structure | plan | what it does |
| --- | --- | --- |
| tail | `quadBase`, `quadFloof` | trails the body by a fifth of a loop |
| frill fan | `quadFrill` | rides the lag, settles after the head |
| tail fan | `avianBase` | trails the chest |
| hood | `serpentBase` | rides the lag while the head leads |
| coil tail | `serpentBase` | flicks **sideways** (a vertical trail moved the ground line) |
| root pads | `blobFlower` | anchored to the stem, so they move with the body |
| antennae | `insectBase`/moth | tick with the lag |
| boughs | `bipedScarecrow` | hang and settle behind the sack |
| legs | quad + biped plans | near diagonal against far diagonal in a walk |

### Evidence

| tool | what it answers |
| --- | --- |
| `npm run art:motion` | collisions and detached masses across all 6,200 shipped frames, plus motion per plan |
| `npm run art:pose` (`quad`, `biped`, `blob`, `serpent`, `avian`, `insect`, `plants`, `look`, `arachnid`, `evo`) | the same species across idle/walk/attack/hurt/faint at 6×–10× |
| `scripts/art-shots.mjs` | 1× in-game frames (roamer walk, attack mid-resolve, hurt) and 2× battle captures per plan |

Current state (v0.68.0): **0** colliding frame-pairs at or above 0.90 (worst 0.897, Staticub vs
Frostcub in idle frame 0), **0** masses separated by animation, and 0 species whose ink touches the
96 px box. Motion per plan, in pixels of silhouette changed against the neutral pose: avian idle 603 /
hurt 919, biped 375 / 878, blob 475 / 681, insect 416 / 754, quad 576 / 923.

### The hit pose (v0.68.0)

`hurt` is a lean, never a squash: the whole animal is knocked back two pixels, thrown off balance by three
to five (hashed per species, so the same plan does not flinch in lockstep), dropped two to three, and its
eyes are squeezed shut. The knock-back and the eyes are what make it land: at 1× a lean of one or two
pixels sits inside the breathing motion and was unreadable next to idle. `faint` keeps the squash (0.88
about the ground) and the collapse; `attack` keeps the forward lean. Hairline: the shut-eye flag is
`blinking`, so every face type — round eye, slit, socket, lens, button, pinprick — flinches together.

16. **A tube as wide as its loop has no hole.** At `tube = 5.5` and `R = 12` the coil's interior was one
    pixel of background, and a one-pixel hole is not a read: the serpent became a beanbag with a head on
    it. The loop has to be several times wider than the body.
17. **Drawing the far pass at all puts a bar across the hole.** Thinned to a highlight it read as a mouth;
    hidden by zeroing its width it left inked holes. Separate the turns by *pitch* instead, and let the
    neck cross the loop to say "this body goes round itself".
18. **A spiral that winds to radius zero is an ink knot.** The innermost turn cannot fit a tube, so the
    passes pile up and `finish()` inks every edge into a black blob at the centre. End the spiral where the
    tube still fits and let the neck leave from there.
19. **The lowest ink is the ground line.** On a coil that is the tail tip, so a vertical lag broke the idle
    loop's ground-line rule (4 px of travel) while the head was the only part actually breathing. Trail the
    tail sideways, keep the coil's own row fixed, and put the breath in the neck.

## Traps that have already bitten (motion)

10. **A shear rasterises into diagonal steps.** Two pixels that were stacked vertically land corner to
    corner, which is not a connection: one-pixel stems tear, and a four-neighbour connectivity sweep finds
    two masses. Repair by carrying the *drawn mass' label* through the transform and bridging only what
    was joined before — never by gluing every nearby mass, or the authored floating motes disappear.
11. **A two-pixel body bob tears one-pixel stems** (the plant lines, the crab's stalk eyes). Cap the
    travelling breath at one pixel and put the extra mass in the shear.
12. **Whole-body squash reads as scale, not as pose.** Squashing a hit made the creature look smaller;
    squash belongs to the faint only, and a hit leans.
13. **A drop deletes ink.** Pushing rows past the bottom of the box removes them, and a deleted row
    between a foot and a leg reads as a detached foot. Clamp the drop to the room below the lowest ink.
14. **`id % 8` is not a spread.** Species ids one line apart differ by multiples of eight, so sibling
    species got the same breath phase and therefore the same pose in the same frame — the audit caught
    exactly those pairs. Use a mixed hash and take direction and magnitude from different bits.
15. **A plan that ignores `bob` does not animate**, whatever the profile says. Motion is only real where
    the drawing reads it.

## The Spriglet line, drawn and rejected (0.76.26)

The first art attempt under the new rule, and it was thrown away rather than
shipped. Worth reading before anyone draws a plant animal again.

**What was drawn.** `stagSpriglet` / `stagThistle` / `stagBriar` were replaced with
`sproutSpriglet` / `sproutThistle` / `sproutBriar`: a loaf-bodied animal with four
root-footed stub legs, two blunt buds (a domed cap on a two-pixel stem, so it could
not read as a tine), a thorn collar through the shoulders at stage two, and a
lumpy four-mass bramble with a grey stone heart, a bird's nest and hooks at stage
three. The old deer vocabulary — `deerHead`, `deerLeg`, `deerEar`, `deerTail`,
`hoof`, `antler`, `beam` — is used by nothing else, so it went with them. Renders at
8×: five iterations, `C:\work\wildsign-review\art-0.76.26\`.

**Why it was reverted.** At 8× all three read as a green lump with legs. The notes
are right and the code now follows them, but a lump is not an animal, and the owner's
standard is what the sprite *looks like*, not what it was derived from. Two of the
three stages had lost their face entirely. Shipping that and calling it a facelift
would have been the same failure in a different palette.

**What the five renders taught, in the order it bit:**

1. **A plant animal's form lives on the silhouette edge, not in its interior.** Seed
   flecks, bark seams and leaf veins are invisible at 1×; what reads is the outline —
   bracts, ragged hem, hooks, a stalk. All five drafts spent their detail budget
   inside the mass and came out as a smooth lump with decoration on it.
2. **A pale sclera at this head size is a goggle.** The deer plan's 4×4 eye on a 5–6 px
   skull is a third of the face. A 2×3 `faceEye` reads as a white chip; a 2×2 dark
   block with a catchlight reads as a speck and the animal looks blind. The family
   needs its own eye construction sized to the skull — a 2×2 dark socket with a lit
   lower rim is the shape to try next, not a scaled-down copy of a big animal's eye.
3. **Thorns drawn above the contour float.** `finish()` inks the silhouette, so a hook
   whose root is outside the body becomes a floating two-pixel twig (it happened at
   stage two, and looked like scratches on the air). Roots must start two to three
   pixels *inside* the mass.
4. **A "loaf of bread" body plus four stub legs is a pig.** The note is accurate and
   the drawing obeyed it; the read is still wrong, which means the note's form is the
   part to sharpen first (what makes a loaf a *sprout* — a cotyledon pair lifting the
   front, a seed coat splitting at the back) before any more code.
5. **A head sunk into the shoulders has no neck to emote with.** Correct for this
   animal, and it removes the easiest way to give a 96 px frame a front. The face has
   to carry the whole front on its own, which is why (2) matters more here than
   anywhere else in the cast.

**Kept from the attempt:** the notes themselves (Part 1 of the pass), the finding
that the deer vocabulary is only used by this line, and the rule above. Nothing was
left in `creatureArt.ts`; the tree ships the 0.76.25 sprites.

## The Emberling line, re-authored silhouette-first (0.76.27)

The method that finally moved: **draw the flat ink silhouette, render it at 1x and
8x, judge only the read, then add values, then colour.** `scripts/_sil.ts` is that
tool (scratch, not shipped). Every step is in
`C:\work\wildsign-review\art-0.76.27\`.

**What shipped.** `wolfPup` / `wolfCinder` / `wolfPyre` were a wolf: horizontal
barrel, brush tail, ears on a lifted head, candle on the tail. They are now the coal
their notes describe — `wolfPup` is a cone of grit on four stub legs with a broken
top, a blunt snout at coal height and a flame at the crown; `wolfCinder` grows the
shoulder and puts a ridge of shed cinder steps along the top; `wolfPyre` is a tall
furnace on long legs with the chest cracked open. The wolf helpers (`wolfEars`,
`wolfFace`, `wolfMane`, `flame`, `leg`) went with the old plan because nothing else
used them.

Two rules came out of it, and they are the pass's whole value:

- **Tones invert for a material.** The type ramp gives Ember an orange `p.body`.
  Painted with it the heap came out bright orange — a fire creature, not a coal.
  The mass is `mix(p.dark, INK, 0.55)` and amber is only the seam and the flame.
  When the note names a *material* (coal, glass, iron), pick the tone that material
  has, not the tone the type ramp hands you.
- **The family eye is light under a lid.** `coalEye`: two lit pixels, one dark pixel
  above as the lid, on a 6 px skull. Both earlier constructions failed this pass
  again before landing here — pale sclera is a goggle, a dark block is a speck.

**Rejected: the Spriglet line, third attempt.** Four flat-ink silhouettes:
(a) llama, because the neck was ten pixels of thin column and the leaves merged into
it; (b) brontosaurus, leaves and neck fused into one hump; (c) llama with a detached
leaf blade; (d) llama with the head one pixel off the shoulder. The precise reason:
**a 12x8 horizontal mass on four legs is a quadruped at 1x whatever the detail, and
3 px cotyledons in the same tone as the body disappear.** The next attempt starts
from the note, not the code: the form sentence "a loaf of bread on four stub legs"
is what needs changing — a seed standing on its own two split halves would break the
four-leg read at the silhouette stage, before any drawing happens.

## The Finlet line as an ice-boned serpent, and the Spriglet standing up (0.76.28)

Same loop as 0.76.27: flat ink at 1x, judge the read, then values, then colour.
Renders: `C:\work\wildsign-review\art-0.76.28\`.

**The Finlet line.** `fishFinlet` / `fishShoal` / `fishTidal` were three fish — body
polygon, forked caudal fin, dorsal sail. Their notes describe a bead of water that
stretches into a ribbon and then a rope of ice, so the whole line is now one
`ribbon()` (a tapering stroke along a centreline) and growth is length and skeleton:
bead + tail thread → short ribbon with four ribs and a swept fan → open S with ribs
crossing a paler spine band, ice plates along the outer curve and a flat blade where
the tail ends. No legs, no caudal fin at any stage.

Three findings worth keeping:

- **Ribbon thickness decides the read.** Tidalisk at 8 px filled its own coil in and
  read as a boot, twice, with the geometry otherwise identical. At 5 px the turns
  show daylight and it reads as a serpent at 1x. Coil radius must exceed the ribbon's
  thickness by at least 3 px or the shape merges into a mass.
- **A bright stripe is bright.** The first colour pass drew Finlet's "one bright
  stripe" in `p.body`; on pale skin it read as a mouth. Stripes go in
  `lighten(p.belly, …)`, markings in body tone.
- **A fan swept back is a fin; a fan standing up is ears.** Shoalfin's first fan read
  as a rabbit. Leant back off the shoulder it reads as a fish.

**The Spriglet, fourth attempt — and the first one that was not a llama.** The note
was the problem, exactly as the previous pass recorded: "a loaf of bread on four stub
legs" cannot be drawn as anything but a quadruped. So the note was rewritten first,
to a seed standing on its two split root-halves, and then drawn to match: vertical
body, two root-feet, a pale seam where the coat splits down the back, two cotyledons
off the front shoulder, two domed buds on stems at the crown. At 1x it reads as a
standing sprout, which is what the species is.

**Rule for the next pass, bought with four rejections:** when a note's form sentence
describes a quadruped and the species is not one, change the sentence before touching
`creatureArt.ts`.

## The `back` bug, Stalkthorn, Creepcap (0.76.29)

**The bug.** `shapeBody`'s `ridge`/`spikes` branch drew one *grid cell* per spike on a
grid sampled at `drawScale` = 2, i.e. half a sprite pixel, which vanished at 64×64.
`back: 'spikes'` was therefore inert on every narrow plan while `back: 'shell'` worked
on blobs, and the audit could not see the difference between "the flag works" and "the
flag is being drawn at half size". Ornaments are now sized in drawn pixels (triangle,
2.4 drawn px across, 8 tall, one every 10 px of contour). Lesson: when a knob appears
to do nothing, measure the *pixels it claims to write*, not the flag.

**Stalkthorn** left the shared biped plan and got `stalkThorn`: a tall narrow stack of
three thorn pads with tufts breaking the outline and a knobbed head capping the stack,
against Oakenby's wide low stump. No combination of `bulk`/`stance`/`neck` had moved
that pair off 0.901; a different plan moved it out of the audit entirely. Worst pair
now 0.896 (`Depthlamp / Dynamo`).

**Creepcap** is `creepCap`: a 42 px plate, a 12 px stalk, two root-feet and a gill band
of dark blades under the rim. First of the Route 1 wild lines, and the first sprite in
this series where the *envelope* alone identifies the creature at 1x.

**What the in-game frame showed** (`art-shots`, read by eye this time): on the Battle
screen the player's Spriglet and the wild Mossip read as the same animal — two green
mounds with two bud stems, close enough in value to merge. Envelope work for Mossip is
the next pass's first job, and this is the evidence for it.

## Route 1's wild lines: envelope first (0.76.30)

The battle frame from 0.76.29 was the brief: Spriglet and Mossip were the same animal on
screen. The fix was form and value, and the same rule applied to the rest of the line.

**Mossip** (`mossCushion`). Low and wide — 38 px across, 22 tall, dome flattened, no bud
stems anywhere, six moss clumps standing proud so the rim is knotted, and a blunt snout
low on the front with the eyes in it. Value: `mix(p.dark, INK, 0.3)` for the mass, mid
only on the crown and tuft tops. Spriglet stays `p.body` with a pale cotyledon, so the
sprout is the bright one.

**Thistlewick** (`thistleBush`). A bush: five overlapping lumps in a ragged dome, ten
thorns with 4 px bases breaking the outline in every direction, two root-legs, the face
low in the tangle. Stalkthorn stays the column. Three thorn attempts were rejected: 3 px
spikes vanish in the down-sample, 9 px *lines* read as spider spokes at 8x, and only a
4 px-based triangle 6-8 px long reads as a spine at 1x.

**Fluffin** (`puffBird`). A circle: 24 px puff, scalloped down on the crown so the rim is
feathered, one tail tuft breaking the circle, two tiny feet, face and bib and beak inside
the circle. The roundest sprite in the roster.

**Chirpet** (`chirpBird`). The opposite read: teardrop body, head held above it on a
visible neck, a five-pixel wedge beak, two tail feathers breaking the outline behind.
The head/body gap is the whole silhouette.

**Two rules from this pass**

- **Envelope is the species.** At 1x and at 14 px in the world only the outer shape and
  the value survive, so a species has to be separable *before* any detail exists. Five
  different envelopes (mat, bush, puff, bird, plate) beat five different markings.
- **Face details are per-eye.** A single ink bar across both eyes reads as a visor at
  1x. Every face in this pass got two short brows instead.

**In-game, read by eye:** battle at 1x shows Mossip as a wide flat knobbly dark-green
cushion with the face at floor level; world at 1x shows a ~20 px roamer holding its
jagged outline. Dup audit 0 pairs ≥ 0.90, worst 0.896 (Depthlamp/Dynamo).

## Route 1's evolutions, and the two rules that keep paying (0.76.31)

Six evolutions, each drawn as its own plan because a base plan stretched produces the
failure mode this series keeps hitting — a stage 3 that is the stage 1 scaled up.

- **Loamling** (`loamBasin`) — Mossip's cushion rises into a rim and the middle drops into
  a hollow. That is the whole difference between a mat and a basin, and it is a
  *rearrangement* of the mass, not an addition.
- **Mossheart** (`mossHill`) — a hill: 44 × 34, a head lobe on a neck, and the moss tufts
  grown into three fern plumes.
- **Skyswoop** (`swoopHawk`) — Fluffin's circle breaks: a half-furled span wider than the
  body, a blade ridge, a tail with mass.
- **Tempestrel** (`stormRaptor`) — the span across the frame, primaries scalloped, a stepped
  tail fan, a head between the shoulders.
- **Warblewing** (`warbleBird`) — Chirpet's teardrop lengthens, one wing permanently
  half-open, a three-feather tail with mass.
- **Songstorm** (`songStorm`) — a heron: long legs, S-neck, five-plume ridge.

**Growth rule that worked:** change the *proportions of the existing mass* first (rim,
neck, span, leg length), and only then add the one structure the note names. Every stage 3
here is the same material as its base, rearranged.

**Two rejected shapes, kept for the record.** Loamling's hollow started as a cut-through,
which the contour pass traced into a black bar across the basin — a hole in a sprite is not
a hollow, because the ink pass outlines both sides of it. Dynamo's bolts started as
one-pixel zigzags that vanished at 1x; they are now three thick segments with two kinks.

**Rules restated, because they were used three times this pass:** an ornament reads as its
base width (3 px vanishes, 4 px base with 6-8 px length reads as a spine), and a single ink
bar across both eyes reads as a visor — per-eye brows always.

**Dup work.** Depthlamp got a lantern carried high on a stalk and a tentacle hem; Dynamo got
a compact core and six thick bolts. The 0.896 pair is gone. Worst pair now 0.875
(`Monolith / Rimecolossus`), then `Obsidrake / Capacitoad` and `Cobbleknight / Iciknight` at
0.873.

**In game, read by eye.** `art-shots` now captures the bird line at both ends, so the growth
is checkable in one screen: Chirpet at 1x is a small round bird sitting low in the foe slot;
Songstorm in the same slot is a tall heron on thin legs with a long neck and a yellow wedge
beak. Dynamo in battle is a small yellow orb with bolts radiating past its silhouette.

### Fixed after the first push: Warblewing split on the hurt frames

The motion audit caught it after `7d7f975`: **Warblewing hurt f6/f7 drew as 2 masses** where the
idle loop holds at most 1. The neck met the head with one pixel of overlap and the legs began
exactly at the belly's edge, so the hurt warp pulled the head away and the feet with it. Both
are rooted three pixels inside the body now (neck from the head's underside into the belly,
legs from inside the belly down), and the audit reads **0 ink separated** across 6200 frames.

The lesson joins the two rules above: **a hook is only attached if it starts 2-3 px inside the
mass**, and that budget has to be checked on the *deformed* pose, not the neutral one — the
hurt frame is the one that separates things.

## Blocks, bulks and the knob row that draws on top (0.76.32)

Six species, six silhouette statements written from the field note before any drawing. This
is the order that works: the note gives a shape, the shape gives a plan, the plan gives the
pixels. If the note cannot give a shape that differs from its cousin's, the note is the
thing to rewrite — not the drawing.

- **Monolith** — "a knee-high stone that grew up; it counts the years in the rings the quarry
  left across its back" → **a squared standing slab**, 16 × 42, two faces split by a tone
  change at the corner, a full-width capstone, four cuttings on the back face.
- **Rimecolossus** — "a wall of blue ice with arms" → **a bulk with shoulders**, widest at the
  top, tapering to the hips, shoulder caps breaking the outline, ice grown on them.
- **Obsidrake** — "its scales cut glass" → **a wedge of black shards**, no curve anywhere.
- **Capacitoad** — "stores a whole summer storm in its cheeks" → **two cheek sacs under one
  flat crown**, the widest part of a body spread on the ground.
- **Cobbleknight** — "so still that moss mistakes it for a wall" → **a wall that walks**,
  three courses, wider than tall.
- **Iciknight** — "a helm that never quite fits" → **a thin tall knight**, an 8 px shaft, a
  14 px helm with a brim, one diagonal blade.

**The lesson of the pass, and it is a pipeline lesson, not a drawing lesson.** All six still
had rows in the generic `SHAPE` knob table. `creatureGrid` ends with `if (!generic)
shapeBody(ctx)`, so the knobs ran *after* the new plans and drew `back: 'shell'` shelves and
spurs on top of them — a tap on Monolith's shoulder, a plume on Iciknight's helm. Three
rounds of drawing changes did nothing; deleting six lines in the knob table fixed all of it.
**A species that gets a bespoke plan must lose its knob row in the same commit.**

**Rules held:** every hook and limb roots 2-3 px inside its mass before any pose warp touches
it (the motion audit is the check, and it caught Cobbleknight's 3 px idle sway instead: a wall
must not sway sideways, so its idle moves only the moss).

## One family, three stages, and what a detached ornament costs (0.76.33)

The first family done stage 1 through stage 3 before moving on, which is the order that
holds: **Bubblit -> Frothfin -> Brinemaw** (Tide / Frost, quad). Three silhouette lines were
written from the notes before any drawing:

- **Bubblit** — a melon of wet spikes, one circle with nine spikes on 4 px bases and a **ring
  mouth** instead of a line.
- **Frothfin** — a long low pup, twice as long as tall, the rim spikes gone and five **pale
  tufts hanging below the belly** as ice weights.
- **Brinemaw** — a broad mass whose **front plane is a gaping mouth**, with a fan of spray
  leaving it and an ice fringe along the back.

The growth changes axis at every step: round, horizontal, frontal. That is the cheap test for
"is this the previous stage enlarged" — ask which axis the mass moved along.

**Two rejects, one lesson: an ornament that does not touch the body is a second mass.**

- Brinemaw's spray first began outside the jaw, so it read as a column of dashes floating
  beside the head. It now starts inside the mouth.
- Bubblit's bubble sat one pixel clear of the rim and the hurt warp pulled it free: two
  masses on hurt f2 and f6, caught by the motion audit. The bubble is gone. A ring mouth says
  the same thing and cannot detach.

**A pale tone is what separates "ice hanging off it" from "more legs".** Frothfin's tufts were
first mid-blue and pointed, and at 1x they read as six extra legs; made pale and blunt on a
6 px base they read as ice.

**Checks used this pass:** 8x sheet per species, each changed species seen in a battle frame
at 1x, and the stage-1/stage-3 pair in the same foe slot.

## Two families in one pass, and the shape of a claw (0.76.34)

Two Tide families, each done stage 1 to stage 3 before the next: **Crabble -> Shellclaw ->
Deepcarapace** (wide, low, hard corners) and **Eelip -> Slitherfin** (thick soft band with a
jaw). Two envelopes that must not collide, which is why the brief named them in one sentence:
a shell and a ribbon.

**The crab grows in width only: 20, 34, 48.** That single number is the whole growth plan, and
it decides every other proportion — legs go 2 px, 3 px, 4 px; glass shards become pebble joints
become plank seams and iron studs. A crab is the one family where "no soft curve anywhere" is
literal: every shell edge is a straight poly line.

**A claw is two fingers, not a wedge.** All three crabs first had claws drawn as solid
triangles and all three read as flat fins. The fix is the same every time: a dark V cut two or
three pixels deep between the fingers. This is the ornament-width rule applied to a shape
rather than a spike.

**The eel is the ice ribbon's opposite, on purpose.** The Finlet line is stacked beads with
ribs; this line is one soft band, three overlapping masses, a single unbroken belly stripe, and
a jaw with a hinge line and a notch. Stage 2 does not grow longer for its own sake: it takes on
**plates** — a slanted back fin plate and a head plate — because the note says the fins have
become plates that hold current.

**Two rejects worth keeping.** An electric arch drawn over the back plate read as a basket
handle on a box; the plate now carries the charge as a lit edge. And one mosaic seam ran
straight across the brow pair, which is the visor bar the rules forbid; that seam stops before
the eyes now. Both are the same lesson from 0.76.33 in a new form: an ornament must be part of
the shape it sits on, and a line must not cross both eyes.

## A mouth is not a fish, and a disc is not a crab (0.76.35)

**Gulpip -> Mawtide** (mouth family) and **Rayfin -> Skatide** (ray family).

**The mouth family grows by the jaw eating the silhouette.** Gulpip: a 20 px wedge jaw with
pale teeth and a pale throat, and a sack trailing behind at two-thirds the jaw's width.
Mawtide: a 34 px sideways slot with a folded lip over it, and a body shorter than the slot is
wide. The rule for the family is that nothing here is a fish — no dorsal fin, no tail, no
scales. There is a mouth, and there is what is left of the animal behind it.

**Rejected:** the first cut drew both jaws as parallel bars. Both animals read as crates with
teeth. A jaw is a **wedge**: deep at the hinge, wide at the front, with the lower jaw on a
slope. This is the same class of error as the crab's flat claws, and the fix is the same shape
of fix — put an angle where there was a parallel.

**The ray family is the one place a wide, soft outline is right.** Rayfin is a 26 px disc with
a soft rim, two soft wing points and a thin tail as the outline feature. Skatide is 34 px with
two upright sails rooted inside the rim and a 24 px wake. The crab is also wide, so the
separation is **rim and corner, never size**: the crab is all straight edges and right angles,
the ray is one continuous soft rim with a single point at the tail. If two wide families ever
start to look alike, change the corners, not the scale.

**Tone is a legibility tool, not decoration.** Eelip's jaw was invisible because the throat,
the jaw and the body were all the same dark value. A pale throat inside the hinge and one dark
line under the lower jaw fixed it. Three values where there were two.

## Branches last: how the coral got built (0.76.36)

The coral family stopped the previous pass, and the cause was the order of work, not the
species. A branching creature drawn as separate branches first gives a bush: the branches have
no shared mass, and the hurt warp pulls them apart. The order that works is the reverse:

1. **One solid mass with a ragged top edge.** Flat ink at 1x, silhouette gate only.
2. **Notches cut DOWN into that edge.** Each notch enters the mass; no notch starts outside it.
   The trunks are what is left between notches, so every trunk is connected by construction.
3. **Growths upward, one per trunk, each starting 2-3 px inside it.**

Coralit: mass 22 wide, three notches, four trunks, growths 3-5 px. Coralcrest: mass 34 wide,
six notches, seven trunks, growths 5-8 px. **Growth is height and notch count, never width.**

**One family, one mass tone.** `accent2` is tinted by the species' second type, so the Tide-only
stage 1 and the Tide/Stone stage 3 came out blue against tan. The mass is drawn from `p.body`
in both now, with `belly` only on the growth tips. Check tone across a family the same way you
check silhouette: put the stages side by side before believing it.

**A dark foot is a second creature.** The spurs were `p.dark`, which built a dark platform under
the mass and read as two objects. Spurs are the mass tone now, with one dark pixel at the toe.

## A pale mass needs proof, not memory (0.76.36)

Puddlet and Marshwake are drawn two steps above the moss line so they cannot be mistaken for
Mossip. The proof is the battle frame itself: the player's Mossip stands in it, and the wild
pond creature is cyan against its green. **A value claim is checked in the same frame as the
thing it must not look like**, never on a sheet of one family.

Marshwake's growth is the mound spreading and the waterline rising up its side, plus four stilts
and five reed stems. No new animal: the frog it keeps is still in the water, at the same place.

# Frost: hard, sharp, and three values of ice (0.76.37)

**THE FIRST RULE: a Frost silhouette is straight edges and corners. If a Frost shape needs a
curve to work, the shape is wrong.** Tide is soft and wet; Frost is hard and sharp. Every Frost
plan draws with `poly` and `thickLine`, never a rounded body, and any curve in a first cut is a
signal that the mass is wrong — not that the surface needs work.

**Ice has three values, not one.** A pale face (`belly`), a mid face (`body`), and one dark thin
line where the two faces meet (`mix(dark, INK, 0.55)`). Without the dark meeting line the facet
reads as glass or as a flat panel. All three appear on every ice plane in the family.

**Every shard, spike and facet roots 2-3 px inside the mass.** Ice pieces come free on the hurt
warp more than anything else in the dex, because they are drawn as separate triangles. The
motion audit is the check; it must read 0 separated.

**Stage growth is a count.** Stage 3 is stage 1 with more edges, more shards, and a taller or
longer silhouette — never stage 1 scaled up. Snowlet to Frostail: four small spine facets become
three braided icicles, the single flat tail becomes a five-blade broom, and the body doubles in
length while the head keeps its trapezoid and its two ear triangles.

**Check tone across a family.** If two stages come out in different colours it is `accent2`
following the second type again. Fix the mass to one tone before believing the silhouette.

**Do not let it read as an ice crystal ball, a snowman, or a puddle.** If the first cut does,
change the mass, not the surface.

**Readability on pale ground.** Frost is the pale line on a pale background, so every Frost
species is checked in an overworld frame as well as a battle frame. If a pale form disappears,
add a dark base rim — a 1 px line under the feet and the body — not a colour change. Both
snow-foxes carry one.
