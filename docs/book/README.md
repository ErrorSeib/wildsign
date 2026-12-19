# Wildsign: The Making of a World — book sources

The 151-page "making of" book about Wildsign, built from the game's own sources.
This folder is the only place in the repository the book touches. The built PDF
goes to `C:\work
elease\wildsign-book\Wildsign-The-Making-of.pdf` and is not
committed.

## Files

| File | What it is |
| --- | --- |
| `PAGE-MAP.md` | The complete 151-page map (generated from `content.mjs` + guide data) |
| `content.mjs` | Front matter, the 8 chapters and the 65 Part One titles; pages 1-31 text |
| `tail-a.mjs`, `tail-b.mjs`, `tail-c.mjs`, `part1-tail.mjs` | Text, quotes and figures for Part One pages 32-68 (chapters 4-8) |
| `theme.css` | A4 page styles, embedded fonts from `C:/Windows/Fonts` |
| `build.mjs` | Renderer: HTML pages, Chromium print-to-PDF, page count check, PNG previews, line pages |
| `gen-map.mjs` | Regenerates `PAGE-MAP.md` from `content.mjs` and `src/game/guide.ts` |

## Build

Needs Node, the repo's `node_modules` (Playwright + esbuild) and the Playwright
Chromium. Run from the repo root `C:/work/wildsign`. Intermediate files
(`book-build.mjs`, `book.html`, `previews/`) go to
`C:/work/release/wildsign-book/build/`; nothing is written outside that folder
and `docs/book/`.

```bash
# regenerate the page map after editing content.mjs
npx esbuild docs/book/gen-map.mjs --bundle --platform=node --format=esm   --outfile=C:/work/release/wildsign-book/build/book-gen-map.mjs
node C:/work/release/wildsign-book/build/book-gen-map.mjs

# build the full book (pages 1-151); see BUILD-NOTES.md for the one-command form
npx esbuild docs/book/build.mjs --bundle --platform=node --format=esm   --external:playwright --outfile=C:/work/release/wildsign-book/build/book-build.mjs
node C:/work/release/wildsign-book/build/book-build.mjs --lines --previews=69,151

# a partial book while checking Part Two (pages 1-68 plus the first N line pages)
node C:/work/release/wildsign-book/build/book-build.mjs --lines-through=10
```

See `BUILD-NOTES.md` for the one-command rebuild, tools, fonts and figure
sources.

`build.mjs` prints pages 1-3 plus the story pages written so far, in one
contiguous run from page 4; it stops at the first page with no body. Pass
`--all-story` to require every page, `--allow-empty` to print placeholders.
`--lines-through=N` appends the first N Part Two line pages (pages 69 to
68+N); `--lines` appends all 83 and then the total must be exactly 151. Each
line member's sprite is checked on the way: `src/game/art/generated/<key>.png`
must exist and be 64x64, and its size on the page is a whole multiple of 64 px
(4x, 3x, 2x).

Figures on story pages: `figure.src` (screenshot, max height in mm), `figure.crop`
(a window of rows on a 1080 px old-vs-new sheet: rows [a,b)) and `figure.band`
(a crop of a roster sheet, x/y in pixels, at page width).

## Rules

- Do not add pages: Part One is 65 pages (book pages 4-68), Part Two is 83
  pages (69-151). Change the title of a page in `content.mjs`, not the count.
- Facts, dates, versions and sizes only from the repo's logs, changelog,
  release notes, review report, `docs/FEEL.md`, `docs/ART.md`, the art sheets
  and git history. Owner quotes stay exact, typos included.
- Field notes in `src/game/creatures.ts` are the authority for every Part Two
  line.
- Fonts embedded: Palatino Linotype (`pala*.ttf`) for display, Georgia
  (`georgia*.ttf`) for text, both from `C:/Windows/Fonts`.

## Preview images

`preview/` holds 14 proof PNGs of pages (110 dpi, 910 px wide): cover, title,
contents, chapter openers, figure pages and sample field-guide lines.
Rebuild them with `--lines --previews=1,2,... --preview-dpi=110 --preview-dir=<dir>`.
