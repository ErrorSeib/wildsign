/**
 * Creature contact sheets for art review.
 *
 * Renders `creatureGrid()` for a group of species into PNG sheets at a chosen
 * scale, so the whole roster can be looked at instead of described. No canvas
 * and no browser: the grid is already colour strings, so this composites an
 * RGBA buffer and writes a PNG with zlib.
 *
 *   node scripts/spritesheet.mjs <group> [scale]
 *
 * Groups: all, quad, biped, serpent, avian, blob, insect, bespoke, or a comma
 * separated list of species names. Sheets land in `shots/art/`.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H } from '../src/game/creatureArt';

type RGBA = [number, number, number, number];

function parseColor(c: string): RGBA {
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

const group = process.argv[2] ?? 'all';
const scale = Number(process.argv[3] ?? 2);
const byName = new Map(SPECIES.map((s) => [s.name, s]));
const bespoke = new Set([
  'Emberling', 'Cinderpup', 'Pyrewolf',
  'Spriglet', 'Thistlevine', 'Briarwold',
  'Finlet', 'Shoalfin', 'Tidalisk',
  'Puddlet', 'Brinemaw', 'Cloudpup', 'Titanslate', 'Voltmane',
  'Chirpet', 'Skatide', 'Galecrest',
  'Chillbug', 'Chillcarapace',
  'Marlbug', 'Marlcarapace',
  'Hearthbug',
]);

let list;
if (group === 'all') list = SPECIES;
else if (group === 'bespoke') list = SPECIES.filter((s) => bespoke.has(s.name));
else if (group.includes(',')) list = group.split(',').map((n) => byName.get(n.trim())).filter(Boolean);
else list = SPECIES.filter((s) => s.arch === group);

// A named list is one row: a sheet of ten reads as a line-up, not a grid.
const cols = group === 'all' ? 16 : group.includes(',') ? list.length : 5;
const rows = Math.ceil(list.length / cols);
const cw = CREATURE_W * scale;
const ch = CREATURE_H * scale;
const width = cols * cw;
const height = rows * ch;
const px = new Uint8Array(width * height * 4);
// Sheet background: mid grey by default, so neither a near-black body nor a
// pale one can hide on the sheet. SHEET_BG=dark|light overrides it.
const bgName = process.env.SHEET_BG ?? 'mid';
const bg: [number, number, number] =
  bgName === 'dark' ? [22, 26, 32] : bgName === 'light' ? [196, 202, 208] : [108, 116, 124];
for (let i = 0; i < width * height; i++) {
  px[i * 4] = bg[0];
  px[i * 4 + 1] = bg[1];
  px[i * 4 + 2] = bg[2];
  px[i * 4 + 3] = 255;
}

const blit = (g: string[][], ox: number, oy: number) => {
  for (let y = 0; y < g.length; y++) {
    for (let x = 0; x < g[y].length; x++) {
      const c = g[y][x];
      if (!c) continue;
      const [r, gg, b, a] = parseColor(c);
      if (a === 0) continue;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const X = ox + x * scale + dx;
          const Y = oy + y * scale + dy;
          if (X < 0 || Y < 0 || X >= width || Y >= height) continue;
          const i = (Y * width + X) * 4;
          const t = a / 255;
          px[i] = Math.round(px[i] * (1 - t) + r * t);
          px[i + 1] = Math.round(px[i + 1] * (1 - t) + gg * t);
          px[i + 2] = Math.round(px[i + 2] * (1 - t) + b * t);
        }
      }
    }
  }
};

mkdirSync('shots/art', { recursive: true });
list.forEach((sp, i) => {
  const cx = (i % cols) * cw;
  const cy = Math.floor(i / cols) * ch;
  blit(creatureGrid(sp, 0), cx, cy);
  // Cell border.
  for (let x = 0; x < cw; x++) {
    for (const y of [cy, cy + ch - 1]) {
      const j = (y * width + cx + x) * 4;
      px[j] = px[j + 1] = px[j + 2] = 46;
    }
  }
  for (let y = 0; y < ch; y++) {
    for (const x of [cx, cx + cw - 1]) {
      const j = ((cy + y) * width + x) * 4;
      px[j] = px[j + 1] = px[j + 2] = 46;
    }
  }
});

// Windows refuses a path over 260 characters, so a long list of names cannot be the file name. A group
// bigger than a handful of species is named `first-to-last-<count>` instead of spelling out every one.
const slug = group.replace(/[^a-z0-9]/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
const shortName =
  slug.length <= 70
    ? slug
    : `${list[0].name.toLowerCase()}-to-${list[list.length - 1].name.toLowerCase()}-${list.length}`;
const file = `shots/art/${shortName}-x${scale}.png`;
writeFileSync(file, png(width, height, px));
console.log(`${file}  ${width}x${height}  ${list.length} species`);
for (let r = 0; r < rows; r++) {
  console.log(
    `row ${r}: ` +
      list
        .slice(r * cols, r * cols + cols)
        .map((s) => `${s.name}(${s.types.join('/')})`)
        .join(' | '),
  );
}
