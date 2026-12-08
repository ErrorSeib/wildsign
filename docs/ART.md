# Art audit — palette and silhouettes

Measured from the code at **0.76.20**, changed at **0.76.21**. Every number below
was produced by `scripts/art-audit.ts` (`npm run art:audit`), which builds the real
grids through `creatureGrid()` and counts what they actually paint. Nothing here is
quoted from an older doc.

## 1. Where the art comes from

Every creature is **procedural**. There is no creature PNG in the repo: the grid is
computed by `creatureGrid()` in `src/game/creatureArt.ts` (7,360 lines) and encoded
on demand. The only raster assets in the game are UI and icons.

| Layer | Source | Count |
| --- | --- | --- |
| Species | `SPECIES` in `creatures.ts` | **155** |
| Body plans (`arch`) | `DRAW` | 6 — quad 50, blob 29, biped 29, avian 20, serpent 15, insect 12 |
| Body-plan slots (`arch#form`) | `FORM_COUNT` | **39** — quad/biped/serpent/avian/insect 6 each, blob 9 |
| Bespoke plans | `FORM_BY_NAME`, `SIGNATURE_BY_NAME`, `SHAPE_BY_NAME` | per-name overrides |
| Authored colour | `TYPE_STYLE` in `types.ts` | **8 types × 4 colours = 32** |
| People | `looks.ts` (`SKIN_TONES`, `Look`) | 16×32 sheets, 3 dirs × 3 frames |

Colour is *derived*, not authored. `palette()` (`creatureArt.ts:223`) takes the
type's `main`/`light`/`dark`/`ink`, blends the second type in with `mix()`, and
produces `body / light / dark / belly / accent / accent2`. `finish()` (`:248`)
then adds a rim light `lighten(c, 0.28)` and a shadow `darken(c, 0.3)`. Before
0.76.21 all of that was straight RGB scaling: same hue, higher or lower value.

That is the root of the colour count. A sprite takes its six derived colours, then
detail calls shade them again, each call landing on a fresh RGB triple.

## 2. Palette, before the change

`npm run art:audit` at 0.76.20, idle frame, all 155 species:

- **1,160 unique colours** across the roster.
- Per sprite: min **5**, median **12**, max **35**.
- **46 species over 16 colours.**
- Worst: Cloudhound **35**, Marshwake **34**, Frondrake **33**, Staticub **33**,
  Obsidrake **32**, Capacitoad **32**, Frostcub **30**, Fernick **29**.
- Most-shared three: `#0a0c11` in 155 sprites (ink), `#f7f6f0` in 112,
  `#ffffff` in 82.

Against the GBA discipline the game is aiming at — one shared palette, **≤16
colours per sprite**, **3–4 step hue-shifted ramps** — the roster was spending
1,160 colours to draw 155 creatures authored from 32.

## 3. Silhouettes

Every species filled solid black, trimmed to its bounding box, compared pairwise on
the trimmed mask (`scripts/art-audit.ts`, IoU over the union):

- **155 unique masks.**
- **0 exact duplicate groups.**
- **0 pairs at IoU ≥ 0.95** — no species is indistinguishable from another.
- 24 pairs at IoU ≥ 0.80, touching 36 species. Closest: Staticub ~ Frostcub
  **0.879**, Oakenby ~ Stalkthorn 0.874, Cobbleknight ~ Flintlance 0.865.

So the finding is *not* duplication. The silhouettes are distinct. The residual job
is 24 **near**-pairs, and they are almost all inside an evolution line or between
two species on the same body plan, which is the acceptable case. The count is
reported here so the owner can judge whether redrawing them is worth a pass; this
change did not touch any silhouette (the mask comparison is identical before and
after).

Sheets, for eyes rather than numbers: `wildsign-review/silhouettes-x1.png` and
`silhouettes-x4.png` beside the sprite sheets.

## 4. Readability at 1× and at phone size

A sprite is a 96×96 grid, drawn at 96px on desktop. `wildsign-review/*-sprites-x1.png`
is that native size; `wildsign-review/*-sprites-phone.png` is the same grid sampled
every other pixel into 48px cells, which is roughly what a phone shows.

The measurable part of "still reads" is detail retention, counted as hard colour
edges per sprite (a pixel whose colour differs from the one above it). Quantising the
palette could have flattened the shading into blocks; measured:

- Edges per sprite, median **546 → 522** (−4.4%), min **228 → 220**.

Structure survived, so the palette lock is a recolour rather than a simplification.

**One shading pattern, by construction.** `finish()` applies the same rim-light and
shadow rule to all 155 species, with no per-species lighting model. All 155 therefore
share one shading pattern — that is unchanged by this pass and is the reason the
palette lock helps: the ramp is now explicit instead of implicit and inconsistent.

Not measured: which individual sprites lose their eyes or limb separation below 4×.
That needs a human eye on the sheets; the numbers above only say the hard edges are
still there.

## 5. The change: `src/game/palette.ts`

One module, one import boundary, no call site rewritten.

- `rampOf(hex)` — five steps of one hue. Shadows move **−24° toward blue-violet**,
  highlights **+20° toward yellow**, with saturation falling as the value rises.
- `SHARED_PALETTE` — **45 colours**: the 8 type ramps (5 steps each), each type's
  ink and light, plus ink, paper and white.
- `snap(hex)` — nearest palette colour, so a sprite cannot invent one.
- `lift` / `sink` — move one step along the colour's own ramp, named for what they
  do.
- `creatureArt.ts` imports `lift as lighten`, `sink as darken`, wraps `mix` in
  `snap`, and snaps the finished grid. Its 237 shading calls are unchanged.

After the change, same audit:

| | before | after |
| --- | --- | --- |
| Unique colours | 1,160 | **45** |
| Median per sprite | 12 | **8** |
| Max per sprite | 35 | **14** |
| Species over 16 | 46 | **0** |
| Colours per sprite, min | 5 | 4 |
| Hard edges, median | 546 | 522 |

`scripts/smoke.ts` now fails if any sprite paints an off-palette colour or spends
more than 16, so this cannot drift back one hex at a time.

### Which species changed most

Frondrake 33 → 7, Cloudhound 35 → 9, Staticub 33 → 7, Capacitoad 32 → 7,
Obsidrake 32 → 8, Frostcub 30 → 6, Fernick 29 → 6, Marshwake 34 → 13.

### Which are still weak

Eight species did not change a single colour — they were already inside the budget,
so their problem was never colour: Petalash 11, Deepcarapace 9, Mawtide 11,
Coralcrest 7, Batticlaw 9, Shadeling 5, Duskwisp 5, Gloomwing 11. Whatever is
weak in those is silhouette, pose or contrast, and belongs to a redraw pass.

## 6. Deliberately not done

- **No silhouette was redrawn.** The 24 near-pairs at IoU ≥ 0.80 are untouched.
- **Tiles were not changed.** They come from six `ZonePalette`s × 8 fields (48
  authored colours) plus their own shading, which is a separate job from creature
  sprites.
- **Animation frames are not audited yet.** This measured the idle frame only; the
  attack, hurt and faint poses reuse the same palette but were not counted.
