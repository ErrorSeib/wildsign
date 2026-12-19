// Wildsign: The Making of a World — deterministic PDF builder.
// Usage (from C:/work/wildsign, after esbuild bundles this file to the build dir):
//   node C:/work/release/wildsign-book/build/build.mjs [--previews=1,2,3,27]
// Writes the HTML, the PDF and (on request) page PNG previews into
// C:/work/release/wildsign-book/. Nothing in the game tree is touched.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('C:/work/wildsign/package.json')('playwright');
import { GUIDE_LINES } from '../../src/game/guide';
import { SPECIES } from '../../src/game/creatures';
import { CHAPTERS, FRONT, STORY } from './content.mjs';

const ROOT = 'C:/work/wildsign';
const OUT = 'C:/work/release/wildsign-book';
const BUILD = OUT + '/build';
const PREVIEWS = BUILD + '/previews';
const PDF = OUT + '/Wildsign-The-Making-of.pdf';
const TOTAL_PLANNED = 151;

const args = process.argv.slice(2);
const allowEmpty = args.includes('--allow-empty');
const previewArg = args.find((a) => a.startsWith('--previews='));
const previewList = previewArg
  ? previewArg.slice('--previews='.length).split(',').filter(Boolean).map((s) => s === 'all' ? 'all' : Number(s))
  : [];

const asset = (rel) => 'file:///' + (ROOT + '/' + rel).replace(/\\/g, '/');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

fs.mkdirSync(BUILD, { recursive: true });
if (previewList.length) fs.mkdirSync(PREVIEWS, { recursive: true });

const css = fs.readFileSync(ROOT + '/docs/book/theme.css', 'utf8');

// ---------- page renderers ----------

function pageAttrs(n, cls) {
  return `class="page ${cls}" data-page="${n}"`;
}

function foot(n) {
  return `<footer class="ft"><span class="pn">${n}</span></footer>`;
}

function renderCover(n) {
  const c = FRONT.cover;
  const art = c.sprites.map((k) => `<img src="${asset(`src/game/art/generated/${k}.png`)}" alt="${esc(k)}">`).join('');
  return `<section ${pageAttrs(n, 'cover')}>
  <div class="frame"></div>
  <div class="kicker">A Vespera Chronicle</div>
  <h1>${esc(c.title)}</h1>
  <div class="sub">${esc(c.subtitle)}</div>
  <div class="subrule"></div>
  <div class="line">151 species &middot; 83 lines &middot; one valley</div>
  <div class="art">${art}</div>
  <div class="horizon"></div>
  <div class="author">${esc(c.author)}</div>
  <div class="credits">${esc(c.credits)}</div>
</section>`;
}

function renderTitle(n) {
  const t = FRONT.title;
  return `<section ${pageAttrs(n, 'titlepage')}>
  <div class="inner">
    <div class="mark"></div>
    <div class="kicker">${esc(t.kicker)}</div>
    <h1>${esc(t.title)}</h1>
    <div class="sub">${esc(t.subtitle)}</div>
    <div class="rule"></div>
    <div class="author">${esc(t.author)}</div>
    <div class="credits">${esc(t.credits)}</div>
    <div class="note">${esc(t.note)}</div>
  </div>
  <div class="edition">${esc(t.edition)}</div>
  ${foot(n)}
</section>`;
}

function renderContents(n) {
  const chapters = CHAPTERS.map((c) => `<li>
      <span class="no">${c.n}</span>
      <span class="t">${esc(c.title)}</span>
      <span class="dots"></span>
      <span class="pg">${c.page}</span>
    </li>`).join('\n    ');
  return `<section ${pageAttrs(n, 'contents')}>
  <div class="content">
    <h1>Contents</h1>
    <div class="rule"></div>
    <div class="part">
      <h2>Part One</h2>
      <div class="parttitle">The Making Of</div>
      <ol>
    ${chapters}
      </ol>
    </div>
    <div class="part parttwo">
      <h2>Part Two</h2>
      <div class="parttitle">The Art Book &mdash; The Field Guide</div>
      <p><b>83 evolution lines, 151 species, pages 69&ndash;151.</b> One line per page in field-guide order, from #001 to #151. Every creature stands with its final 0.76.305 sprite, its name, number, type or types, and one line from its own field notes.</p>
    </div>
    <div class="colophon">Wildsign: The Making of a World. Built from the game&rsquo;s own sources, changelog and development log at version 0.76.305.</div>
  </div>
  ${foot(n)}
</section>`;
}

function renderOpen(n, s, chapter) {
  return `<section ${pageAttrs(n, 'open')}>
  <div class="dark-sky"></div>
  <div class="frame"></div>
  <div class="inner">
    <div class="kicker">${esc(chapter.kicker)}</div>
    <h1>${esc(s.title)}</h1>
    <div class="rule"></div>
    <div class="lead">${esc(s.lead)}</div>
  </div>
  <div class="chapno">${String(chapter.n).padStart(2, '0')}</div>
  ${foot(n)}
</section>`;
}

function renderStory(n, s, chapter) {
  if (!Array.isArray(s.body) || !s.body.length) {
    if (!allowEmpty) throw new Error(`Page ${n} ("${s.title}") is planned in the map but not written yet.`);
  }
  const longTitle = s.title.length > 44;
  const ps = (s.body || ['[To be written in a later pass.]']).map((p) => `<p>${esc(p)}</p>`).join('\n      ');
  const quote = s.quote ? `<blockquote class="pull">&ldquo;${esc(s.quote)}&rdquo;<cite>the owner, quoted in the project log</cite></blockquote>` : '';
  const fig = s.figure ? `<figure><img src="${asset(s.figure.src)}" alt="${esc(s.figure.caption || '')}" style="max-height:${s.figure.maxHeight || '72mm'}"><figcaption>${esc(s.figure.caption || '')}</figcaption></figure>` : '';
  return `<section ${pageAttrs(n, 'story')}>
  <header class="rh"><span class="rh-ch">Chapter ${chapter.n} &middot; ${esc(chapter.title)}</span><span class="rh-book">Wildsign: The Making of a World</span></header>
  <div class="content">
    <div class="kicker">${esc(chapter.kicker)}</div>
    <h1${longTitle ? ' class="long"' : ''}>${esc(s.title)}</h1>
    <div class="rule"></div>
    <div class="prose">
      ${ps}
    </div>
    ${quote}
    ${fig}
  </div>
  ${foot(n)}
</section>`;
}

// Part Two: one evolution line per page. guideIndex is 0..82 in GUIDE_LINES.
function renderLine(n, lineIndex) {
  const members = GUIDE_LINES[lineIndex];
  if (!members) throw new Error('No guide line ' + lineIndex);
  let guideNo = 0;
  for (let i = 0; i < lineIndex; i++) guideNo += GUIDE_LINES[i].length;
  const rows = members.map((sp, i) => {
    const no = guideNo + i + 1;
    const spName = SPECIES.find((s) => s.id === sp.id) || sp;
    const types = (sp.types || []).join(' &middot; ') || '';
    const png = spKey(sp);
    const size = members.length === 1 ? '280px' : members.length === 2 ? '190px' : '130px';
    return `<div class="member">
      <img src="${asset(`src/game/art/generated/${png}.png`)}" alt="${esc(sp.name)}" style="width:${size};height:${size}">
      <div class="meta">
        <div class="no">#${String(no).padStart(3, '0')}</div>
        <div class="name">${esc(sp.name)}</div>
        <div class="types">${types}</div>
        <div class="note">&ldquo;${esc(sp.flavor || spName.flavor || '')}&rdquo;</div>
      </div>
    </div>`;
  }).join('\n');
  const lineTitle = members.map((m) => m.name).join(' &middot; ');
  return `<section ${pageAttrs(n, 'linepage')}>
  <header class="rh"><span class="rh-ch">Part Two &middot; The Field Guide</span><span class="rh-book">Wildsign: The Making of a World</span></header>
  <div class="content">
    <div class="kicker">Evolution line ${lineIndex + 1} of ${GUIDE_LINES.length}</div>
    <h1>${lineTitle}</h1>
    <div class="members">
${rows}
    </div>
  </div>
  ${foot(n)}
</section>`;
}

function spKey(sp) {
  return String(sp.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

// ---------- assemble ----------

const storyByChapter = new Map();
for (const s of STORY) storyByChapter.set(s.chapter, CHAPTERS.find((c) => c.n === s.chapter));

const pages = [];
pages.push(renderCover(1));
pages.push(renderTitle(2));
pages.push(renderContents(3));

const allStory = args.includes('--all-story');
let stoppedAt = null;
STORY.forEach((s, i) => {
  const n = 4 + i;
  const chapter = storyByChapter.get(s.chapter);
  if (!chapter) throw new Error('Unknown chapter ' + s.chapter);
  const written = s.kind === 'open' || (Array.isArray(s.body) && s.body.length > 0);
  if (!written && !allowEmpty && !allStory) stoppedAt = stoppedAt === null ? n : stoppedAt;
  if (stoppedAt !== null && !allowEmpty && !allStory) return;
  if (s.kind === 'open') pages.push(renderOpen(n, s, chapter));
  else pages.push(renderStory(n, s, chapter));
});
// Written pages must be contiguous from page 4 (checked below).

// Part Two pages are only built when their switch is on (pass 2+).
const withLines = args.includes('--lines');
if (withLines) {
  GUIDE_LINES.forEach((_, idx) => pages.push(renderLine(69 + idx, idx)));
}

const writtenStory = pages.length - 3;
if (!allowEmpty && !withLines && pages.length !== 3 + writtenStory) throw new Error(`Page gap: ${pages.length} built, expected ${3 + writtenStory}`);
const pdfPageCount = pages.length;
if (pdfPageCount > TOTAL_PLANNED) throw new Error(`Too many pages: ${pdfPageCount} > ${TOTAL_PLANNED}`);
if (withLines && pdfPageCount !== TOTAL_PLANNED) throw new Error(`Full book must be ${TOTAL_PLANNED} pages, got ${pdfPageCount}`);

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Wildsign: The Making of a World</title>
<style>${css}</style>
</head><body><div class="book">
${pages.join('\n')}
</div></body></html>`;

const htmlPath = BUILD + '/book.html';
fs.writeFileSync(htmlPath, html, 'utf8');

// ---------- print ----------

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1240, height: 1754 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('file:///' + htmlPath.replace(/\\/g, '/'));
await page.evaluate(async () => {
  await document.fonts.ready;
  const imgs = Array.from(document.images);
  await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('image failed: ' + im.src)); })));
});
const broken = await page.evaluate(() => Array.from(document.images).filter((im) => !im.naturalWidth).map((im) => im.src));
if (broken.length) throw new Error('Broken images: ' + broken.join(', '));

const domPages = await page.locator('.page').count();
if (domPages !== pdfPageCount) throw new Error(`DOM page count ${domPages} != ${pdfPageCount}`);

await page.pdf({ path: PDF, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false });

if (previewList.length) {
  const count = domPages;
  const wanted = previewList.includes('all')
    ? Array.from({ length: count }, (_, i) => i + 1)
    : previewList;
  for (const n of wanted) {
    if (n < 1 || n > count) { console.warn('preview skipped (no page): ' + n); continue; }
    const out = `${PREVIEWS}/p${String(n).padStart(3, '0')}.png`;
    await page.locator('.page').nth(n - 1).screenshot({ path: out });
    console.log('preview', out);
  }
}

await browser.close();

// ---------- verify the PDF on disk ----------

const bytes = fs.readFileSync(PDF);
const head = bytes.subarray(0, 8).toString('latin1');
if (!head.startsWith('%PDF-')) throw new Error('PDF header missing');
const text = bytes.toString('latin1');
const rawPages = (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
const counts = (text.match(/\/Type\s*\/Pages\b[\s\S]{0,200}?\/Count\s+(\d+)/g) || []).map((m) => Number(m.match(/\/Count\s+(\d+)/)[1]));
const reported = Math.max(0, ...counts);
console.log(JSON.stringify({
  pdf: PDF,
  bytes: bytes.length,
  builtPages: pdfPageCount,
  pdfPageObjects: rawPages,
  pdfCountField: reported,
  plannedTotal: TOTAL_PLANNED,
  storyWritten: withLines ? STORY.filter((s) => s.kind === 'open' || (Array.isArray(s.body) && s.body.length > 0)).length : pages.length - 3,
  storyPlanned: STORY.length,
  guideLines: GUIDE_LINES.length,
  consoleErrors: errors,
}, null, 2));
if (errors.length) throw new Error('Console errors: ' + errors.join(' | '));
if (!(reported === pdfPageCount || rawPages === pdfPageCount)) throw new Error(`PDF page count mismatch: field ${reported}, objects ${rawPages}, built ${pdfPageCount}`);
