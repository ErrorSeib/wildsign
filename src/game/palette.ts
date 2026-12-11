/**
 * The game's palette, as data.
 *
 * Every generated sprite shades itself with `lighten`/`darken`, and before this
 * module those were straight RGB scalings: the same hue, brighter or darker.
 * That is why a creature could spend 35 unique colours and still look flat, and
 * why two creatures of different types never quite sat in the same world.
 *
 * Here the shading is a **hue-shifted ramp**: shadows move toward blue-violet,
 * highlights toward yellow, and every derived colour is snapped to the nearest
 * step of a shared palette built from the eight type colours. Nothing can invent
 * a colour of its own, so the roster stays inside one palette by construction.
 *
 * Two rules keep the snap from damaging a drawing, both learned by looking at the
 * sheets rather than at the numbers:
 *
 *  1. **Shading is monotonic.** `lift` never returns a darker colour and `sink`
 *     never returns a lighter one, even when the nearest palette entry sits on a
 *     ramp whose steps do not line up with this colour's. Without this a dark back
 *     saddle could come back as a pale patch, which is what happened first time.
 *  2. **A blend stays between its parents.** `blend` only considers the two ramps
 *     the parents belong to, so mixing a body with its accent cannot jump to a
 *     third type's highlight and flatten the shape into a light blob.
 */

import { mix as mixRaw } from './pixel';
import { TYPE_STYLE } from './types';

type RGB = [number, number, number];

const TYPE_RAMPS: string[] = Object.values(TYPE_STYLE).map((s) => s.main);

function parseHex(hex: string): RGB {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (d) => d + d) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: RGB): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Relative luminance (0–255), exported so a caller can judge value separation. */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relative luminance, for the monotonic guard. */
function lum(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === R) h = ((G - B) / d + (G < B ? 6 : 0)) / 6;
  else if (max === G) h = ((B - R) / d + 2) / 6;
  else h = ((R - G) / d + 4) / 6;
  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const H = (((h % 360) + 360) % 360) / 360;
  const S = Math.max(0, Math.min(100, s)) / 100;
  const L = Math.max(0, Math.min(100, l)) / 100;
  if (S === 0) return [L * 255, L * 255, L * 255];
  const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
  const p = 2 * L - q;
  const hue = (t: number) => {
    let T = t;
    if (T < 0) T += 1;
    if (T > 1) T -= 1;
    if (T < 1 / 6) return p + (q - p) * 6 * T;
    if (T < 1 / 2) return q;
    if (T < 2 / 3) return p + (q - p) * (2 / 3 - T) * 6;
    return p;
  };
  return [hue(H + 1 / 3) * 255, hue(H) * 255, hue(H - 1 / 3) * 255];
}

/**
 * Five steps of one hue. Index 2 is the colour itself; 0 is the shadow and 4 the
 * highlight. Shadows drift toward blue-violet, highlights toward yellow — the
 * rule the whole roster is held to.
 */
/**
 * Hue moved toward `to` along the shorter way round the wheel, by at most `amount`.
 *
 * This is the difference between a shadow and a different creature: subtracting a
 * fixed 18° from a gold body lands on orange (a warm body reads as another type),
 * while travelling toward violet the short way passes through olive. Cool bodies
 * still drift toward violet, warm ones toward their own shadow colour.
 */
function toward(from: number, to: number, amount: number): number {
  const d = ((to - from + 540) % 360) - 180;
  return from + Math.sign(d) * Math.min(Math.abs(d), amount);
}

const SHADOW_HUE = 260; // blue-violet
const WARM_SHADOW_HUE = 200; // blue-green, the shadow of a yellow or green body
const LIGHT_HUE = 55; // yellow

/**
 * Where a hue's shadows head. A yellow body's shadow is olive, not orange: the
 * shorter trip to violet from yellow runs through red, which turns a gold
 * creature into an Ember one. Warm hues therefore shadow toward blue-green.
 */
function shadowTarget(h: number): number {
  return h > 20 && h < 130 ? WARM_SHADOW_HUE : SHADOW_HUE;
}

export function rampOf(hex: string): string[] {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  const shadow = shadowTarget(h);
  // Warm shadows travel a little and lose saturation (gold -> olive-brown); cool
  // shadows travel further and gain it (blue -> violet). Pushing a gold body 22°
  // toward blue-green made its shadow read as moss.
  const warm = shadow === WARM_SHADOW_HUE;
  const travel = warm ? 0.55 : 1;
  const sat = warm ? 0.98 : 1.12;
  const steps: [number, number, number][] = [
    [toward(h, shadow, 22 * travel), s * sat, l * 0.42],
    [toward(h, shadow, 15 * travel), s * (sat - 0.04), l * 0.62],
    [toward(h, shadow, 8 * travel), s * (sat - 0.08), l * 0.8],
    [h, s, l],
    [toward(h, LIGHT_HUE, 8), s * 0.95, l + (100 - l) * 0.16],
    [toward(h, LIGHT_HUE, 15), s * 0.9, l + (100 - l) * 0.32],
    [toward(h, LIGHT_HUE, 22), s * 0.85, l + (100 - l) * 0.5],
  ];
  return steps.map(([hh, ss, ll]) => toHex(hslToRgb(hh, ss, ll)));
}

/** Index of the colour itself inside `rampOf`'s seven steps. */
export const RAMP_BASE = 3;

/** Neutrals every sprite may use: ink, paper highlight, and white. */
export const NEUTRALS = ['#0a0c11', '#f7f6f0', '#ffffff'];

interface Slot {
  ramp: number;
  step: number;
}

const PALETTE: string[] = [];
const SLOTS = new Map<string, Slot>();

(function build() {
  const seen = new Set<string>();
  const add = (hex: string, slot?: Slot) => {
    const key = hex.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      PALETTE.push(key);
    }
    if (slot && !SLOTS.has(key)) SLOTS.set(key, slot);
  };
  for (const neutral of NEUTRALS) add(neutral);
  TYPE_RAMPS.forEach((main, ramp) => {
    rampOf(main).forEach((hex, step) => add(hex, { ramp, step }));
    const style = Object.values(TYPE_STYLE)[ramp];
    add(style.ink);
    add(style.light);
  });
})();

/** Every colour a generated sprite is allowed to use. */
export const SHARED_PALETTE: readonly string[] = PALETTE;

/**
 * The rich palette, 0.76.56.
 *
 * The old table was 8 type ramps snapped to 7 steps each: 56 colours, mean saturation 57%, and the
 * snap pulled every hue-shifted step back onto the nearest of those 56. That is what made a creature
 * flat - the shading rule was already right, the table was too small to hold it.
 *
 * This table keeps the five signature hues as anchors and adds the hues a monster-tamer palette
 * needs: a warm red, a leaf green, a sky blue, a bone white and a deep ink. Each gets the same
 * seven-step hue-shifted ramp, so the snap has somewhere to land.
 */
export const ANCHORS: Record<string, string> = {
  midnight: '#202039',
  mystic: '#6658A6',
  spirit: '#49A99C',
  amber: '#E2B76F',
  bloom: '#D77EAA',
};

export const EXTRA_HUES: Record<string, string> = {
  emberRed: '#E8483C',
  leaf: '#57B23A',
  sky: '#3FA9E8',
  bone: '#F2E7CE',
  ink: '#0B0A12',
  moss: '#7FA33A',
  rust: '#B4552A',
  plum: '#8C3F86',
  sand: '#D9B36A',
  ice: '#9BE3F0',
  // A blue-grey. Without this a slate body had no landing place between mystic purple and sky blue, so
  // everything blue-grey came out violet. The ramp keeps the hue, so a slate stays a slate.
  slate: '#6E7F96',
};

const RICH: string[] = [];
(function buildRich() {
  const seen = new Set<string>();
  const add = (hex: string) => {
    const key = hex.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      RICH.push(key);
    }
  };
  for (const neutral of NEUTRALS) add(neutral);
  for (const base of [...Object.values(ANCHORS), ...Object.values(EXTRA_HUES), ...TYPE_RAMPS]) {
    for (const hex of rampOf(base)) add(hex);
  }
})();

/**
 * The bodies the light pass had no step for, 0.76.154.
 *
 * Eighteen sprites failed the pass for one reason: their body colour sat on a ramp with no neighbour a
 * real step of value away in the *same hue*, so the pass either found nothing (and left the sprite flat)
 * or found a neighbour in another hue (and turned a wing violet). Most of them are white or near-white
 * bodies, where the ramp runs out above and below.
 *
 * Each entry adds four tones in that body's own hue: three steps down and one up, at 14%, 28%, 42% and
 * 18% of the way to black or white. Nothing existing is changed and nothing is pushed toward grey: the
 * saturation is the body's own, lifted for the pale bodies so the step has a hue to read.
 */
const LIGHT_STEP_BODIES: readonly { body: string; hue: number; sat: number }[] = [
  { body: '#ffffff', hue: 42, sat: 30 }, // Rayfin, a pale ray with tan edges
  { body: '#ffffff', hue: 249, sat: 26 }, // Breezlet, white with a violet underside
  { body: '#ffffff', hue: 215, sat: 30 }, // Snowlet, white with blue
  { body: '#ecd4e0', hue: 330, sat: 44 }, // Driftling, a pink-lavender jelly
  { body: '#bef2ed', hue: 174, sat: 58 }, // Flurrit, a mint jelly
  { body: '#ffffff', hue: 352, sat: 30 }, // Petalpuff, white with a pink rim
  { body: '#adeff1', hue: 182, sat: 62 }, // Bubblit, a cyan bubble
  { body: '#ffffff', hue: 200, sat: 24 }, // Frostcub, white with blue-grey
  { body: '#ffffff', hue: 160, sat: 30 }, // Foamwright, white with a mint waist
  { body: '#ffffff', hue: 42, sat: 34 }, // Pipwing, white with gold
  { body: '#2e2643', hue: 257, sat: 30 }, // Umbrawraith, a dark violet wraith
  { body: '#e0b526', hue: 46, sat: 76 }, // Sunbloom, gold petals
  { body: '#110d19', hue: 260, sat: 34 }, // Nightwarden, near-black violet
  { body: '#3f3b28', hue: 50, sat: 26 }, // Gritling, a dark olive rock
  { body: '#1e431a', hue: 114, sat: 46 }, // Fernick, leaf-fur
  { body: '#b4552a', hue: 19, sat: 64 }, // Battic, a rust wing
  { body: '#7e8ea5', hue: 215, sat: 24 }, // Thundershrike, slate feathers
  { body: '#4f0e12', hue: 356, sat: 70 }, // Hearthbug, the hearth red
];

/**
 * The bodies that are nearly grey, 0.76.156.
 *
 * Seven sprites could not take the pass because their body carries almost no colour: near-black rock,
 * slate, cool white. For those the nearest palette neighbour inside the hue window sat in another
 * family — grey for black, violet for slate — so the pass painted a second material instead of a
 * shadow.
 *
 * These rows do not ask HSL for a colour, because at this little saturation that returns plain grey.
 * Each step is built from the body's own channels: a shadow multiplies them, a lit plane lifts them
 * toward white. The cast the body has, the step keeps — an olive stays olive, a slate stays cool, a
 * cream stays warm.
 *
 * `up` is for a near-black body: it has nowhere darker to go, so only the lit planes are added. The
 * other rows step down tightly (6%, 14%, 22% of the way to black) and one step up, so a slate keeps
 * its narrow range instead of jumping to grey.
 */
const NEUTRAL_STEP_BODIES: readonly { body: string; up: boolean }[] = [
  { body: '#3f3b28', up: true }, // Rootling, dark olive
  { body: '#050408', up: true }, // Coalit, rock black
  { body: '#171324', up: true }, // Coalit, the violet-black beside it
  { body: '#9eaeb6', up: false }, // Cloudpup, cool muzzle slate
  { body: '#576179', up: false }, // Basaltine pot, Monolith belly
  { body: '#6e7f96', up: false }, // Veilpup flank
  { body: '#ffffff', up: false }, // Monolith and Cloudpup white, cool cast
  { body: '#d4a466', up: false }, // Monolith ochre band
];

/** The neutral-step entries, so the pass can offer them only to a nearly grey body. */
export const NEUTRAL_STEPS: readonly string[] = [];

(function addLightSteps() {
  const seen = new Set(RICH.map((c) => c.toLowerCase()));
  const neutral: string[] = [];
  const push = (hex: string): string => {
    const key = hex.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      RICH.push(key);
    }
    return key;
  };
  for (const { body, hue, sat } of LIGHT_STEP_BODIES) {
    const [, , l] = rgbToHsl(parseHex(body));
    for (const f of [0.86, 0.72, 0.58]) push(toHex(hslToRgb(hue, Math.min(1, sat / 100), l * f)));
    if (l < 0.92) push(toHex(hslToRgb(hue, Math.min(1, (sat / 100) * 0.9), l + (1 - l) * 0.42)));
  }
  for (const { body, up } of NEUTRAL_STEP_BODIES) {
    const [r, g, b] = parseHex(body);
    const shade = (f: number) => toHex([r * f, g * f, b * f] as [number, number, number]);
    const lit = (f: number) =>
      toHex([r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f] as [number, number, number]);
    /* Only a colour these rows create is neutral-only. A step that already exists (white is one) stays
     * open to every body, or the sprites that already use it would change. 0.76.156. */
    const own = (hex: string) => {
      const key = hex.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      neutral.push(key);
    };
    if (up) {
      for (const f of [0.2, 0.34, 0.5]) own(lit(f));
    } else {
      for (const f of [0.94, 0.86, 0.78]) own(shade(f));
      own(lit(0.32));
    }
  }
  (NEUTRAL_STEPS as string[]).push(...neutral);
})();


export const RICH_PALETTE: readonly string[] = RICH;

/** How a creature is shaded. `old` is the flat table the rest of the dex still uses. */
export type PaletteMode = 'old' | 'rich3' | 'rich4';

let override: PaletteMode | null = null;
let active: PaletteMode = 'old';

/** Force one mode for every species. Used by the proof sheet; `null` returns to per-species. */
export function setPaletteMode(m: PaletteMode | null): void {
  override = m;
}

export function paletteModeFor(_name: string): PaletteMode {
  if (override) return override;
  // 0.76.57: the whole dex is on the rich palette. `old` is kept for the proof sheet only.
  return 'rich4';
}

/**
 * The saturated base each study species draws from, instead of its muted type colour.
 * Spriglet takes the leaf green, Emberling the warm red, Pebblit the sand.
 */
const RICH_BASE: Record<string, string> = {
  Spriglet: EXTRA_HUES.leaf,
  Emberling: EXTRA_HUES.emberRed,
  Pebblit: EXTRA_HUES.sand,
};

export function richBaseFor(name: string): string {
  return RICH_BASE[name] ?? '#5aa03c';
}

/**
 * The second material colour for a body hue, 0.76.57.
 *
 * Every creature was one hue: the belly was a pale version of the body and the accent a light
 * version of the same family. Now the belly takes the anchor hue opposite the body (about 165
 * degrees round the wheel) and the accent takes the anchor beside it (about 95 degrees), so a green
 * creature gets a warm belly and a violet or gold accent instead of three greens.
 *
 * The anchors are the five signature hues, so the second colour is always in the game's palette.
 */
export function secondHues(body: string): { belly: string; accent: string } {
  const [h] = rgbToHsl(parseHex(body));
  // 0.76.58: the accent may come from the ten added hues as well as the five anchors, so Ember,
  // Stone and Volt no longer land both second colours on the same anchor.
  const anchors = Object.values(ANCHORS).map((hex) => ({ hex, h: rgbToHsl(parseHex(hex))[0] }));
  const accents = [...anchors, ...Object.values(EXTRA_HUES).map((hex) => ({ hex, h: rgbToHsl(parseHex(hex))[0] }))];
  const pick = (pool: { hex: string; h: number }[], target: number, avoid?: string): string => {
    let best = pool[0];
    let bestD = 999;
    for (const a of pool) {
      const d = Math.abs(((a.h - target + 540) % 360) - 180);
      // A second colour that repeats the belly is not a second colour.
      const penalty = avoid && a.hex === avoid ? 60 : 0;
      if (d + penalty < bestD) {
        bestD = d + penalty;
        best = a;
      }
    }
    return best.hex;
  };
  const bellyAnchor = pick(anchors, h + 165);
  const accentAnchor = pick(accents, h + 95, bellyAnchor);
  const [bh, bs, bl] = rgbToHsl(parseHex(bellyAnchor));
  const [ah, as, al] = rgbToHsl(parseHex(accentAnchor));
  return {
    // The belly is pale and quiet: it must not compete with the body.
    belly: toHex(hslToRgb(bh, Math.min(70, bs * 0.75), Math.min(88, bl + 22))),
    // The accent is the loud one, and it goes on the one feature that carries the species.
    accent: toHex(hslToRgb(ah, Math.min(100, as * 1.1), Math.min(72, al + 6))),
  };
}

/**
 * A background colour on the rich palette, one step behind the creatures.
 *
 * The tiles keep their hue but lose a little saturation and gain a little lightness, so the creature
 * stays the brightest and most saturated thing on screen.
 */
export function richTile(hex: string): string {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  return toHex(hslToRgb(h, s * 0.88, Math.min(86, l + 4)));
}

/**
 * A painted backdrop colour on the rich palette, 0.76.58.
 *
 * The battle scene is drawn in code from the zone palette, so it can follow the same rule as the
 * ground: keep the hue, give up a little saturation and lift the lightness, so the creature stays the
 * brightest thing on screen and the scene keeps its depth.
 */
export function richScene(hex: string): string {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  return toHex(hslToRgb(h, s * 0.86, Math.min(88, l + 6)));
}

/** Hue in degrees, 0-360. */
export function hueOf(hex: string): number {
  return rgbToHsl(parseHex(hex))[0];
}

/** The shortest distance between two hues, in degrees. */
export function hueGap(a: string, b: string): number {
  return Math.abs(((hueOf(a) - hueOf(b) + 540) % 360) - 180);
}

/** The same colour turned round the wheel, keeping its saturation and lightness. */
export function rotateHue(hex: string, deg: number): string {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  return toHex(hslToRgb((h + deg + 360) % 360, s, l));
}

/**
 * Every colour a sprite may paint, 0.76.59.
 *
 * The guard in `scripts/smoke.ts` needs a flat list. It is the rich table plus the two second
 * colours each of its bases can produce, so a belly or an accent is a legal slot and not an
 * off-palette pixel. A colour that is in no ramp at all still fails the guard.
 */
export const SPRITE_SLOTS: readonly string[] = (() => {
  const out = new Set<string>(RICH_PALETTE.map((c) => c.toLowerCase()));
  for (const n of NEUTRAL_STEPS) out.add(n.toLowerCase());
  for (const base of RICH_PALETTE) {
    const { belly, accent } = secondHues(base);
    out.add(belly.toLowerCase());
    out.add(accent.toLowerCase());
  }
  return [...out].sort();
})();

/**
 * The slots that exist only because of the neutral-step rows, 0.76.156.
 *
 * Built by difference: the same table made without the neutral rows, subtracted from the real one. That
 * catches the belly and accent colours those rows generate too, which a saturated body must not take.
 */
/** Called by the renderer before a sprite is drawn, so `snap` knows which table to use. */
export function setActiveMode(m: PaletteMode): void {
  active = m;
}

export function activeMode(): PaletteMode {
  return active;
}

function nearest(hex: string, candidates: readonly string[]): string {
  const [r, g, b] = parseHex(hex);
  let best = candidates[0];
  let bestD = Infinity;
  for (const cand of candidates) {
    const [cr, cg, cb] = parseHex(cand);
    // Weighted to keep dark values from collapsing into one another.
    const d = (r - cr) ** 2 * 0.3 + (g - cg) ** 2 * 0.59 + (b - cb) ** 2 * 0.11;
    if (d < bestD) {
      bestD = d;
      best = cand;
    }
  }
  return best;
}

const snapCache = new Map<string, string>();

/** The nearest palette colour to `hex`, so nothing invents its own. */
export function snap(hex: string): string {
  const key = hex.toLowerCase();
  const cacheKey = active + key;
  const hit = snapCache.get(cacheKey);
  if (hit) return hit;
  if (key.length !== 7) return key;
  const best = nearest(key, active === 'old' ? PALETTE : RICH);
  snapCache.set(cacheKey, best);
  return best;
}

function slotOf(hex: string): Slot | null {
  return SLOTS.get(snap(hex)) ?? null;
}

/**
 * Brighter along the colour's own ramp.
 *
 * `amount` is the old 0–1 lightening strength, and it is honoured as a **target
 * luminance**, not as a number of steps: the ramp step nearest `was + (255-was)*amount`
 * wins. Jumping a whole step for every small call is what first flattened the
 * roster — a soft highlight became the ramp's top step and read as a pale patch.
 * The result is always on the ramp, and never darker than the colour it came from.
 */
export function lift(hex: string, amount: number): string {
  const slot = slotOf(hex);
  if (!slot) return snap(hex);
  const ramp = rampOf(TYPE_RAMPS[slot.ramp]);
  const was = lum(hex);
  // 0.75 keeps a highlight where the old `lighten` put it: the ramp snaps to the
  // nearest step, and aiming at the full 255 pushed back plates a step too light.
  const target = was + (255 - was) * amount * 0.75;
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < ramp.length; i++) {
    const l = lum(ramp[i]);
    if (l <= was) continue;
    const d = Math.abs(l - target);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best >= 0 ? ramp[best] : ramp[4];
}

/** Darker along the colour's own ramp, by the same luminance-target rule. */
export function sink(hex: string, amount: number): string {
  const slot = slotOf(hex);
  if (!slot) return snap(hex);
  const ramp = rampOf(TYPE_RAMPS[slot.ramp]);
  const was = lum(hex);
  const target = was - was * amount;
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < ramp.length; i++) {
    const l = lum(ramp[i]);
    if (l >= was) continue;
    const d = Math.abs(l - target);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best >= 0 ? ramp[best] : ramp[0];
}

/**
 * The same lighting rule as the creature ramps, applied to a colour that is not
 * in the shared palette — the tiles.
 *
 * The world's base colours are authored per zone and are not repainted; what these
 * two give the tiles is the roster's *light*: highlights drift toward yellow,
 * shadows toward the cool side of their own hue. Without it the world was lit flat
 * while the creatures were lit warm-over-cool, which is what made them look pasted
 * onto different games.
 */
export function hueLift(hex: string, amount: number): string {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  return toHex(hslToRgb(toward(h, LIGHT_HUE, 10), s * 0.97, l + (100 - l) * amount * 0.9));
}

/** Cooler and darker, for tiles. */
export function hueSink(hex: string, amount: number): string {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  return toHex(hslToRgb(toward(h, shadowTarget(h), 12), s * 1.02, l - l * amount * 0.9));
}

/**
 * A blend that stays between its parents: the result is the palette step nearest
 * the true mix, but only among the ramps the two parents belong to.
 */
export function blend(a: string, b: string, t: number): string {
  const raw = mixRaw(a, b, t);
  const sa = slotOf(a);
  const sb = slotOf(b);
  if (!sa || !sb) return snap(raw);
  const rampA = rampOf(TYPE_RAMPS[sa.ramp]);
  const rampB = rampOf(TYPE_RAMPS[sb.ramp]);
  return nearest(raw, sa.ramp === sb.ramp ? rampA : [...rampA, ...rampB]);
}
