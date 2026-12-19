// Writes docs/book/PAGE-MAP.md from content.mjs and the game's guide data.
// Bundle and run from C:/work/wildsign:
//   npx esbuild docs/book/gen-map.mjs --bundle --platform=node --format=esm --packages=external --outfile=C:/work/release/wildsign-book/build/gen-map.mjs && node C:/work/release/wildsign-book/build/gen-map.mjs

import fs from 'node:fs';
import { GUIDE_LINES } from '../../src/game/guide';
import { SPECIES } from '../../src/game/creatures';
import { CHAPTERS, FRONT, STORY } from './content.mjs';
import { TAIL } from './part1-tail.mjs';

TAIL.forEach((t, i) => {
  const s = STORY[28 + i];
  if (!s || s.chapter !== t.chapter) throw new Error('Tail page mismatch at ' + (32 + i));
  Object.assign(s, t);
});

const ROOT = 'C:/work/wildsign';
const OUT = ROOT + '/docs/book/PAGE-MAP.md';
const OUTLINE = 'C:/work/release/wildsign-book/build/PAGE-MAP.outline.md';

if (GUIDE_LINES.length !== 83) throw new Error('Expected 83 guide lines, got ' + GUIDE_LINES.length);
const guideTotal = GUIDE_LINES.reduce((n, l) => n + l.length, 0);
if (guideTotal !== 151) throw new Error('Expected 151 guide species, got ' + guideTotal);

const byId = new Map(SPECIES.map((s) => [s.id, s]));
const L = [];
const p = (s = '') => L.push(s);

p('# Wildsign: The Making of a World — Page Map');
p();
p('The complete 151-page map of the book. **151 PDF pages, exactly.**');
p();
p('- **Format:** A4 portrait, full colour, one print-ready PDF at `C:\\work\\release\\wildsign-book\\Wildsign-The-Making-of.pdf` (not committed).');
p('- **Sources of truth:** this map is generated from `docs/book/content.mjs` (Part One) and the game\'s own `GUIDE_LINES` / `SPECIES` data (Part Two). Rebuild with `docs/book/gen-map.mjs`.');
p('- **Status:** pass 3 finished the book. Pages 1-68 are written and in the PDF; Part Two (pages 69-151) was built from the guide data and all 83 line pages were checked by eye. The PDF has 151 pages (151 page objects, /Count 151).');
p();
p('## Summary');
p();
p('| Pages | Count | What |', '| --- | --- | --- |');
p('| 1 | 1 | Cover |');
p('| 2 | 1 | Title and credits |');
p('| 3 | 1 | Contents |');
p('| 4-68 | 65 | Part One: the making of the game. 8 chapters, one idea per page |');
p('| 69-151 | 83 | Part Two: the art book. One page per evolution line, 151 species, guide order |');
p('| **1-151** | **151** | **Total** |');
p();
p('## Part One — The Making Of (pages 4-68, 65 pages)');
p();
p('| Chapter | Pages | Title |', '| --- | --- | --- |');
for (const c of CHAPTERS) p(`| ${c.n} | ${c.span} | ${c.title} |`);
p();

// A page counts as written only if it and every story page before it is written.
let lastWritten = -1;
for (let i = 0; i < STORY.length; i++) {
  const s = STORY[i];
  const w = s.kind === 'open' || (Array.isArray(s.body) && s.body.length > 0);
  if (!w || (i > 0 && lastWritten !== i - 1)) break;
  lastWritten = i;
}
let storyIdx = 0;
for (const c of CHAPTERS) {
  p(`### Chapter ${c.n} — ${c.title} (pages ${c.span})`);
  p();
  p('| Page | Kind | Title | Status |', '| --- | --- | --- | --- |');
  while (storyIdx < STORY.length && STORY[storyIdx].chapter === c.n) {
    const s = STORY[storyIdx];
    const page = 4 + storyIdx;
    const done = storyIdx <= lastWritten;
    p(`| ${page} | ${s.kind === 'open' ? 'chapter opener' : 'one idea'} | ${s.title.replace(/\|/g, '\\|')} | ${done ? (storyIdx <= 27 ? '**written** (pass 1)' : '**written** (pass 2)') : '*to write*'} |`);
    storyIdx++;
  }
  p();
}
if (storyIdx !== STORY.length) throw new Error('STORY chapter mapping ended early');

p('## Part Two — The Art Book (pages 69-151, 83 pages)');
p();
p('One page per evolution line in field-guide order (the order of `GUIDE_LINES`). Each member stands on its line\'s page with its big final 0.76.305 sprite from `src/game/art/generated/` (nearest-neighbour upscale; `refrence/incoming/` full-size art may be used where it reads better), its guide number, name, type or types, and one line from its own field notes. Sprites are large; single-species lines get the biggest.'); p();
p('| Page | Line | Guide nos. | Members |', '| --- | --- | --- | --- |');
let no = 0;
GUIDE_LINES.forEach((members, i) => {
  const from = no + 1;
  no += members.length;
  const names = members.map((m) => m.name).join(' → ');
  p(`| ${69 + i} | ${i + 1} | #${String(from).padStart(3, '0')}${members.length > 1 ? '–#' + String(no).padStart(3, '0') : ''} | ${names} |`);
});
// guide numbers asserted above; keep the field-note authority note:
p();
p('Field notes: each species line is its own `flavor` text from `src/game/creatures.ts` (no invented text). Where a line has no note for a stage, the renderer falls back to the family note; this is checked when Part Two is built in pass 2.');
p();

p('## Notes for later passes');
p();
p('- Part One must stay at 65 pages (pages 4-68). Do not add or remove rows in `STORY` without keeping the total at 151.');
p('- Part Two is exactly 83 pages: do not split or merge guide lines. The renderer prints them from `GUIDE_LINES`.');
p('- Every fact, date, version and size used on a page must be visible in `docs/DEVELOPMENT_LOG.md`, `CHANGELOG.md`, `docs/releases/`, `docs/consistency-review-0.76.305.md`, `HANDOFF.md`, `docs/FEEL.md`, `docs/ART.md`, the review sheets or git history. Quote the owner exactly, typos included.');
p('- The renderer is `docs/book/build.mjs` with `docs/book/theme.css`; build with `docs/book/README.md`.');

fs.writeFileSync(OUT, L.join('\n') + '\n', 'utf8');
fs.mkdirSync('C:/work/release/wildsign-book/build', { recursive: true });
const outline = ['# Page map (compact)', ''];
outline.push('1 Cover — Wildsign: The Making of a World');
outline.push('2 Title + credits — by ErrorSeib, made with Buffy');
outline.push('3 Contents');
STORY.forEach((s, i) => outline.push(`${4 + i} ${s.kind === 'open' ? '[CHAPTER] ' : ''}${s.title}`));
GUIDE_LINES.forEach((members, i) => outline.push(`${69 + i} ${members.map((m) => m.name).join(' → ')}`));
fs.writeFileSync(OUTLINE, outline.join('\n') + '\n', 'utf8');
console.log('wrote', OUT, 'lines:', L.length, 'story entries:', STORY.length, 'guide pages:', GUIDE_LINES.length, 'species:', guideTotal);
