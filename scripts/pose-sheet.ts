/**
 * Pose sheets: the same species across the moods, rendered from the real art code.
 *
 * Columns are the poses the game ships: neutral, mid-breath, two walk frames, an attack, a hit and a
 * faint. Each row is one species, so a tear, a collision or a pose that does not read shows up as a
 * comparison instead of a claim.
 *
 *   node scripts/pose-sheet.ts blob 6
 *   node scripts/pose-sheet.ts plants 8
 *
 * Groups: blob, quad, biped, serpent, avian, insect, plants, look.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H, type CreatureMood } from '../src/game/creatureArt';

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

const group = process.argv[2] ?? 'blob';
const scale = Number(process.argv[3] ?? 6);

const CELLS: { frame: number; mood: CreatureMood; label: string }[] = [
  { frame: 0, mood: 'idle', label: 'idle0' },
  { frame: 4, mood: 'idle', label: 'idle4' },
  { frame: 2, mood: 'walk', label: 'walk2' },
  { frame: 6, mood: 'walk', label: 'walk6' },
  { frame: 0, mood: 'attack', label: 'atk' },
  { frame: 0, mood: 'hurt', label: 'hurt' },
  { frame: 0, mood: 'faint', label: 'faint' },
];

/** One champion per body frame, plus named species worth a look. */
const GROUPS: Record<string, string[]> = {
  blob: ['Mossip', 'Bubblit', 'Petalpuff', 'Petalash', 'Mossheart', 'Rootgrave'],
  quad: ['Puddlet', 'Marshwake', 'Cloudpup', 'Obsidrake', 'Kindlet', 'Spriglet', 'Cragjaw'],
  biped: ['Acorny', 'Ashwarden', 'Cobbleknight', 'Thistlewick', 'Gritling', 'Stalklet', 'Grimlet'],
  serpent: ['Gneissel', 'Coilit', 'Coilfang', 'Vinesque'],
  avian: ['Tempestrel', 'Songstorm', 'Wander', 'Swifttail', 'Warblewing'],
  insect: ['Crabble', 'Shellclaw', 'Mothlet', 'Veilmoth', 'Hearthbug', 'Chillbug'],
  plants: ['Oakenby', 'Thistlevine', 'Elderfrond', 'Briarwold', 'Fernick', 'Frondrake'],
  look: ['Monolith', 'Rimecolossus', 'Staticlaw', 'Frostjaw', 'Torchling', 'Nightwarden'],
  evo: ['Briarwold', 'Elderfrond', 'Marshwake', 'Bedrockon', 'Pyrelord', 'Timberlord', 'Stalkthorn', 'Shellclaw'],
  arachnid: ['Marlbug', 'Marlcarapace', 'Chillbug', 'Chillcarapace', 'Crabble', 'Shellclaw'],
};

const names = GROUPS[group];
if (!names) {
  console.error(`unknown group "${group}"; try ${Object.keys(GROUPS).join(', ')}`);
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

for (const [row, name] of names.entries()) {
  const sp = SPECIES.find((s) => s.name === name);
  if (!sp) {
    console.error(`no species named ${name}`);
    continue;
  }
  for (const [col, c] of CELLS.entries()) {
    const g = creatureGrid(sp, c.frame, c.mood);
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
const file = `shots/art/pose-${group}-x${scale}.png`;
writeFileSync(file, png(width, height, px));
console.log(`${file}  ${width}x${height}`);
console.log(`columns: ${CELLS.map((c) => c.label).join(' | ')}`);
console.log(`rows: ${names.join(', ')}`);
