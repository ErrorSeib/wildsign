# Wildsign: The Making of a World — book sources

The 151-page "making of" book about Wildsign, built from the game's own sources.
This folder is the only place in the repository the book touches. The built PDF
goes to `C:\workelease\wildsign-book\Wildsign-The-Making-of.pdf` and is not
committed.

## Files

| File | What it is |
| --- | --- |
| `PAGE-MAP.md` | The complete 151-page map (generated from `content.mjs` + guide data) |
| `content.mjs` | Front matter, the 8 chapters and the 65 Part One entries (text and/or title) |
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

# build the PDF from the written pages only (pass 1: pages 1-31)
npx esbuild docs/book/build.mjs --bundle --platform=node --format=esm   --external:playwright --outfile=C:/work/release/wildsign-book/build/book-build.mjs
node C:/work/release/wildsign-book/build/book-build.mjs --previews=1,2,3,4,5,17,20,27

# full book once every Part One page has a body (151 pages, adds Part Two)
node C:/work/release/wildsign-book/build/book-build.mjs --lines
```

`build.mjs` prints only pages 1-3 plus the story pages written so far, in one
contiguous run from page 4; it stops at the first page with no body. Pass
`--all-story` to require every page, `--allow-empty` to print placeholders, and
`--lines` to append the 83 Part Two line pages (then the total must be exactly
151).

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
