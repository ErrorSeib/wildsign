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
  // 0.76.154: the eighteen that were left alone in 0.76.153, now that the palette has their steps.
  'Rayfin',
  'Breezlet',
  'Snowlet',
  'Driftling',
  'Flurrit',
  'Petalpuff',
  'Bubblit',
  'Frostcub',
  'Foamwright',
  'Pipwing',
  'Umbrawraith',
  'Sunbloom',
  'Nightwarden',
  'Gritling',
  'Fernick',
  'Battic',
  'Thundershrike',
  'Hearthbug',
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
function slot(c: string, from: number, dir: 1 | -1, lo = 10, hi = 34, hue = -1): string {
  const [r, g, b] = parse(c);
  let best = '';
  let bestD = Infinity;
  for (let i = 0; i < SLOT_RGB.length; i++) {
    const [r2, g2, b2] = SLOT_RGB[i];
    const l = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
    const step = dir > 0 ? l - from : from - l;
    if (step < lo || step > hi) continue;
    // Keep the material's hue: a violet neighbour on a rust wing is noise, not light.
    if (hue >= 0) {
      const h2 = hueOf(SLOT_HEX[i]);
      if (h2 >= 0 && hueGap(hue, h2) > 26) continue;
    }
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
  if (!best && (lo !== 6 || hi !== 60)) return slot(c, from, dir, 6, 60, hue);
  return best || snapNear(c);
}

/**
 * Sprites that take the pass gently, 0.76.154: a smaller step and a narrower split. On these the full
 * pass dropped the owned share but turned the drawing muddy, because their body already carries detail
 * that a wide shadow plane swallows.
 */
export const GENTLE: ReadonlySet<string> = new Set(['Umbrawraith', 'Sunbloom', 'Nightwarden', 'Gritling']);

/** Hue distance in degrees, 0 to 180. */
function hueGap(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** Hue of a colour, or -1 for a grey where the question does not apply. */
function hueOf(h: string): number {
  const [r, g, b] = parse(h).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.02) return -1;
  const d = max - min;
  let hh: number;
  if (max === r) hh = ((g - b) / d) % 6;
  else if (max === g) hh = (b - r) / d + 2;
  else hh = (r - g) / d + 4;
  return (hh * 60 + 360) % 360;
}

/** Grid in, grid out, same size, same silhouette. */
export function lightPass(grid: Grid, gentle = false): Grid {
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

  /*
   * Eyes and highlights stay exactly as drawn. "Bright" alone is not the test: eight of the sprites that
   * failed in 0.76.153 are white-bodied, so a luma cut-off protected the whole creature and the pass did
   * nothing. An eye or a glint is bright AND small; a colour that covers more than a fortieth of the body
   * is the body. 0.76.154.
   */
  const counts = new Map<string, number>();
  for (const p of body) counts.set(p.c, (counts.get(p.c) ?? 0) + 1);
  const rare = Math.max(16, Math.round(body.length / 120));
  const isEye = (c: string): boolean => luma(c) > BRIGHT && (counts.get(c) ?? 0) <= rare;
  // Where the body's own light falls: the diagonal position of every pixel, cut at four quantiles.
  const ts = body.filter((p) => !isEye(p.c)).map((p) => (p.x - minX) / spanX + (p.y - minY) / spanY).sort((a, b) => a - b);
  const q = (f: number): number => ts.length ? ts[Math.min(ts.length - 1, Math.floor(ts.length * f))] : 0;
  const q30 = q(0.3), q55 = q(0.55), q72 = q(0.72), q80 = q(0.8);

  for (const p of body) {
    if (isEye(p.c)) continue;
    let base = p.c;
    if (luma(base) < 45) base = mix(base, DARK_LIFT, 0.45);
    const t = (p.x - minX) / spanX + (p.y - minY) / spanY; // 0 at top-left, 2 at bottom-right
    const own = luma(base);
    const hue = hueOf(base);
    // The middle band keeps the pixel's own colour: snapping it pulled many close tones into one entry,
    // which raised the owned share instead of lowering it. A lifted base is not a palette entry, so it
    // is snapped; every colour written has to be one.
    const lifted = base !== p.c;
    let c = lifted ? snapNear(base) : base;
    // A gentle pass keeps the step small and the split near the middle, so a detailed body keeps its
    // detail: the light moves the value, it does not paint a band over the drawing.
    const litT = gentle ? 0.18 : 0.3;
    const shadeT = gentle ? 0.18 : 0.28;
    // A body already at the top of the value range has nowhere lighter to go: the owner's white is the
    // lit plane, and the middle takes the first small step down instead. White bodies need this or the
    // lit and middle planes are the same colour and the body stays flat (0.76.154).
    const topOut = own > 240;
    // Four planes on quantile edges, not fixed ones: the bands are cut so that no single band holds more
    // than 30% of the body, which is what keeps any one colour under a third of it. Fixed thresholds did
    // not do that, because a body's pixels bunch in the middle of the diagonal.
    if (t < q30) c = topOut ? c : slot(mix(base, LIT, litT), own, 1, 10, 34, hue);
    else if (t < q55) c = slot(mix(base, SHADE, shadeT * 0.4), own, -1, 6, 18, hue);
    else if (t < q80) c = (((p.x >> 1) + (p.y >> 1)) & 1) === 0 && t > q72 ? slot(mix(base, SHADE, shadeT * 0.2), own, -1, 6, 14, hue) : c;
    else c = slot(mix(base, SHADE, shadeT), own, -1, 10, 34, hue);
    if (!solid(p.x - 1, p.y) || !solid(p.x, p.y - 1)) c = slot(mix(c, LIT, gentle ? 0.1 : 0.16), luma(c), 1, 8, 34, hue);
    out[p.y][p.x] = c;
  }

  // One navy outline, on the ring that is already there. No pixel is added.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = grid[y][x];
      if (c && c.toLowerCase() === INK) out[y][x] = NAVY;
    }
  }
  return budget(out, 18, isEye);
}

/**
 * The sprite colour limit is 18 and the smoke test enforces it. The pass can push a sprite over by a
 * few dither and edge tones, so the rarest colour folds into the nearest colour still in use. Eyes and
 * highlights are kept as long as the budget allows, and fold last, so the face always reads.
 */
function budget(grid: Grid, max: number, isEye: (c: string) => boolean): Grid {
  const count = new Map<string, number>();
  for (const row of grid) for (const c of row) if (c && c[0] === '#') count.set(c, (count.get(c) ?? 0) + 1);
  if (count.size <= max) return grid;
  const order = [...count.entries()].sort((a, b) => a[1] - b[1]);
  const fold = new Map<string, string>();
  const total = () => count.size - fold.size;
  const foldOne = (c: string): void => {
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
    if (best) fold.set(c, best);
  };
  // First pass: every colour that is not an eye or a highlight folds into its nearest neighbour.
  for (const [c] of order) {
    if (total() <= max) break;
    if (fold.has(c) || isEye(c)) continue;
    foldOne(c);
  }
  // Second pass: only if the eyes and highlights alone would break the limit.
  for (const [c] of order) {
    if (total() <= max) break;
    if (fold.has(c)) continue;
    foldOne(c);
  }
  // Follow a chain to the colour that actually survives.
  const resolve = (c: string): string => {
    let at = c;
    for (let i = 0; i < 8 && fold.has(at); i++) at = fold.get(at)!;
    return at;
  };
  return grid.map((row) => row.map((c) => (c && fold.has(c) ? resolve(c) : c)));
}
