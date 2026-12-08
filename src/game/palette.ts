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
 * The functions are named `lift`/`sink` rather than `lighten`/`darken` so a call
 * site reads as what it does, and `creatureArt` imports them under the old names
 * to keep its 237 shading calls unchanged.
 */

import { TYPE_STYLE } from './types';

type RGB = [number, number, number];

function parseHex(hex: string): RGB {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (d) => d + d) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: RGB): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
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
export function rampOf(hex: string): string[] {
  const [h, s, l] = rgbToHsl(parseHex(hex));
  const steps: [number, number, number][] = [
    [h - 24, s * 1.1, l * 0.55],
    [h - 12, s * 1.05, l * 0.78],
    [h, s, l],
    [h + 10, s * 0.92, l + (100 - l) * 0.3],
    [h + 20, s * 0.84, l + (100 - l) * 0.55],
  ];
  return steps.map(([hh, ss, ll]) => toHex(hslToRgb(hh, ss, ll)));
}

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
  const styles = Object.values(TYPE_STYLE);
  styles.forEach((style, ramp) => {
    rampOf(style.main).forEach((hex, step) => add(hex, { ramp, step }));
    add(style.ink);
    add(style.light);
  });
})();

/** Every colour a generated sprite is allowed to use. */
export const SHARED_PALETTE: readonly string[] = PALETTE;

const snapCache = new Map<string, string>();

/** The nearest palette colour to `hex`, so nothing invents its own. */
export function snap(hex: string): string {
  const key = hex.toLowerCase();
  const hit = snapCache.get(key);
  if (hit) return hit;
  if (key.length !== 7) return key;
  const [r, g, b] = parseHex(key);
  let best = PALETTE[0];
  let bestD = Infinity;
  for (const cand of PALETTE) {
    const [cr, cg, cb] = parseHex(cand);
    // Weighted to keep dark values from collapsing into one another.
    const d = (r - cr) ** 2 * 0.3 + (g - cg) ** 2 * 0.59 + (b - cb) ** 2 * 0.11;
    if (d < bestD) {
      bestD = d;
      best = cand;
    }
  }
  snapCache.set(key, best);
  return best;
}

/**
 * One step brighter along the colour's own ramp. `amount` is the old 0–1
 * lightening strength, kept so existing call sites read the same.
 */
export function lift(hex: string, amount: number): string {
  const snapped = snap(hex);
  const slot = SLOTS.get(snapped);
  if (!slot) return snapped;
  const steps = Math.max(1, Math.round(amount * 3));
  const ramp = rampOf(Object.values(TYPE_STYLE)[slot.ramp].main);
  return ramp[Math.min(4, slot.step + steps)];
}

/** One step darker along the colour's own ramp. */
export function sink(hex: string, amount: number): string {
  const snapped = snap(hex);
  const slot = SLOTS.get(snapped);
  if (!slot) return snapped;
  const steps = Math.max(1, Math.round(amount * 3));
  const ramp = rampOf(Object.values(TYPE_STYLE)[slot.ramp].main);
  return ramp[Math.max(0, slot.step - steps)];
}
