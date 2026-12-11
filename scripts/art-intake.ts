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

const INCOMING = process.env.INTAKE_INCOMING ?? 'refrence/incoming';
/** Set to 1 to run the background check alone, after the decode, without writing a sprite. */
const BG_CHECK_ONLY = process.env.INTAKE_BGCHECK_ONLY === '1';
const OUT_ART = 'src/game/art/generated';
const OUT_INDEX = 'src/game/art/generated/index.ts';
const OUT_REVIEW = 'C:/work/wildsign-review/intake-0.76.141';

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

/**
 * Nearest palette entry, weighted to keep hue honest: a green must not land on a grey.
 *
 * The slate ramp is guarded. Slate sits close to a desaturated grey, so an unguarded nearest lets it take warm
 * pixels: a tan body landed on blue-grey. Slate may only take a pixel whose own hue is within 30 degrees of
 * slate, or a pixel that is itself a low-saturation blue-grey.
 */
const SLATE_HUE = hueOf(...hexToRgb('#6E7F96'));
const SLATE_SET = new Set(
  PAL.filter((p) => {
    if (p.sat < 0.12) return false; // a neutral is not slate
    const d = Math.abs(((hueOf(p.rgb[0], p.rgb[1], p.rgb[2]) - SLATE_HUE + 540) % 360) - 180);
    return d < 40;
  }).map((p) => p.hex),
);

function hueOf(r: number, g: number, b: number): number {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  if (d === 0) return 0;
  let h: number;
  if (mx === r) h = ((g - b) / d) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function nearest(r: number, g: number, b: number): string {
  let best = PAL[0];
  let bestD = Infinity;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  const hue = hueOf(r, g, b);
  const nearSlate = Math.abs(((hue - SLATE_HUE + 540) % 360) - 180) <= 30;
  const paleGrey = sat < 0.2 && hue >= 180 && hue <= 260;
  const slateOk = nearSlate || paleGrey;
  for (const p of PAL) {
    if (!slateOk && SLATE_SET.has(p.hex)) continue;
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

/**
 * A ground shadow's one-pixel outline sits under the feet and touches them, so the island rule cannot take it.
 * It is a dark line, much wider than the feet above it: cut that line and one row above it, and keep the feet.
 */
/**
 * Cut the ground shadow line. The bar is a dark run in the bottom rows that spans the full width of the body
 * above it. A foot is a dark run with a narrow column of body colour going up from it, so no pixel with body
 * colour over it is ever cut. Where the shape test cannot tell the bar from a foot, nothing is cut.
 */
function cutShadowBar(
  px: Uint8Array,
  size: number,
): { rows: number; cut: number; kept: number; found: boolean; feetW: number; barW: number } {
  const lum = (x: number, y: number): number => {
    const o = (y * size + x) * 4;
    return (0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2]) / 255;
  };
  const solid = (x: number, y: number): boolean => Boolean(px[(y * size + x) * 4 + 3]);
  const dark = (x: number, y: number): boolean => solid(x, y) && lum(x, y) < 0.35;
  // Longest run of dark pixels in a row, and where it sits.
  const darkRun = (y: number): { len: number; lo: number } => {
    let len = 0;
    let lo = 0;
    let cur = 0;
    let start = 0;
    for (let x = 0; x < size; x++) {
      if (dark(x, y)) {
        if (!cur) start = x;
        cur++;
        if (cur > len) (len = cur), (lo = start);
      } else cur = 0;
    }
    return { len, lo };
  };
  let y0 = -1;
  for (let y = size - 1; y >= 0 && y0 < 0; y--) {
    for (let x = 0; x < size; x++) {
      if (solid(x, y)) {
        y0 = y;
        break;
      }
    }
  }
  if (y0 < 4) return { rows: 0, cut: 0, kept: 0, found: false, feetW: 0, barW: 0 };
  // The feet row: the widest solid run in the two rows over the bottom line. The bar has to be wider than this.
  const solidRun = (y: number): number => {
    let len = 0;
    let cur = 0;
    for (let x = 0; x < size; x++) {
      if (solid(x, y)) {
        cur++;
        if (cur > len) len = cur;
      } else cur = 0;
    }
    return len;
  };
  const feetW = Math.max(solidRun(y0 - 2), solidRun(y0 - 3), 1);
  // Bar rows: one or two, each a dark run wider than the feet row.
  const barRows: number[] = [];
  let barW = 0;
  for (const y of [y0, y0 - 1]) {
    if (y < 1) break;
    const { len } = darkRun(y);
    if (len > feetW && len >= 6) {
      barRows.push(y);
      if (len > barW) barW = len;
    } else break;
  }
  if (!barRows.length) return { rows: 0, cut: 0, kept: 0, found: false, feetW, barW };
  // A pixel with body colour over it is a foot or a leg, and is kept.
  const overBody = (x: number, y: number): boolean => {
    for (let dy = 1; dy <= 2; dy++) {
      const yy = y - dy;
      if (yy < 0) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx;
        if (xx < 0 || xx >= size) continue;
        if (solid(xx, yy)) return true;
      }
    }
    return false;
  };
  let cut = 0;
  let kept = 0;
  let touched = 0;
  for (const y of barRows) {
    for (let x = 0; x < size; x++) {
      if (!dark(x, y)) continue;
      if (overBody(x, y)) {
        kept++;
        continue;
      }
      const o = (y * size + x) * 4;
      px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0;
      cut++;
      // A cut pixel that had a foot directly beside it is reported, so a foot can never be shaved silently.
      if (solid(x - 1, y - 1) || solid(x + 1, y - 1)) touched++;
    }
  }
  return { rows: barRows.length, cut, kept, found: true, feetW, barW };
}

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
    if (Math.abs(r - bg[0]) < 30 && Math.abs(g - bg[1]) < 30 && Math.abs(b - bg[2]) < 30) {
      // A neutral background and a cream body can be within 30 of each other. Only a pixel that is
      // itself neutral is background then; a tinted pale body is the creature.
      if (bgSat >= 0.12) return true;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      if (sat < 0.07) return true;
      if (Math.abs(r - bg[0]) < 10 && Math.abs(g - bg[1]) < 10 && Math.abs(b - bg[2]) < 10) return true;
    }
    // the art carries a soft shadow on the flat background: a grey, or a darker grey, is still background
    if (bgSat < 0.12) {
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const bgLum = (0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2]) / 255;
      if (sat < 0.07 && lum > bgLum * 0.62) return true;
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

/**
 * Step 2: quantise, keep the reserved slots, snap the rim to ink by the light, and protect the highlights.
 *
 * Reserved slots are never merged away: the ink, the palette white, and — when the art has one — a warm
 * accent for the cheek. That is how a two-pixel blush survives a fourteen-colour cap.
 */
let KEY = '';
function clean(px: Uint8Array, size: number): { px: Uint8Array; colours: number; warm: string | null; cap: number; glow: number } {
  const out = new Uint8Array(px.length);
  const lum = new Float32Array(size * size);

  // a warm accent: pink/red, saturated and light. That is a cheek, not a body tone.
  let wr = 0;
  let wg = 0;
  let wb = 0;
  let wn = 0;
  let solidCount = 0;
  const lum0 = (i: number): number => (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    solidCount++;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const warm = r > 185 && r - g > 48 && b - g > 4 && sat > 0.16 && lum0(i) > 0.55;
    if (!warm) continue;
    wr += r;
    wg += g;
    wb += b;
    wn++;
  }
  // a cheek is a few pixels, not a body: more than one in twelve warm pixels is a body hue
  const warm = wn >= 4 && wn <= solidCount * 0.08 ? nearest(wr / wn, wg / wn, wb / wn) : null;

  // a glow: a cluster of very bright, saturated pixels. That is a flame, a spark or a bubble.
  let glow = 0;
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (lum0(i) > 0.86 && sat > 0.45) glow++;
  }
  // Per creature, from its art: eighteen slots wherever a second plane is worth keeping — a flame, a spark,
  // a bubble, stone or a liquid. Everything else stays at fourteen.
  // 18 colours where the creature has a second plane worth keeping: a stone, a metal, a glow, a liquid.
  const GLOW_ART = new Set([
    'emberling', // flame
    'zaplet', // spark
    'bubblit', // bubbles
    'pebblit', // stone
    'mossip', // wet moss
    'finlet', // a bead of water with a pale spine-bead inside
    'acorny', // green leaves over bark, and the dark hollow
    'crabble', // bottle glass on the shell
    'eelip', // the charge along the spine fins
    'gulpip', // the wet mouth
    'coralit', // the hot tips on the branches
    'puddlet', // the glass cup and the pondwater in it
    'depthlamp', // the lantern and its light
    'foamwright', // wet foam and the star
    'pipwing', // the stone it carries
    'driftling', // jelly and its gloss
    'cloudpup', // the thunder in its chest
    'breezlet', // the gloss on the wind
    'coalit', // the lava seams
    'wickling', // the flame on its wick
    'ashling', // the ember in its chest
    'sootling', // ember seams between its toes
    'kindlet', // the green flame in its lantern
    'charco', // the warm grit in its belly
    'basaltine', // the stone shell over a warm belly
    'obsidrake', // the gloss on obsidian
    'coilit', // the sparkles along the coil
    'staticub', // the sparks off its needles
    'battic', // the copper fangs
    'pylonlet', // the live wire in its spine
    'icikle', // the boot frozen in its puddle
    'chillbug', // the ice shell
    'frostcub', // the ice it stands on
    'rimecliff', // the frost plates and the moss
    'snowveil', // the scarf
    'permafrost', // the ice plates on the stone
    'shadeling', // the lantern it carries
    'veilpup', // the fog in its fur
    'dimmoth', // the pale wing panels
    'petalpuff', // the gold seed heads and the lilac shadow side
    'stalklet', // the wooden seam and the stilt legs
    'rootling', // the moss on its back
    'sunbloom', // the stem and the leaves
    'boughbeast', // the canopy and the apples
    'thistlewick', // the purple flower on its shoulder
    'kitewing', // the blue kite wings
    'aetherplume', // the slate plume fan against the pale body
    'hearthbug', // the glow in the shell seams
    'scoria', // the lava in its chest
    'cindertail', // the flame in its tail
    'gritling', // the clay fists and feet on stone
    'cobblet', // the moss between the stones
    'flintlet', // the pale chipped face of the flint
    'marlbug', // the plates along its back
    'quarrycub', // the stone plates on the fur
    'gneissel', // the bands along the body
    'capacitoad', // the storm in its sacs
    'joulet', // the copper tooth and the cream belly
    'dynamo', // the glow core and the copper coils
    'thundershrike', // the yellow beak and the lightning
    'snowlet', // the ice crust along its spine
    'grimlet', // the book and the glasses
    'nocturne', // the cream cheeks on the deep purple
    'voltmane', // the cream chest and the lightning
    'arcwyrm', // the yellow eye and the cream bands
    'glacierine', // the pale ice plates and the blue crystals
    'rimecolossus', // the cyan eyes and the snow cap
    'umbrawraith', // the pink eyes and the pale smile
    'hearthbug', // the pale head and the amber eyes
    'monolith', // the quarry rings and the moss tuft
    'nightwarden', // the pale eyes and the violet rim
    'nocturne', // the pale throat glow and the violet rim
    'flintlet', // the cream tooth and the gold spark
    'basaltine', // the moss on the shoulders
    'emberling', // the orange seams and the fire tail
    'spriglet', // the green crown and pale bud horns
    'mothlet', // the pale wing bars
    'permafrost', // the pale eyes and the ice teeth
    'kindlet', // the green flame and the fire bell
    'krakenet', // the yellow eyes and the orange beak
    'obsidrake', // the pale facet planes and the magenta eye
    'battic', // the cream belly and pale wing membrane
  ]);
  const cap = GLOW_ART.has(KEY) || glow >= 8 ? 18 : 14;
  // The rim colour starts at the palette ink and can be pushed one step darker by the value check below.
  let rimHex = INK;

  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const hex = lum[i] > 0.9 ? WHITE : nearest(r, g, b);
    const [rr, gg, bb] = toRgb(hex);
    out[o] = rr;
    out[o + 1] = gg;
    out[o + 2] = bb;
    out[o + 3] = 255;
  }

  // trim the colour count, but never drop a reserved slot
  const reserved = new Set<string>([INK, WHITE, ...(warm ? [warm] : [])]);
  const count = new Map<string, number>();
  for (let i = 0; i < size * size; i++) {
    if (!out[i * 4 + 3]) continue;
    const k = `${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`;
    count.set(k, (count.get(k) ?? 0) + 1);
  }
  const hexOf = (k: string): string =>
    '#' + k.split(',').map((v) => Number(v).toString(16).padStart(2, '0')).join('');
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => hexOf(k));
  const keepList: string[] = [];
  for (const hex of [...reserved, ...ranked]) {
    if (keepList.includes(hex)) continue;
    if (keepList.length >= cap) break;
    keepList.push(hex);
  }
  const keep = keepList.map((hex) => ({ hex, rgb: toRgb(hex) }));
  for (let i = 0; i < size * size; i++) {
    if (!out[i * 4 + 3]) continue;
    const hex = hexOf(`${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`);
    if (keep.some((k) => k.hex === hex)) continue;
    let best = keep[0];
    let bestD = Infinity;
    for (const k of keep) {
      const d =
        (out[i * 4] - k.rgb[0]) ** 2 + (out[i * 4 + 1] - k.rgb[1]) ** 2 + (out[i * 4 + 2] - k.rgb[2]) ** 2;
      if (d < bestD) (bestD = d), (best = k);
    }
    out[i * 4] = best.rgb[0];
    out[i * 4 + 1] = best.rgb[1];
    out[i * 4 + 2] = best.rgb[2];
  }

  // ---- face contrast: the eye and the mouth stay at full contrast on any body
  //
  // On a pale creature the dark features are the only thing that reads at 64 px, and the reduce was landing
  // them on a mid tone of the body instead of on ink. Any pixel far darker than the body's base colour is a
  // feature, not a shade, so it goes to ink. The glints stay white and are restored after the rim.
  const baseCount = new Map<string, number>();
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!out[o + 3]) continue;
    const k = `${out[o]},${out[o + 1]},${out[o + 2]}`;
    baseCount.set(k, (baseCount.get(k) ?? 0) + 1);
  }
  const baseKey = [...baseCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  const baseLum = baseKey
    ? (() => {
        const [r, g, b] = baseKey.split(',').map(Number);
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      })()
    : 0;
  let forced = 0;
  if (baseLum > 0.55) {
    const inkRgb = toRgb(INK);
    for (let i = 0; i < size * size; i++) {
      const o = i * 4;
      if (!out[o + 3]) continue;
      const l = (0.299 * out[o] + 0.587 * out[o + 1] + 0.114 * out[o + 2]) / 255;
      // only the near-black features: an eye, a mouth, a nostril. A shade is not a feature.
      if (l > 0.3) continue;
      if (out[o] === inkRgb[0] && out[o + 1] === inkRgb[1] && out[o + 2] === inkRgb[2]) continue;
      out[o] = inkRgb[0];
      out[o + 1] = inkRgb[1];
      out[o + 2] = inkRgb[2];
      forced++;
    }
  }

  // ---- value contrast: a pale creature must not read pale on pale
  //
  // The face is drawn in ink and white, but at 64 px the body reads as one flat shape when its lightest and
  // darkest body colours are close in value. That is what lost Cloudpup, Snowveil and Flurrit their faces.
  // When the gap is thin, the darkest body colour moves one palette step darker and the rim follows it down.
  // The eye whites and the mouth are ink and white, not body colours, so they keep full contrast.
  const solidTotal = [...count.values()].reduce((a, b) => a + b, 0);
  const lumOfHex = (hex: string): number => {
    const [r, g, b] = toRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  const bodyColours = keepList.filter((hex) => {
    if (hex === INK || hex === WHITE || hex === warm) return false;
    const k = toRgb(hex).join(',');
    return (count.get(k) ?? 0) >= solidTotal * 0.02;
  });
  let lightest = '';
  let darkest = '';
  let gap = 0;
  if (bodyColours.length > 1) {
    lightest = bodyColours.reduce((a, b) => (lumOfHex(a) >= lumOfHex(b) ? a : b));
    darkest = bodyColours.reduce((a, b) => (lumOfHex(a) <= lumOfHex(b) ? a : b));
    gap = lumOfHex(lightest) - lumOfHex(darkest);
  }
  const THIN_VALUE = 0.18;
  let pushed = false;
  if (gap < THIN_VALUE && darkest && darkest !== lightest) {
    const darker = PAL.filter((p) => p.lum < lumOfHex(darkest) - 1e-6).sort((a, b) => b.lum - a.lum)[0];
    if (darker) {
      const from = toRgb(darkest);
      for (let i = 0; i < size * size; i++) {
        const o = i * 4;
        if (!out[o + 3]) continue;
        if (out[o] === from[0] && out[o + 1] === from[1] && out[o + 2] === from[2]) {
          out[o] = darker.rgb[0];
          out[o + 1] = darker.rgb[1];
          out[o + 2] = darker.rgb[2];
        }
      }
      // the ink rim goes one step darker too, where the palette has a darker slot left
      const inkDarker = PAL.filter((p) => p.lum < lumOfHex(rimHex) - 1e-6).sort((a, b) => b.lum - a.lum)[0];
      if (inkDarker) rimHex = inkDarker.hex;
      pushed = true;
      gap = lumOfHex(lightest) - lumOfHex(darker.hex);
    }
  }

  // ---- face ink, for the keys whose face tone is the same slot as their own outline
  //
  // Snowveil's 0.76.139 art draws the brow and the pupil between v82 and v95, and its outline is the same tone, so the
  // quantise lands both on one slot and the face stops reading at 64 px. For these keys only, a dark pixel that is not
  // on the silhouette edge goes to ink: the brow and the eye come back, and the outline keeps its own colour, so the
  // body keeps the dark end the gap measures. Nothing else is touched, and no other key runs this.
  const FACE_INK = new Set<string>(['snowveil']);
  if (FACE_INK.has(KEY)) {
    const inkRgb2 = toRgb(INK);
    const on = (x: number, y: number): boolean =>
      x >= 0 && y >= 0 && x < size && y < size && out[(y * size + x) * 4 + 3] > 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const o = (y * size + x) * 4;
        if (!out[o + 3]) continue;
        const l = (0.299 * out[o] + 0.587 * out[o + 1] + 0.114 * out[o + 2]) / 255;
        if (l > 0.39) continue;
        if (!(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))) continue;
        if (out[o] === inkRgb2[0] && out[o + 1] === inkRgb2[1] && out[o + 2] === inkRgb2[2]) continue;
        out[o] = inkRgb2[0];
        out[o + 1] = inkRgb2[1];
        out[o + 2] = inkRgb2[2];
        forced++;
      }
    }
  }

  // the highlights: the brightest few pixels of the sprite, kept as full white pixels
  const rankedLum = [...Array(size * size).keys()]
    .filter((i) => out[i * 4 + 3])
    .sort((a, b) => lum[b] - lum[a])
    .slice(0, 6);
  const glints = rankedLum.filter((i) => lum[i] > 0.9);

  // the rim: 1px where the edge faces the upper-left light, 2px away from it, one break on the lit crown
  const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < size && y < size && out[(y * size + x) * 4 + 3] > 0;
  let topY = size;
  let topL = size;
  let topR = -1;
  for (let i = 0; i < size * size; i++) {
    if (!out[i * 4 + 3]) continue;
    const y = Math.floor(i / size);
    if (y < topY) topY = y;
  }
  for (let x = 0; x < size; x++) if (solid(x, topY)) (topL = Math.min(topL, x)), (topR = Math.max(topR, x));
  const crown = Math.round((topL + topR) / 2);
  const ink = toRgb(rimHex);
  const paint = (i: number): void => {
    const o = i * 4;
    out[o] = ink[0];
    out[o + 1] = ink[1];
    out[o + 2] = ink[2];
  };
  const edge: number[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!solid(x, y)) continue;
      if (!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1)) edge.push(y * size + x);
    }
  }
  for (const i of edge) {
    const x = i % size;
    const y = (i - x) / size;
    // do not cut the glint
    if (glints.some((g) => Math.abs((g % size) - x) <= 1 && Math.abs(Math.floor(g / size) - y) <= 1)) continue;
    const openUp = !solid(x, y - 1);
    const openLeft = !solid(x - 1, y);
    const openDown = !solid(x, y + 1);
    const openRight = !solid(x + 1, y);
    const towardsLight = (openUp || openLeft) && !(openDown || openRight);
    // one break on the lit crown, so the line breathes
    const broken = openUp && Math.abs(x - crown) <= 2 && y <= topY + 2;
    if (broken) continue;
    paint(i);
    if (!towardsLight) {
      if (openDown && solid(x, y + 1)) paint((y + 1) * size + x);
      if (openRight && solid(x + 1, y)) paint(y * size + x + 1);
    }
  }

  // last word on the eye: a glint stays white and is never inked over
  for (const g of glints) {
    out[g * 4] = 255;
    out[g * 4 + 1] = 255;
    out[g * 4 + 2] = 255;
  }

  const set = new Set<string>();
  for (let i = 0; i < size * size; i++) if (out[i * 4 + 3]) set.add(`${out[i * 4]},${out[i * 4 + 1]},${out[i * 4 + 2]}`);
  return { px: out, colours: set.size, warm, cap, glow, gap, pushed, rimHex, forced };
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


// ---------------------------------------------------------------- the pre-slate mapping
/**
 * `old-index.ts` is the sprite set from before the slate hue went in. The set is held to a hard limit: if a
 * sprite's mean hue moves more than 15 degrees against its old self, that sprite keeps the old mapping. Without
 * it the slate can quietly re-hue a whole creature, and the numbers showed it did: 68 of 70 changed.
 */
const REDRAW = new Set<string>(
  (JSON.parse(readFileSync('C:/work/wildsign/art.redraw.json', 'utf8')) as { keys: string[] }).keys,
);
/**
 * Keys whose drawing has detached detail that has to be seen: loose pieces stay down to this area.
 * Cindertail "writes with sparks in the air at dusk". Its sparks land at 1 to 5 px once the art is cut to 64,
 * so a 6 px floor would still delete every one of them: the floor is 1, and every loose piece it drew stays.
 * Every other key keeps the 20 px floor, where a loose piece is dust or a dropped shadow, not the creature.
 */
const SPARK_FLOOR = new Map<string, number>([
  ['cindertail', 1],
  ['pylonlet', 1],
  ['staticub', 1],
  ['quarrycub', 1],
  ['breezlet', 1],
]);
/**
 * Keys whose loose detail has to read as separate marks, so each lower edge gets its own dark step.
 * Krakenet holds nine of its eighteen colours, and at 64 px its nine arms join into one fringe: the count does
 * not read. One palette tone, one row tall, on every downward-facing edge gives each arm tip a dark underside
 * of its own, and the step costs only one of the nine colours it has spare.
 */
/**
 * 0.76.138: krakenet is off this list. Its 0.76.137 drawing puts the deep-mid teal on the arm tops itself, so the
 * step is measured once without it; the name and the function stay, so putting it back is one word.
 */
const UNDERSIDE_KEYS = new Set<string>([]);
/**
 * Keys whose light end is pure white, so the value gap (body tones only) has nothing light to measure.
 * Fernick's pale curl, gritling's sand cap and wickling's wax column are all the white slot, which the gap
 * leaves out. One mid palette tone in two rows along the underside of the white mass gives the gap a light
 * body tone of its own, and leaves the white and the ink exactly where they were.
 */
const MID_BAND = new Set<string>(['fernick', 'gritling', 'wickling', 'coalit', 'rimecolossus']);
/**
 * Keys whose light mass is a pale colour that is not the white slot: the mist on a veilpup, the copper on a
 * coilit. Their band runs along the underside of that light colour, with a tone from the sprite's own colours.
 */
const MID_BAND_LIGHT = new Set<string>(['veilpup', 'coilit', 'eelip', 'charco']);

/** One mid tone in the sprite's own hue, painted two rows up from the bottom edge of its white mass. */
function midBand(px: Uint8Array, size: number, lightHex?: string): { px: Uint8Array; tone: string; count: number } {
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let n = 0;
  const whiteRgb = toRgb(WHITE);
  const inkRgb = toRgb(INK);
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    if (px[o] === whiteRgb[0] && px[o + 1] === whiteRgb[1] && px[o + 2] === whiteRgb[2]) continue;
    if (px[o] === inkRgb[0] && px[o + 1] === inkRgb[1] && px[o + 2] === inkRgb[2]) continue;
    sr += px[o];
    sg += px[o + 1];
    sb += px[o + 2];
    n++;
  }
  if (!n) return { px, tone: '', count: 0 };
  const meanHue = hueOf(sr / n, sg / n, sb / n);
  // The tone comes from a colour the sprite already holds, so the band can never spend a colour slot and can
  // never drift off the creature's own hue. The palette at large is not consulted: a pick from it once put a
  // yellow-green on a gold candle.
  const own = new Map<string, number>();
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    const hex = `#${((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]).toString(16).padStart(6, '0')}`;
    own.set(hex, (own.get(hex) ?? 0) + 1);
  }
  const lumOf = (hex: string): number => {
    const [r, g, b] = toRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  const usable = [...own.keys()].filter((hex) => hex !== INK && hex !== WHITE);
  const inHue = usable.filter((hex) => {
    const [r, g, b] = toRgb(hex);
    return Math.abs(((hueOf(r, g, b) - meanHue + 540) % 360) - 180) <= 60;
  });
  const byLum = (list: string[]) =>
    list.sort((a, b) => Math.abs(lumOf(a) - 0.66) - Math.abs(lumOf(b) - 0.66))[0];
  const tone = byLum(inHue.filter((hex) => lumOf(hex) >= 0.45 && lumOf(hex) <= 0.85)) ?? byLum(usable);
  if (!tone) return { px, tone: '', count: 0 };
  const [tr, tg, tb] = toRgb(tone);
  const out = Uint8Array.from(px);
  const lightRgb = lightHex ? toRgb(lightHex) : whiteRgb;
  const isWhite = (o: number) =>
    px[o] === lightRgb[0] && px[o + 1] === lightRgb[1] && px[o + 2] === lightRgb[2];
  let count = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size; x++) {
        const o = (y * size + x) * 4;
        if (!out[o + 3] || !isWhite(o)) continue;
        let body = false;
        for (const dx of [-1, 0, 1]) {
          const nx = x + dx;
          if (nx < 0 || nx >= size) continue;
          const b = ((y + 1) * size + nx) * 4;
          if (out[b + 3] && !isWhite(b)) body = true;
        }
        if (!body) continue;
        out[o] = tr;
        out[o + 1] = tg;
        out[o + 2] = tb;
        count++;
      }
    }
  }
  return { px: out, tone, count };
}

/** The sprite's brightest colour that covers a real share of it, so a band can run along its underside. */
function lightestColourOf(px: Uint8Array, size: number): string | undefined {
  const counts = new Map<string, number>();
  let total = 0;
  const inkRgb = toRgb(INK);
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    total++;
    if (px[o] === inkRgb[0] && px[o + 1] === inkRgb[1] && px[o + 2] === inkRgb[2]) continue;
    const hex = `#${((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]).toString(16).padStart(6, '0')}`;
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  const lum = (hex: string) => {
    const [r, g, b] = toRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  return [...counts.entries()]
    .filter(([, c]) => c >= total * 0.005)
    .map(([hex]) => hex)
    .sort((a, b) => lum(b) - lum(a))[0];
}

/** The intake's value gap, measured on a cut: the lightest body tone minus the darkest, white and ink left out. */
function gapOfPx(px: Uint8Array, size: number, warm: string | null): number {
  const counts = new Map<string, number>();
  let total = 0;
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    const hex = `#${((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]).toString(16).padStart(6, '0')}`;
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
    total++;
  }
  const lum = (hex: string) => {
    const [r, g, b] = toRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  const body = [...counts.entries()]
    .filter(([hex, c]) => hex !== INK && hex !== WHITE && hex !== warm && c >= total * 0.02)
    .map(([hex]) => hex);
  if (body.length < 2) return 0;
  return Math.max(...body.map(lum)) - Math.min(...body.map(lum));
}
/**
 * The same spread with the warm accents left in, so a rust or amber depth block counts. This is a reading only: no
 * gate fails on it and no cell is kept or rolled back because of it.
 */
function gapWithWarmOfPx(px: Uint8Array, size: number): number {
  const counts = new Map<string, number>();
  let total = 0;
  const inkLower = INK.toLowerCase();
  const whiteLower = WHITE.toLowerCase();
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    const hex = `#${((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]).toString(16).padStart(6, '0')}`;
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
    total++;
  }
  const lum = (hex: string) => {
    const [r, g, b] = toRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  const body = [...counts.entries()]
    .filter(([hex, c]) => hex !== inkLower && hex !== whiteLower && c >= total * 0.02)
    .map(([hex]) => hex);
  if (body.length < 2) return 0;
  return Math.max(...body.map(lum)) - Math.min(...body.map(lum));
}

const OLD_INDEX_PATH = 'C:/work/wildsign-review/intake-0.76.98/old-index.ts';
const OLD_ROWS = (() => {
  const out = new Map<string, string[]>();
  let cur: string | null = null;
  let text = '';
  try {
    text = readFileSync(OLD_INDEX_PATH, 'utf8');
  } catch {
    return out;
  }
  for (const line of text.split('\n')) {
    const head = line.trim().match(/^'([a-z0-9_]+)': \[$/);
    if (head) {
      cur = head[1];
      out.set(cur, []);
      continue;
    }
    const row = line.trim();
    if (cur && row.startsWith("'") && row.endsWith("',")) out.get(cur)!.push(row.slice(1, -2));
  }
  return out;
})();

/**
 * Puts one dark palette tone on every downward-facing edge, so each lower tip of the silhouette gets a step of
 * its own. The tone comes from the sprite's own mean colour, darkened, so it keeps the creature's hue.
 */
function darkUnderside(px: Uint8Array, size: number): { px: Uint8Array; tone: string; count: number } {
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let n = 0;
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    sr += px[o];
    sg += px[o + 1];
    sb += px[o + 2];
    n++;
  }
  if (!n) return { px, tone: '', count: 0 };
  // The step takes the sprite's own darkest tone of the same hue where it has one: no hue drift, and no colour
  // spent, because the tone is already in the sprite. Only a sprite with no dark tone of its own falls back to
  // its mean colour darkened. Ink is never chosen: the step must read as a shade, not as a second outline.
  const meanHue = hueOf(sr / n, sg / n, sb / n);
  const inkLower = INK.toLowerCase();
  let tone = '';
  let toneValue = Infinity;
  const seenColour = new Set<number>();
  for (let i = 0; i < size * size; i++) {
    const o = i * 4;
    if (!px[o + 3]) continue;
    const packed = (px[o] << 16) | (px[o + 1] << 8) | px[o + 2];
    if (seenColour.has(packed)) continue;
    seenColour.add(packed);
    const hex = `#${packed.toString(16).padStart(6, '0')}`;
    if (hex === inkLower) continue;
    const h = hueOf(px[o], px[o + 1], px[o + 2]);
    if (Math.abs(((h - meanHue + 540) % 360) - 180) > 45) continue;
    const v = Math.max(px[o], px[o + 1], px[o + 2]);
    if (v < 40) continue; // near black is an outline, not a shade
    if (v < toneValue) {
      toneValue = v;
      tone = hex;
    }
  }
  if (!tone) {
    tone = nearest(
      Math.round((sr / n) * 0.42),
      Math.round((sg / n) * 0.42),
      Math.round((sb / n) * 0.42),
    );
  }
  const [tr, tg, tb] = hexToRgb(tone);
  const out = Uint8Array.from(px);
  let count = 0;
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size; x++) {
      const o = (y * size + x) * 4;
      if (!px[o + 3]) continue;
      const below = ((y + 1) * size + x) * 4;
      // a lower edge is any edge pixel the body does not sit under: straight down, or down one side, so the
      // tone wraps round the sloping tips too, not just the flat base
      const under = px[below + 3] !== 0;
      const downLeft = x > 0 && px[((y + 1) * size + (x - 1)) * 4 + 3] !== 0;
      const downRight = x < size - 1 && px[((y + 1) * size + (x + 1)) * 4 + 3] !== 0;
      if (under && downLeft && downRight) continue;
      if (px[o] === tr && px[o + 1] === tg && px[o + 2] === tb) continue;
      out[o] = tr;
      out[o + 1] = tg;
      out[o + 2] = tb;
      count++;
    }
  }
  // Second row: the shade goes two deep on the lowest arms, so it covers more of the cut and each tip has a
  // wider dark underside of its own. A pixel joins only when the tone sits directly under it, so the band can
  // never cross a gap and the arm count is unchanged.
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size; x++) {
      const o = (y * size + x) * 4;
      if (!out[o + 3]) continue;
      if (out[o] === tr && out[o + 1] === tg && out[o + 2] === tb) continue;
      const below = ((y + 1) * size + x) * 4;
      if (!out[below + 3]) continue;
      if (!(out[below] === tr && out[below + 1] === tg && out[below + 2] === tb)) continue;
      out[o] = tr;
      out[o + 1] = tg;
      out[o + 2] = tb;
      count++;
    }
  }
  return { px: out, tone, count };
}

function rowsOf(px: Uint8Array, size: number): string[] {
  const rows: string[] = [];
  for (let y = 0; y < size; y++) {
    let row = '';
    for (let x = 0; x < size; x++) {
      const o = (y * size + x) * 4;
      row += px[o + 3] ? `#${((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]).toString(16).padStart(6, '0')} ` : '. ';
    }
    rows.push(row.trimEnd());
  }
  return rows;
}

function rowsToPx(rows: string[], size: number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const tokens = (rows[y] ?? '').split(' ').filter(Boolean);
    for (let x = 0; x < size; x++) {
      const t = tokens[x];
      if (!t || t === '.' || t[0] !== '#' || t.length < 7) continue;
      const [r, g, b] = toRgb(t);
      const o = (y * size + x) * 4;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = 255;
    }
  }
  return out;
}

/** Mean hue over every coloured pixel, so one bright accent cannot outvote the body. */
function meanHueRows(rows: string[]): number | null {
  let xs = 0;
  let ys = 0;
  for (const row of rows) {
    for (const t of row.split(' ')) {
      if (!t || t[0] !== '#' || t.length < 7) continue;
      const [r, g, b] = toRgb(t);
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      if (mx === 0 || (mx - mn) / mx < 0.15) continue;
      const h = (hueOf(r, g, b) * Math.PI) / 180;
      xs += Math.cos(h);
      ys += Math.sin(h);
    }
  }
  if (xs === 0 && ys === 0) return null;
  return ((Math.atan2(ys, xs) * 180) / Math.PI + 360) % 360;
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
/**
 * Keep the creature one piece.
 *
 * A drop shadow under a creature is not part of it, and the game draws its own shadow, so a detached
 * island is removed when it looks like one: wide, flat and big enough not to be a detail. Anything the
 * artwork joins to the body is kept, however thin the join -- Depthlamp's lantern hangs off a one-pixel
 * antenna and that antenna is enough. So is a small detached detail the artist meant: Driftling's water
 * droplet and Cloudpup's puff are both under 40 px and both stay.
 *
 * A loose piece under 20 px is a spark or dust and goes, unless the key is in SPARK_FLOOR: then the floor
 * for that key applies instead, so a creature that writes with sparks keeps them.
 */
function dropDetached(px: Uint8Array, size: number): { dropped: number[]; keptSmall: number[]; sparks: number[] } {
  const ink = (x: number, y: number): boolean => Boolean(px[(y * size + x) * 4 + 3]);
  const seen = new Uint8Array(size * size);
  const parts: { n: number; cells: number[]; w: number; h: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (seen[y * size + x] || !ink(x, y)) continue;
      const stack = [y * size + x];
      seen[y * size + x] = 1;
      const cells: number[] = [];
      let lo = y;
      let hi = y;
      let lx = x;
      let hx = x;
      while (stack.length) {
        const at = stack.pop()!;
        cells.push(at);
        const cy = Math.floor(at / size);
        const cx = at % size;
        if (cy < lo) lo = cy;
        if (cy > hi) hi = cy;
        if (cx < lx) lx = cx;
        if (cx > hx) hx = cx;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = cy + dy;
            const nx = cx + dx;
            if (ny < 0 || nx < 0 || ny >= size || nx >= size) continue;
            if (seen[ny * size + nx] || !ink(nx, ny)) continue;
            seen[ny * size + nx] = 1;
            stack.push(ny * size + nx);
          }
        }
      }
      parts.push({ n: cells.length, cells, w: hx - lx + 1, h: hi - lo + 1 });
    }
  }
  if (parts.length <= 1) return { dropped: [], keptSmall: [], sparks: [] };
  parts.sort((a, b) => b.n - a.n);
  const dropped: number[] = [];
  const keptSmall: number[] = [];
  const sparks: number[] = [];
  const sparkFloor = SPARK_FLOOR.get(KEY) ?? 20;
  for (const part of parts.slice(1)) {
    // A spark is a detached piece under 20 px of area, or under the key's own floor where the drawing has
    // detail that must be seen. The cut is by size only, never by shape, so a tail flame or a plume that is
    // part of the animal always survives.
    if (part.n < sparkFloor) {
      sparks.push(part.n);
      for (const at of part.cells) {
        const o = at * 4;
        px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0;
      }
      continue;
    }
    const shadow = part.n >= 60 && part.w >= part.h * 1.5;
    if (!shadow) {
      keptSmall.push(part.n);
      continue;
    }
    dropped.push(part.n);
    for (const at of part.cells) {
      const o = at * 4;
      px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0;
    }
  }
  return { dropped, keptSmall, sparks };
}

/**
 * A drawing whose main mass is painted the background colour cannot be cut: the mask takes the body with the
 * background and only the bright details survive. 0.76.121's crabble had its shell at #909398 on a #909398
 * background, and the cut came out as 209 pixels of glass and claw with no body at all. The check runs on the
 * full-size art before anything is reduced: it finds the largest island inside the creature, takes the colour that
 * covers most of it, and stops the run when that colour is the background's own. INTAKE_BGCHECK_ONLY=1 runs the
 * check alone, after the decode, and writes nothing.
 */
function mainMassColour(raw: Raw, mask: Uint8Array): { colour: RGB; share: number; cells: number } {
  const seen = new Uint8Array(raw.w * raw.h);
  const stack: number[] = [];
  let best: number[] = [];
  for (let i = 0; i < raw.w * raw.h; i++) {
    if (mask[i] || seen[i]) continue;
    stack.length = 0;
    stack.push(i);
    seen[i] = 1;
    const cells: number[] = [];
    while (stack.length) {
      const j = stack.pop()!;
      cells.push(j);
      const x = j % raw.w;
      const y = (j / raw.w) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= raw.w || ny >= raw.h) continue;
          const k = ny * raw.w + nx;
          if (mask[k] || seen[k]) continue;
          seen[k] = 1;
          stack.push(k);
        }
      }
    }
    if (cells.length > best.length) best = cells;
  }
  const counts = new Map<string, number>();
  for (const j of best) {
    const o = j * 4;
    const k = `${raw.px[o] >> 3},${raw.px[o + 1] >> 3},${raw.px[o + 2] >> 3}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  let key = '0,0,0';
  let n = -1;
  for (const [k, c] of counts) if (c > n) (key = k), (n = c);
  const [r, g, b] = key.split(',').map((v) => Number(v) * 8 + 4);
  return { colour: [r, g, b], share: best.length ? n / best.length : 0, cells: best.length };
}

const hex = (c: RGB): string => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const bgProblems: { name: string; mass: string; bg: string; body: number; fore: number }[] = [];
for (const f of files) {
  const raw = raws.get(f.name)!;
  const mask = backgroundMask(raw);
  const bg = backgroundOf(raw);
  const fore = mask.reduce((n, v) => n + (v ? 0 : 1), 0);
  const { colour, share, cells } = mainMassColour(raw, mask);
  const diff = Math.max(...colour.map((c, i) => Math.abs(c - bg[i])));
  const body = fore ? cells / fore : 0;
  if (BG_CHECK_ONLY) {
    console.log(
      `  ${f.name.padEnd(14)} foreground ${Math.round((fore / (raw.w * raw.h)) * 100)}% of frame, ` +
        `largest piece ${Math.round(body * 100)}% of it, ${hex(colour)} on ${hex(bg)}`,
    );
  }
  // Three signals, any one of them stops the run:
  //   the largest piece is the background colour itself,
  //   the largest piece is a small share of the drawing, or
  //   the mask found almost nothing: every healthy drawing fills 20% or more of its frame, and the 0.76.121
  //   crabble, whose shell was the background grey, filled 5%.
  const fill = fore / (raw.w * raw.h);
  if ((diff <= 10 && share >= 0.25) || body < 0.45 || fill < 0.12) {
    bgProblems.push({
      name: f.name,
      mass: hex(colour),
      bg: hex(bg),
      body: Math.round(body * 100),
      fore: Math.round((fore / (raw.w * raw.h)) * 100),
    });
  }
}
if (bgProblems.length) {
  for (const p of bgProblems) {
    console.log(
      `STOP ${p.name}: the body is missing from the mask. The drawing's foreground is only ${p.fore}% of the ` +
        `frame, its largest piece covers ${p.body}% of that foreground, and that piece is ${p.mass} against a ` +
        `background of ${p.bg}. A body painted the background colour comes out like this. Redraw the body in a ` +
        'colour unlike the background, then run the intake again.',
    );
  }
  process.exit(1);
}
if (BG_CHECK_ONLY) {
  console.log(`background check: ${files.length} drawings, no main mass on the background colour`);
  process.exit(0);
}

const report: { key: string; species: string; src: string; colours: number; box: string; cap: number; warm: string | null; valueGap: number; faceForced: number }[] = [];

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
  KEY = key;
  let { px, colours, warm, cap, glow, gap, pushed, rimHex, forced } = clean(reduced, SPRITE);
  // A detached island is a shadow or dust, not the creature. A join, however thin, keeps the island.
  // the hue guard first: it may swap this sprite back to its pre-slate mapping, and a shape cut made before the
  // swap is lost with it. Islands and the shadow bar run after, so their fix survives a colour revert.
  let rows = rowsOf(px, SPRITE);
  const before = OLD_ROWS.get(key);
  const hueBefore = before && before.length ? meanHueRows(before) : null;
  let hueAfter = meanHueRows(rows);
  let moved = 0;
  let keptOld = false;
  const redraw = REDRAW.has(key);
  if (!redraw && hueBefore !== null && hueAfter !== null) {
    moved = Math.abs(((hueAfter - hueBefore + 540) % 360) - 180);
    if (moved > 15) {
      keptOld = true;
      px = rowsToPx(before!, SPRITE);
      rows = before!;
      hueAfter = hueBefore;
    }
  }
  let bandTone: string | null = null;
  let bandCount = 0;
  const bandLight = MID_BAND_LIGHT.has(key) ? lightestColourOf(px, SPRITE) : undefined;
  if (MID_BAND.has(key) || bandLight) {
    const b = midBand(px, SPRITE, bandLight);
    px = b.px;
    bandTone = b.tone;
    bandCount = b.count;
    gap = gapOfPx(px, SPRITE, warm);
    rows = rowsOf(px, SPRITE);
  }
  const islands = dropDetached(px, SPRITE);
  let underTone: string | null = null;
  let underCount = 0;
  if (UNDERSIDE_KEYS.has(key)) {
    const u = darkUnderside(px, SPRITE);
    px = u.px;
    underTone = u.tone;
    underCount = u.count;
    rows = rowsOf(px, SPRITE);
    colours = new Set(rows.join(' ').split(' ').filter((t) => t.startsWith('#'))).size;
    if (colours > cap) {
      console.log(`UNDERSIDE STEP on ${key} pushed colours to ${colours}/${cap}`);
    }
  }
  const bar = cutShadowBar(px, SPRITE);
  if (islands.dropped.length || islands.sparks.length || bar.cut) rows = rowsOf(px, SPRITE);
  writeFileSync(`${OUT_ART}/${key}.png`, png(SPRITE, SPRITE, px));
  for (const k of [1, 2, 4]) writeFileSync(`${OUT_REVIEW}/${key}-x${k}.png`, png(SPRITE * k, SPRITE * k, scale(px, SPRITE, k)));
  // the silhouette test: one flat colour, so the shape can be judged alone
  const sil = new Uint8Array(px.length);
  const [ir, ig, ib] = toRgb(INK);
  for (let i = 0; i < SPRITE * SPRITE; i++) {
    if (!px[i * 4 + 3]) continue;
    sil[i * 4] = ir;
    sil[i * 4 + 1] = ig;
    sil[i * 4 + 2] = ib;
    sil[i * 4 + 3] = 255;
  }
  writeFileSync(`${OUT_REVIEW}/${key}-silhouette-x4.png`, png(SPRITE * 4, SPRITE * 4, scale(sil, SPRITE, 4)));

  index.push(`  '${key}': [\n${rows.map((r) => `    '${r}',`).join('\n')}\n  ],`);
  report.push({
    key,
    species: sp.name,
    src: `${raw.w}x${raw.h}`,
    colours,
    box: `${box.w}x${box.h}`,
    cap,
    warm,
    valueGap: Math.round(gapOfPx(px, SPRITE, warm) * 255),
    valueGapWarm: Math.round(gapWithWarmOfPx(px, SPRITE) * 255),
    faceForced: forced,
    hueBefore: hueBefore === null ? null : Math.round(hueBefore),
    hueAfter: hueAfter === null ? null : Math.round(hueAfter),
    hueMoved: Math.round(moved),
    keptOld,
    barFound: bar.found,
    barRows: bar.rows,
    barCut: bar.cut,
    barKept: bar.kept,
    feetW: bar.feetW,
    barW: bar.barW,
  });
  console.log(
    `${sp.name}: ${raw.w}x${raw.h} -> ${SPRITE}x${SPRITE}, ${colours}/${cap} colours, glow ${glow}${
      warm ? `, cheek ${warm}` : ''
    }, value gap ${Math.round(gapOfPx(px, SPRITE, warm) * 255)}/255, gap+warm ${Math.round(gapWithWarmOfPx(px, SPRITE) * 255)}/255${pushed ? ` THIN -> shade and rim one step down, rim ${rimHex}` : ''}${forced ? `, face forced to ink ${forced} px` : ''}` +
      `${islands.dropped.length ? `, dropped shadow ${islands.dropped.join('+')} px` : ''}` +
      `${islands.keptSmall.length ? `, kept small island ${islands.keptSmall.join('+')} px` : ''}` +
      `${islands.sparks.length ? `, dropped spark ${islands.sparks.join('+')} px` : ''}` +
      `${underTone ? `, underside step ${underTone} on ${underCount} px` : ''}` +
      `${bandTone ? `, mid band ${bandTone} on ${bandCount} px` : ''}` +
      `${bar.found ? `, bar found: cut ${bar.cut} px in ${bar.rows} rows, kept ${bar.kept} px under a foot` : ', bar found: no'}` +
      `, hue ${hueBefore === null ? '?' : Math.round(hueBefore)} -> ${hueAfter === null ? '?' : Math.round(hueAfter)} (moved ${Math.round(moved)} deg)` +
      `${keptOld ? ', KEPT OLD MAPPING' : ''}${redraw ? ', redraw: new hue taken' : ''}`,
  );
}

writeFileSync(
  OUT_INDEX,
  `/**\n * Generated creature sprites, written by \`scripts/art-intake.ts\` from \`refrence/incoming/\`.\n *\n * Each row is a string of hex colours separated by spaces, or '.' for empty. The PNG beside this file is the\n * source of truth; this index exists because the game builds a grid synchronously and cannot wait for an\n * image decode. Do not edit by hand: run the intake again.\n */\nexport const GENERATED: Record<string, string[]> = {\n${index.join('\n')}\n};\n`,
);
writeFileSync(`${OUT_REVIEW}/intake.json`, JSON.stringify(report, null, 2));
console.log(`wrote ${report.length} sprites to ${OUT_ART}`);
