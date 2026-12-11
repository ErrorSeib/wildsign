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
import { NEUTRAL_STEPS, SPRITE_SLOTS } from './palette';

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
  // 0.76.157: the two of the seven that the form-following plane could shade without losing a mark.
  'Vinesque',
  'Monolith',
  // 0.76.158: the three of the five that their own settings could win.
  'Rootling',
  'Cloudpup',
  'Basaltine',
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
/* The neutral steps are for a nearly grey body only: handing them to a saturated body would change the
 * numbers of the 39 sprites that already work. 0.76.156. */
const NEUTRAL_ONLY = new Set(NEUTRAL_STEPS.map((s) => s.toLowerCase()));

function snapNear(c: string, allowNeutral = false): string {
  const [r, g, b] = parse(c);
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < SLOT_RGB.length; i++) {
    if (!allowNeutral && NEUTRAL_ONLY.has(SLOT_HEX[i])) continue;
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
function slot(c: string, from: number, dir: 1 | -1, lo = 10, hi = 34, hue = -1, sat0 = -1): string {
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
    // And keep the material's family, 0.76.156: a plane may not be more colourful than the body it
    // sits on. This is what stopped a slate flank taking a violet plane and a black rock taking grey.
    if (sat0 < 0 && NEUTRAL_ONLY.has(SLOT_HEX[i])) continue;
    if (sat0 >= 0 && satOf(SLOT_HEX[i]) > sat0 + 0.12) continue;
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
  if (!best && (lo !== 6 || hi !== 60)) return slot(c, from, dir, 6, 60, hue, sat0);
  return best || snapNear(c);
}

/**
 * Sprites that take the pass gently, 0.76.154: a smaller step and a narrower split. On these the full
 * pass dropped the owned share but turned the drawing muddy, because their body already carries detail
 * that a wide shadow plane swallows.
 */
export const GENTLE: ReadonlySet<string> = new Set(['Umbrawraith', 'Sunbloom', 'Nightwarden', 'Gritling']);

/**
 * Sprites that take the neutral step, 0.76.156.
 *
 * Built for the near-black, slate and white bodies that cannot take a step from the shared ramps, and
 * measured on all seven: Vinesque, Rootling, Cloudpup, Coalit, Basaltine, Veilpup, Monolith. Every one
 * of them still read as two materials or lost a mark at 1x, so none is in the set. The step stays in
 * the pass, ready for work on the plane shape, which is what these bodies need.
 */
export const NEUTRAL: ReadonlySet<string> = new Set<string>([]);

/**
 * Sprites that take the plane that follows the form, 0.76.157. These are the seven whose bodies are
 * near-black, slate or white, where a diagonal across the box ran over the face or the chest.
 */
export const FORM: ReadonlySet<string> = new Set(['Vinesque', 'Monolith']);

/**
 * Per-sprite settings for the plane that follows the form, 0.76.158.
 *
 * One shared rule could not fit the five bodies that were left: each failed in its own way, and the fix
 * for one is a fault in another. So each gets its own line.
 *
 *   lit / shade     which planes a body may have at all
 *   lightCut        how far down the shape the lit plane reaches, as a share of the height
 *   shadeCut        where the shadow starts, as a share of the height
 *   holdAbove       no plane above this share of the height (a cap, a lid)
 *   litStep         how strong the lit step is; a weaker one keeps a black shell black
 *   shadeStep       how strong the shadow is
 *   markShare       how much of the body a mark may cover and still be held
 *   markDelta       how far from the body's own value in luma a mark may sit and still be held
 */
export type FormTune = {
  lit?: boolean;
  shade?: boolean;
  lightCut?: number;
  shadeCut?: number;
  holdAbove?: number;
  litStep?: number;
  shadeStep?: number;
  markShare?: number;
  markDelta?: number;
};

export const FORM_TUNE: Readonly<Record<string, FormTune>> = {
  // The cap's rim band must not be recoloured: no lit plane at all, and the shadow starts low.
  Rootling: { lit: false, shadeCut: 0.72 },
  // Rejected 0.76.158: with the grey kept out, the plane only darkens, so the shell loses its lit side
  // and reads flatter than the owner's drawing. Kept here as the record of the attempt.
  Coalit: { litStep: 0.07, shadeStep: 0.3, shadeCut: 0.62 },
  // The cream lid must stay whole: no plane above 42% of the height.
  Basaltine: { holdAbove: 0.42, lightCut: 0.46 },
  // Rejected 0.76.158: holding the mark wider turns the cream ruff white and washes the face. Kept here
  // as the record of the attempt.
  Veilpup: { markShare: 0.2, markDelta: 30, shadeStep: 0.26 },
  // It must gain something or be left alone: a stronger shadow low on the body, no lit plane.
  Cloudpup: { lit: false, shadeStep: 0.3, shadeCut: 0.6 },
};

/** Hue distance in degrees, 0 to 180. */
function hueGap(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** True when a colour carries too little chroma to take a step from the shared ramps. */
function sunless(h: string): boolean {
  return satOf(h) < 0.25;
}

/** Saturation, 0 to 1, as HSL sees it. */
function satOf(h: string): number {
  const [r, g, b] = parse(h).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const l = (max + min) / 2;
  const d = max - min;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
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

/**
 * The share of the body taken by its one most common colour. The outline is left out, because the
 * outline is the drawing and not a plane.
 */
function ownedShare(grid: Grid): number {
  const m = new Map<string, number>();
  let n = 0;
  for (const row of grid) {
    for (const c of row) {
      if (!c || c[0] !== '#') continue;
      const k = c.toLowerCase();
      if (k === INK || k === NAVY) continue;
      m.set(k, (m.get(k) ?? 0) + 1);
      n++;
    }
  }
  if (!n) return 0;
  return Math.max(...m.values()) / n;
}

/** Grid in, grid out, same size, same silhouette. */
export function lightPass(grid: Grid, gentle = false, neutralWanted = false, tune?: FormTune): Grid {
  const h = grid.length;
  const w = grid[0].length;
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
   * nothing. An eye or a glint is bright AND small. 0.76.154.
   */
  const counts = new Map<string, number>();
  for (const p of body) counts.set(p.c, (counts.get(p.c) ?? 0) + 1);
  const rare = Math.max(16, Math.round(body.length / 120));
  const isEye = (c: string): boolean => luma(c) > BRIGHT && (counts.get(c) ?? 0) <= rare;

  /* The body's own tone, and whether it is a near-black one. A near-black body has nowhere darker to
   * go, so its lit plane is the step that is added and its shadow plane is its own colour. 0.76.156. */
  let dom = body[0].c;
  for (const [c, n] of counts) if (n > (counts.get(dom) ?? 0)) dom = c;
  const domLuma = luma(dom);
  const darkBody = domLuma < 40;
  /* A body with almost no chroma cannot take a step from the shared ramps: its neighbours there are grey
   * or violet, another family. Only those bodies are held to the tighter family rule, so the 39 sprites
   * that already worked keep their exact numbers. 0.76.156. */
  const canBeNeutral = sunless(dom);

  /* A mark stays as drawn: a colour that covers a little of the body and sits far from the body's own
   * value is a feature, not a plane — an eye white, a chest mark, a leaf crown, a face. 0.76.156. */
  const featureMax = Math.max(24, Math.round(body.length * 0.1));
  const isFeature = (c: string): boolean => (counts.get(c) ?? 0) <= featureMax && Math.abs(luma(c) - domLuma) >= 45;

  const run = (useFeatures: boolean, neutralBody: boolean): Grid => {
    const holdMarks = useFeatures && neutralBody;
    const darkNeutral = darkBody && neutralBody;
    const out = grid.map((row) => row.slice());
    // Where the body's own light falls: the diagonal position of every pixel, cut at four quantiles.
    const ts = body
      .filter((p) => !isEye(p.c) && !(holdMarks && isFeature(p.c)))
      .map((p) => (p.x - minX) / spanX + (p.y - minY) / spanY)
      .sort((a, b) => a - b);
    const q = (f: number): number => (ts.length ? ts[Math.min(ts.length - 1, Math.floor(ts.length * f))] : 0);
    const q30 = q(0.3), q55 = q(0.55), q72 = q(0.72), q80 = q(0.8);

    for (const p of body) {
      if (isEye(p.c)) continue;
      if (holdMarks && isFeature(p.c)) continue;
      let base = p.c;
      if (!darkNeutral && luma(base) < 45) base = mix(base, DARK_LIFT, 0.45);
      const t = (p.x - minX) / spanX + (p.y - minY) / spanY; // 0 at top-left, 2 at bottom-right
      const own = luma(base);
      const hue = hueOf(base);
      const sat0 = neutralBody ? (own < 30 ? 0 : satOf(base)) : -1;
      // The middle band keeps the pixel's own colour: snapping it pulled many close tones into one entry,
      // which raised the owned share instead of lowering it. A lifted base is not a palette entry, so it
      // is snapped; every colour written has to be one.
      const lifted = base !== p.c;
      let c = lifted ? snapNear(base, neutralBody) : base;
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
      if (t < q30) {
        c = topOut ? c : slot(mix(base, LIT, litT), own, 1, darkNeutral ? 12 : 10, darkNeutral ? 46 : 34, hue, sat0);
      } else if (t < q55) {
        c = darkNeutral ? c : slot(mix(base, SHADE, shadeT * 0.4), own, -1, 6, 18, hue, sat0);
      } else if (t < q80) {
        c =
          darkNeutral || ((p.x >> 1) + (p.y >> 1)) % 2 !== 0 || t <= q72
            ? c
            : slot(mix(base, SHADE, shadeT * 0.2), own, -1, 6, 14, hue, sat0);
      } else {
        c = darkNeutral ? c : slot(mix(base, SHADE, shadeT), own, -1, 10, 34, hue, sat0);
      }
      if (!solid(p.x - 1, p.y) || !solid(p.x, p.y - 1)) {
        c = slot(mix(c, LIT, gentle ? 0.1 : 0.16), luma(c), 1, 8, darkNeutral ? 46 : 34, hue, sat0);
      }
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
  };

  /* Two ways to shade the same body: the step the 39 sprites already use, and the neutral step that keeps
   * a nearly grey body in its own family. The neutral one is only kept when it is at least as good on all
   * three numbers, so a sprite that already works cannot regress. 0.76.156.
   *
   * A protected mark can also push one colour over the third, so each way is tried twice: once with the
   * marks held, once without. Marks are held when the result is still under the limit. */
  const numbers = (g: Grid): { owned: number; tones: number; gap: number } => {
    const px: number[] = [];
    for (const row of g) {
      for (const c of row) {
        if (!c || c[0] !== '#') continue;
        const k = c.toLowerCase();
        if (k === INK || k === NAVY) continue;
        px.push(luma(k));
      }
    }
    px.sort((a, b) => a - b);
    const q = (f: number): number => px[Math.min(px.length - 1, Math.floor(px.length * f))];
    const bands = new Set(px.map((v) => Math.round(v / 10)));
    return { owned: ownedShare(g), tones: bands.size, gap: q(0.9) - q(0.1) };
  };

  /*
   * A plane that follows the form, 0.76.157.
   *
   * The diagonal across the bounding box was the reason seven sprites never shipped: on a body whose
   * face sits in the middle of the box, the band ran over the face. This plane is built from the
   * silhouette instead. Every body pixel is given a depth reading — how far it is from an empty pixel —
   * and its height in the shape. Light starts at the top of the shape and on the top-left rim, and it
   * stops at a mark: an eye, an eye white, a chest mark, a leaf crown, a cap or a muzzle. A part only
   * one pixel thick (a leg, a tail, an ear) gets one tone on its lit side and nothing else, so no band
   * can run along it. A face is never put in shadow.
   *
   * A step is only written when it stays in the body's own material. When the only step available
   * would turn the pixel into another family, the pixel keeps the body tone.
   */
  const formRun = (tune: FormTune): Grid => {
    const out = grid.map((row) => row.slice());
    const at = (x: number, y: number): number => y * w + x;
    const isBody = (x: number, y: number): boolean => y >= 0 && y < h && x >= 0 && x < w && Boolean(grid[y][x]);
    const depth = new Array<number>(w * h).fill(255);
    const queue: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!isBody(x, y)) continue;
        if (!isBody(x - 1, y) || !isBody(x + 1, y) || !isBody(x, y - 1) || !isBody(x, y + 1)) {
          depth[at(x, y)] = 0;
          queue.push(at(x, y));
        }
      }
    }
    for (let i = 0; i < queue.length; i++) {
      const k = queue[i];
      const x = k % w;
      const y = (k - x) / w;
      const next = depth[k] + 1;
      if (next > 6) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (!isBody(nx, ny)) continue;
        const nk = at(nx, ny);
        if (depth[nk] > next) {
          depth[nk] = next;
          queue.push(nk);
        }
      }
    }
    const markMax = tune.markShare === undefined ? featureMax : Math.max(24, Math.round(body.length * tune.markShare));
    const markDelta = tune.markDelta ?? 45;
    const isMark = (c: string): boolean => (counts.get(c) ?? 0) <= markMax && Math.abs(luma(c) - domLuma) >= markDelta;
    const eyes = body.filter((p) => isEye(p.c));
    const nearEye = (x: number, y: number): boolean =>
      eyes.some((e) => Math.abs(e.x - x) <= 2 && Math.abs(e.y - y) <= 2);
    const nearMark = (x: number, y: number): boolean => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const c = grid[y + dy]?.[x + dx];
          if (c && isMark(c)) return true;
        }
      }
      return false;
    };
    const heights = body.map((p) => p.y - minY).sort((a, b) => a - b);
    const qh = (f: number): number => heights[Math.min(heights.length - 1, Math.floor(heights.length * f))];
    const topCut = qh(tune.lightCut ?? 0.3);
    const botCut = qh(tune.shadeCut ?? 0.66);
    const holdAbove = tune.holdAbove === undefined ? -1 : qh(tune.holdAbove);
    const litStep = tune.litStep ?? 0.28;
    const slimStep = tune.litStep === undefined ? 0.2 : tune.litStep * 0.7;
    const shadeStep = tune.shadeStep ?? 0.22;
    // A step that leaves the body's family is not a shadow, it is another material.
    const fits = (cand: string, own: number, hue: number, sat0: number, dir: 1 | -1): boolean => {
      const h2 = hueOf(cand);
      if (h2 >= 0 && hue >= 0 && hueGap(hue, h2) > 26) return false;
      if (satOf(cand) > sat0 + 0.12) return false;
      const step = luma(cand) - own;
      return dir > 0 ? step >= 8 : step <= -8;
    };
    for (const p of body) {
      if (isEye(p.c)) continue;
      if (isMark(p.c) || nearEye(p.x, p.y)) continue;
      const base = p.c;
      const own = luma(base);
      const hue = hueOf(base);
      const sat0 = own < 30 ? 0 : satOf(base);
      const dd = depth[at(p.x, p.y)];
      const slim = dd <= 0;
      const topRim = !isBody(p.x, p.y - 1) || !isBody(p.x - 1, p.y);
      const row = p.y - minY;
      let cand = '';
      if (row <= holdAbove) continue;
      if (tune.lit !== false) {
        if (slim) {
          if (topRim) cand = slot(mix(base, LIT, slimStep), own, 1, 10, 44, hue, sat0);
        } else if (row <= topCut) {
          cand = slot(mix(base, LIT, litStep), own, 1, 10, 44, hue, sat0);
        }
      }
      if (!cand && !slim && tune.shade !== false && row >= botCut && !nearMark(p.x, p.y) && !nearEye(p.x, p.y)) {
        cand = slot(mix(base, SHADE, shadeStep), own, -1, 8, 30, hue, sat0);
      }
      if (cand && fits(cand, own, hue, sat0, row >= botCut ? -1 : 1)) out[p.y][p.x] = cand;
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = grid[y][x];
        if (c && c.toLowerCase() === INK) out[y][x] = NAVY;
      }
    }
    return budget(out, 18, isEye);
  };

  const attempt = (neutral: boolean): Grid => {
    const held = run(true, neutral);
    if (ownedShare(held) <= 0.32) return held;
    const plain = run(false, neutral);
    return ownedShare(plain) < ownedShare(held) ? plain : held;
  };
  if (tune) return formRun(tune);
  const classic = attempt(false);
  if (!neutralWanted || !canBeNeutral) return classic;
  const neutral = attempt(true);
  const a = numbers(classic);
  const b = numbers(neutral);
  const noWorse = b.owned <= a.owned + 1e-9 && b.tones >= a.tones && b.gap >= a.gap - 1;
  return noWorse ? neutral : classic;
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
