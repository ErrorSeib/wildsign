# Creature art — the contract

How a Wildsign creature becomes pixels, in the order the code runs, and the rules that keep the
cast coherent. Read this before touching `src/game/creatureArt.ts`; it is the map that stops the
next pass re-deriving decisions that already cost a whole iteration.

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

Current state: **0** pairs at or above 0.90 across 155 species, 1,881 at or above 0.62, and 0
species with a detached mass. Limbs are articulated on the six shared plans (v0.64.0); the next
anatomical target is the ~70 lines that still draw their bodies from the same ellipse stack.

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
