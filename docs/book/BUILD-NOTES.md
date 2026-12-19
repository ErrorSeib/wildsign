# Build notes — Wildsign: The Making of a World

How to rebuild the book PDF from the sources in this folder.

## One command

Run from the repo root `C:\work\wildsign` (Git Bash or any shell):

```bash
npx esbuild docs/book/build.mjs --bundle --platform=node --format=esm \
  --external:playwright --outfile=C:/work/release/wildsign-book/build/book-build.mjs \
  && node C:/work/release/wildsign-book/build/book-build.mjs --lines
```

That writes `C:\work\release\wildsign-book\Wildsign-The-Making-of.pdf`.
The build prints a JSON report: 151 pages, 65 story pages, 83 guide lines,
151 sprites checked (all 64x64), 0 console errors. It fails on any missing
story body, missing sprite, wrong sprite size or page-count mismatch.

`--lines` prints the whole book (pages 1-151). `--lines-through=N` prints
pages 1 to 68+N (used in pass 2). Add `--previews=69,70,150` or
`--previews=all` to also write page PNGs to
`C:\work\release\wildsign-book\build\previews\pNNN.png`. Add
`--preview-dpi=110 --preview-dir=<folder>` for smaller proof PNGs (the 14
files in `docs/book/preview/` were made that way).

To refresh `docs/book/PAGE-MAP.md` after a change to the page titles:

```bash
npx esbuild docs/book/gen-map.mjs --bundle --platform=node --format=esm \
  --outfile=C:/work/release/wildsign-book/build/book-gen-map.mjs \
  && node C:/work/release/wildsign-book/build/book-gen-map.mjs
```

## What it needs

- Windows, Node (built and checked on Node v26.14.0).
- The repository's own `node_modules`: `esbuild` (bundles the TypeScript
  game data and the build script) and `playwright` 1.65.1 with its Chromium
  (prints the HTML pages to PDF). The build script loads Playwright through
  `createRequire('C:/work/wildsign/package.json')`, so it works from the
  release folder.
- Fonts in `C:/Windows/Fonts`, embedded in the PDF:
  Palatino Linotype (`pala.ttf`, `palab.ttf`, `palai.ttf`, `palabi.ttf`) for
  display type, Georgia (`georgia.ttf`, `georgiab.ttf`, `georgiai.ttf`,
  `georgiaz.ttf`) for text. The PDF shows all six faces embedded.
- No network, no server, no game launch. Nothing outside `docs/book/` and
  `C:\work\release\wildsign-book\` is written. The PDF is not committed.

## Where the content comes from

- **Front matter and Part One (pages 1-68):** `content.mjs` (pages 1-31,
  chapters and titles) and `tail-a.mjs`, `tail-b.mjs`, `tail-c.mjs`, merged
  by `part1-tail.mjs` (pages 32-68). Facts come from `CHANGELOG.md`,
  `docs/DEVELOPMENT_LOG.md`, `docs/FEEL.md`, `docs/ART.md`,
  `docs/consistency-review-0.76.305.md`, `HANDOFF.md` and git history.
- **Part Two (pages 69-151):** generated at build time from
  `GUIDE_LINES` in `src/game/guide.ts` (83 lines, 151 species, guide order)
  and `SPECIES` in `src/game/creatures.ts`. Each line shows its members'
  guide numbers (`GUIDE_NO` order), names, types and the species' own
  `flavor` field note, read from the game source, not copied by hand.
- **Sprites:** every line-page sprite is `src/game/art/generated/<name>.png`
  (the final 0.76.305 sprite, 64x64), drawn with nearest-neighbour scaling
  at whole multiples: 4x (256 px) for two-species lines, 2x (128 px) for
  three-species lines, 6x (384 px) for one-species lines. The build checks
  that every file exists and is 64x64. `refrence/incoming/` full-size art is
  not used on line pages; the generated sprite is the final art.

## Where the figures come from

Story-page figures are declared in `content.mjs` / `tail-*.mjs`:

| Page | File | Where it lives | What is shown |
| --- | --- | --- | --- |
| 12 | `pass305-release-title.png` | `shots/ux/` | Title screen of 0.76.305 |
| 37 | `pass96-shop1.png` | `shots/ux/` | Seppa's stall (shop shelf and name) |
| 46 | `pass97-sablet-caught.png` | `shots/ux/` | Sablet caught, guide #119 |
| 49 | `pass305-release-cairn-hollow.png` | `shots/ux/` | Save after CONTINUE on 0.76.305 |
| 54 | `old-vs-new-redraw1.png`, rows 1-4 | `C:/work/review/redraw/` (copy in `shots/art/`) | Pass 1 before/after |
| 55 | `old-vs-new-redraw2.png`, rows 1-4 | same | Pass 2 before/after |
| 56 | `old-vs-new-redraw3.png`, rows 1-4 | same | Pass 3 before/after |
| 57 | `old-vs-new-redraw4.png`, rows 1-4 | same | Pass 4 before/after |
| 58 | `old-vs-new-redraw5.png`, rows 8-11 | same | Shadeling, Veilpup, Monolith, Wildsign |
| 59 | `old-vs-new-redraw6.png`, rows 1-4 | same | Pass 6 before/after |
| 60 | `old-vs-new-redraw7.png`, rows 1-4 | same | Pass 7 before/after |
| 61 | `all-151-final.png`, top band | `C:/work/review/redraw/` | Roster sheet after pass 7 |
| 62 | `all-151-reviewed.png`, top band | `C:/work/review/redraw/` | Reviewed roster sheet (0.76.305) |
| 63 | `consistency-fixes.png`, rows 1-4 | `C:/work/review/redraw/` | Four of the eight review redraws |

The old-vs-new and consistency sheets are 1080 px wide. Each row is a 192 px
box band; rows start at y 130 px with a 211 px pitch and a 19 px gap (measured
from the sheets by pixel scan). The renderer crops whole rows only
(`figure.crop` with rows `[a,b)`), with 3 px of dark margin above and below,
so no piece of a neighbour row shows. The two roster sheets are 1848x2975 px and are
shown as a top band (`figure.band`, x 0-1848, y 0-1080) at full text width,
so the sprite grid is never squashed into a small box.

## Files

| File | Role |
| --- | --- |
| `build.mjs` | Renderer and PDF builder |
| `theme.css` | A4 page styles, fonts, story/open/line/page templates |
| `content.mjs` | Front matter, chapter list, story pages 4-31 |
| `tail-a.mjs`, `tail-b.mjs`, `tail-c.mjs`, `part1-tail.mjs` | Story pages 32-68 |
| `gen-map.mjs` | Writes `PAGE-MAP.md` from the content and guide data |
| `PAGE-MAP.md` | The 151-page map |
| `README.md`, `BUILD-NOTES.md` | Working notes and this file |
