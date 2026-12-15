/**
 * Pass 35 art proof: render every world prop at 1x into one sheet, and say how many were drawn.
 *
 * The world carries 27 decor kinds in `DecorKind`. Each one is drawn by `propGrid(kind)` at its
 * declared grid size (16x16, or the taller lamp, gate post and door). The run fails if any prop is
 * missing or empty, spends more than 18 colours, uses a colour outside `WORLD_PALETTE`, or has no
 * navy ink outline.
 *
 *   npm run art:props
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { propGrid, WORLD_PALETTE } from '../src/ui/propArt';
import type { DecorKind } from '../src/game/zones';

const OUT = process.env.ART_OUT ?? 'shots/art';
mkdirSync(OUT, { recursive: true });

const CAP = 18;
const INK = '#1a1a2e';
const PALETTE = new Set(WORLD_PALETTE.map((c) => c.toLowerCase()));

const PROP_KINDS: DecorKind[] = [
  'barrel', 'crate', 'bench', 'planter', 'lamp', 'laundry', 'well', 'stall',
  'wick_rack', 'loom', 'net_rack', 'brine_kettle', 'assay_scale', 'dye_vat', 'mold_shelf',
  'herb_drier', 'reed_bundle', 'cider_casks', 'graft_table', 'press_screw', 'ossuary_niche',
  'odd_armchair', 'odd_door', 'odd_chair', 'stone_row', 'gate_post', 'gate_bar',
];

type RGBA = [number, number, number, number];
function parseColor(c: string): RGBA {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}
let CRC_TABLE: number[] | null = null;
function crc32(buf: Buffer): number {
  if (!CRC_TABLE) {
    CRC_TABLE = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0, 0);
  return Buffer.concat([len, body, crc]);
}
function png(width: number, height: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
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

const COLS = 9;
const CELL_W = 18;
const CELL_H = 30;
const MARGIN = 4;
const rows = Math.ceil(PROP_KINDS.length / COLS);
const W = MARGIN * 2 + COLS * CELL_W;
const H = MARGIN * 2 + rows * CELL_H;
const buf = new Uint8Array(W * H * 4);
const BG: RGBA = [108, 116, 124, 255];
for (let i = 0; i < W * H; i++) {
  buf[i * 4] = BG[0];
  buf[i * 4 + 1] = BG[1];
  buf[i * 4 + 2] = BG[2];
  buf[i * 4 + 3] = 255;
}

const issues: string[] = [];
const perProp: Array<{ kind: string; w: number; h: number; colours: number; off: string[]; ink: boolean }> = [];
let maxColours = 0;
let drawn = 0;

PROP_KINDS.forEach((kind, i) => {
  const g = propGrid(kind);
  const h = g.length;
  const w = g[0]?.length ?? 0;
  const ox = MARGIN + (i % COLS) * CELL_W;
  const oy = MARGIN + Math.floor(i / COLS) * CELL_H + (CELL_H - h);
  const used = new Set<string>();
  const off = new Set<string>();
  let ink = false;
  let filled = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = g[y][x];
      if (!c) continue;
      filled++;
      const k = c.toLowerCase();
      used.add(k);
      if (!PALETTE.has(k)) off.add(k);
      if (k === INK) ink = true;
      const [r, gr, b] = parseColor(k);
      const X = ox + x;
      const Y = oy + y;
      const idx = (Y * W + X) * 4;
      buf[idx] = r;
      buf[idx + 1] = gr;
      buf[idx + 2] = b;
      buf[idx + 3] = 255;
    }
  }
  if (filled > 0) drawn++;
  const colours = used.size;
  if (colours > maxColours) maxColours = colours;
  if (filled === 0) issues.push(`${kind} is empty`);
  if (colours > CAP) issues.push(`${kind} spends ${colours} colours (cap ${CAP})`);
  if (off.size) issues.push(`${kind} off-palette: ${[...off].sort().join(', ')}`);
  if (!ink) issues.push(`${kind} has no ink outline`);
  perProp.push({ kind, w, h, colours, off: [...off].sort(), ink });
});

writeFileSync(`${OUT}/props-x1.png`, png(W, H, buf));
writeFileSync(
  `${OUT}/props.json`,
  JSON.stringify({ total: PROP_KINDS.length, drawn, maxColours, cap: CAP, issues, props: perProp }, null, 1),
);

console.log(`props: ${drawn} of ${PROP_KINDS.length} drawn`);
console.log(`props sheet: ${OUT}/props-x1.png (${W}x${H}, 1x)`);
console.log(`props colour cap: max ${maxColours} of ${CAP}; off-palette ${issues.filter((s) => s.includes('off-palette')).length}`);
console.log(`props colours: ${perProp.map((p) => `${p.kind} ${p.colours}`).join(', ')}`);
if (issues.length) {
  for (const s of issues) console.log(`  FAIL ${s}`);
  process.exit(1);
}
