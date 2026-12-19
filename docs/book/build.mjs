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
import { TAIL } from './part1-tail.mjs';

// Pages 32-68 of Part One (story index 28..64) come from the tail files.
TAIL.forEach((t, i) => {
  const s = STORY[28 + i];
  if (!s) throw new Error('STORY has no slot for tail page ' + (32 + i));
  if (s.chapter !== t.chapter) throw new Error('Tail page chapter mismatch at ' + (32 + i));
  Object.assign(s, t);
});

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
const previewDpiArg = args.find((a) => a.startsWith('--preview-dpi='));
const previewDpi = previewDpiArg ? Number(previewDpiArg.split('=')[1]) : 96;
const previewDirArg = args.find((a) => a.startsWith('--preview-dir='));
const previewOut = previewDirArg ? previewDirArg.slice('--preview-dir='.length) : PREVIEWS;

const asset = (rel) => 'file:///' + (ROOT + '/' + rel).replace(/\\/g, '/');
const artSrc = (rel) => rel.startsWith('review/') ? 'file:///C:/work/' + rel : asset(rel);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

fs.mkdirSync(BUILD, { recursive: true });
if (previewList.length) fs.mkdirSync(previewOut, { recursive: true });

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

function renderFigure(fig) {
  const cap = fig.caption || '';
  if (fig.crop) {
    // Sheet geometry measured from the review sheets with a pixel scan: 1080 px
    // wide; each row's boxes are 192 px tall at 19 px gaps, row pitch 211 px,
    // first box top at y 130. The crop takes whole rows with 3 px of dark
    // margin above and below, so no piece of a neighbour row shows.
    const c = fig.crop;
    const w = c.width || 150;
    const k = w / 1080;
    const count = c.rows[1] - c.rows[0];
    const top = (130 + c.rows[0] * 211 - 3) * k;
    const h = (count * 211 - 19 + 6) * k;
    return `<figure class="cropfig"><div class="crop" style="width:${w}mm;height:${h.toFixed(2)}mm"><img src="${artSrc(c.src)}" alt="" style="width:${w}mm;top:-${top.toFixed(2)}mm"></div><figcaption>${esc(cap)}</figcaption></figure>`;
  }
  if (fig.band) {
    const b = fig.band;
    const w = b.width || 162;
    const natW = b.naturalWidth || 1848;
    const k = w / (b.x[1] - b.x[0]);
    const h = (b.y[1] - b.y[0]) * k;
    const left = -b.x[0] * k;
    const top = -b.y[0] * k;
    return `<figure class="cropfig"><div class="crop" style="width:${w}mm;height:${h.toFixed(2)}mm"><img src="${artSrc(b.src)}" alt="" style="left:${left.toFixed(2)}mm;top:${top.toFixed(2)}mm;width:${(natW * k).toFixed(2)}mm"></div><figcaption>${esc(cap)}</figcaption></figure>`;
  }
  return `<figure><img src="${asset(fig.src)}" alt="${esc(cap)}" style="max-height:${fig.maxHeight || '72mm'};max-width:100%"><figcaption>${esc(cap)}</figcaption></figure>`;
}

function renderStory(n, s, chapter) {
  if (!Array.isArray(s.body) || !s.body.length) {
    if (!allowEmpty) throw new Error(`Page ${n} ("${s.title}") is planned in the map but not written yet.`);
  }
  const longTitle = s.title.length > 44;
  const ps = (s.body || ['[To be written in a later pass.]']).map((p) => `<p>${esc(p)}</p>`).join('\n      ');
  const quote = s.quote ? `<blockquote class="pull">&ldquo;${esc(s.quote)}&rdquo;<cite>the owner, quoted in the project log</cite></blockquote>` : '';
  const fig = s.figure ? renderFigure(s.figure) : '';
  return `<section ${pageAttrs(n, s.figure ? 'story hasfig' : 'story')}>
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
const spriteLog = [];
function checkSprite(png, name) {
  const file = `${ROOT}/src/game/art/generated/${png}.png`;
  if (!fs.existsSync(file)) throw new Error(`Missing generated sprite for ${name}: ${file}`);
  const b = fs.readFileSync(file);
  if (b.toString('latin1', 1, 4) !== 'PNG') throw new Error(`Not a PNG: ${file}`);
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  if (w !== 64 || h !== 64) throw new Error(`Sprite ${png}.png is ${w}x${h}, expected 64x64`);
  const incoming = fs.existsSync(`${ROOT}/refrence/incoming/${png}.jpg`);
  spriteLog.push({ page: null, name, png, w, h, incoming });
  return { incoming };
}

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
    checkSprite(png, sp.name);
    spriteLog[spriteLog.length - 1].page = n;
    // Whole-number multiples of 64 px so nearest-neighbour stays crisp: 4x, 3x, 2x.
    const size = members.length === 1 ? '384px' : members.length === 2 ? '256px' : '128px';
    const cls = members.length === 1 ? 'member solo' : 'member';
    return `<div class="${cls}">
      <img src="${asset(`src/game/art/generated/${png}.png`)}" alt="${esc(sp.name)}" style="width:${size};height:${size}">
      <div class="meta">
        <div class="no">#${String(no).padStart(3, '0')}</div>
        <div class="name">${esc(sp.name)}</div>
        <div class="types">${types}</div>
        <div class="note">&ldquo;${esc(String(sp.flavor || spName.flavor || '').replace(/ - /g, ' \u2014 '))}&rdquo;</div>
      </div>
    </div>`;
  }).join('\n');
  const lineTitle = members.map((m) => m.name).join(' &middot; ');
  const lcls = members.length === 1 ? 'linepage solo' : members.length === 2 ? 'linepage pair' : 'linepage';
  return `<section ${pageAttrs(n, lcls)}>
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
const linesThroughArg = args.find((a) => a.startsWith('--lines-through='));
const linesThrough = withLines ? GUIDE_LINES.length : (linesThroughArg ? Number(linesThroughArg.split('=')[1]) : 0);
if (!Number.isInteger(linesThrough) || linesThrough < 0 || linesThrough > GUIDE_LINES.length) throw new Error('Bad --lines-through value');
for (let idx = 0; idx < linesThrough; idx++) pages.push(renderLine(69 + idx, idx));

const writtenStory = pages.length - 3;
if (!allowEmpty && !withLines && linesThrough === 0 && pages.length !== 3 + writtenStory) throw new Error(`Page gap: ${pages.length} built, expected ${3 + writtenStory}`);
const pdfPageCount = pages.length;
if (pdfPageCount > TOTAL_PLANNED) throw new Error(`Too many pages: ${pdfPageCount} > ${TOTAL_PLANNED}`);
if (withLines && pdfPageCount !== TOTAL_PLANNED) throw new Error(`Full book must be ${TOTAL_PLANNED} pages, got ${pdfPageCount}`);
if (linesThrough > 0 && !withLines && pdfPageCount !== 68 + linesThrough) throw new Error(`Partial Part Two must be ${68 + linesThrough} pages, got ${pdfPageCount}`);

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Wildsign: The Making of a World</title>
<style>${css}</style>
</head><body><div class="book">
${pages.join('\n')}
</div></body></html>`;

// Straight quotes and apostrophes become typographic ones in every text node.
// Tags, attributes and the style block are left alone.
function typographic(doc) {
  const parts = doc.split(/(<style[\s\S]*?<\/style>|<[^>]+>)/);
  const isOpen = (prev) => prev === '' || prev === '\u2014' || prev === '\u2013' || ' \t\n(['.includes(prev);
  return parts.map((part) => {
    if (!part || part[0] === '<') return part;
    let out = '';
    for (const tok of part.split(/(&quot;)/)) {
      if (tok === '&quot;') {
        out += isOpen(out.length ? out[out.length - 1] : '') ? '\u201c' : '\u201d';
        continue;
      }
      for (const ch of tok) {
        if (ch === "'") out += '\u2019';
        else if (ch === '"') out += isOpen(out.length ? out[out.length - 1] : '') ? '\u201c' : '\u201d';
        else out += ch;
      }
    }
    return out;
  }).join('');
}

const htmlPath = BUILD + '/book.html';
fs.writeFileSync(htmlPath, typographic(html), 'utf8');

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
  // --preview-dpi=110 gives 110 dpi PNGs (A4 = 910 px wide); default is 96 dpi (CSS pixels).
  const scale = previewDpi / 96;
  let shotPage = page;
  if (Math.abs(scale - 1) > 1e-9) {
    shotPage = await browser.newPage({ viewport: { width: 1240, height: 1754 }, deviceScaleFactor: scale });
    await shotPage.goto('file:///' + htmlPath.split(String.fromCharCode(92)).join('/'));
    await shotPage.evaluate(async () => {
      await document.fonts.ready;
      const imgs = Array.from(document.images);
      await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('image failed: ' + im.src)); })));
    });
  }
  for (const n of wanted) {
    if (n < 1 || n > count) { console.warn('preview skipped (no page): ' + n); continue; }
    const out = `${previewOut}/p${String(n).padStart(3, '0')}.png`;
    await shotPage.locator('.page').nth(n - 1).screenshot({ path: out });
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
  linePagesBuilt: linesThrough,
  spritesChecked: spriteLog.length,
  spritesWithIncomingArt: spriteLog.filter((x) => x.incoming).length,
  consoleErrors: errors,
}, null, 2));
if (errors.length) throw new Error('Console errors: ' + errors.join(' | '));
if (!(reported === pdfPageCount || rawPages === pdfPageCount)) throw new Error(`PDF page count mismatch: field ${reported}, objects ${rawPages}, built ${pdfPageCount}`);
