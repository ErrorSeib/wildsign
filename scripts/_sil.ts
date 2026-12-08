/**
 * SCRATCH (0.76.27 pass): silhouette review renderer.
 *
 * Draws a species as a FLAT single-colour mass (step>1 adds values, step>2 the
 * real palette) and lays the 1x and 8x of the same frame side by side, because
 * the read at 1x is the only read that matters and it is impossible to judge at
 * 8x alone.
 *
 *   node node_modules/.cache/sil.mjs "Spriglet,Thistlevine" 1 sprout-attempt-1
 *
 * Writes C:/work/wildsign-review/art-0.76.27/<tag>-<step>.png
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H } from '../src/game/creatureArt';

const INK: [number, number, number] = [0x20, 0x20, 0x39]; // Midnight
const BG: [number, number, number] = [108, 116, 124];

function parseColor(c: string): [number, number, number, number] {
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    const n = parseInt(hex.length === 3 ? hex.replace(/./g, (d) => d + d) : hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b, a = '1'] = m[1].split(',').map((v) => v.trim());
    return [+r, +g, +b, Math.round(parseFloat(a) * 255)];
  }
  return [255, 0, 255, 255];
}

function png(width: number, height: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const crcTable = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c;
  }
  const crc = (buf: Buffer): number => {
    let c = -1;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, crcBuf]);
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

const group = process.argv[2] ?? 'Spriglet';
const step = Number(process.argv[3] ?? 1);
const tag = process.argv[4] ?? `sil-step${step}`;

const byName = new Map(SPECIES.map((s) => [s.name, s]));
const list = group.split(',').map((n) => byName.get(n.trim())).filter((s): s is (typeof SPECIES)[number] => Boolean(s));

/** One cell's pixels, already mapped for the requested step. */
function cell(sp: (typeof SPECIES)[number]): [number, number, number, number][][] {
  const g = creatureGrid(sp, 0);
  const out: [number, number, number, number][][] = [];
  const lum = (c: [number, number, number, number]): number => c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114;
  for (const row of g) {
    const r: [number, number, number, number][] = [];
    for (const c of row) {
      if (!c) {
        r.push([0, 0, 0, 0]);
        continue;
      }
      const col = parseColor(c);
      if (col[3] === 0) {
        r.push([0, 0, 0, 0]);
        continue;
      }
      if (step <= 1) {
        r.push([INK[0], INK[1], INK[2], 255]);
      } else if (step === 2) {
        // Three values: ink for the darkest third, a mid, a light. Form only.
        const l = lum(col);
        if (l < 70) r.push([INK[0], INK[1], INK[2], 255]);
        else if (l < 150) r.push([90, 104, 96, 255]);
        else r.push([196, 206, 190, 255]);
      } else {
        r.push([col[0], col[1], col[2], col[3]]);
      }
    }
    out.push(r);
  }
  return out;
}

const scales = [1, 8];
const pad = 8;
const cellW = CREATURE_W * 8;
const cellH = CREATURE_H * 8;
const width = Math.max(cellW + pad * 2, CREATURE_W * list.length + pad);
const height = pad + CREATURE_H + pad + cellH + pad;
const px = new Uint8Array(width * height * 4);
for (let i = 0; i < width * height; i++) {
  px[i * 4] = BG[0];
  px[i * 4 + 1] = BG[1];
  px[i * 4 + 2] = BG[2];
  px[i * 4 + 3] = 255;
}

function blit(g: [number, number, number, number][][], ox: number, oy: number, scale: number): void {
  for (let y = 0; y < g.length; y++) {
    for (let x = 0; x < g[y].length; x++) {
      const [r, gg, b, a] = g[y][x];
      if (a === 0) continue;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const X = ox + x * scale + dx;
          const Y = oy + y * scale + dy;
          if (X < 0 || Y < 0 || X >= width || Y >= height) continue;
          const i = (Y * width + X) * 4;
          px[i] = r;
          px[i + 1] = gg;
          px[i + 2] = b;
        }
      }
    }
  }
}

// Row 1: every species at 1x, in a line. Row 2: the first species at 8x.
list.forEach((sp, i) => {
  blit(cell(sp), pad + i * CREATURE_W, pad, 1);
});
if (list[0]) blit(cell(list[0]), pad, pad + CREATURE_H + pad, 8);

mkdirSync('C:/work/wildsign-review/art-0.76.27', { recursive: true });
const file = `C:/work/wildsign-review/art-0.76.27/${tag}.png`;
writeFileSync(file, png(width, height, px));
console.log(`${file}  ${width}x${height}  step ${step}: ${list.map((s) => s.name).join(', ')}`);
