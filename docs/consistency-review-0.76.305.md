# Consistency review of all 151 sprites — 0.76.305

One careful pass over every guide species' in-game sprite (the 105 redraws from passes 1–7 and the 46 earlier
generated sprites sooner), with the same standard for both groups. Art only; no stat, move, encounter, save or
layout change. The redraws and this review are now done; the next job can be a fresh desktop build.

## How the review was done

- Built review sheets from the real game renderer (`creatureGrid(species, 0, 'idle')`), the same grid the game draws:
  - **All 151 at game size (1x, 64 px)** on three backgrounds: mid grey `#58606a`, light parchment `#e6dfcf` and
    dark `#1c2026`, so pale, dark and low-contrast sprites show up.
  - **All 151 at 3x (192 px)** in guide order, grouped in 83 evolution-line boxes with stages left to right, on four
    pages, so every family could be compared side by side.
  - **A shortlist sheet** of the doubtful sprites at 64 px on all three backgrounds, in a 96 px box, and at 3x.
  - **The full-size incoming art** of every sprite I decided to change.
- Alongside the eye, measured each sprite's rendered colour count, ink (outline) share, mean saturation and mean
  value, to find outliers: lowest saturation (Frostcub 7%, Pipwing 12%, Flurrend 12%, Wickling 12%, Snowveil 12%,
  Cloudpup 13%, Flintlet 13%, Breezlet 13%), palest (Snowveil 90%, Flurrend 89%, Driftwing 84%, Finlet 84%),
  darkest (Stormcrow 34%, Cinderpup 34%, Deepcarapace 35%, Fernick 40%), least outline (Eelip 3%, Breezlet 3%,
  Fluffin 5%, Pipwing 5%) and fewest colours (Chirpet 12, Frostjaw 12, Swifttail 12).
- Judged each sprite for: saturation and palette strength, real shading and form, line weight and outline,
  colour count (floor 12, usual 13–18), contrast on light and dark, silhouette at 1x, pose that is clear and alive,
  and fit with the warm saturated shaded pixel look of the rest of the roster.
- **Eight sprites failed and were redrawn. The other 143 were judged to hold up and were not touched.**

## Flagged and changed (8)

| Species | Why it was flagged | What changed | Colours old -> new |
|---|---|---|---|
| Eelip | Flat sandy-beige eel, thin broken outline (3% ink), soft washed shading, one eye, no Volt cue; weak next to Sitherin and Mawtide. | Glossy turquoise-and-gold eel with coral-orange fins, looped round a rusty iron pipe with cyan-yellow lightning, big amber eyes and a cheeky grin. | 18 -> 18 |
| Breezlet | Plain white wisp with a thin outline (3% ink) that nearly vanished on light backgrounds; read as an egg with a tail, not a wind sprite. | Turquoise-and-mint roly-poly gust sprite with a feather tuft, pink cheeks, swirl tail, little breeze puffs and strong dark ink. | 18 -> 18 |
| Pipwing | Pale cream chick, washed out (12% saturation, 5% ink) next to Swoopclaw and Galecrest, and it did not carry its pebble from the field note. | Russet-and-bronze downy hawk chick with teal-blue shadows, hooked gold beak, determined amber eyes and both feet on a big blue-grey river pebble. | 18 -> 18 |
| Frostcub | Lowest saturation in the roster (7%): a nearly colourless white fox-like cub, off its note (round bear cub with a fishing-hook claw). | Round white polar-bear cub with bright sky-blue, cobalt and turquoise shadow shapes, raised fishing-hook claw, breath fog, fishing hole in aqua ice with a tiny orange fish. | 18 -> 18 |
| Chirpet | Washed lavender long-tailed bird, lowest colour count (12), off its note ("all gape and no neck"): read as a small crow, not a singing squab. | Round magenta-and-violet squab with a wide singing gape, raised stub wings, stub tail, perky crest, orange feet and a gold music note. | 12 -> 14 |
| Fernick | Near-black muddy cat (40% value) that sank into the dark background; weak next to bright Frondrake and Elderfrond. | Bright emerald-and-lime fern-furred kit with chestnut face and paws, a tall golden-lime frond and strong ink. | 18 -> 18 |
| Cobblet | Pale, low-contrast blue-grey stack; read as a washed dumpling, not river stones. | Warm golden-tan, cream and slate river-stone stack with emerald moss, big amber eyes, a tilted top stone, a stone foot mid-step and little effort splashes. | 18 -> 16 |
| Creepcap (known item) | The stalk was white and pale lavender and blended into the background at 1x; only the cap carried the sprite. | Same crimson cap, cyan gills and gold rim; the stalk is now warm golden-cream and apricot with orange shading, so the body reads clearly. | 14 -> 14 |

Each new drawing is full-size art in `refrence/incoming/`, intaken with `scripts/art-intake.ts` to
`src/game/art/generated/` and the generated index. All eight keys are in `art.redraw.json` (`Pipwing` was added
during this pass: its intake first kept the old colour mapping because it was missing from the list, so the key
was added and the intake re-run for all eight). The old-vs-new sheet is
`C:/work/review/redraw/consistency-fixes.png` (copy in `shots/art/`).

## Code found during the fixes

Five leftover code-surgery blocks in `nudgeOutline` (`src/game/creatureArt.ts`) were written for the old drawings
and ran on top of the new generated pictures:

- **Pipwing** cleared the whole grid and drew a code chick, so the generated picture never showed.
- **Chirpet**, **Fernick**, **Cobblet** and **Breezlet** cut away parts of the drawing and added old-coloured shapes,
  which distorted the new pictures and added colours (Cobblet came out at 19 colours).

All five blocks were removed. The reviewed sprites are now the drawings as drawn. The light pass (`LIGHT_PASS` in
`creatureLight.ts`) was left as it is for this pass; it is the established pipeline for every generated sprite.

## Judged fine (143) — borderline ones looked at and kept

- **Pale ice and pastel sprites, kept:** Snowveil (a shroud spirit; clear silhouette and strong outline on all three
  backgrounds), Flurrend and Flurrit (pale yeti pair, consistent with each other and heavily outlined), Wickling (a
  candle imp; cream wax is the point, shape and face read at 1x), Cloudpup and Cloudhound (white fluffy dog next to
  blue hound), Flintlet and Flintlance (pale flint pair, shaded and strongly outlined), Snowlet, Frostail, Finlet,
  Driftling, Driftwing, Petalpuff, Petalash, Bubblet, Kittenwing, Foamwright, Krakenet, Tempetrel, Rayfin, Skatide,
  Chillbug, Icikle and Permafrost. All keep clear ink outlines and form; none disappears at game size.
- **Dark sprites, kept:** Coalit (heavy ink but a clear coal-snake shape with a bright flame crack), Obsidrake,
  Stormcrow, Cinderpup, Pyrewolf, Charhide, Deepcarapace, Shellclaw, Sablet, Umbrawraith, Charco, Ashling and
  Shadow-style lines: dark by design but with bright seams, eyes or accents that read on every background.
- **Simple shapes, kept:** Vinesque (bright green coil, very readable at 1x), Driftling, Fluffin, Stalklet,
  Sunbloom, Rootling: simple but shaded, saturated and clearly outlined.
- **All other guide sprites (the large majority):** checked at 1x on grey, light and dark and at 3x in their lines;
  they share the same warm saturated shaded pixel look — ink outlines, highlight, midtone and shadow shapes, 13–18
  colours — and were left unchanged.

## Result

- Roster sheet `C:/work/review/redraw/all-151-reviewed.png` (copy in `shots/art/all-151-reviewed.png`): 83 lines,
  151 species in guide order, 128 px sprites with name, guide number and colour count. Rendered colour counts:
  min 12 (Frostjaw, Swifttail, both kept), median 17, max 18; none below 12.
- `art:audit`: 155 species; sprite colours min 12, median 16, max 18; silhouette median 0.292, worst Mossheart 0.161
  (information only; every species has ink); people 137/137, props 27/27, 0 off-palette.
- `art:motion`: worst 0.884 Coalit vs Sablet (attack f0), 0 ink separated.
- Gates: tsc 0; `npm test` 0; build 0; `art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0.
  No installer; the game was not launched; `perf:budget` not run.
- Sheets: `C:/work/review/redraw/all-151-reviewed.png`, `C:/work/review/redraw/consistency-fixes.png`
  (copies in `shots/art/`).
