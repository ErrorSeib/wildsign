/**
 * People art, redrawn for 0.76.275.
 *
 * Every person is a 16x32 pixel figure on a 48x96 sheet (down / up / side rows, 3 walk frames).
 * The sheet is drawn from code: build, stance, garment, hair/headgear and one role prop or mark come
 * from the written role in `peopleSpecs.ts`. Colours are taken from the same allowed sprite palette
 * as the creatures (shared slots + five world steps), with one ink outline, hard cel shading per
 * body part, and no gradients. It does not touch creature art and has no effect on gameplay data.
 */
import { grid, type Grid } from './pixel';
import { SPRITE_SLOTS } from './palette';
import { SKIN_TONES, type Look } from './looks';
import { LOOK_SPECS, PEOPLE_SPECS, type Build, type HairStyle, type Headgear, type PropKind, type Spec } from './peopleSpecs';

export const PERSON_W = 16;
export const PERSON_H = 32;
export type PersonDir = 'down' | 'up' | 'side';

const INK = '#1a1a2e';
const EYE = '#ffe3bd';
const EXTRA = ['#1a1a2e', '#262640', '#34344e', '#d9b23a', '#ffe3bd'];
const ALLOWED = Array.from(new Set([...SPRITE_SLOTS, ...EXTRA].map((c) => c.toLowerCase())));
const ALLOWED_SET = new Set(ALLOWED);
const RGB_ALLOWED = ALLOWED.map((c) => ({ hex: c, rgb: parseHex(c) }));

/* ------------------------------------------------------------------ colour --- */

type RGB = [number, number, number];

function parseHex(hex: string): RGB {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rr) h = (gg - bb) / d + (gg < bb ? 6 : 0);
  else if (max === gg) h = (bb - rr) / d + 2;
  else h = (rr - gg) / d + 4;
  return [h * 60, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = l - c / 2;
  const to = (v: number) => Math.max(0, Math.min(255, Math.round((v + m) * 255))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

const palCache = new Map<string, string>();
function pal(hex: string): string {
  const key = hex.toLowerCase();
  if (ALLOWED_SET.has(key)) return key;
  const hit = palCache.get(key);
  if (hit) return hit;
  const [r, g, b] = parseHex(key);
  let best = ALLOWED[0];
  let bestD = Infinity;
  for (const c of RGB_ALLOWED) {
    const dr = r - c.rgb[0];
    const dg = g - c.rgb[1];
    const db = b - c.rgb[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = c.hex;
    }
  }
  palCache.set(key, best);
  return best;
}

type Tone = { mid: string; lo: string; hi?: string };
type ToneOpts = { s?: number; minS?: number; three?: boolean };

function mkTone(base: string, opt: ToneOpts = {}): Tone {
  const key = base.toLowerCase();
  const [h, s0, l] = rgbToHsl(parseHex(key));
  const s = Math.min(1, Math.max(opt.minS ?? 0, s0 * (opt.s ?? 1)));
  const mid = ALLOWED_SET.has(key) ? key : pal(hslToHex(h, s, l));
  const lo = pal(hslToHex(h + 8, Math.min(1, s * 1.06), Math.max(0.08, l * 0.64)));
  const hi = opt.three ? pal(hslToHex(h - 9, Math.max(0.08, s * 0.94), Math.min(0.94, l + (1 - l) * 0.3))) : undefined;
  return { mid, lo, hi };
}

const PANTS_TONES = ['#3a3d4a', '#4a3a2a', '#2f3f4f', '#3f4a3a', '#4a3340', '#3a3428'];

function hashOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* ------------------------------------------------------------------ figure --- */

class Fig {
  m: (string | null)[][];
  constructor() {
    this.m = grid(PERSON_W, PERSON_H) as (string | null)[][];
  }
  px(x: number, y: number, mat: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= PERSON_W || iy < 0 || iy >= PERSON_H) return;
    this.m[iy][ix] = mat;
  }
  rect(x: number, y: number, w: number, h: number, mat: string): void {
    for (let iy = 0; iy < h; iy++) for (let ix = 0; ix < w; ix++) this.px(x + ix, y + iy, mat);
  }
  vline(x: number, y0: number, y1: number, mat: string): void {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.px(x, y, mat);
  }
  clearRect(x: number, y: number, w: number, h: number): void {
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        const px = Math.round(x + ix);
        const py = Math.round(y + iy);
        if (px < 0 || px >= PERSON_W || py < 0 || py >= PERSON_H) continue;
        this.m[py][px] = null;
      }
    }
  }
}

interface Shape {
  b: Build;
  torsoW: number;
  torsoL: number;
  torsoR: number;
  torsoRows: number;
  torsoTop: number;
  torsoBottom: number;
  armL: number;
  armR: number;
  legW: number;
  legL: number;
  legR: number;
  bootL: number;
  bootR: number;
  legTop: number;
  bootTop: number;
  headTop: number;
  headBottom: number;
}

const BUILDS: Record<Build, { torsoW: number; legW: number; legRows: number; torsoRows: number }> = {
  slim: { torsoW: 4, legW: 2, legRows: 6, torsoRows: 9 },
  normal: { torsoW: 6, legW: 3, legRows: 6, torsoRows: 9 },
  stout: { torsoW: 8, legW: 4, legRows: 4, torsoRows: 8 },
  tall: { torsoW: 6, legW: 3, legRows: 7, torsoRows: 10 },
  child: { torsoW: 4, legW: 2, legRows: 2, torsoRows: 7 },
};

function shapeOf(build: Build): Shape {
  const c = BUILDS[build];
  const torsoL = 8 - c.torsoW / 2;
  const torsoR = torsoL + c.torsoW - 1;
  const bootTop = 29;
  const legTop = bootTop - c.legRows;
  const torsoBottom = legTop - 2;
  const torsoTop = torsoBottom - c.torsoRows + 1;
  const headBottom = torsoTop - 2;
  const headTop = headBottom - 8 + 1;
  return {
    b: build,
    torsoW: c.torsoW,
    torsoL,
    torsoR,
    torsoRows: c.torsoRows,
    torsoTop,
    torsoBottom,
    armL: torsoL - 3,
    armR: torsoR + 2,
    legW: c.legW,
    legL: 7 - c.legW,
    legR: 9,
    bootL: 7 - c.legW - 1,
    bootR: 9,
    legTop,
    bootTop,
    headTop,
    headBottom,
  };
}

/* ------------------------------------------------------------------ props --- */

interface Mats {
  skin: Tone;
  hair: Tone;
  cloth: Tone;
  pants: Tone;
  hat: Tone;
  leather: Tone;
  metal: Tone;
  linen: Tone;
  leaf: Tone;
  gold: Tone;
}

function buildMats(look: Look, sp: Spec): Mats {
  const seed = hashOf(look.key ?? `look:${look.label}`);
  const skinBase = look.skin ?? SKIN_TONES[seed % SKIN_TONES.length];
  const hairBase = look.hair ?? '#2f2a26';
  const clothBase = look.shirt ?? '#4a6fa5';
  const hatBase = sp.hatCol ?? look.hat ?? (sp.head === 'hood' ? clothBase : '#4a3b33');
  const pantsBase = PANTS_TONES[(seed >>> 3) % PANTS_TONES.length];
  return {
    skin: mkTone(skinBase, { s: 1.08, minS: 0.26, three: true }),
    hair: mkTone(hairBase, { s: 1.08, minS: 0.1 }),
    cloth: mkTone(clothBase, { s: 1.12, minS: 0.42, three: true }),
    pants: mkTone(pantsBase, { s: 1.08, minS: 0.3 }),
    hat: mkTone(hatBase, { s: 1.12, minS: 0.42 }),
    leather: mkTone('#9a6338', { s: 1.06, minS: 0.4 }),
    metal: mkTone('#8a95a8', { s: 1.02, minS: 0.16 }),
    linen: mkTone('#e8dfcb', { s: 0.95, minS: 0.1 }),
    leaf: mkTone('#5f8a3a', { s: 1.12, minS: 0.42 }),
    gold: mkTone('#d9b23a', { s: 1.1, minS: 0.58 }),
  };
}

const SIDE_PROPS = new Set<PropKind>([
  'staff', 'stick', 'cane', 'spear', 'sword', 'hammer', 'mallet', 'pick', 'axe',
  'oar', 'rod', 'net', 'spade', 'ladle', 'broom', 'lantern', 'banner',
]);

/* ------------------------------------------------------------------ body ---- */

function drawLegs(f: Fig, sh: Shape, dir: PersonDir, frame: number): void {
  const pair: Array<[number, number, number]> = [
    [sh.legL, sh.bootL, 0],
    [sh.legR, sh.bootR, 1],
  ];
  for (const [lx, bx, i] of pair) {
    let dx = 0;
    let dy = 0;
    if (dir === 'side') {
      if (frame === 1) dx = i === 0 ? -1 : 1;
      else if (frame === 2) dx = i === 0 ? 1 : 0;
      if (frame === 1 && i === 1) dy = 1;
    } else if (frame === 1 && i === 0) dy = 1;
    else if (frame === 2 && i === 1) dy = 1;
    const x = lx + dx;
    const bx2 = bx + dx;
    const legBottom = 28 - dy;
    f.rect(x, sh.legTop, sh.legW, legBottom - sh.legTop + 1, 'pants');
    f.rect(bx2, sh.bootTop - dy, sh.legW + 1, 2, 'leather');
    if (dir === 'side' && dx === 0) {
      f.px(bx2 + sh.legW, sh.bootTop - dy, 'leather');
      f.px(bx2 + sh.legW, sh.bootTop + 1 - dy, 'leather');
    }
  }
}

function armDraw(f: Fig, sh: Shape, x0: number, dy: number, sp: Spec): void {
  const top = sh.torsoTop + 1 + dy;
  const handTop = sh.torsoBottom - 1 + dy;
  if (sp.shortSleeves) {
    f.rect(x0, top, 2, 3, 'cloth');
    f.rect(x0, top + 3, 2, handTop + 2 - (top + 3), 'skin');
  } else {
    f.rect(x0, top, 2, handTop - top, 'cloth');
    f.rect(x0, handTop, 2, 2, 'skin');
  }
}

function drawArms(f: Fig, sh: Shape, dir: PersonDir, frame: number, sp: Spec): void {
  const held = sp.prop !== 'none';
  let dyL = 0;
  let dyR = 0;
  if (!held) {
    if (frame === 1) {
      dyL = 1;
      dyR = -1;
    } else if (frame === 2) {
      dyL = -1;
      dyR = 1;
    }
  }
  if (dir === 'side') {
    armDraw(f, sh, sh.armR, dyR, sp);
    return;
  }
  armDraw(f, sh, sh.armL, dyL, sp);
  armDraw(f, sh, sh.armR, dyR, sp);
}

function drawCross(f: Fig, cy: number, mat: string): void {
  f.vline(7, cy - 1, cy + 1, mat);
  f.vline(8, cy - 1, cy + 1, mat);
  f.rect(6, cy, 4, 1, mat);
}

function drawSigil(f: Fig, cy: number): void {
  f.rect(7, cy, 2, 1, 'gold');
  f.rect(6, cy + 1, 4, 1, 'gold');
  f.rect(7, cy + 2, 2, 1, 'gold');
}

function drawTorso(f: Fig, sh: Shape, dir: PersonDir, sp: Spec): void {
  const { torsoL: L, torsoR: R, torsoTop: T, torsoBottom: B, torsoW: W } = sh;
  const rows = B - T + 1;
  f.rect(L, T, W, rows, 'cloth');

  const skirt = (n: number, mat: string): void => {
    f.rect(L, B + 1, W, n, mat);
    f.clearRect(L - 2, B + n + 2, W + 4, 1);
  };

  switch (sp.garment) {
    case 'tunic':
      f.rect(L, B, W, 1, 'leather');
      break;
    case 'coat':
      f.rect(L, B, W, 1, 'leather');
      skirt(2, 'cloth');
      break;
    case 'robe':
      f.rect(L, B, W, 1, 'leather');
      skirt(3, 'cloth');
      break;
    case 'cloak': {
      if (dir === 'side') f.rect(L, T, sh.armR + 2 - L, 1, 'cloth');
      else f.rect(sh.armL, T, sh.armR - sh.armL + 1, 2, 'cloth');
      if (dir !== 'side') f.rect(sh.armL, T + 1, sh.armR - sh.armL + 1, 1, 'cloth');
      skirt(2, 'cloth');
      f.px(7, T + 1, 'leather');
      f.px(8, T + 1, 'leather');
      break;
    }
    case 'overalls':
      f.rect(L + 1, T + 3, W - 2, rows - 3, 'pants');
      f.vline(L + 1, T, T + 2, 'pants');
      f.vline(R - 1, T, T + 2, 'pants');
      break;
    case 'armour': {
      f.rect(L, T, W, Math.min(6, rows - 1), 'metal');
      f.rect(L, T + 6, W, Math.max(1, rows - 6), 'cloth');
      f.rect(L, B, W, 1, 'leather');
      if (dir === 'side') f.rect(sh.armR, T, 2, 2, 'metal');
      else {
        f.rect(sh.armL, T, 2, 2, 'metal');
        f.rect(sh.armR, T, 2, 2, 'metal');
      }
      if (sp.mark === 'sigil') drawSigil(f, T + 1);
      f.rect(L, B + 1, W, 1, 'cloth');
      f.clearRect(L - 2, B + 3, W + 4, 1);
      break;
    }
    case 'apron': {
      const ap = sp.apron ?? 'linen';
      if (dir === 'up') {
        f.vline(L + 1, T, T + 3, ap);
        f.vline(R - 1, T, T + 3, ap);
      } else {
        f.rect(L + 1, T, W - 2, rows, ap);
      }
      skirt(2, ap);
      break;
    }
  }

  if (sp.mark === 'cross') {
    const mat = sp.garment === 'apron' && (sp.apron ?? 'linen') === 'linen' ? 'ink' : 'linen';
    drawCross(f, T + 3, mat);
  }
  if (sp.mark === 'sigil' && sp.garment !== 'armour') drawSigil(f, T + 2);
}

function drawShield(f: Fig, sh: Shape, dir: PersonDir, boss: string): void {
  if (dir === 'side') {
    const x0 = Math.max(1, sh.torsoL - 3);
    const y0 = sh.torsoTop + 2;
    f.rect(x0, y0, 2, 5, 'metal');
    f.px(x0, y0, 'leather');
    f.px(x0 + 1, y0, 'leather');
    f.px(x0, y0 + 4, 'leather');
    f.px(x0, y0 + 2, boss);
    return;
  }
  const x0 = Math.max(1, sh.armL - 1);
  const y0 = sh.torsoTop + 2;
  f.rect(x0, y0, 3, 5, 'metal');
  f.rect(x0 + 1, y0 - 1, 1, 1, 'metal');
  f.px(x0 + 1, y0 + 2, boss);
  f.px(x0, y0 + 4, 'leather');
  f.px(x0 + 2, y0 + 4, 'leather');
}

function drawBag(f: Fig, sh: Shape, dir: PersonDir, sp: Spec): void {
  if (sp.bag === 'shield') {
    drawShield(f, sh, dir, sp.mark === 'sigil' ? 'gold' : 'leather');
    return;
  }
  if (sp.bag === 'none') return;
  const { torsoL: L, torsoR: R, torsoTop: T, torsoBottom: B, torsoW: W } = sh;
  if (sp.bag === 'satchel') {
    for (let y = T; y <= B; y++) {
      const x = Math.round(L + ((R - 1 - L) * (y - T)) / Math.max(1, B - T));
      f.px(x, y, 'leather');
    }
    f.rect(R - 2, B - 2, 3, 3, 'leather');
    f.px(R - 2, B - 1, 'ink');
    return;
  }
  // pack
  if (dir === 'up') {
    f.rect(L + 1, T + 1, W - 2, sh.torsoRows - 3, 'leather');
    f.rect(L + 1, T + 2, W - 2, 1, 'cloth');
    f.px(7, T + 4, 'metal');
    f.px(8, T + 4, 'metal');
    return;
  }
  if (dir === 'side') {
    const x0 = Math.max(1, L - 3);
    f.rect(x0, T + 1, 2, sh.torsoRows - 2, 'leather');
    f.px(x0, T + 2, 'leather');
    f.px(x0, T + sh.torsoRows - 3, 'cloth');
    return;
  }
  // down: chest straps and the bedroll peeking over both shoulders
  f.vline(L + 1, T, T + 4, 'leather');
  f.vline(R - 1, T, T + 4, 'leather');
  f.rect(L + 2, T - 1, W - 4, 1, 'leather');
  f.px(L + 2, T, 'leather');
  f.px(R - 3, T, 'leather');
}

/* ------------------------------------------------------------------ hair/hats */

function drawHair(f: Fig, sh: Shape, dir: PersonDir, hair: HairStyle): void {
  const ht = sh.headTop;
  const hb = sh.headBottom;
  if (dir === 'down') {
    if (hair === 'bald') {
      f.px(4, ht + 1, 'hair');
      f.px(11, ht + 1, 'hair');
      f.px(4, ht + 2, 'hair');
      f.px(11, ht + 2, 'hair');
      return;
    }
    f.rect(4, ht, 8, 2, 'hair');
    f.px(4, ht + 2, 'hair');
    f.px(11, ht + 2, 'hair');
    f.px(5, ht + 2, 'hair');
    if (hair === 'long') {
      f.rect(3, ht + 1, 1, 8, 'hair');
      f.rect(12, ht + 1, 1, 8, 'hair');
    } else if (hair === 'bun') {
      f.rect(6, Math.max(1, ht - 2), 3, 2, 'hair');
    } else if (hair === 'braid') {
      f.vline(12, ht + 2, ht + 8, 'hair');
      f.px(11, ht + 8, 'hair');
    } else if (hair === 'wild') {
      f.px(5, Math.max(1, ht - 1), 'hair');
      f.px(7, Math.max(1, ht - 1), 'hair');
      f.px(9, Math.max(1, ht - 1), 'hair');
      f.px(6, Math.max(1, ht - 2), 'hair');
      f.px(8, Math.max(1, ht - 2), 'hair');
    }
    return;
  }
  if (dir === 'up') {
    if (hair === 'bald') {
      f.rect(4, ht + 1, 1, 3, 'hair');
      f.rect(11, ht + 1, 1, 3, 'hair');
      return;
    }
    f.rect(4, ht, 8, 7, 'hair');
    if (hair === 'long') {
      f.rect(3, ht + 1, 1, 8, 'hair');
      f.rect(12, ht + 1, 1, 8, 'hair');
      f.rect(4, ht + 7, 8, 1, 'hair');
    } else if (hair === 'bun') {
      f.rect(6, Math.max(1, ht - 2), 3, 2, 'hair');
    } else if (hair === 'braid') {
      f.vline(12, ht + 2, ht + 8, 'hair');
      f.px(11, ht + 8, 'hair');
    } else if (hair === 'wild') {
      f.px(5, Math.max(1, ht - 1), 'hair');
      f.px(7, Math.max(1, ht - 1), 'hair');
      f.px(9, Math.max(1, ht - 1), 'hair');
      f.px(6, Math.max(1, ht - 2), 'hair');
      f.px(8, Math.max(1, ht - 2), 'hair');
    }
    return;
  }
  // side (faces right)
  if (hair === 'bald') {
    f.rect(4, ht + 1, 2, 2, 'hair');
    return;
  }
  f.rect(4, ht, 8, 2, 'hair');
  f.rect(4, ht + 2, 2, 2, 'hair');
  f.px(9, ht + 2, 'hair');
  if (hair === 'long') {
    f.rect(3, ht + 1, 3, 8, 'hair');
  } else if (hair === 'bun') {
    f.rect(4, Math.max(1, ht - 2), 3, 2, 'hair');
  } else if (hair === 'braid') {
    f.vline(3, ht + 2, ht + 8, 'hair');
    f.px(4, ht + 4, 'hair');
    f.px(4, ht + 6, 'hair');
  } else if (hair === 'wild') {
    f.px(5, Math.max(1, ht - 1), 'hair');
    f.px(7, Math.max(1, ht - 1), 'hair');
    f.px(9, Math.max(1, ht - 1), 'hair');
    f.px(6, Math.max(1, ht - 2), 'hair');
    f.px(8, Math.max(1, ht - 2), 'hair');
  }
  void hb;
}

function drawHeadgear(f: Fig, sh: Shape, dir: PersonDir, head: Headgear): void {
  const ht = sh.headTop;
  const hb = sh.headBottom;
  if (head === 'none') return;
  if (head === 'cap') {
    f.rect(5, Math.max(1, ht - 1), 6, 1, 'hat');
    f.rect(4, ht, 8, 1, 'hat');
    if (dir === 'side') f.rect(4, ht + 1, 10, 1, 'hat');
    else f.rect(3, ht + 1, 10, 1, 'hat');
    return;
  }
  if (head === 'brim') {
    const top = Math.max(1, ht - 2);
    f.rect(5, top, 6, Math.max(1, ht - top), 'hat');
    f.rect(2, ht, 12, 1, 'hat');
    if (ht - 2 >= 1) f.rect(5, ht - 2, 6, 1, 'leather');
    return;
  }
  if (head === 'kerchief') {
    f.rect(4, ht, 8, 2, 'hat');
    if (dir === 'side') {
      f.rect(3, ht + 1, 1, 3, 'hat');
      f.px(3, ht + 4, 'hat');
    } else {
      f.rect(12, ht + 1, 1, 3, 'hat');
      f.px(13, ht + 4, 'hat');
    }
    return;
  }
  if (head === 'toque') {
    f.rect(5, Math.max(1, ht - 3), 6, 2, 'linen');
    f.rect(4, ht - 1, 8, 2, 'linen');
    return;
  }
  if (head === 'helm') {
    const top = Math.max(1, ht - 1);
    if (dir === 'up') {
      f.rect(4, top, 8, Math.min(3, ht - top + 1), 'metal');
      f.rect(4, ht, 8, 7, 'metal');
      f.px(7, ht + 2, 'gold');
      f.px(8, ht + 2, 'gold');
    } else if (dir === 'side') {
      f.rect(4, top, 8, Math.min(3, ht - top + 1), 'metal');
      f.rect(4, ht + 1, 8, 1, 'metal');
      f.rect(4, ht + 2, 2, 6, 'metal');
      f.vline(11, ht + 2, ht + 4, 'metal');
      f.px(7, ht - 1, 'gold');
      f.px(8, ht - 1, 'gold');
    } else {
      f.rect(4, top, 8, Math.min(3, ht - top + 1), 'metal');
      f.rect(4, ht + 1, 8, 1, 'metal');
      f.rect(4, ht + 2, 1, 5, 'metal');
      f.rect(11, ht + 2, 1, 5, 'metal');
      f.px(7, ht - 1, 'gold');
      f.px(8, ht - 1, 'gold');
    }
    return;
  }
  // hood
  if (dir === 'down') {
    f.rect(5, Math.max(1, ht - 1), 6, 1, 'hat');
    f.rect(4, ht, 8, 1, 'hat');
    f.rect(3, ht + 1, 2, 8, 'hat');
    f.rect(11, ht + 1, 2, 8, 'hat');
    f.rect(4, hb, 8, 1, 'hat');
    if (ht >= 5) f.rect(6, ht - 2, 4, 1, 'hat');
  } else if (dir === 'up') {
    f.rect(4, Math.max(1, ht - 1), 8, 1, 'hat');
    f.rect(3, ht, 10, 8, 'hat');
    f.rect(4, hb + 1, 8, 1, 'hat');
    if (ht >= 5) f.rect(6, ht - 2, 4, 1, 'hat');
  } else {
    f.rect(4, Math.max(1, ht - 1), 7, 1, 'hat');
    f.rect(4, ht, 8, 1, 'hat');
    f.rect(3, ht + 1, 2, 8, 'hat');
    f.rect(4, hb, 7, 1, 'hat');
    if (ht >= 5) f.rect(5, ht - 2, 4, 1, 'hat');
  }
}

function drawHead(f: Fig, sh: Shape, dir: PersonDir, sp: Spec): void {
  const ht = sh.headTop;
  const hb = sh.headBottom;
  const eyeRow = ht + 4;
  const mouthRow = ht + 6;
  if (dir === 'up') {
    f.rect(4, ht, 8, 8, 'skin');
    drawHair(f, sh, dir, sp.hair);
    drawHeadgear(f, sh, dir, sp.head);
    return;
  }
  f.rect(4, ht, 8, 8, 'skin');
  if (dir === 'side') f.rect(12, eyeRow, 1, 2, 'skin');
  drawHair(f, sh, dir, sp.hair);
  drawHeadgear(f, sh, dir, sp.head);
  if (sp.beard) {
    if (dir === 'down') {
      f.rect(4, ht + 5, 2, 3, 'hair');
      f.rect(10, ht + 5, 2, 3, 'hair');
      f.rect(6, ht + 5, 4, 1, 'hair');
      f.rect(5, ht + 6, 6, 1, 'hair');
      f.rect(6, hb, 4, 1, 'hair');
    } else {
      f.rect(7, ht + 4, 1, 2, 'hair');
      f.rect(8, ht + 5, 4, 1, 'hair');
      f.rect(8, ht + 6, 3, 1, 'hair');
      f.px(9, hb, 'hair');
    }
  }
  if (dir === 'down') {
    f.px(5, eyeRow, 'eye');
    f.px(6, eyeRow, 'ink');
    f.px(9, eyeRow, 'ink');
    f.px(10, eyeRow, 'eye');
    if (!sp.beard) {
      f.px(7, mouthRow, 'ink');
      f.px(8, mouthRow, 'ink');
    }
  } else {
    f.px(9, eyeRow, 'eye');
    f.px(10, eyeRow, 'ink');
    if (!sp.beard) f.px(10, mouthRow, 'ink');
  }
}

/* ------------------------------------------------------------------ props ---- */

function gripHand(f: Fig, sh: Shape): void {
  const hy = sh.torsoBottom - 1;
  f.rect(13, hy, 2, 2, 'skin');
}

function drawSideProp(f: Fig, sh: Shape, sp: Spec, prop: PropKind): void {
  const tT = sh.torsoTop;
  const hT = sh.torsoBottom - 1;
  const ht = sh.headTop;
  const tallHead = ht <= 2;
  // keep a clean ink column between the person and the tool, even beside long hair or a hat brim
  f.clearRect(12, 0, 1, tT + 1);
  const pole = (y0: number, y1: number): void => {
    f.rect(13, Math.max(1, y0), 2, y1 - Math.max(1, y0) + 1, 'leather');
  };
  switch (prop) {
    case 'staff':
      pole(2, 27);
      if (tallHead) f.rect(13, 1, 2, 2, 'leather');
      else f.rect(12, 1, 3, 2, 'leather');
      break;
    case 'stick':
      pole(7, 27);
      if (!tallHead) f.rect(12, 7, 3, 1, 'leather');
      else f.px(14, 6, 'leather');
      break;
    case 'cane': {
      const cy = Math.max(1, hT - 5);
      pole(cy + 1, 27);
      f.rect(13, cy, 2, 1, 'leather');
      f.rect(12, cy, 2, 2, 'leather');
      break;
    }
    case 'spear':
      pole(5, 27);
      if (tallHead) {
        f.rect(13, 1, 2, 4, 'metal');
        f.px(13, 5, 'metal');
      } else {
        f.rect(13, 1, 2, 1, 'metal');
        f.rect(12, 2, 3, 2, 'metal');
        f.rect(13, 4, 2, 1, 'metal');
      }
      break;
    case 'sword': {
      const guard = sp.mark === 'sigil' ? 'gold' : 'leather';
      f.px(13, 2, 'metal');
      f.rect(13, 3, 2, 14, 'metal');
      f.rect(12, 17, 3, 1, guard);
      f.rect(13, 18, 2, 2, 'leather');
      break;
    }
    case 'hammer':
      // a plain metal T: short flat head, straight haft
      f.rect(12, 1, 3, 3, 'metal');
      pole(4, 27);
      break;
    case 'mallet':
      // a big wooden barrel with a bound base: reads as wood, not metal
      f.rect(13, 1, 2, 1, 'leather');
      f.rect(12, 2, 3, 4, 'leather');
      f.rect(12, 6, 3, 1, 'linen');
      pole(7, 27);
      break;
    case 'pick':
      // curved double-point metal head on a centred haft, clear space under the arch
      f.clearRect(11, 0, 1, 5);
      f.rect(11, 1, 4, 1, 'metal');
      f.px(11, 2, 'metal');
      f.px(14, 2, 'metal');
      f.px(11, 3, 'metal');
      f.px(14, 3, 'metal');
      f.px(11, 4, 'metal');
      f.px(14, 4, 'metal');
      f.rect(12, 5, 2, 23, 'leather');
      break;
    case 'axe':
      pole(6, 27);
      if (tallHead) {
        f.rect(13, 1, 2, 4, 'metal');
        f.px(13, 5, 'metal');
      } else {
        f.px(14, 1, 'metal');
        f.rect(12, 2, 3, 2, 'metal');
        f.rect(13, 4, 2, 2, 'metal');
        f.px(14, 5, 'metal');
      }
      break;
    case 'oar':
      pole(8, 27);
      if (tallHead) f.rect(13, 1, 2, 7, 'leather');
      else {
        f.rect(12, 1, 3, 3, 'leather');
        f.rect(13, 4, 2, 4, 'leather');
      }
      break;
    case 'ladle':
      pole(5, 27);
      if (tallHead) {
        f.px(13, 1, 'metal');
        f.rect(13, 2, 2, 2, 'metal');
      } else {
        f.rect(13, 1, 2, 1, 'metal');
        f.rect(12, 2, 3, 2, 'metal');
        f.rect(13, 4, 2, 1, 'metal');
      }
      break;
    case 'broom':
      pole(1, 22);
      f.rect(13, 23, 2, 5, 'linen');
      if (sh.b !== 'stout') f.rect(12, 23, 1, 5, 'linen');
      break;
    case 'rod':
      f.rect(13, 3, 2, 10, 'leather');
      f.vline(13, 13, 21, 'leather');
      f.vline(14, 13, 18, 'linen');
      f.px(14, 19, 'cloth');
      break;
    case 'net':
      pole(9, 27);
      if (tallHead) f.rect(13, 1, 2, 1, 'leather');
      else f.rect(12, 1, 3, 1, 'leather');
      f.rect(13, 2, 2, 7, 'linen');
      f.rect(13, 4, 2, 1, 'ink');
      f.rect(13, 6, 2, 1, 'ink');
      f.rect(13, 8, 2, 1, 'ink');
      break;
    case 'spade':
      pole(2, 22);
      f.rect(13, 22, 2, 5, 'metal');
      f.px(14, 27, 'metal');
      break;
    case 'lantern': {
      const start = Math.min(hT + 2, 22);
      const lx = sh.b === 'stout' ? 13 : 12;
      const lw = lx === 12 ? 3 : 2;
      f.rect(lx, start, lw, 1, 'leather');
      f.rect(lx, start + 1, lw, 1, 'metal');
      f.rect(lx, start + 2, lw, 3, 'gold');
      f.rect(lx, start + 5, lw, 1, 'metal');
      break;
    }
    case 'banner':
      f.vline(14, 4, 27, 'leather');
      f.vline(13, 5, 27, 'leather');
      if (tallHead) {
        f.rect(13, 1, 2, 4, 'linen');
        f.rect(13, 2, 2, 1, 'cloth');
      } else {
        f.rect(12, 1, 3, 3, 'linen');
        f.rect(13, 4, 2, 1, 'linen');
        f.rect(12, 2, 3, 1, 'cloth');
      }
      break;
    default:
      break;
  }
  gripHand(f, sh);
}

function drawFrontProp(f: Fig, sh: Shape, prop: PropKind): void {
  const T = sh.torsoTop;
  switch (prop) {
    case 'book': {
      // an open book: ink binding, two pale pages, dark spine and bottom cover
      const y = T + 1;
      f.rect(4, y, 8, 1, 'ink');
      f.rect(3, y + 1, 1, 4, 'ink');
      f.rect(12, y + 1, 1, 4, 'ink');
      f.rect(4, y + 5, 8, 1, 'ink');
      f.rect(4, y + 1, 3, 3, 'linen');
      f.rect(9, y + 1, 3, 3, 'linen');
      f.rect(7, y + 1, 2, 4, 'ink');
      f.rect(4, y + 4, 8, 1, 'leather');
      break;
    }
    case 'scroll': {
      // a rolled scroll: dark wooden rollers, pale sheet, cloth ribbon
      const y = T + 2;
      f.rect(3, y, 2, 5, 'leather');
      f.rect(11, y, 2, 5, 'leather');
      f.px(3, y + 1, 'linen');
      f.px(4, y + 2, 'linen');
      f.px(11, y + 2, 'linen');
      f.px(12, y + 3, 'linen');
      f.rect(5, y + 1, 6, 3, 'linen');
      f.rect(7, y + 1, 2, 4, 'cloth');
      break;
    }
    case 'spyglass': {
      // a brass-and-leather spyglass held diagonally across the chest:
      // wide gold objective with a dark lens at upper right, leather barrel, gold band and small eyepiece at lower left
      const y = T + 1;
      f.rect(8, y, 3, 1, 'gold');
      f.px(8, y + 1, 'gold');
      f.px(9, y + 1, 'ink');
      f.px(10, y + 1, 'gold');
      f.rect(8, y + 2, 3, 1, 'gold');
      f.rect(7, y + 3, 2, 1, 'leather');
      f.rect(6, y + 4, 2, 1, 'leather');
      f.rect(5, y + 5, 2, 1, 'gold');
      f.rect(4, y + 6, 2, 1, 'leather');
      f.rect(3, y + 7, 2, 1, 'gold');
      f.px(3, y + 8, 'gold');
      break;
    }
    case 'basket': {
      const y0 = T + 5;
      f.rect(sh.torsoL, y0, sh.torsoW, 4, 'leather');
      f.rect(sh.torsoL + 1, y0, sh.torsoW - 2, 1, 'linen');
      f.rect(sh.torsoL + 1, y0 + 2, sh.torsoW - 2, 1, 'linen');
      f.rect(7, Math.max(1, y0 - 3), 2, 1, 'leather');
      f.px(sh.torsoL + 1, y0 - 2, 'leather');
      f.px(sh.torsoR - 1, y0 - 2, 'leather');
      f.px(sh.torsoL + 1, y0 - 1, 'leather');
      f.px(sh.torsoR - 1, y0 - 1, 'leather');
      break;
    }
    case 'bucket': {
      const y0 = T + 4;
      f.rect(sh.torsoL + 1, y0, sh.torsoW - 2, 5, 'metal');
      f.px(sh.torsoL + 1, y0 - 1, 'leather');
      f.px(sh.torsoR - 1, y0 - 1, 'leather');
      f.rect(7, y0 - 2, 2, 1, 'leather');
      break;
    }
    case 'tray': {
      const y0 = T + 5;
      f.rect(sh.torsoL, y0, sh.torsoW, 1, 'leather');
      f.rect(sh.torsoL + 1, y0 - 2, 2, 2, 'linen');
      f.rect(sh.torsoR - 2, y0 - 2, 2, 2, 'linen');
      break;
    }
    case 'loaf': {
      const y0 = T + 5;
      f.rect(7, y0, 2, 1, 'leather');
      f.rect(6, y0 + 1, 4, 2, 'leather');
      f.rect(7, y0 + 3, 2, 1, 'leather');
      f.px(7, y0 + 1, 'linen');
      f.px(8, y0 + 2, 'linen');
      break;
    }
    case 'flask':
      f.rect(7, T + 4, 2, 4, 'linen');
      f.rect(7, T + 3, 2, 1, 'leather');
      f.px(7, T + 5, 'cloth');
      break;
    case 'herb':
      f.vline(7, T + 5, T + 9, 'leather');
      f.px(6, T + 5, 'leaf');
      f.px(8, T + 5, 'leaf');
      f.px(9, T + 6, 'leaf');
      f.px(6, T + 7, 'leaf');
      f.px(9, T + 8, 'leaf');
      break;
    case 'reeds':
      f.vline(sh.torsoL + 1, T + 3, T + 8, 'leaf');
      f.vline(sh.torsoL + 2, T + 1, T + 8, 'leaf');
      f.vline(sh.torsoL + 3, T + 3, T + 8, 'leaf');
      f.rect(sh.torsoL + 1, T + 5, 3, 1, 'leather');
      break;
    case 'bell': {
      const y0 = T + 2;
      f.rect(7, y0, 2, 1, 'leather');
      f.rect(7, y0 + 1, 2, 1, 'gold');
      f.rect(6, y0 + 2, 4, 2, 'gold');
      f.rect(Math.max(sh.torsoL, 5), y0 + 4, Math.min(sh.torsoW, 6), 1, 'gold');
      f.px(7, y0 + 5, 'leather');
      f.px(8, y0 + 5, 'leather');
      break;
    }
    case 'keys': {
      // a big ring with a dark hole, straight shaft and two teeth
      const y = T + 1;
      f.rect(7, y, 2, 1, 'gold');
      f.px(6, y + 1, 'gold');
      f.px(9, y + 1, 'gold');
      f.px(7, y + 1, 'ink');
      f.px(8, y + 1, 'ink');
      f.px(6, y + 2, 'gold');
      f.px(9, y + 2, 'gold');
      f.px(7, y + 2, 'ink');
      f.px(8, y + 2, 'ink');
      f.rect(7, y + 3, 2, 1, 'gold');
      f.rect(7, y + 4, 2, 5, 'gold');
      f.rect(9, y + 6, 2, 1, 'gold');
      f.rect(9, y + 8, 2, 1, 'gold');
      break;
    }
    case 'coins': {
      // a tied pouch: gold coin at the mouth, linen drawstring, bulging leather bag
      const y = T + 1;
      f.rect(7, y, 2, 1, 'gold');
      f.rect(6, y + 1, 4, 1, 'leather');
      f.rect(6, y + 2, 4, 1, 'linen');
      f.rect(5, y + 3, 6, 1, 'leather');
      f.rect(4, y + 4, 8, 2, 'leather');
      f.rect(5, y + 6, 6, 1, 'leather');
      f.rect(6, y + 7, 4, 1, 'leather');
      break;
    }
    case 'rope': {
      // a coiled rope: outer and inner loops with a dark hole, twist wraps and a loose tail
      const y = T + 1;
      f.rect(5, y, 6, 1, 'linen');
      f.rect(4, y + 1, 2, 6, 'linen');
      f.rect(10, y + 1, 2, 6, 'linen');
      f.rect(5, y + 7, 6, 1, 'linen');
      f.rect(7, y + 2, 2, 1, 'linen');
      f.px(6, y + 3, 'linen');
      f.px(9, y + 3, 'linen');
      f.px(6, y + 4, 'linen');
      f.px(9, y + 4, 'linen');
      f.rect(7, y + 5, 2, 1, 'linen');
      // twist wraps
      f.px(7, y, 'leather');
      f.px(4, y + 3, 'leather');
      f.px(5, y + 6, 'leather');
      f.px(11, y + 2, 'leather');
      f.px(10, y + 5, 'leather');
      // loose tail
      f.rect(10, y + 7, 2, 1, 'linen');
      f.rect(11, y + 8, 1, 2, 'linen');
      f.px(11, y + 10, 'leather');
      break;
    }
    case 'scales': {
      // a balance: beam, post, two chains and two hanging bowls
      const y = T + 1;
      f.rect(3, y, 10, 1, 'gold');
      f.rect(7, y, 2, 7, 'metal');
      f.px(3, y + 1, 'metal');
      f.px(3, y + 2, 'metal');
      f.px(3, y + 3, 'metal');
      f.px(12, y + 1, 'metal');
      f.px(12, y + 2, 'metal');
      f.px(12, y + 3, 'metal');
      f.rect(2, y + 4, 4, 2, 'gold');
      f.rect(3, y + 6, 2, 1, 'gold');
      f.rect(10, y + 4, 4, 2, 'gold');
      f.rect(11, y + 6, 2, 1, 'gold');
      break;
    }
    case 'shears': {
      // big open shears: two thick blades in a V, pivot, two ring handles
      const y = T + 1;
      f.px(3, y, 'metal');
      f.px(4, y, 'metal');
      f.px(4, y + 1, 'metal');
      f.px(5, y + 1, 'metal');
      f.px(5, y + 2, 'metal');
      f.px(6, y + 2, 'metal');
      f.px(6, y + 3, 'metal');
      f.px(7, y + 3, 'metal');
      f.px(11, y, 'metal');
      f.px(12, y, 'metal');
      f.px(10, y + 1, 'metal');
      f.px(11, y + 1, 'metal');
      f.px(9, y + 2, 'metal');
      f.px(10, y + 2, 'metal');
      f.px(8, y + 3, 'metal');
      f.px(9, y + 3, 'metal');
      f.px(5, y + 4, 'metal');
      f.px(6, y + 4, 'metal');
      f.px(9, y + 4, 'metal');
      f.px(10, y + 4, 'metal');
      f.rect(3, y + 5, 3, 1, 'metal');
      f.px(3, y + 6, 'metal');
      f.px(5, y + 6, 'metal');
      f.px(4, y + 6, 'ink');
      f.rect(3, y + 7, 3, 1, 'metal');
      f.rect(10, y + 5, 3, 1, 'metal');
      f.px(10, y + 6, 'metal');
      f.px(12, y + 6, 'metal');
      f.px(11, y + 6, 'ink');
      f.rect(10, y + 7, 3, 1, 'metal');
      break;
    }
    case 'sickle': {
      // a thick curved hook blade with a straight wooden handle
      const y = T + 1;
      f.rect(5, y, 4, 1, 'metal');
      f.rect(4, y + 1, 5, 1, 'metal');
      f.rect(9, y + 1, 2, 7, 'leather');
      f.rect(3, y + 2, 3, 1, 'metal');
      f.rect(3, y + 3, 2, 1, 'metal');
      f.rect(3, y + 4, 2, 1, 'metal');
      f.rect(4, y + 5, 2, 1, 'metal');
      break;
    }
    default:
      break;
  }
}

function drawProp(f: Fig, sh: Shape, sp: Spec): void {
  const prop = sp.prop;
  if (prop === 'none') return;
  if (SIDE_PROPS.has(prop)) {
    drawSideProp(f, sh, sp, prop);
    return;
  }
  drawFrontProp(f, sh, prop);
  // hands resting on a carried item
  f.px(sh.torsoL, sh.torsoTop + 5, 'skin');
  f.px(sh.torsoR, sh.torsoTop + 5, 'skin');
}

/* ------------------------------------------------------------------ colouring */

const FIXED: Record<string, string> = { ink: INK, eye: EYE };

function colourise(f: Fig, mats: Mats): Grid {
  const out = grid(PERSON_W, PERSON_H) as (string | null)[][];
  const visited = Array.from({ length: PERSON_H }, () => new Array<boolean>(PERSON_W).fill(false));
  for (let y = 0; y < PERSON_H; y++) {
    for (let x = 0; x < PERSON_W; x++) {
      const mat = f.m[y][x];
      if (!mat || visited[y][x]) continue;
      if (FIXED[mat]) {
        out[y][x] = FIXED[mat];
        visited[y][x] = true;
        continue;
      }
      const tone = mats[mat as keyof Mats];
      if (!tone) continue;
      const cells: Array<[number, number]> = [];
      const queue: Array<[number, number]> = [[x, y]];
      visited[y][x] = true;
      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      while (queue.length) {
        const [cx, cy] = queue.pop() as [number, number];
        cells.push([cx, cy]);
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as Array<[number, number]>) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= PERSON_W || ny < 0 || ny >= PERSON_H) continue;
          if (visited[ny][nx]) continue;
          if (f.m[ny][nx] !== mat) continue;
          visited[ny][nx] = true;
          queue.push([nx, ny]);
        }
      }
      const w = Math.max(1, maxX - minX);
      const h = Math.max(1, maxY - minY);
      for (const [cx, cy] of cells) {
        const tx = (cx - minX) / w;
        const ty = (cy - minY) / h;
        const t = 0.45 * tx + 0.55 * ty;
        let c: string;
        if (tone.hi) c = t < 0.3 ? tone.hi : t > 0.68 ? tone.lo : tone.mid;
        else c = t > 0.58 ? tone.lo : tone.mid;
        out[cy][cx] = c;
      }
    }
  }
  // one bold ink outline on the outside of the silhouette
  const ink: Array<[number, number]> = [];
  for (let y = 0; y < PERSON_H; y++) {
    for (let x = 0; x < PERSON_W; x++) {
      if (out[y][x]) continue;
      const n =
        (x > 0 && out[y][x - 1]) ||
        (x < PERSON_W - 1 && out[y][x + 1]) ||
        (y > 0 && out[y - 1][x]) ||
        (y < PERSON_H - 1 && out[y + 1][x]);
      if (n) ink.push([x, y]);
    }
  }
  for (const [x, y] of ink) out[y][x] = INK;
  return out;
}

function personCell(look: Look, sp: Spec, dir: PersonDir, frame: number): Grid {
  const f = new Fig();
  const sh = shapeOf(sp.build);
  drawLegs(f, sh, dir, frame);
  drawArms(f, sh, dir, frame, sp);
  drawTorso(f, sh, dir, sp);
  drawBag(f, sh, dir, sp);
  drawHead(f, sh, dir, sp);
  drawProp(f, sh, sp);
  const mats = buildMats(look, sp);
  return colourise(f, mats);
}

function specFor(look: Look): Spec {
  const key = look.key ?? `look:${look.label}`;
  const labelled = key.startsWith('look:') ? LOOK_SPECS[key.slice(5)] : undefined;
  const found = PEOPLE_SPECS[key] ?? labelled;
  if (found) return found;
  const seed = hashOf(key);
  const heads: Headgear[] = ['none', 'cap', 'kerchief', 'brim'];
  return {
    build: seed % 5 === 0 ? 'slim' : seed % 5 === 1 ? 'tall' : 'normal',
    garment: seed % 3 === 0 ? 'coat' : 'tunic',
    hair: seed % 4 === 0 ? 'bun' : seed % 4 === 1 ? 'long' : 'short',
    head: heads[seed % heads.length],
    prop: 'none',
    bag: seed % 4 === 0 ? 'satchel' : 'none',
  };
}

/** Three directions by three walk frames on a 48x96 sheet. */
export function personSheet(look: Look): Grid {
  const sp = specFor(look);
  const sheet = grid(PERSON_W * 3, PERSON_H * 3);
  const dirs: PersonDir[] = ['down', 'up', 'side'];
  for (let row = 0; row < dirs.length; row++) {
    for (let frame = 0; frame < 3; frame++) {
      const cell = personCell(look, sp, dirs[row], frame);
      for (let y = 0; y < PERSON_H; y++) {
        for (let x = 0; x < PERSON_W; x++) {
          const c = cell[y][x];
          if (c) sheet[row * PERSON_H + y][frame * PERSON_W + x] = c;
        }
      }
    }
  }
  return sheet;
}
