/**
 * Pass 33 art proof: render every person at 1x into one sheet, and say how many were drawn.
 *
 * People are the 10 player looks in `LOOKS` plus every placed person in `ZONES` (npc, trainer,
 * mender, shop, story script; the Humming hatch script object is not a person). Each sprite is the
 * 16x32 down/idle cell of its sheet. The run fails if any person is missing from the role table,
 * spends more than 18 colours, uses a colour outside the people palette, or has no ink outline.
 *
 *   npm run art:people
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { personSheet } from '../src/game/peopleArt';
import { LOOKS, npcHat, npcSkin, type Look } from '../src/game/looks';
import { LOOK_SPECS, PEOPLE_SPECS } from '../src/game/peopleSpecs';
import { SPRITE_SLOTS } from '../src/game/palette';
import { ZONES } from '../src/game/zones';

const OUT = process.env.ART_OUT ?? 'shots/art';
mkdirSync(OUT, { recursive: true });

const WORLD_EXTRA = ['#1a1a2e', '#262640', '#34344e', '#d9b23a', '#ffe3bd'];
const PEOPLE_PALETTE = new Set([...SPRITE_SLOTS, ...WORLD_EXTRA].map((c) => c.toLowerCase()));
const CAP = 18;
const INK = '#1a1a2e';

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

type Person = {
  key: string;
  name: string;
  cls: string;
  zone: string;
  kind: string;
  look: Look;
};

function classOf(o: {
  kind: string;
  title?: string;
  trainer?: { title?: string; rule?: string; team: string[] };
}): string {
  if (o.kind === 'trainer' && o.trainer) {
    const tag = o.trainer.rule ? 'sigil' : '';
    if (tag) return `warden (${tag})`;
    return o.trainer.title ? o.trainer.title.toLowerCase() : 'trainer';
  }
  if (o.kind === 'mender') return 'mender';
  if (o.kind === 'shop') return 'shopkeeper';
  if (o.kind === 'script') return 'story';
  return 'townsfolk';
}

const people: Person[] = [];
for (const l of LOOKS) {
  people.push({
    key: `look:${l.label}`,
    name: l.label,
    cls: 'player look',
    zone: 'player',
    kind: 'look',
    look: { ...l, key: `look:${l.label}` },
  });
}

let skippedNonPeople = 0;
for (const z of Object.values(ZONES)) {
  for (const o of z.objects ?? []) {
    const isPerson =
      o.kind === 'npc' ||
      o.kind === 'trainer' ||
      o.kind === 'mender' ||
      o.kind === 'shop' ||
      o.kind === 'script';
    if (!isPerson) continue;
    const raw = o as {
      id: string;
      name?: string;
      color?: string;
      hair?: string;
      kind: string;
      title?: string;
      species?: string;
      sprite?: string;
      trainer?: { title?: string; rule?: string; team: string[] };
    };
    if (raw.id === 'hatch' || raw.species || raw.sprite) {
      skippedNonPeople++;
      continue;
    }
    const look: Look = {
      label: raw.name ?? raw.id,
      shirt: raw.color ?? '#4a6fa5',
      hair: raw.hair ?? '#2f2a26',
      hat: npcHat(raw.id),
      skin: npcSkin(raw.id),
      key: `${z.id}:${raw.id}`,
    };
    people.push({
      key: look.key as string,
      name: raw.name ?? raw.id,
      cls: classOf(raw),
      zone: z.name,
      kind: raw.kind,
      look,
    });
  }
}

const COLS = 16;
const CELL_W = 18;
const CELL_H = 34;
const MARGIN = 4;
const rows = Math.ceil(people.length / COLS);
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
const perPerson: Array<{ key: string; name: string; cls: string; colours: number; off: string[]; ink: boolean }> = [];
let maxColours = 0;
let drawn = 0;

people.forEach((p, i) => {
  const sheet = personSheet(p.look);
  const cell = sheet.slice(0, 32).map((row) => row.slice(0, 16));
  const ox = MARGIN + (i % COLS) * CELL_W;
  const oy = MARGIN + Math.floor(i / COLS) * CELL_H;
  const used = new Set<string>();
  const off = new Set<string>();
  let ink = false;
  let filled = 0;
  for (let y = 0; y < sheet.length; y++) {
    for (let x = 0; x < sheet[y].length; x++) {
      const c = sheet[y][x];
      if (!c) continue;
      const k = c.toLowerCase();
      used.add(k);
      if (!PEOPLE_PALETTE.has(k)) off.add(k);
      if (k === INK) ink = true;
    }
  }
  for (let y = 0; y < cell.length; y++) {
    for (let x = 0; x < cell[y].length; x++) {
      const c = cell[y][x];
      if (!c) continue;
      filled++;
      const [r, g, b] = parseColor(c.toLowerCase());
      const X = ox + x;
      const Y = oy + y;
      const idx = (Y * W + X) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = 255;
    }
  }
  if (filled > 0) drawn++;
  const colours = used.size;
  if (colours > maxColours) maxColours = colours;
  const hasSpec = p.key.startsWith('look:') ? !!LOOK_SPECS[p.key.slice(5)] : !!PEOPLE_SPECS[p.key];
  if (!hasSpec) issues.push(`no design for ${p.key} (${p.name})`);
  if (colours > CAP) issues.push(`${p.key} spends ${colours} colours (cap ${CAP})`);
  if (off.size) issues.push(`${p.key} off-palette: ${[...off].join(', ')}`);
  if (!ink) issues.push(`${p.key} has no ink outline`);
  if (filled < 60) issues.push(`${p.key} almost empty (${filled} px)`);
  perPerson.push({ key: p.key, name: p.name, cls: p.cls, colours, off: [...off], ink });
});

writeFileSync(`${OUT}/people-x1.png`, png(W, H, buf));
writeFileSync(
  `${OUT}/people.json`,
  JSON.stringify({ total: people.length, drawn, maxColours, cap: CAP, skippedNonPeople, issues, people: perPerson }, null, 1),
);

const looks = people.filter((p) => p.kind === 'look').length;
console.log(`people: ${drawn} of ${people.length} drawn (${looks} player looks + ${people.length - looks} placed people; ${skippedNonPeople} non-person object skipped)`);
console.log(`people sheet: ${OUT}/people-x1.png (${W}x${H}, 1x)`);
console.log(`people colour cap: max ${maxColours} of ${CAP}; off-palette ${issues.filter((s) => s.includes('off-palette')).length}`);
if (issues.length) {
  for (const s of issues) console.log(`  FAIL ${s}`);
  process.exit(1);
}
