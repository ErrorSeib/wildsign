/**
 * Art audit: what the sprite generator actually produces, counted.
 *
 * Answers, from the code and the rendered grids rather than from the docs:
 *   - how many species, body plans and bespoke forms there are
 *   - how many unique colours one sprite spends, and how many the roster shares
 *   - how many species are indistinguishable in silhouette (solid black, 1x and 4x)
 *
 * Writes `shots/art/art-audit.json` plus silhouette contact sheets.
 *
 *   npm run art:audit
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { TYPE_STYLE } from '../src/game/types';
import type { TypeName } from '../src/game/types';
import { creatureGrid, formFor, CREATURE_W, CREATURE_H } from '../src/game/creatureArt';
import { personSheet } from '../src/game/peopleArt';
import { propGrid, WORLD_PALETTE } from '../src/ui/propArt';
import { LOOKS, npcHat, npcSkin } from '../src/game/looks';
import type { DecorKind } from '../src/game/zones';
import { SPRITE_SLOTS } from '../src/game/palette';
import { ZONES } from '../src/game/zones';
import { tileGrid } from '../src/game/tileArt';

const OUT = process.env.ART_OUT ?? 'shots/art';
mkdirSync(OUT, { recursive: true });

/* ------------------------------------------------------------------ png ---- */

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

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0, 0);
  return Buffer.concat([len, body, crc]);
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

/* ---------------------------------------------------------------- audit ---- */

const BG: [number, number, number] = [108, 116, 124];

function blit(px: Uint8Array, width: number, g: (string | null)[][], ox: number, oy: number, scale: number, step = 1) {
  for (let y = 0; y < g.length; y++) {
    for (let x = 0; x < g[y].length; x++) {
      const c = g[y][x];
      if (!c) continue;
      const [r, gg, b] = parseColor(c);
      void step;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const X = ox + x * scale + dx;
          const Y = oy + y * scale + dy;
          if (X < 0 || Y < 0 || X >= width) continue;
          const i = (Y * width + X) * 4;
          if (i < 0 || i + 3 >= px.length) continue;
          px[i] = r;
          px[i + 1] = gg;
          px[i + 2] = b;
          px[i + 3] = 255;
        }
      }
    }
  }
}

const grids = SPECIES.map((sp) => ({ sp, g: creatureGrid(sp, 0) }));

/* --- colours --- */
/* Per-sprite luminance, so "does it read against the ground" is a number. */
function lumOf(hex: string): number {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (d) => d + d) : h, 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
}
const GROUND_LUM = 96; // mid-tone ground, close to the six zone grounds

const perSpecies: {
  id: number;
  name: string;
  arch: string;
  types: string[];
  colours: number;
  lum: number;
  contrast: number;
  vsGround: number;
}[] = [];
const globalColours = new Map<string, number>();
for (const { sp, g } of grids) {
  const set = new Set<string>();
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  let edgeSum = 0;
  for (const row of g) {
    for (const c of row) {
      if (!c || !c.startsWith('#')) continue;
      set.add(c.toLowerCase());
      const l = lumOf(c);
      sum += l;
      sumSq += l * l;
      n++;
      edgeSum += Math.abs(l - GROUND_LUM);
    }
  }
  for (const c of set) globalColours.set(c, (globalColours.get(c) ?? 0) + 1);
  const mean = n ? sum / n : 0;
  perSpecies.push({
    id: sp.id,
    name: sp.name,
    arch: sp.arch,
    types: sp.types as string[],
    colours: set.size,
    lum: Math.round(mean),
    contrast: n ? Math.round(Math.sqrt(Math.max(0, sumSq / n - mean * mean))) : 0,
    vsGround: n ? Math.round(edgeSum / n) : 0,
  });
}
/* --- detail: how many hard colour edges a sprite keeps ------------------- */
const edges: number[] = [];
for (const { g } of grids) {
  let n = 0;
  for (let y = 1; y < g.length; y++) {
    for (let x = 0; x < g[y].length; x++) {
      const a = g[y][x];
      const b = g[y - 1][x];
      if (a && b && a !== b) n++;
    }
  }
  edges.push(n);
}
edges.sort((a, b) => a - b);

const colourCounts = perSpecies.map((p) => p.colours).sort((a, b) => a - b);
const median = colourCounts[Math.floor(colourCounts.length / 2)];

/* --- body plans --- */
const archCount = new Map<string, number>();
const formCount = new Map<string, number>();
for (const sp of SPECIES) {
  archCount.set(sp.arch, (archCount.get(sp.arch) ?? 0) + 1);
  const f = formFor(sp);
  const key = `${sp.arch}#${f}`;
  formCount.set(key, (formCount.get(key) ?? 0) + 1);
}

/* --- silhouettes --- */
function mask(g: (string | null)[][]): string {
  // Trim to the painted bounding box so position within the cell does not count.
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < g.length; y++) {
    for (let x = 0; x < g[y].length; x++) {
      if (!g[y][x]) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return 'empty';
  const rows: string[] = [];
  for (let y = minY; y <= maxY; y++) {
    let r = '';
    for (let x = minX; x <= maxX; x++) r += g[y][x] ? '#' : '.';
    rows.push(r);
  }
  return rows.join('\n');
}

const byMask = new Map<string, string[]>();
for (const { sp, g } of grids) {
  const k = mask(g);
  const list = byMask.get(k) ?? [];
  list.push(sp.name);
  byMask.set(k, list);
}
const masks = grids.map(({ sp, g }) => ({ name: sp.name, bits: mask(g) }));
// Near-duplicates: the honest measure. Trimmed masks rasterised back to a grid,
// compared by overlap; two sprites the eye cannot tell apart sit above 0.95.
function bitsOf(m: string) {
  const rows = m.split('\n');
  return { rows, w: rows[0].length, h: rows.length };
}
const near: { a: string; b: string; overlap: number }[] = [];
for (let i = 0; i < masks.length; i++) {
  for (let j = i + 1; j < masks.length; j++) {
    const A = bitsOf(masks[i].bits);
    const B = bitsOf(masks[j].bits);
    const w = Math.max(A.w, B.w);
    const h = Math.max(A.h, B.h);
    let inter = 0;
    let union = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const a = (A.rows[y]?.[x] ?? '.') === '#';
        const b = (B.rows[y]?.[x] ?? '.') === '#';
        if (a || b) union++;
        if (a && b) inter++;
      }
    }
    const overlap = union ? inter / union : 0;
    if (overlap >= 0.8) near.push({ a: masks[i].name, b: masks[j].name, overlap: +overlap.toFixed(3) });
  }
}
const dupGroups = [...byMask.values()].filter((l) => l.length > 1).sort((a, b) => b.length - a.length);
const dupSpecies = dupGroups.reduce((n, l) => n + l.length, 0);

/* --- sheets --- */
function sheet(scale: number, silhouette: boolean, file: string, step = 1) {
  const cols = 16;
  const rows = Math.ceil(grids.length / cols);
  const cw = Math.ceil(CREATURE_W / step) * scale;
  const ch = Math.ceil(CREATURE_H / step) * scale;
  const width = cols * cw;
  const height = rows * ch;
  const px = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    px[i * 4] = BG[0];
    px[i * 4 + 1] = BG[1];
    px[i * 4 + 2] = BG[2];
    px[i * 4 + 3] = 255;
  }
  grids.forEach(({ g }, i) => {
    const cx = (i % cols) * cw;
    const cy = Math.floor(i / cols) * ch;
    const base = silhouette ? g.map((r) => r.map((c) => (c ? '#000000' : null))) : g;
    const draw = step === 1 ? base : base.filter((_, y) => y % step === 0).map((r) => r.filter((_, x) => x % step === 0));
    blit(px, width, draw, cx, cy, scale);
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
  writeFileSync(`${OUT}/${file}`, png(width, height, px));
  return { file: `${OUT}/${file}`, width, height };
}

/* --- animation frames: is the whole pose set on the same palette? ---------- */
const MOODS = ['idle', 'attack', 'hurt', 'faint'] as const;
const moodColours = new Map<string, Set<string>>(MOODS.map((m) => [m, new Set<string>()]));
let moodOffPalette = 0;
const moodPerSprite: number[] = [];
for (const sp of SPECIES) {
  const used = new Set<string>();
  for (const mood of MOODS) {
    const g = creatureGrid(sp, 0, mood);
    for (const row of g) {
      for (const c of row) {
        if (!c || !c.startsWith('#')) continue;
        const key = c.toLowerCase();
        used.add(key);
        moodColours.get(mood)!.add(key);
        if (!SPRITE_SLOTS.includes(key)) moodOffPalette++;
      }
    }
  }
  moodPerSprite.push(used.size);
}
moodPerSprite.sort((a, b) => a - b);

/* --- tiles: a separate palette, counted the same way ---------------------- */
const tileColours = new Set<string>();
let tileRenders = 0;
for (const zone of Object.values(ZONES)) {
  const chars = new Set<string>();
  for (const row of zone.tiles) for (const ch of row) chars.add(ch);
  for (const ch of chars) {
    for (const v of [0, 1, 2]) {
      const g = tileGrid(ch, zone.palette, v, false, 0, 0);
      tileRenders++;
      for (const row of g) for (const c of row) if (c && c.startsWith('#')) tileColours.add(c.toLowerCase());
    }
  }
}
const tileShared = [...tileColours].filter((c) => SPRITE_SLOTS.includes(c)).length;

const sheets = [
  sheet(1, false, 'audit-sprites-x1.png'),
  sheet(4, false, 'audit-sprites-x4.png'),
  sheet(1, true, 'audit-silhouettes-x1.png'),
  sheet(4, true, 'audit-silhouettes-x4.png'),
  sheet(1, false, 'audit-sprites-phone.png', 2),
];

/* --- people and props: the same two questions, on the other two sprite sets ---
 *
 * People are 16 by 32 cells on a 48 by 96 sheet, and props are 16 by 16. Neither was measured before
 * 0.76.189: this block counts the colours of every person sprite and every prop, checks each pixel against
 * that set's palette, and fails the gate on any off-palette pixel or any sprite over the cap. People are
 * checked on the shared ramp plus five world steps; props on `WORLD_PALETTE`, their own 150 tones.
 */
const PEOPLE_CAP = 18;
const PROP_CAP = 18;
// The world set has four colours of its own that the creature ramp does not carry: the navy outline, its
// two frame steps, and the NPC hat gold. They are declared in `creatureArt` (people) and `looks` (hats).
const WORLD_EXTRA = ['#1a1a2e', '#262640', '#34344e', '#d9b23a', '#ffe3bd'];
/** People are drawn on the shared ramp plus the five declared world steps above. */
const PEOPLE_PALETTE: readonly string[] = [...SPRITE_SLOTS, ...WORLD_EXTRA];

type SpriteCheck = { name: string; colours: number; offPalette: string[]; over: boolean };

function checkGrid(name: string, g: (string | null)[][], cap: number, palette: readonly string[]): SpriteCheck {
  const used = new Set<string>();
  const off = new Set<string>();
  for (const row of g) {
    for (const c of row) {
      if (!c || !c.startsWith('#')) continue;
      const key = c.toLowerCase();
      used.add(key);
      if (!palette.includes(key)) off.add(key);
    }
  }
  return { name, colours: used.size, offPalette: [...off], over: used.size > cap };
}

const personObjects = [...Object.values(ZONES)]
  .flatMap((z) => (z.objects ?? []).map((o) => ({ zone: z.name, zoneId: z.id, o })))
  .filter((e) => {
    if (e.o.kind !== 'npc' && e.o.kind !== 'trainer' && e.o.kind !== 'mender' && e.o.kind !== 'shop' && e.o.kind !== 'script') return false;
    const raw = e.o as { id: string; species?: string; sprite?: string };
    return raw.id !== 'hatch' && !raw.species && !raw.sprite;
  });

const peopleSprites: SpriteCheck[] = [
  ...LOOKS.map((l) =>
    checkGrid(`look:${l.label}`, personSheet(l) as (string | null)[][], PEOPLE_CAP, PEOPLE_PALETTE),
  ),
  ...personObjects.map((e) => {
    const o = e.o as { id: string; name?: string; color?: string; hair?: string };
    const look = {
      label: o.name ?? o.id,
      shirt: o.color ?? '#4a6fa5',
      hair: o.hair ?? '#2f2a26',
      hat: npcHat(o.id),
      skin: npcSkin(o.id),
      key: `${e.zoneId}:${o.id}`,
    };
    return checkGrid(
      `person:${e.zone}:${look.label}`,
      personSheet(look) as (string | null)[][],
      PEOPLE_CAP,
      PEOPLE_PALETTE,
    );
  }),
];

const PROP_KINDS: DecorKind[] = [
  'barrel', 'crate', 'bench', 'planter', 'lamp', 'laundry', 'well', 'stall',
  'wick_rack', 'loom', 'net_rack', 'brine_kettle', 'assay_scale', 'dye_vat', 'mold_shelf',
  'herb_drier', 'reed_bundle', 'cider_casks', 'graft_table', 'press_screw', 'ossuary_niche',
  'odd_armchair', 'odd_door', 'odd_chair', 'stone_row', 'gate_post', 'gate_bar',
];
// Props are checked against `WORLD_PALETTE`, the 150 world tones declared in `propArt`. The creature ramp
// does not apply to them, and they are not reported against it.
const propSprites: SpriteCheck[] = PROP_KINDS.map((k) =>
  checkGrid(`prop:${k}`, propGrid(k) as (string | null)[][], PROP_CAP, WORLD_PALETTE),
);

function summarise(rows: SpriteCheck[], cap: number) {
  const counts = rows.map((r) => r.colours).sort((a, b) => a - b);
  const off = rows.filter((r) => r.offPalette.length);
  return {
    sprites: rows.length,
    cap,
    coloursMin: counts[0],
    coloursMedian: counts[Math.floor(counts.length / 2)],
    coloursMax: counts[counts.length - 1],
    overCap: rows.filter((r) => r.over).map((r) => `${r.name} ${r.colours}`),
    offPaletteSprites: off.length,
    offPaletteColours: [...new Set(off.flatMap((r) => r.offPalette))].sort(),
    // Which sprite uses which undeclared tone, so the next person knows what to add and where.
    offPaletteDetail: off.map((r) => `${r.name} uses ${r.offPalette.join(' ')}`),
    worst: rows.slice().sort((a, b) => b.colours - a.colours).slice(0, 10).map((r) => `${r.name} ${r.colours}`),
  };
}

const peopleAudit = summarise(peopleSprites, PEOPLE_CAP);
const propAudit = summarise(propSprites, PROP_CAP);
// Both sets fail on a cap breach and on any pixel outside their own palette: people on the shared ramp plus
// the five world steps, props on `WORLD_PALETTE`.
const artGateFails =
  peopleAudit.overCap.length +
  propAudit.overCap.length +
  peopleAudit.offPaletteSprites +
  propAudit.offPaletteSprites;

const report = {
  measuredAt: new Date().toISOString(),
  species: SPECIES.length,
  arch: Object.fromEntries([...archCount.entries()].sort((a, b) => b[1] - a[1])),
  bodyPlans: [...formCount.entries()].sort((a, b) => a[0].localeCompare(b[0])),
  bodyPlanSlots: formCount.size,
  typePalettes: Object.keys(TYPE_STYLE).length,
  typePaletteColours: new Set(
    (Object.values(TYPE_STYLE) as { main: string; light: string; dark: string; ink: string }[]).flatMap((s) => [
      s.main,
      s.light,
      s.dark,
      s.ink,
    ]),
  ).size,
  moods: {
    frames: MOODS.length,
    uniqueColours: new Set([...moodColours.values()].flatMap((s) => [...s])).size,
    offPalette: moodOffPalette,
    perSpriteMax: moodPerSprite[moodPerSprite.length - 1],
    perSpriteMedian: moodPerSprite[Math.floor(moodPerSprite.length / 2)],
  },
  tiles: {
    renders: tileRenders,
    uniqueColours: tileColours.size,
    inSharedPalette: tileShared,
  },
  colours: {
    global: globalColours.size,
    perSpriteMin: colourCounts[0],
    perSpriteMedian: median,
    perSpriteMax: colourCounts[colourCounts.length - 1],
    over16: colourCounts.filter((n) => n > 16).length,
    edgesMedian: edges[Math.floor(edges.length / 2)],
    edgesMin: edges[0],
    edgesMax: edges[edges.length - 1],
    worst: perSpecies.slice().sort((a, b) => b.colours - a.colours).slice(0, 12),
    sharedByMost: [...globalColours.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([c, n]) => `${c} in ${n}`),
  },
  silhouettes: {
    unique: byMask.size,
    duplicateGroups: dupGroups.length,
    speciesInDuplicateGroups: dupSpecies,
    largest: dupGroups.slice(0, 8),
    nearDuplicatePairs: near.filter((p) => p.overlap >= 0.95).length,
    closestPairs: near.length,
    highestOverlap: near.length ? Math.max(...near.map((p) => p.overlap)) : 0,
    nearDuplicateSpecies: new Set(near.flatMap((p) => [p.a, p.b])).size,
    closest: near.sort((a, b) => b.overlap - a.overlap).slice(0, 10),
  },
  people: peopleAudit,
  props: propAudit,
  sheets,
};

if (artGateFails > 0) {
  console.error(
    `art audit: ${artGateFails} failure(s) - people over cap ${peopleAudit.overCap.length}, props over ` +
      `cap ${propAudit.overCap.length}, people off-palette ${peopleAudit.offPaletteSprites}, props ` +
      `off-palette ${propAudit.offPaletteSprites}. Add a prop tone to WORLD_PALETTE in src/ui/propArt.ts, ` +
      `a person tone to the person palette in scripts/art-audit.ts. What is outside: ` +
      `${[...propAudit.offPaletteDetail, ...peopleAudit.offPaletteDetail].join('; ') || 'nothing'}`,
  );
  process.exitCode = 1;
}

writeFileSync(`${OUT}/art-audit.json`, JSON.stringify({ report, perSpecies }, null, 1));
console.log(JSON.stringify(report, null, 1));
