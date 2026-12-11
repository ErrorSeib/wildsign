/**
 * A light pass over a finished creature sprite, for the sprites whose owner art came in flat.
 *
 * The drawing stays exactly as it arrived: every pixel keeps its place, and nothing is added to the
 * silhouette. What changes is the colour of each body pixel:
 *
 *   - the body is split into its own materials by hue (up to three, the biggest groups win);
 *   - each material gets a warm lit plane top-left, its own tone in the middle, and a cool shadow
 *     plane bottom-right, split on one diagonal across the creature's bounding box;
 *   - the step from mid to shadow carries a 2x2 dither so the two planes meet instead of banding;
 *   - the top-left edge of the silhouette catches the most light;
 *   - the outline ring that is already there becomes one navy `#1a1a2e`;
 *   - eyes and highlights (anything very bright) are left alone, so the face still reads.
 *
 * A body drawn in one near-black tone is lifted toward `#46506a` before the planes are split: a plane
 * cannot catch the light if there is nothing there to catch it. This is the difference between the
 * light pass and a repaint — it does not need a second tone to exist before it can make one.
 */
import type { Grid } from './pixel';
import { SPRITE_SLOTS } from './palette';

/** Sprites that take the pass. Base stages only; see docs/releases/0.76.152.md. */
export const LIGHT_PASS: ReadonlySet<string> = new Set(['Dimmoth', 'Shadeling', 'Mossip']);

const INK = '#0a0c11';
const NAVY = '#1a1a2e';
const LIT = '#fff0d2';
const SHADE = '#2e3a5c';
const DARK_LIFT = '#46506a';

function parse(h: string): [number, number, number] {
  const s = h.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

function hex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return hex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function luma(h: string): number {
  const [r, g, b] = parse(h);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** -1 for a grey or a near-grey, so greys stay one material. */
function hueOf(h: string): number {
  const [r, g, b] = parse(h).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return -1;
  const d = max - min;
  let hh: number;
  if (max === r) hh = ((g - b) / d) % 6;
  else if (max === g) hh = (b - r) / d + 2;
  else hh = (r - g) / d + 4;
  return (hh * 60 + 360) % 360;
}

/* Every colour the pass writes is snapped to the shared palette, the same way the intake does it: a
 * light pass that leaves the palette would break the art audit, and a palette entry is what the rest
 * of the game is drawn from. */
const SLOT_RGB: [number, number, number][] = SPRITE_SLOTS.map((s) => parse(s));
const SLOT_HEX: string[] = SPRITE_SLOTS.map((s) => s.toLowerCase());

/**
 * The palette entry nearest to `c`, but only among entries at least `step` luma away from `from` and
 * on the side we want: lighter for a lit plane, darker for a shadow plane. Snapping a mixed colour to
 * the nearest entry alone collapses the three planes back into one on a dark sprite, which is the
 * whole failure this pass exists to fix.
 */
function slot(c: string, from: number, dir: 1 | -1, lo = 10, hi = 34): string {
  const [r, g, b] = parse(c);
  let best = '';
  let bestD = Infinity;
  for (let i = 0; i < SLOT_RGB.length; i++) {
    const [r2, g2, b2] = SLOT_RGB[i];
    const l = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
    // A plane is a step of value, not a jump: an entry two shades away, never the brightest in the box.
    const step = dir > 0 ? l - from : from - l;
    if (step < lo || step > hi) continue;
    const dr = r - r2;
    const dg = g - g2;
    const db = b - b2;
    const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (d < bestD) {
      bestD = d;
      best = SLOT_HEX[i];
    }
  }
  return best || snapNear(c);
}

function snapNear(c: string): string {
  const [r, g, b] = parse(c);
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < SLOT_RGB.length; i++) {
    const [r2, g2, b2] = SLOT_RGB[i];
    const dr = r - r2;
    const dg = g - g2;
    const db = b - b2;
    const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return SLOT_HEX[best];
}

/** Grid in, grid out, same size, same silhouette. */
export function lightPass(grid: Grid): Grid {
  const h = grid.length;
  const w = grid[0].length;
  const out = grid.map((row) => row.slice());
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  const body: { x: number; y: number; c: string }[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = grid[y][x];
      if (!c) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (c[0] !== '#' || c.toLowerCase() === INK) continue;
      body.push({ x, y, c });
    }
  }
  if (!body.length) return grid;

  // Materials: the body grouped by hue, the three biggest groups kept. Their mean colour is the
  // material's own tone, so a shell and a belly light as two things, not as one.
  const groups = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (const p of body) {
    const hue = hueOf(p.c);
    const key = hue < 0 ? -1 : Math.round(hue / 30) * 30;
    const g = groups.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    const [r, gg, b] = parse(p.c);
    g.n++;
    g.r += r;
    g.g += gg;
    g.b += b;
    groups.set(key, g);
  }
  const kept = [...groups.entries()]
    .sort((a, b) => b[1].n - a[1].n)
    .slice(0, 3)
    .map(([key]) => key);
  const material = (c: string): string => {
    const hue = hueOf(c);
    const key = hue < 0 ? -1 : Math.round(hue / 30) * 30;
    if (!kept.includes(key)) return c;
    const g = groups.get(key)!;
    return hex(g.r / g.n, g.g / g.n, g.b / g.n);
  };

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const solid = (x: number, y: number): boolean => y >= 0 && y < h && x >= 0 && x < w && Boolean(grid[y][x]);

  for (const p of body) {
    // Eyes and highlights stay exactly as drawn.
    if (luma(p.c) > 205) continue;
    let base = material(p.c);
    if (luma(base) < 45) base = mix(base, DARK_LIFT, 0.45);
    const t = (p.x - minX) / spanX + (p.y - minY) / spanY; // 0 at top-left, 2 at bottom-right
    const midL = luma(base);
    const mid = snapNear(base);
    let c = mid;
    if (t < 0.72) c = slot(mix(base, LIT, 0.3), midL, 1);
    else if (t > 1.42) c = slot(mix(base, SHADE, 0.28), midL, -1);
    else if (t > 1.26 && (((p.x >> 1) + (p.y >> 1)) & 1) === 0) c = slot(mix(base, SHADE, 0.14), midL, -1);
    if (!solid(p.x - 1, p.y) || !solid(p.x, p.y - 1)) c = slot(mix(c, LIT, 0.16), luma(c), 1, 8);
    out[p.y][p.x] = c;
  }

  // One navy outline, on the ring that is already there. No pixel is added.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = grid[y][x];
      if (c && c.toLowerCase() === INK) out[y][x] = NAVY;
    }
  }
  return budget(out, 18);
}

/**
 * The sprite colour limit is 18 and the smoke test enforces it. The pass can push a sprite over by a
 * few dither and edge tones, so the rarest colour folds into the nearest colour still in use. The
 * planes are the most-used colours and always survive; it is the walk between them that is trimmed.
 */
function budget(grid: Grid, max: number): Grid {
  const count = new Map<string, number>();
  for (const row of grid) for (const c of row) if (c && c[0] === '#') count.set(c, (count.get(c) ?? 0) + 1);
  if (count.size <= max) return grid;
  const order = [...count.entries()].sort((a, b) => a[1] - b[1]);
  const kept = new Set(order.slice(order.length - max).map(([c]) => c));
  const fold = new Map<string, string>();
  for (const [c] of order) {
    if (kept.has(c)) continue;
    let best = c;
    let bestD = Infinity;
    for (const k of kept) {
      const [r1, g1, b1] = parse(c);
      const [r2, g2, b2] = parse(k);
      const d = (r1 - r2) ** 2 * 0.3 + (g1 - g2) ** 2 * 0.59 + (b1 - b2) ** 2 * 0.11;
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    fold.set(c, best);
  }
  return grid.map((row) => row.map((c) => (c && fold.has(c) ? fold.get(c)! : c)));
}
