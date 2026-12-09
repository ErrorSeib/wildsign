# Art

## 0. The battler target (0.76.60)

Battle sprites are **bold anime battlers**: saturated jewel colour, crisp highlights, hard cel steps,
a bold single ink outline, and a pose with energy. The rules, in priority order:

1. **Silhouette first.** One thing at a glance. If two shapes are needed to describe it, it fails.
2. **One saturated colour carries it**, in three or four tones, plus a pale belly and one accent. No
   soft gradients. Hard cel steps. Rim light top-left.
3. **A varied eye by family:** quad = slit, blob = round, biped = dot, serpent = hollow. Bigger on
   stage 1. `battlerEye()` in `creatureArt.ts` draws all four.
4. **A pose that shows what the creature does.** Nothing stands dead centre and symmetrical: mid-dig,
   mid-pounce, low and stalking.
5. **Growth inside a line:** stage 1 round and big-headed, stage 2 taller with one new feature, stage 3
   the feature becomes the body's mass.

Built so far: Spriglet, Mossip, Acorny, Vinesque. The rest of the dex still uses the older builds, which
are reachable with `setPaletteMode('old')`.
 audit — palette, silhouettes, frames, tiles

Measured from the code with `scripts/art-audit.ts` (`npm run art:audit`), which
builds the real grids through `creatureGrid()` / `tileGrid()` and counts what they
paint. Numbers below are from the final build (0.76.23); the before column is 0.76.20.

## 1. Where the art comes from

Every creature is **procedural**. There is no creature PNG in the repo: the grid is
computed by `creatureGrid()` in `src/game/creatureArt.ts` and encoded on demand.

| Layer | Source | Count |
| --- | --- | --- |
| Species | `SPECIES` in `creatures.ts` | **155** |
| Body plans (`arch`) | `DRAW` | 6 — quad 50, blob 29, biped 29, avian 20, serpent 15, insect 12 |
| Body-plan slots (`arch#form`) | `FORM_COUNT` | **39** — quad/biped/serpent/avian/insect 6 each, blob 9 |
| Bespoke plans | `FORM_BY_NAME`, `SIGNATURE_BY_NAME`, `SHAPE_BY_NAME` | per-name overrides |
| Authored colour | `TYPE_STYLE` in `types.ts` | **8 types × 4 colours = 32** |
| Tiles | `tileGrid()` + six `ZonePalette`s × 8 fields | 48 authored tile colours |
| People | `looks.ts` | 16×32 sheets, 3 dirs × 3 frames |

Colour was *derived*: `palette()` blends the type colour, `finish()` adds a rim
light and shadow, and every detail call shades again — all by scaling RGB in place.

## 1a. Base shapes (0.76.54)

Six species are built on hand-drawn base sprites from **Willibab, Retromon (itch.io)**:

| species | base sprite |
| --- | --- |
| Spriglet | Firefox |
| Emberling | Firehound |
| Mossip | Ghost |
| Finlet | Fish |
| Pebblit | Turtle |
| Shadeling | Eel |

**Credit: base shapes by Willibab (Retromon, itch.io).** Licence: use and modify in a commercial
game, credit the author, never resell the sprites as assets, never claim them as your own. The base
sprites are **not** in this repo and are not shipped: each one was read for its body plan and the
species was redrawn in our palette, our ink outline and our three tones. The debt is recorded here
and on the review sheet.

## 2. Palette

| | 0.76.20 | final |
| --- | --- | --- |
| Unique colours, idle roster | 1,160 | **58** |
| Median per sprite | 12 | **9** |
| Max per sprite | 35 | **15** |
| Species over 16 | 46 | **0** |
| Hard colour edges per sprite (median) | 546 | 527 |

Worst offenders at 0.76.20: Cloudhound 35, Marshwake 34, Frondrake 33, Staticub 33,
Obsidrake 32, Capacitoad 32.

`src/game/palette.ts` owns the colour now: seven-step hue-shifted ramps per type
(shadows travel toward the cool side of their own hue, highlights toward yellow),
a shared palette of **58** colours, and `snap`/`lift`/`sink`/`blend` that every
derived colour passes through. `creatureArt.ts` imports `lift`/`sink` under its old
`lighten`/`darken` names and snaps the finished grid, so its 237 shading calls were
not rewritten.

## 3. The eye pass (0.76.22)

The first cut of the palette was measured only, and it damaged the art. Looking at
before/after pairs at 4× showed five species whose **dark back saddle came back as a
pale patch** (Frondrake, Fernick, Obsidrake, Capacitoad, Staticub) and one whose
**dark wing turned bright orange** (Batticlaw). Three causes, all fixed in the
module rather than species by species:

1. **Whole-step jumps.** `lift` moved a whole ramp step, so a soft highlight became
   the ramp's top step. It now targets the luminance the call asked for and picks
   the nearest step; the ramp gained two steps (5 → 7) so the nearest step is close.
2. **Shading was not monotonic.** A shadow could return a lighter colour when the
   nearest palette entry sat on a ramp whose steps did not line up. `lift` never
   returns darker, `sink` never returns lighter.
3. **Hue travelled the long way.** Subtracting a fixed 18° from a gold body lands on
   orange — a warm creature read as a different type. Shadows now travel the short
   way toward the cool side of the hue, so gold shadows go olive-brown, blue shadows
   go violet, and warm shadows travel less and lose saturation.

`blend` also stays between its two parents' ramps, so mixing a body with its accent
cannot jump to a third type's highlight.

## 4. Silhouettes

155 masks, filled black, trimmed and compared pairwise (IoU over the union):

- **155 unique, 0 exact duplicates, 0 pairs at IoU ≥ 0.95.**
- 24 pairs at IoU ≥ 0.80, 36 species. Closest: Staticub ~ Frostcub **0.879**,
  Oakenby ~ Stalkthorn 0.874, Cobbleknight ~ Flintlance 0.865 — almost all inside an
  evolution line or on the same body plan.

Looking at the sheets: every silhouette is distinguishable at 1×. No redraw was
done; the near-pairs are listed for the owner to size that job.

## 5. Readability at 1× and on a phone

Detail is measured as hard colour edges per sprite: **546 → 526** (−3.7%), so the
recolour did not flatten the shading. `final-sprites-x1.png` is native size;
`final-sprites-phone.png` samples every other pixel into 48px cells.

**Low-contrast species, fixed on purpose.** Value separation from a mid-tone ground
(0–255, roster median **50**) measured: Mawtide 33, Duskwisp 34, Shadeling 37,
Deepcarapace 38, Coralcrest 38 — the five that disappear into the ground at 1×.
They are in `LOW_CONTRAST` in `creatureArt.ts`, which pushes the body one ramp step
away from the ground, widens the cel band and thickens the pupil. Result: Mawtide
33 → 48, Duskwisp 34 → 45, Shadeling 37 → 50, Deepcarapace 38 → 60, Coralcrest
38 → 39.

Petalash, Batticlaw and Gloomwing were on the same list in the first audit but
measure 55, 65 and 64 — above the median — so they were left alone rather than
darkened for no measured reason.

Coralcrest barely moved (38 → 39 at 0.76.22): its area is two large tan wings that
come from the second type and sit at the ground's own value. That was never a
palette job, and 0.76.23 redrew the wings — see §5b.

### 5b. Coralcrest's wings, redrawn (0.76.23)

The wings were one flat triangle per side, filled with the Stone accent2 and
spanning almost the whole 64-unit grid. At 1× they read as paper planes, and the tan
sat at the ground's own value, so the wing mass disappeared into the grass and the
body was all that was left of the sprite.

The replacement is a **scalloped crystal fan per side**: root at the shoulder, three
points on the outer edge, two notches between them, a `dark` band along the underside
and `light` on the points, plus a three-facet crest and (at detail ≥ 2) a fourth
point between crest and first lobe. All of it is the existing palette — accent2 mid,
dark under, light edges — and nothing else in the file changed.

**Measured, honestly: contrast is unchanged at 48** (roster median 57, vsGround 40).
The metric is an area average, so moving the value step from the wing's mass to its
edges moves no average. What changed is the silhouette — a fan of crystal points
instead of two slabs — and `final-sprites-x1.png` is where to judge it. Coralcrest
stays in `LOW_CONTRAST`; if it still reads weak at 1× the next step is the body, not
the wings.

## 6. Animation frames

Attack, hurt and faint are generated by the same code as idle. Audited the same way:
**58 unique colours across all four poses, 0 off-palette pixels, max 15 per sprite**
(median 9). The pose set is one world with the idle sprite; nothing to reconcile.

## 7. Tiles

Tiles are a **separate palette and stay one**: 657 tile renders across the zones
produce **624 unique colours**, of which 1 is in the creature palette. The world's
colours are authored per zone (48 fields) and are not repainted.

What they did not share was the **light**. The creatures are lit warm-over-cool by
their ramps; the tiles were shaded by plain RGB scaling, so the world read flat next
to them. `tileArt.ts` now shades through `hueLift`/`hueSink` — the same rule, applied
to the tile's own colour without snapping it into the creature palette. Base fills,
water, paths and trees are untouched; only speckles, edges and shadow steps moved,
and the world screenshot is indistinguishable at a glance.

Relationship, judged by eye on `final-world-1366x768.png`: one game. The creatures
are more saturated than the ground, which is the point — a creature has to read at
1× against grass — and the shared lighting is what stops that reading as pasted on.

## 8. What is still weak

- **Coralcrest** (48): wings redrawn in 0.76.23 from two flat tan triangles to a
  scalloped crystal fan with a dark underside. Contrast did not move; the silhouette
  and the ground separation on the wing edge did.
- **Shadeling / Duskwisp** are lighter than their names imply; they read better now
  but a "shade" creature is no longer dark. Deliberate trade for readability.
- **Warm types trend one step lighter** than at 0.76.20 (Staticub, Capacitoad,
  Obsidrake). Their contrast is better; their mid-tone richness is slightly less.
- **24 silhouette near-pairs** untouched.
- **Tile palette** is still 624 colours, tied to the creatures by lighting only.
