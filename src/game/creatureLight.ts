/**
 * A light pass over a finished creature sprite, for the sprites whose owner art came in flat.
 *
 * The drawing stays exactly as it arrived: every pixel keeps its place, and nothing is added to the
 * silhouette. What changes is the colour of each body pixel:
 *
 *   - every body pixel keeps its own tone as its base, so the detail the owner drew is not averaged
 *     away (averaging a whole material into one tone was the pilot's first version, and it made busy
 *     sprites more concentrated, not less);
 *   - each pixel is placed in a warm lit band top-left, its own tone in the middle, or a cool shadow
 *     band bottom-right, split on one diagonal across the creature's box;
 *   - the step from mid to shadow carries a 2x2 dither so the two bands meet instead of shelving;
 *   - the top-left edge of the silhouette catches the most light;
 *   - the outline ring that is already there becomes one navy `#202039`, the palette's own navy;
 *   - eyes and highlights (anything above luma 205) are left exactly as drawn, and are never folded
 *     away by the colour budget.
 *
 * A body drawn in one near-black tone is lifted toward `#46506a` before the bands are split: a plane
 * cannot catch the light if there is nothing there to catch it. This is the difference between the
 * light pass and a repaint — it does not need a second tone to exist before it can make one.
 *
 * Every colour written is a palette entry, taken as a real step of value (about 10 to 34 luma) from
 * that pixel's own tone. Snapping to the nearest entry alone was tried and collapsed the bands back
 * into one colour on a dark sprite.
 */
import type { Grid } from './pixel';
import { SPRITE_SLOTS } from './palette';

/**
 * Sprites that take the pass: the flat half of the base roster. Base stages only, chosen from the
 * measured flat list (one colour owning a third or more of the body, or a small palette with few
 * tones). See docs/releases/0.76.152.md and docs/releases/0.76.153.md.
 */
export const LIGHT_PASS: ReadonlySet<string> = new Set([
  'Dimmoth',
  'Shadeling',
  'Mossip',
  'Coralit',
  'Flintlet',
  'Wickling',
  'Dynamo',
  'Zaplet',
  'Permafrost',
  'Cindertail',
  'Acorny',
  'Kitewing',
  'Hollowling',
  'Gulpip',
  'Fluffin',
  'Joulet',
  'Ashling',
  'Stalklet',
  'Eelip',
  'Nocturne',
  'Voltmane',
]);

const INK = '#0a0c11';
const NAVY = '#202039'; // the palette's navy, so the outline stays inside the shared palette
const LIT = '#fff0d2';
const SHADE = '#2e3a5c';
const DARK_LIFT = '#46506a';
const BRIGHT = 205;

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

const SLOT_RGB: [number, number, number][] =
  // The shared palette, as numbers, once.
  SPRITE_SLOTS.map((s) => parse(s));
const SLOT_HEX: string[] = SPRITE_SLOTS.map((s) => s.toLowerCase());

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

/**
 * The palette entry nearest to `c` among entries a real step of value away from `from`, on the side we
 * want: lighter for a lit plane, darker for a shadow plane.
 */
function slot(c: string, from: number, dir: 1 | -1, lo = 10, hi = 34): string {
  const [r, g, b] = parse(c);
  let best = '';
  let bestD = Infinity;
  for (let i = 0; i < SLOT_RGB.length; i++) {
    const [r2, g2, b2] = SLOT_RGB[i];
    const l = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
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
  // A saturated mid tone can have no palette neighbour in a narrow window; open it before giving up,
  // because giving up means the plane does not exist and the sprite stays as flat as it was.
  if (!best && (lo !== 6 || hi !== 60)) return slot(c, from, dir, 6, 60);
  return best || snapNear(c);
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

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const solid = (x: number, y: number): boolean => y >= 0 && y < h && x >= 0 && x < w && Boolean(grid[y][x]);

  for (const p of body) {
    // Eyes and highlights stay exactly as drawn.
    if (luma(p.c) > BRIGHT) continue;
    let base = p.c;
    if (luma(base) < 45) base = mix(base, DARK_LIFT, 0.45);
    const t = (p.x - minX) / spanX + (p.y - minY) / spanY; // 0 at top-left, 2 at bottom-right
    const own = luma(base);
    let c = snapNear(base);
    if (t < 0.72) c = slot(mix(base, LIT, 0.3), own, 1);
    else if (t > 1.42) c = slot(mix(base, SHADE, 0.28), own, -1);
    else if (t > 1.26 && (((p.x >> 1) + (p.y >> 1)) & 1) === 0) c = slot(mix(base, SHADE, 0.14), own, -1);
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
 * few dither and edge tones, so the rarest colour folds into the nearest colour still in use. Eyes and
 * highlights are kept as long as the budget allows, and fold last, so the face always reads.
 */
function budget(grid: Grid, max: number): Grid {
  const count = new Map<string, number>();
  for (const row of grid) for (const c of row) if (c && c[0] === '#') count.set(c, (count.get(c) ?? 0) + 1);
  if (count.size <= max) return grid;
  const order = [...count.entries()].sort((a, b) => a[1] - b[1]);
  const fold = new Map<string, string>();
  const kept = new Set<string>();
  const foldInto = (c: string): void => {
    let best = '';
    let bestD = Infinity;
    for (const k of count.keys()) {
      if (k === c || fold.has(k)) continue;
      const [r1, g1, b1] = parse(c);
      const [r2, g2, b2] = parse(k);
      const d = (r1 - r2) ** 2 * 0.3 + (g1 - g2) ** 2 * 0.59 + (b1 - b2) ** 2 * 0.11;
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    kept.add(best);
    fold.set(c, best);
  };
  const total = () => count.size - fold.size;
  // First pass: everything that is not an eye or a highlight.
  for (const [c] of order) {
    if (total() <= max) break;
    if (kept.has(c) || fold.has(c) || luma(c) > BRIGHT) continue;
    foldInto(c);
  }
  // Second pass: only if the eyes alone would break the limit.
  for (const [c] of order) {
    if (total() <= max) break;
    if (kept.has(c) || fold.has(c)) continue;
    foldInto(c);
  }
  return grid.map((row) => row.map((c) => (c && fold.has(c) ? fold.get(c)! : c)));
}
