/**
 * The rim fog, checked in pixels (0.76.230).
 *
 * The fog is one ring: a gradient that darkens the corners and leaves the middle of the frame almost clear. That is a
 * claim about a look, so the check measures the look, not the source: it takes two shots of the same frame, one with the
 * layer and one without, and compares the corner and the middle.
 *
 * The check fails when:
 *   - the corner darkens by less than 6% (the fog has gone too weak to see),
 *   - the corner darkens by more than 22% (the ring has gone heavy and muddy),
 *   - the middle darkens by more than 2% (the clear middle has been lost).
 *
 * It runs inside the PERF gate, which already needs the dev server. Usage:
 *   npm run dev -- --host 127.0.0.1 --port 3000     # in another shell
 *   node scripts/fog-check.mjs [baseUrl]
 */
import { chromium } from 'playwright';
import { inflateSync } from 'node:zlib';

const BASE = process.argv[2] ?? process.env.PERF_URL ?? 'http://127.0.0.1:3000/';
const ZONE = 'far_moor_gate';
const MIN_CORNER = 0.06;
const MAX_CORNER = 0.22;
const MAX_MIDDLE = 0.02;

/** A small PNG reader: 8-bit, colour type 2 or 6, no interlace. That is what a Chromium screenshot is. */
function readPng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let off = 8;
  let width = 0;
  let height = 0;
  let colorType = 6;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      if (data[8] !== 8) throw new Error('only 8-bit PNGs');
      colorType = data[9];
      if (data[12] !== 0) throw new Error('interlaced PNG');
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    off += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const out = Buffer.alloc(width * height * bpp);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = Buffer.from(line);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let v = cur[i];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      cur[i] = v & 0xff;
    }
    cur.copy(out, y * stride);
    prev = cur;
  }
  return { width, height, bpp, data: out };
}

/** Mean brightness of a crop, 0 to 1. */
function mean(png, x0, y0, w, h) {
  let sum = 0;
  let n = 0;
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const i = (y * png.width + x) * png.bpp;
      sum += (png.data[i] + png.data[i + 1] + png.data[i + 2]) / 3;
      n++;
    }
  }
  return sum / n / 255;
}

function fail(msg) {
  console.error('fog check: FAIL - ' + msg);
  process.exit(1);
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.getByRole('button', { name: 'New game' }).click();
await page.waitForTimeout(300);
await page.fill('#wren-name', 'Fog');
await page.getByRole('button', { name: 'Begin' }).click();
await page.waitForTimeout(1400);
for (let i = 0; i < 10; i++) {
  await page.keyboard.press('Space');
  await page.waitForTimeout(80);
}
await page.evaluate(async (id) => {
  const game = window.__game;
  if (!game) throw new Error('DEV game hook is missing');
  game.roamers = [];
  game.doWarp(id, 27, 9);
  game.player = { x: 27, y: 9, dir: 'left' };
}, ZONE);
await page.waitForTimeout(800);

const layer = await page.evaluate(() => {
  const el = document.querySelector('.rim-fog');
  if (!el) return null;
  const cs = getComputedStyle(el);
  return { image: cs.backgroundImage.slice(0, 160), opacity: cs.opacity };
});
if (!layer) fail('no .rim-fog layer on the far moor gate');

const on = readPng(await page.screenshot());
await page.evaluate(() => {
  const el = document.querySelector('.rim-fog');
  if (el) el.style.display = 'none';
});
await page.waitForTimeout(350);
const off = readPng(await page.screenshot());
await page.evaluate(() => {
  const el = document.querySelector('.rim-fog');
  if (el) el.style.display = '';
});
await browser.close();
if (errors.length) fail('browser errors: ' + errors.join('; '));

const S = 160;
const M = 320;
const corners = [
  mean(on, 0, 0, S, S),
  mean(off, 0, 0, S, S),
  mean(on, on.width - S, 0, S, S),
  mean(off, off.width - S, 0, S, S),
  mean(on, 0, on.height - S, S, S),
  mean(off, 0, off.height - S, S, S),
  mean(on, on.width - S, on.height - S, S, S),
  mean(off, off.width - S, off.height - S, S, S),
];
let darkSum = 0;
for (let i = 0; i < corners.length; i += 2) darkSum += 1 - corners[i] / corners[i + 1];
const cornerDark = darkSum / 4;
const midX = Math.round((on.width - M) / 2);
const midY = Math.round((on.height - M) / 2);
const midOn = mean(on, midX, midY, M, M);
const midOff = mean(off, midX, midY, M, M);
const midChange = Math.abs(1 - midOn / midOff);

const pct = (n) => (n * 100).toFixed(1) + '%';
console.log(`fog check: corner mean ${corners.filter((_, i) => i % 2 === 0).map((n) => n.toFixed(3)).join(' / ')} with fog`);
console.log(`fog check: corner mean ${corners.filter((_, i) => i % 2 === 1).map((n) => n.toFixed(3)).join(' / ')} without`);
console.log(`fog check: corner darkens ${pct(cornerDark)}, middle moves ${pct(midChange)} (${midOff.toFixed(3)} to ${midOn.toFixed(3)})`);

if (cornerDark < MIN_CORNER) fail(`corner darkens only ${pct(cornerDark)}, under ${pct(MIN_CORNER)}: the ring is gone`);
if (cornerDark > MAX_CORNER) fail(`corner darkens ${pct(cornerDark)}, over ${pct(MAX_CORNER)}: the ring is too heavy`);
if (midChange > MAX_MIDDLE) fail(`middle moves ${pct(midChange)}, over ${pct(MAX_MIDDLE)}: the clear middle is lost`);
console.log(`fog check: PASS - ring ${pct(cornerDark)} at the corners, ${pct(midChange)} in the middle`);
