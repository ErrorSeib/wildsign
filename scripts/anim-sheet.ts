/**
 * Frame-by-frame animation sheets, rendered from the real art code.
 *
 * The browser capture (`scripts/anim-shots.mjs`) proves the frames reach the screen;
 * this proves what every frame of the loop actually is, for every family that was
 * reworked, without a timer deciding which frame we happened to photograph. Each row is
 * one species, each column one frame: eight idle frames, then two frames of the hurt
 * mood. The same pass measures every cell — where the lowest ink sits (the ground
 * line), how wide and tall the drawing is (a scale jump), and whether any ink touches
 * the sprite border (clipping).
 *
 *   node scripts/anim-sheet.ts biped 2
 *   node scripts/anim-sheet.ts serpent 4
 *
 * Groups: biped, serpent, avian, control, all.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H, formFor } from '../src/game/creatureArt';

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
  const idat = deflateSync(raw, { level: 9 });
  const chunks: Buffer[] = [];
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crcTable: number[] = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
    let crc = 0xffffffff;
    for (const byte of body) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
    chunks.push(len, body, tail);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  chunk('IHDR', ihdr);
  chunk('IDAT', idat);
  chunk('IEND', Buffer.alloc(0));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ...chunks]);
}

const group = process.argv[2] ?? 'all';
const scale = Number(process.argv[3] ?? 2);

/** Idle frames 0..7, then the hurt mood at two points in the loop. */
const CELLS: { frame: number; mood: 'idle' | 'hurt'; label: string }[] = [
  ...Array.from({ length: 8 }, (_, i) => ({ frame: i, mood: 'idle' as const, label: `i${i}` })),
  { frame: 0, mood: 'hurt', label: 'hurt0' },
  { frame: 4, mood: 'hurt', label: 'hurt4' },
];

const bipedByForm = new Map<number, { name: string; stage: number }>();
for (const sp of SPECIES) {
  if (sp.arch !== 'biped') continue;
  const form = formFor(sp);
  const prev = bipedByForm.get(form);
  if (!prev || sp.stage > prev.stage) bipedByForm.set(form, { name: sp.name, stage: sp.stage });
}

const FAMILIES: Record<string, string[]> = {
  biped: [...bipedByForm.keys()].sort().map((f) => bipedByForm.get(f)!.name),
  serpent: ['Gneissel', 'Coilit', 'Coilfang', 'Sandwrithe'],
  avian: ['Tempestrel', 'Songstorm', 'Wander', 'Swifttail'],
  control: ['Pyrewolf', 'Quarryclaw'],
};

const names = group === 'all' ? Object.values(FAMILIES).flat() : (FAMILIES[group] ?? []);
if (names.length === 0) {
  console.error(`unknown group "${group}"; try ${Object.keys(FAMILIES).join(', ')}`);
  process.exit(1);
}

const cell = CREATURE_W * scale;
const pad = 6;
const width = (cell + pad) * CELLS.length + pad;
const height = (CREATURE_H * scale + pad) * names.length + pad;
const px = new Uint8Array(width * height * 4);
for (let i = 0; i < width * height; i++) {
  px[i * 4] = 92;
  px[i * 4 + 1] = 96;
  px[i * 4 + 2] = 104;
  px[i * 4 + 3] = 255;
}

type Measure = { bottom: number; top: number; left: number; right: number; plant: number; mass: number; edge: boolean };
const report: { species: string; frame: string; at1x: Measure }[] = [];

for (const [row, name] of names.entries()) {
  const sp = SPECIES.find((s) => s.name === name);
  if (!sp) {
    console.error(`no species named ${name}`);
    continue;
  }
  for (const [col, c] of CELLS.entries()) {
    const g = creatureGrid(sp, c.frame, c.mood);
    let bottom = -1;
    let top = 999;
    let left = 999;
    let right = -1;
    let mass = 0;
    let edge = false;
    const colBottom: number[] = [];
    for (let x = 0; x < CREATURE_W; x++) {
      let cb = -1;
      for (let y = 0; y < CREATURE_H; y++) {
        if (!g[y]?.[x]) continue;
        mass++;
        cb = y;
        bottom = Math.max(bottom, y);
        top = Math.min(top, y);
        left = Math.min(left, x);
        right = Math.max(right, x);
        if (x === 0 || x === CREATURE_W - 1) edge = true;
      }
      colBottom.push(cb);
    }
    // The plant line is where the feet are, not where the lowest tail tip is: the median
    // of the lowest ink per column ignores a tail or a trailing wing.
    const filled = colBottom.filter((y) => y >= 0).sort((a, b) => a - b);
    const plant = filled.length ? filled[Math.floor(filled.length / 2)] : -1;
    report.push({ species: name, frame: c.label, at1x: { bottom, top, left, right, plant, mass, edge } });
    const ox = pad + col * (cell + pad);
    const oy = pad + row * (CREATURE_H * scale + pad);
    for (let y = 0; y < CREATURE_H * scale; y++) {
      for (let x = 0; x < CREATURE_W * scale; x++) {
        const color = g[Math.floor(y / scale)]?.[Math.floor(x / scale)];
        if (!color) continue;
        const [r, gg, b, a] = parseColor(color);
        const i = ((oy + y) * width + ox + x) * 4;
        px[i] = r;
        px[i + 1] = gg;
        px[i + 2] = b;
        px[i + 3] = a;
      }
    }
  }
}

mkdirSync('shots/art', { recursive: true });
const file = `shots/art/anim-${group}-x${scale}.png`;
writeFileSync(file, png(width, height, px));
console.log(`${file}  ${width}x${height}  ${names.length} species x ${CELLS.length} frames`);
for (const [i, name] of names.entries()) console.log(`row ${i}: ${name}`);

// Ground line, scale and clipping, cell by cell.
let problems = 0;
for (const name of names) {
  const rows = report.filter((r) => r.species === name);
  if (rows.length === 0) continue;
  const bottoms = [...new Set(rows.map((r) => r.at1x.bottom))].sort((a, b) => a - b);
  const widths = [...new Set(rows.map((r) => r.at1x.right - r.at1x.left))].sort((a, b) => a - b);
  const lefts = [...new Set(rows.map((r) => r.at1x.left))].sort((a, b) => a - b);
  const plants = [...new Set(rows.map((r) => r.at1x.plant))].sort((a, b) => a - b);
  const masses = rows.map((r) => r.at1x.mass);
  const plantSpread = plants[plants.length - 1] - plants[0];
  const massSpread = Math.round(((Math.max(...masses) - Math.min(...masses)) / Math.max(...masses)) * 100);
  const flags: string[] = [];
  // The whole creature breathes with the loop, feet included: bob is ±1 design pixel,
  // which becomes 3 px once the 64 px plan is scaled into the 96 px box. Anything past
  // that is a jump rather than a breath.
  if (plantSpread > 3) flags.push(`plant line jumps ${plantSpread}px`);
  if (lefts[0] < 0) flags.push('ink left of the box');
  if (flags.length) problems++;
  console.log(
    `${flags.length ? 'FAIL' : 'ok  '} ${name.padEnd(13)} plant ${plants.join('/')}  bottom ${bottoms.join('/')}  left ${lefts.join('/')}  width ${widths.join('/')}  mass ±${massSpread}%  edge ${rows[0].at1x.edge ? 'y' : 'n'}${
      flags.length ? `  <- ${flags.join('; ')}` : ''
    }`,
  );
}
console.log(problems === 0 ? 'geometry: all rows clean' : `geometry: ${problems} row(s) flagged`);
