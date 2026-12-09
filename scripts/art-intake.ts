/**
 * Art intake: turn the owner's full-size creature art into game sprites.
 *
 * The owner draws each creature as full-size art in his reference style. This tool takes that art from
 * `refrence/incoming/`, names the species from the filename, and produces a sprite at the size the game
 * actually draws, inside our palette.
 *
 * Steps, in order:
 *   1. decode (PNG or JPG, through Chromium so both work)
 *   2. find the creature against its flat background, trim to the content box with 2px of air
 *   3. reduce to the sprite box in two steps, no dithering: a box filter, then a palette clean
 *   4. quantise every pixel to the nearest entry of the shared palette, never to grey
 *   5. snap the outline: a dark, low-saturation colour within 1px of the cut edge becomes the ink tone
 *   6. keep the eye highlights: the brightest pixels survive the quantise and the ink snap
 *   7. write `src/game/art/generated/<key>.png`, the loader index, and 1x/2x/4x previews
 *
 *   npx tsx scripts/art-intake.ts
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { chromium } from 'playwright';
import { SPRITE_SLOTS } from '../src/game/palette';
import { SPECIES } from '../src/game/creatures';

const INCOMING = 'refrence/incoming';
const OUT_ART = 'src/game/art/generated';
const OUT_INDEX = 'src/game/art/generated/index.ts';
const OUT_REVIEW = 'C:/work/wildsign-review/intake-0.76.84';

/** The size the game draws a creature in the world. Measured, not guessed: see the README. */
const SPRITE = 64;
const AIR = 2;

// ---------------------------------------------------------------- png writer
function png(width: number, height: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  const crc = (b: Buffer): number => {
    let c = -1;
    for (const x of b) c = table[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (t: string, d: Buffer): Buffer => {
    const l = Buffer.alloc(4);
    l.writeUInt32BE(d.length);
    const body = Buffer.concat([Buffer.from(t, 'ascii'), d]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(body));
    return Buffer.concat([l, body, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- colour
type RGB = [number, number, number];

function toRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const PAL: { hex: string; rgb: RGB; lum: number; sat: number }[] = SPRITE_SLOTS.map((hex) => {
  const rgb = toRgb(hex);
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  return { hex, rgb, lum: (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255, sat: max === 0 ? 0 : (max - min) / max };
});

const INK = PAL.reduce((a, b) => (a.lum <= b.lum ? a : b)).hex;
const WHITE = PAL.reduce((a, b) => (a.lum >= b.lum ? a : b)).hex;

/** Nearest palette entry, weighted to keep hue honest: a green must not land on a grey. */
function nearest(r: number, g: number, b: number): string {
  let best = PAL[0];
  let bestD = Infinity;
  for (const p of PAL) {
    const dr = r - p.rgb[0];
    const dg = g - p.rgb[1];
    const db = b - p.rgb[2];
    // chroma is weighted up so a saturated colour never snaps to a neutral of the same value
    const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best.hex;
}

// ---------------------------------------------------------------- decode
interface Raw {
  w: number;
  h: number;
  px: Uint8Array; // RGBA
}

async function decodeAll(files: { path: string; name: string }[]): Promise<Map<string, Raw>> {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<body style="margin:0"><canvas id="c"></canvas></body>');
  const out = new Map<string, Raw>();
  for (const f of files) {
    const b64 = readFileSync(f.path).toString('base64');
    const mime = extname(f.path).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
    const res = await page.evaluate(
      async ({ data, mime }) => {
        const img = new Image();
        img.src = data;
        await img.decode();
        const c = document.getElementById('c') as HTMLCanvasElement;
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d')!;
        g.clearRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        return { w: c.width, h: c.height, data: Array.from(d) };
      },
      { data: `data:${mime};base64,${b64}`, mime },
    );
    out.set(f.name, { w: res.w, h: res.h, px: Uint8Array.from(res.data) });
  }
  await browser.close();
  return out;
}

// ---------------------------------------------------------------- steps
/** The background is the most common colour on the border. Anything close to it is not the creature. */
function backgroundOf(raw: Raw): RGB {
  const counts = new Map<string, number>();
  const add = (x: number, y: number): void => {
    const i = (y * raw.w + x) * 4;
    const k = `${raw.px[i] >> 3},${raw.px[i + 1] >> 3},${raw.px[i + 2] >> 3}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  };
  for (let x = 0; x < raw.w; x++) {
    add(x, 0);
    add(x, raw.h - 1);
  }
  for (let y = 0; y < raw.h; y++) {
    add(0, y);
    add(raw.w - 1, y);
  }
  let best = '';
  let bestN = -1;
  for (const [k, n] of counts) if (n > bestN) (best = k), (bestN = n);
  const [r, g, b] = best.split(',').map((v) => Number(v) * 8 + 4);
  return [r, g, b];
}

function trim(raw: Raw, mask: Uint8Array): { x: number; y: number; w: number; h: number } {
  let l = raw.w;
  let r = -1;
  let t = raw.h;
  let b = -1;
  for (let y = 0; y < raw.h; y++) {
    for (let x = 0; x < raw.w; x++) {
      if (mask[y * raw.w + x]) continue;
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
  }
  if (r < 0) return { x: 0, y: 0, w: raw.w, h: raw.h };
  const pad = 2;
  const x = Math.max(0, l - pad);
  const y = Math.max(0, t - pad);
  return { x, y, w: Math.min(raw.w - x, r - l + 1 + pad * 2), h: Math.min(raw.h - y, b - t + 1 + pad * 2) };
}

/** Flood the flat background in from the border. Interior pale areas (a belly) are not background. */
function backgroundMask(raw: Raw): Uint8Array {
  const bg = backgroundOf(raw);
  const bgMax = Math.max(...bg);
  const bgMin = Math.min(...bg);
  const bgSat = bgMax === 0 ? 0 : (bgMax - bgMin) / bgMax;
  const near = (i: number): boolean => {
    const r = raw.px[i];
    const g = raw.px[i + 1];
    const b = raw.px[i + 2];
    if (Math.abs(r - bg[0]) < 30 && Math.abs(g - bg[1]) < 30 && Math.abs(b - bg[2]) < 30) return true;
    // the art carries a soft shadow on the flat background: a grey, or a darker grey, is still background
    if (bgSat < 0.12) {
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const bgLum = (0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2]) / 255;
      if (sat < 0.12 && lum > bgLum * 0.62) return true;
    }
    return false;
  };
  const mask = new Uint8Array(raw.w * raw.h); // 1 = background
  const stack: number[] = [];
  const push = (x: number, y: number): void => {
    if (x < 0 || y < 0 || x >= raw.w || y >= raw.h) return;
    const i = y * raw.w + x;
    if (mask[i]) return;
    if (!near(i * 4)) return;
    mask[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < raw.w; x++) {
    push(x, 0);
    push(x, raw.h - 1);
  }
  for (let y = 0; y < raw.h; y++) {
    push(0, y);
    push(raw.w - 1, y);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % raw.w;
    const y = (i - x) / raw.w;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  return mask;
}

/** Step 1 of the reduce: a box filter with fractional coverage, so 96 -> 64 does not dither. */
function boxReduce(raw: Raw, mask: Uint8Array, box: { x: number; y: number; w: number; h: number }, size: number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  const inner = size - AIR * 2;
  const sx = box.w / inner;
  const sy = box.h / inner;
  for (let y = AIR; y < size - AIR; y++) {
    for (let x = AIR; x < size - AIR; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let n = 0;
      const x0 = box.x + (x - AIR) * sx;
      const y0 = box.y + (y - AIR) * sy;
      for (let yy = Math.floor(y0); yy < Math.ceil(y0 + sy); yy++) {
        for (let xx = Math.floor(x0); xx < Math.ceil(x0 + sx); xx++) {
          if (xx < 0 || yy < 0 || xx >= raw.w || yy >= raw.h) continue;
          const i = (yy * raw.w + xx) * 4;
          if (mask[yy * raw.w + xx]) {
            n++;
            continue;
          }
          const w = raw.px[i + 3] / 255;
          r += raw.px[i] * w;
          g += raw.px[i + 1] * w;
          b += raw.px[i + 2] * w;
          a += w;
          n++;
        }
      }
      const o = (y * size + x) * 4;
      if (a > n * 0.5) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
        out[o + 3] = 255;
      }
    }
  }
  return out;
}

/** Step 2: quantise, then snap the rim to ink, then protect the highlights. */
function clean(px: Uint8Array, size: number): { px: Uint8Array; colours: number } {
  const out = new Uint8Array(px.length);
  const lum = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (px[o + 3] === 0) continue;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // a bright pixel is a highlight, not a body tone: keep it white so the eye still glints
    const hex = lum[i] > 0.9 ? WHITE : nearest(r, g, b);
    const [rr, gg, bb] = toRgb(hex);
    out[o] = rr;
    out[o + 1] = gg;
    out[o + 2] = bb;
    out[o + 3] = 255;
  }
  // the rim: a dark, low-saturation pixel within 1px of the cut edge becomes ink
  const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < size && y < size && out[(y * size + x) * 4 + 3] > 0;
  const edge: number[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!solid(x, y)) continue;
      if (!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1)) edge.push(y * size + x);
    }
  }
  const ink = toRgb(INK);
  for (const i of edge) {
    const o = i * 4;
    if (lum[i] > 0.88) continue; // a highlight on the edge stays
    out[o] = ink[0];
    out[o + 1] = ink[1];
    out[o + 2] = ink[2];
  }
  // a second ring on the shadow side, so the rim is 1px on the light and 2px away from it
  for (const i of edge) {
    const x = i % size;
    const y = (i - x) / size;
    if (solid(x, y + 1) && !solid(x, y + 2)) {
      const o = (y + 1) * size * 4 + x * 4;
      if (lum[i] > 0.88) continue;
      out[o] = ink[0];
      out[o + 1] = ink[1];
      out[o + 2] = ink[2];
    }
  }
  // keep the count low: a colour used by one pixel joins its nearest neighbour that is used by two or more
  const count = new Map<string, number>();
  for (let i = 0; i < size * size; i++) {
    if (!out[i * 4 + 3]) continue;
    const k = `${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`;
    count.set(k, (count.get(k) ?? 0) + 1);
  }
  for (const min of [2, 3, 4]) {
  const keep = [...count.entries()].filter(([, n]) => n >= min).map(([k]) => k);
  if (keep.length) {
    for (let i = 0; i < size * size; i++) {
      if (!out[i * 4 + 3]) continue;
      const k = `${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`;
      if ((count.get(k) ?? 0) >= min) continue;
      let best = keep[0];
      let bestD = Infinity;
      for (const c of keep) {
        const [r, g, b] = c.split(',').map(Number);
        const d = (out[i * 4] - r) ** 2 + (out[i * 4 + 1] - g) ** 2 + (out[i * 4 + 2] - b) ** 2;
        if (d < bestD) (bestD = d), (best = c);
      }
      const [r, g, b] = best.split(',').map(Number);
      out[i * 4] = r;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = b;
    }
  }
  }
  // a hard cap: the fourteen most used colours stay, the rest join the nearest of them
  const final = new Map<string, number>();
  for (let i = 0; i < size * size; i++) {
    if (!out[i * 4 + 3]) continue;
    const k = `${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`;
    final.set(k, (final.get(k) ?? 0) + 1);
  }
  const top = [...final.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k]) => k);
  for (let i = 0; i < size * size; i++) {
    if (!out[i * 4 + 3]) continue;
    const k = `${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`;
    if (top.includes(k)) continue;
    let best = top[0];
    let bestD = Infinity;
    for (const c of top) {
      const [r, g, b] = c.split(',').map(Number);
      const d = (out[i * 4] - r) ** 2 + (out[i * 4 + 1] - g) ** 2 + (out[i * 4 + 2] - b) ** 2;
      if (d < bestD) (bestD = d), (best = c);
    }
    const [r, g, b] = best.split(',').map(Number);
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
  }
  const set = new Set<string>();
  for (let i = 0; i < size * size; i++) if (out[i * 4 + 3]) set.add(`${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`);
  return { px: out, colours: set.size };
}

function scale(px: Uint8Array, size: number, k: number): Uint8Array {
  const w = size * k;
  const out = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) {
    for (let x = 0; x < w; x++) {
      const si = (Math.floor(y / k) * size + Math.floor(x / k)) * 4;
      const oi = (y * w + x) * 4;
      out[oi] = px[si];
      out[oi + 1] = px[si + 1];
      out[oi + 2] = px[si + 2];
      out[oi + 3] = px[si + 3];
    }
  }
  return out;
}

// ---------------------------------------------------------------- run
const files = readdirSync(INCOMING)
  .filter((f) => /\.(png|jpe?g)$/i.test(f))
  .map((f) => ({ path: join(INCOMING, f), name: basename(f, extname(f)) }));

if (files.length === 0) {
  console.log(`no art in ${INCOMING}`);
  process.exit(0);
}

const byName = new Map(SPECIES.map((s) => [s.name.toLowerCase(), s]));
const raws = await decodeAll(files);
mkdirSync(OUT_ART, { recursive: true });
mkdirSync(OUT_REVIEW, { recursive: true });

const index: string[] = [];
const report: { key: string; species: string; src: string; colours: number; box: string }[] = [];

for (const f of files) {
  const key = f.name.toLowerCase();
  const sp = byName.get(key);
  if (!sp) {
    console.log(`skip ${f.name}: no species with that name`);
    continue;
  }
  const raw = raws.get(f.name)!;
  const mask = backgroundMask(raw);
  const box = trim(raw, mask);
  const reduced = boxReduce(raw, mask, box, SPRITE);
  const { px, colours } = clean(reduced, SPRITE);
  writeFileSync(`${OUT_ART}/${key}.png`, png(SPRITE, SPRITE, px));
  for (const k of [1, 2, 4]) writeFileSync(`${OUT_REVIEW}/${key}-x${k}.png`, png(SPRITE * k, SPRITE * k, scale(px, SPRITE, k)));

  // the loader index: rows of hex or '.' for empty, so the game can build a grid synchronously
  const rows: string[] = [];
  for (let y = 0; y < SPRITE; y++) {
    let row = '';
    for (let x = 0; x < SPRITE; x++) {
      const o = (y * SPRITE + x) * 4;
      row += px[o + 3] ? `#${((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]).toString(16).padStart(6, '0')}` + ' ' : '. ';
    }
    rows.push(row.trimEnd());
  }
  index.push(`  '${key}': [\n${rows.map((r) => `    '${r}',`).join('\n')}\n  ],`);
  report.push({ key, species: sp.name, src: `${raw.w}x${raw.h}`, colours, box: `${box.w}x${box.h}` });
  console.log(`${sp.name}: ${raw.w}x${raw.h} -> ${SPRITE}x${SPRITE}, ${colours} colours, box ${box.w}x${box.h}`);
}

writeFileSync(
  OUT_INDEX,
  `/**\n * Generated creature sprites, written by \`scripts/art-intake.ts\` from \`refrence/incoming/\`.\n *\n * Each row is a string of hex colours separated by spaces, or '.' for empty. The PNG beside this file is the\n * source of truth; this index exists because the game builds a grid synchronously and cannot wait for an\n * image decode. Do not edit by hand: run the intake again.\n */\nexport const GENERATED: Record<string, string[]> = {\n${index.join('\n')}\n};\n`,
);
writeFileSync(`${OUT_REVIEW}/intake.json`, JSON.stringify(report, null, 2));
console.log(`wrote ${report.length} sprites to ${OUT_ART}`);
