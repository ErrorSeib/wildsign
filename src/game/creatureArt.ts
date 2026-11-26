import type { Arch, Species } from './creatures';
import { SKIN_TONES, type Look } from './looks';
import { darken, ellipse, grid, lighten, mix, poly, put, rect, type Grid } from './pixel';
import type { TypeName } from './types';
import { TYPE_STYLE } from './types';

const INK = '#0a0c11';
const EYE_W = '#f7f6f0';

export const CREATURE_W = 64;
export const CREATURE_H = 64;

interface Pal {
  body: string;
  light: string;
  dark: string;
  belly: string;
  accent: string;
  accent2: string;
}

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function palette(type: TypeName, alt: TypeName | undefined, rnd: () => number): Pal {
  const main = TYPE_STYLE[type].main;
  const body = mix(main, '#1a1d24', 0.1);
  const second = alt ? TYPE_STYLE[alt].main : main;
  return {
    body,
    light: lighten(body, 0.3 + rnd() * 0.05),
    dark: darken(body, 0.3),
    belly: lighten(mix(body, second, 0.2), 0.62),
    accent: alt ? lighten(second, 0.1) : lighten(body, 0.45),
    accent2: darken(second, 0.12),
  };
}

/**
 * Cel finish: interior rim light at the top, rim shadow at the bottom, and a
 * hard one-pixel contour inside the silhouette so it reads on any ground.
 */
function finish(g: Grid): void {
  const h = g.length;
  const w = g[0].length;
  const src = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = src[y][x];
      if (!c) continue;
      const up = y > 0 ? src[y - 1][x] : '';
      const down = y < h - 1 ? src[y + 1][x] : '';
      if (!up) g[y][x] = lighten(c, 0.28);
      else if (!down) g[y][x] = darken(c, 0.3);
    }
  }
  const edge = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!edge[y][x]) continue;
      const open =
        !edge[y - 1]?.[x] || !edge[y + 1]?.[x] || !edge[y][x - 1] || !edge[y][x + 1];
      if (open) g[y][x] = INK;
    }
  }
}

function eye(g: Grid, x: number, y: number, w = 4, h = 5, iris?: string): void {
  rect(g, x, y, w, h, EYE_W);
  rect(g, x + w - 2, y + 1, 2, h - 2, INK);
  put(g, x + 1, y + 1, '#ffffff');
  if (iris) {
    put(g, x + 1, y + 2, iris);
    put(g, x + 1, y + 3, darken(iris, 0.22));
  }
  rect(g, x, y + h, w, 1, INK); // lower lid
}

function eyes(g: Grid, x1: number, x2: number, y: number, w = 4, h = 5, iris?: string): void {
  eye(g, x1, y, w, h, iris);
  eye(g, x2, y, w, h, iris);
}

function leg(g: Grid, p: Pal, x: number, y: number, w: number, h: number): void {
  rect(g, x, y, w, h, p.body);
  rect(g, x + w - 2, y, 2, h, p.dark);
  rect(g, x - 1, y + h, w + 2, 4, p.belly);
  rect(g, x - 1, y + h, w + 2, 1, lighten(p.belly, 0.2));
  rect(g, x - 1, y + h + 3, w + 2, 1, p.dark);
  // Two blunt toes read as feet at 4x without turning the leg into a paw.
  put(g, x, y + h + 2, darken(p.belly, 0.24));
  put(g, x + w - 1, y + h + 2, darken(p.belly, 0.24));
}

/**
 * Species markings sit on the body only, below the face. The palette still
 * carries the type; these marks carry the individual creature.
 */
function markings(g: Grid, p: Pal, arch: Arch, id: number): void {
  const [x0, y0, x1, y1] = {
    quad: [10, 30, 52, 56],
    biped: [18, 30, 46, 53],
    serpent: [14, 28, 52, 56],
    avian: [20, 29, 44, 48],
    blob: [16, 43, 48, 56],
    insect: [20, 33, 44, 55],
  }[arch];
  const isBody = (x: number, y: number) => g[y]?.[x] === p.body;
  const rnd = seeded(id * 2654435761 + 19);
  const style = id % 4;

  if (style === 0) {
    // Paired flank spots, with a lit pixel so they sit in the cel shading.
    for (let i = 0; i < 5; i++) {
      const x = x0 + 2 + Math.floor(rnd() * Math.max(1, x1 - x0 - 4));
      const y = y0 + 2 + Math.floor(rnd() * Math.max(1, y1 - y0 - 4));
      if (!isBody(x, y) || !isBody(x + 1, y) || !isBody(x, y + 1)) continue;
      rect(g, x, y, 2, 2, p.accent);
      put(g, x, y, lighten(p.accent, 0.3));
      if (isBody(x + 3, y + 1)) put(g, x + 3, y + 1, p.accent2);
    }
  } else if (style === 1) {
    // Rows of bands; the offset keeps them from reading as ribs.
    for (let y = y0 + 2; y <= y1; y += 5) {
      for (let x = x0 + 1; x <= x1; x++) {
        if (!isBody(x, y)) continue;
        put(g, x, y, p.accent2);
        if ((x + y) % 3 === 0) put(g, x, y + 1, p.accent);
      }
    }
  } else if (style === 2) {
    // A saddle patch and a spray of dapple on the opposite flank.
    const px = x0 + Math.floor((x1 - x0) * 0.35);
    const py = y0 + Math.floor((y1 - y0) * 0.35);
    for (let y = py; y < py + 4; y++) {
      for (let x = px; x < px + 5; x++) if (isBody(x, y)) put(g, x, y, p.accent2);
    }
    for (let i = 0; i < 7; i++) {
      const x = x0 + Math.floor(rnd() * (x1 - x0));
      const y = y0 + Math.floor(rnd() * (y1 - y0));
      if (isBody(x, y)) put(g, x, y, p.accent);
    }
  } else {
    // Chevrons down the centre: a quick, readable species signature.
    const cx = Math.round((x0 + x1) / 2);
    for (let y = y0 + 3; y < y1 - 2; y += 6) {
      for (let d = 0; d < 4; d++) {
        const left = cx - d;
        const right = cx + d;
        if (isBody(left, y + d)) put(g, left, y + d, p.accent);
        if (isBody(right, y + d)) put(g, right, y + d, p.accent);
      }
    }
  }

  // Belly plates are rare in the silhouettes; a few light dashes make them
  // look like part of the creature rather than a flat fill.
  for (let y = y0 + 4; y < y1; y += 6) {
    for (let x = x0 + 2; x < x1 - 2; x++) {
      if (g[y]?.[x] !== p.belly) continue;
      if ((x + y) % 9 === 0) put(g, x, y, mix(p.belly, p.accent2, 0.42));
    }
  }
}

function eyeIris(p: Pal): string {
  return mix(p.accent2, INK, 0.25);
}

interface Ctx {
  g: Grid;
  p: Pal;
  rnd: () => number;
  detail: number;
  type: TypeName;
  type2?: TypeName;
  bob: number;
  feature: number;
}

function ears(ctx: Ctx, cx: number, cy: number, long: boolean): void {
  const { g, p, bob } = ctx;
  const h = long ? 11 : 8;
  const w = long ? 5 : 6;
  for (const side of [-1, 1]) {
    const ex = side < 0 ? cx - 7 : cx + 2;
    poly(g, [[ex, cy + 2 + bob], [ex + side * 1 + (side < 0 ? 0 : w), cy - h + bob], [ex + w, cy + 2 + bob]], p.body);
    poly(
      g,
      [
        [ex + 2, cy + bob],
        [ex + (side < 0 ? 1 : w - 1), cy - h + 4 + bob],
        [ex + w - 2, cy + bob],
      ],
      p.accent,
    );
  }
}

function horn(ctx: Ctx, cx: number, cy: number): void {
  const { g, p, bob } = ctx;
  poly(g, [[cx - 2, cy + bob], [cx, cy - 8 + bob], [cx + 3, cy + bob]], p.accent);
  put(g, cx, cy - 5 + bob, lighten(p.accent, 0.3));
}

function quad(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 40;
  // far legs first
  leg(g, p, 22, cy + 6 + bob, 6, 11);
  leg(g, p, 38, cy + 6 + bob, 6, 11);
  // tail
  for (let i = 0; i < 10; i++) {
    const tx = 20 - i;
    const ty = cy - 2 - Math.round(Math.sin((i / 10) * 2) * 4) + bob;
    rect(g, tx, ty, 2, 3, i % 3 === 0 ? p.light : p.body);
  }
  rect(g, 10, cy - 7 + bob, 3, 4, p.accent);
  // body
  ellipse(g, 32, cy + bob, 16, 11, p.body);
  ellipse(g, 32, cy + 5 + bob, 11, 6, p.belly);
  // near legs
  leg(g, p, 26, cy + 7 + bob, 7, 12);
  leg(g, p, 42, cy + 7 + bob, 7, 12);
  // shoulder into neck
  ellipse(g, 42, cy - 3 + bob, 9, 8, p.body);
  poly(g, [[40, cy + 2 + bob], [46, cy - 8 + bob], [51, cy - 1 + bob]], p.body);
  // head
  ellipse(g, 47, cy - 12 + bob, 11, 9, p.body);
  ellipse(g, 49, cy - 8 + bob, 7, 5, p.belly);
  // muzzle
  rect(g, 54, cy - 11 + bob, 7, 6, p.body);
  rect(g, 54, cy - 6 + bob, 7, 1, p.dark);
  put(g, 60, cy - 10 + bob, INK);
  rect(g, 56, cy - 7 + bob, 3, 1, INK);
  eyes(g, 45, 52, cy - 17 + bob, 4, 5, eyeIris(p));
  // brow
  rect(g, 45, cy - 18 + bob, 4, 1, p.dark);
  rect(g, 52, cy - 18 + bob, 4, 1, p.dark);
  if (detail > 0 || feature === 0) ears(ctx, 47, cy - 20, false);
  if (feature === 1) {
    poly(g, [[13, cy - 9 + bob], [8, cy - 15 + bob], [10, cy - 6 + bob]], p.accent);
  }
  if (detail > 1) {
    for (let i = 0; i < 3; i++) {
      const bx = 27 + i * 6;
      poly(g, [[bx, cy - 5 + bob], [bx + 2, cy - 12 + bob], [bx + 5, cy - 5 + bob]], p.accent);
    }
  } else if (feature === 2) {
    for (let i = 0; i < 2; i++) {
      const bx = 28 + i * 9;
      poly(g, [[bx, cy - 4 + bob], [bx + 2, cy - 9 + bob], [bx + 5, cy - 4 + bob]], p.accent2);
    }
  }
}

function biped(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 38;
  leg(g, p, 24, cy + 10 + bob, 7, 12);
  leg(g, p, 34, cy + 10 + bob, 7, 12);
  // body
  ellipse(g, 32, cy + bob, 12, 13, p.body);
  ellipse(g, 32, cy + 4 + bob, 7, 7, p.belly);
  // arms
  for (const ax of [18, 41]) {
    rect(g, ax, cy - 6 + bob, 5, 13, p.body);
    rect(g, ax + 3, cy - 6 + bob, 2, 13, p.dark);
    rect(g, ax - 1, cy + 6 + bob, 7, 4, p.belly);
  }
  // head
  ellipse(g, 32, cy - 17 + bob, 13, 11, p.body);
  ellipse(g, 32, cy - 12 + bob, 8, 5, p.belly);
  rect(g, 29, cy - 12 + bob, 6, 4, p.body);
  rect(g, 29, cy - 9 + bob, 6, 1, INK);
  eyes(g, 24, 34, cy - 22 + bob, 4, 5, eyeIris(p));
  rect(g, 24, cy - 23 + bob, 4, 1, p.dark);
  rect(g, 34, cy - 23 + bob, 4, 1, p.dark);
  if (detail > 0 || feature === 0) ears(ctx, 32, cy - 26, ctx.type === 'Verdant');
  if (detail > 1 || (detail > 0 && feature === 1)) horn(ctx, 32, cy - 28);
  if (detail === 0 && feature === 2) {
    poly(g, [[32, cy - 29 + bob], [28, cy - 24 + bob], [36, cy - 24 + bob]], p.accent);
  }
  // chest spike
  if (detail > 0) poly(g, [[32, cy - 4 + bob], [29, cy + 3 + bob], [35, cy + 3 + bob]], p.accent);
  if (detail === 0 && feature === 1) {
    rect(g, 19, cy - 6 + bob, 3, 8, p.accent2);
    rect(g, 42, cy - 6 + bob, 3, 8, p.accent2);
  }
}

function serpent(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  // coil
  ellipse(g, 30, 52, 17, 8, p.dark);
  ellipse(g, 31, 49, 16, 7, p.body);
  ellipse(g, 21, 46, 10, 6, p.body);
  ellipse(g, 40, 47, 9, 5, p.body);
  // rising column
  for (let i = 0; i < 7; i++) {
    const x = 22 + Math.round(i * 1.5);
    const y = 44 - i * 5;
    ellipse(g, x, y + bob, 8 - Math.floor(i / 3), 6, i % 2 ? p.body : mix(p.body, p.dark, 0.3));
  }
  // head
  ellipse(g, 32, 10 + bob, 11, 9, p.body);
  ellipse(g, 33, 13 + bob, 8, 5, p.belly);
  rect(g, 37, 7 + bob, 8, 6, p.body);
  rect(g, 37, 12 + bob, 8, 1, INK);
  put(g, 44, 8 + bob, INK);
  // fangs
  put(g, 40, 13 + bob, EYE_W);
  put(g, 43, 13 + bob, EYE_W);
  eyes(g, 29, 37, 5 + bob, 4, 5, eyeIris(p));
  rect(g, 29, 4 + bob, 4, 1, p.dark);
  rect(g, 37, 4 + bob, 4, 1, p.dark);
  // belly scutes
  for (let i = 0; i < 7; i++) rect(g, 18 + i * 2, 47 - i * 5, 3, 1, p.belly);
  if (detail > 0 || feature === 0) {
    poly(g, [[32, 1 + bob], [28, 6 + bob], [36, 6 + bob]], p.accent);
    for (let i = 0; i < 3; i++) {
      const y = 40 - i * 8;
      poly(g, [[14 + i * 3, y], [6 + i * 3, y - 5], [13 + i * 3, y + 4]], p.accent2);
    }
  }
  if (detail > 1) horn(ctx, 31, 2);
  if (feature === 1) {
    for (let i = 0; i < 3; i++) put(g, 42 + i, 14 + i + bob, p.accent);
  }
}

function avian(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 34;
  // legs
  for (const lx of [26, 35]) {
    rect(g, lx, cy + 12 + bob, 3, 8, p.accent2);
    rect(g, lx - 2, cy + 19, 7, 2, p.accent2);
    put(g, lx - 3, cy + 21, INK);
  }
  // body
  ellipse(g, 32, cy + bob, 13, 12, p.body);
  ellipse(g, 32, cy + 4 + bob, 8, 6, p.belly);
  // wings: layered feathers
  for (const side of [-1, 1]) {
    const bx = side < 0 ? 20 : 44;
    poly(
      g,
      [
        [bx, cy - 7 + bob],
        [bx - side * 14, cy + bob],
        [bx - side * 9, cy + 11 + bob],
        [bx + side * 2, cy + 4 + bob],
      ],
      p.dark,
    );
    for (let i = 0; i < 3; i++) {
      const fx = bx - side * (4 + i * 4);
      poly(
        g,
        [
          [fx, cy + bob],
          [fx - side * 5, cy + 6 + i * 2 + bob],
          [fx - side * 1, cy + 8 + i * 2 + bob],
        ],
        i % 2 ? p.body : p.accent,
      );
    }
  }
  // head
  ellipse(g, 32, cy - 14 + bob, 10, 9, p.body);
  // beak
  poly(g, [[39, cy - 15 + bob], [48, cy - 13 + bob], [39, cy - 10 + bob]], p.accent);
  rect(g, 39, cy - 13 + bob, 7, 1, INK);
  eyes(g, 28, 36, cy - 18 + bob, 4, 5, eyeIris(p));
  rect(g, 28, cy - 19 + bob, 4, 1, p.dark);
  rect(g, 36, cy - 19 + bob, 4, 1, p.dark);
  // crest
  if (detail > 0 || feature === 0) {
    poly(g, [[32, cy - 22 + bob], [29, cy - 29 + bob], [35, cy - 25 + bob]], p.accent);
  }
  if (detail > 1 || (detail === 0 && feature === 1)) {
    poly(g, [[34, cy - 23 + bob], [40, cy - 30 + bob], [40, cy - 21 + bob]], p.accent2);
  }
  if (feature === 2) {
    for (let i = 0; i < 3; i++) put(g, 44 + i, cy - 3 + i + bob, p.accent);
  }
}

function blob(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 40;
  rect(g, 24, cy + 14, 6, 4, p.belly);
  rect(g, 35, cy + 14, 6, 4, p.belly);
  ellipse(g, 32, cy + bob, 18, 15, p.body);
  ellipse(g, 32, cy + 5 + bob, 13, 9, p.belly);
  eyes(g, 23, 36, cy - 5 + bob, 4, 5, eyeIris(p));
  // mouth
  rect(g, 28, cy + 3 + bob, 1, 1, INK);
  rect(g, 29, cy + 4 + bob, 5, 1, INK);
  rect(g, 34, cy + 3 + bob, 1, 1, INK);
  // cheeks
  put(g, 20, cy + 3 + bob, p.accent);
  put(g, 44, cy + 3 + bob, p.accent);
  if (detail > 0 || feature === 0) {
    rect(g, 31, cy - 19 + bob, 2, 6, p.accent2);
    ellipse(g, 26, cy - 21 + bob, 5, 3, p.accent);
    ellipse(g, 38, cy - 21 + bob, 5, 3, p.accent);
  }
  if (feature === 1) {
    rect(g, 18, cy - 2 + bob, 2, 9, p.accent);
    rect(g, 44, cy - 2 + bob, 2, 9, p.accent);
  }
  if (detail > 1) {
    for (let i = 0; i < 4; i++) {
      const x = 19 + i * 8;
      const y = cy - 11 + (i % 2) * 4 + bob;
      rect(g, x, y, 3, 2, p.accent);
      put(g, x, y, lighten(p.accent, 0.35));
    }
  }
}

function insect(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 42;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side < 0 ? 20 - i : 40 + i;
      const y = cy - 4 + i * 4 + bob;
      rect(g, x, y, 5, 2, p.accent2);
      put(g, x + (side < 0 ? -1 : 5), y + 2, INK);
    }
  }
  // abdomen
  ellipse(g, 32, cy + 1 + bob, 13, 12, p.body);
  for (let i = 0; i < 3; i++) {
    ellipse(g, 32, cy + 6 - i * 5 + bob, 11 - i * 2, 2, p.dark);
  }
  // thorax
  ellipse(g, 32, cy - 10 + bob, 9, 6, p.body);
  // head
  ellipse(g, 32, cy - 18 + bob, 9, 8, p.body);
  // mandibles
  poly(g, [[28, cy - 12 + bob], [31, cy - 8 + bob], [33, cy - 12 + bob]], p.accent2);
  eyes(g, 25, 34, cy - 21 + bob, 5, 6, eyeIris(p));
  if (detail > 0 || feature < 2) {
    rect(g, 27, cy - 27 + bob, 1, 4 + feature, p.accent2);
    rect(g, 36, cy - 27 + bob, 1, 4 + feature, p.accent2);
    put(g, 26, cy - 28 + bob, p.accent);
    put(g, 37, cy - 28 + bob, p.accent);
  }
  if (detail > 1) {
    poly(g, [[22, cy - 8 + bob], [7, cy - 16 + bob], [18, cy - 1 + bob]], p.accent);
    poly(g, [[42, cy - 8 + bob], [57, cy - 16 + bob], [46, cy - 1 + bob]], p.accent);
  }
}

const DRAW: Record<Arch, (ctx: Ctx) => void> = { quad, biped, serpent, avian, blob, insect };

function scaleAbout(g: Grid, s: number): Grid {
  if (Math.abs(s - 1) < 0.01) return g;
  const h = g.length;
  const w = g[0].length;
  const out = grid(w, h);
  const ax = 32;
  const ay = 62;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.round(ax + (x - ax) / s);
      const sy = Math.round(ay + (y - ay) / s);
      if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
      out[y][x] = g[sy][sx];
    }
  }
  return out;
}

/** A 64x64 GBA-style creature. `frame` 1 is the breathing frame. */
export function creatureGrid(species: Species, frame = 0): Grid {
  const rnd = seeded(species.id * 2654435761);
  const type = species.types[0] as TypeName;
  const type2 = species.types[1] as TypeName | undefined;
  const p = palette(type, type2, rnd);
  const detail = Math.min(2, Math.max(0, species.stage));
  const scale = [0.86, 0.96, 1.05][detail] ?? 1;

  const g = grid(CREATURE_W, CREATURE_H);
  DRAW[species.arch]({ g, p, rnd, detail, type, type2, bob: frame, feature: species.id % 3 });
  markings(g, p, species.arch, species.id);

  if (species.legendary) {
    for (const [x, y] of [
      [30, 4],
      [36, 2],
      [33, 6],
    ]) {
      put(g, x, y, '#f2e7c0');
      put(g, x, y + 1, '#c9a84c');
    }
  }

  finish(g);
  return scaleAbout(g, scale);
}

/* ------------------------------------------------------------------ people */

export const PERSON_W = 16;
export const PERSON_H = 32;

export type PersonDir = 'down' | 'up' | 'side';

/** Three directions by three walk frames on a 48x96 sheet. */
export function personSheet(look: Look): Grid {
  const sheet = grid(PERSON_W * 3, PERSON_H * 3);
  const dirs: PersonDir[] = ['down', 'up', 'side'];
  dirs.forEach((dir, row) => {
    for (let frame = 0; frame < 3; frame++) {
      const cell = personCell(look, dir, frame);
      for (let y = 0; y < PERSON_H; y++) {
        for (let x = 0; x < PERSON_W; x++) {
          const c = cell[y][x];
          if (c) sheet[row * PERSON_H + y][frame * PERSON_W + x] = c;
        }
      }
    }
  });
  return sheet;
}


const PANTS_TONES = ['#39445c', '#4a3d32', '#2f3d3b', '#4b3e54'];

function personHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function personCell(look: Look, dir: PersonDir, frame: number): Grid {
  const g = grid(PERSON_W, PERSON_H);
  const hash = personHash(`${look.label}:${look.shirt}:${look.hair}:${look.hat ?? ''}`);
  const style = hash % 4;
  const hairStyle = (hash >>> 3) % 3;
  const shirt = look.shirt;
  const shirtDark = darken(shirt, 0.3);
  const shirtLight = lighten(shirt, 0.14);
  const skin = look.skin ?? SKIN_TONES[hash % SKIN_TONES.length];
  const skinDark = darken(skin, 0.18);
  const skinLight = lighten(skin, 0.2);
  const hair = look.hair;
  const hairDark = darken(hair, 0.32);
  const hairLight = lighten(hair, 0.18);
  const hat = look.hat;
  const pants = PANTS_TONES[(hash >>> 5) % PANTS_TONES.length];
  const pantsDark = darken(pants, 0.3);
  const boot = darken(pants, 0.55);
  const cloth = style === 1 ? '#e8dfcb' : lighten(shirt, 0.38);

  const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0;

  // legs
  if (frame === 0) {
    rect(g, 5, 25, 3, 5, pants);
    rect(g, 9, 25, 3, 5, pants);
    rect(g, 4, 29, 4, 2, boot);
    rect(g, 9, 29, 4, 2, boot);
  } else if (frame === 1) {
    rect(g, 4, 24, 3, 6, pants);
    rect(g, 4, 29, 4, 2, boot);
    rect(g, 10, 26, 3, 4, pantsDark);
    rect(g, 10, 29, 3, 2, boot);
  } else {
    rect(g, 6, 24, 3, 6, pantsDark);
    rect(g, 6, 29, 4, 2, boot);
    rect(g, 10, 25, 3, 5, pants);
    rect(g, 10, 29, 3, 2, boot);
  }

  // torso: a shirt with a collar, seam, belt and a readable front edge.
  rect(g, 4, 15, 9, 10, shirt);
  rect(g, 4, 15, 2, 10, shirtDark);
  rect(g, 11, 15, 2, 10, shirtDark);
  rect(g, 6, 16, 5, 7, shirtLight);
  rect(g, 5, 15, 6, 1, shirtLight);
  rect(g, 4, 23, 9, 1, pantsDark);
  put(g, 8, 23, '#d9b23a');
  for (const y of [17, 19, 21]) put(g, 8, y, lighten(shirt, 0.32));

  // A few silhouettes carry a trade: apron, scarf, long coat or satchel.
  if (style === 1) {
    rect(g, 6, 17, 4, 7, cloth);
    put(g, 6, 16, cloth);
    put(g, 9, 16, cloth);
    rect(g, 7, 21, 2, 2, darken(cloth, 0.16));
    put(g, 4, 19, cloth);
    put(g, 12, 19, cloth);
  } else if (style === 2) {
    rect(g, 4, 14, 9, 2, lighten(hat ?? shirt, 0.32));
    rect(g, 10, 16, 2, 4, darken(hat ?? shirt, 0.16));
    put(g, 9, 17, lighten(shirt, 0.45));
  } else if (style === 3) {
    rect(g, 4, 18, 2, 5, shirtDark);
    rect(g, 11, 18, 2, 5, shirtDark);
    for (let i = 0; i < 4; i++) put(g, 5 + i, 16 + i, '#6b4a2a');
    rect(g, 11, 21, 4, 4, '#6b4a2a');
    rect(g, 11, 21, 4, 1, '#b28a5a');
    put(g, 13, 22, '#d9b23a');
  } else {
    put(g, 4, 17, shirtLight);
    put(g, 12, 17, shirtLight);
  }

  // arms
  if (dir === 'side') {
    rect(g, 6, 16, 3, 8, shirtDark);
    rect(g, 6, 23, 3, 2, skin);
    put(g, 7, 23, skinLight);
  } else {
    const la = 15 + swing;
    const ra = 15 - swing;
    rect(g, 2, la, 2, 8, shirt);
    rect(g, 12, ra, 2, 8, shirt);
    rect(g, 2, la + 8, 2, 2, skin);
    rect(g, 12, ra + 8, 2, 2, skin);
    put(g, 2, la + 8, skinLight);
    put(g, 13, ra + 8, skinLight);
    rect(g, 2, la + 6, 2, 1, shirtDark);
    rect(g, 12, ra + 6, 2, 1, shirtDark);
  }

  // head: skin, a shaped hairline and a little face, not just a colour block.
  rect(g, 4, 6, 9, 10, skin);
  rect(g, 4, 6, 9, 2, hair);
  rect(g, 4, 8, 1, 6, hairDark);
  if (dir === 'down') {
    rect(g, 3, 6, 3, 7 + (hairStyle === 1 ? 3 : 0), hair);
    rect(g, 11, 6, 2, 7 + (hairStyle === 1 ? 3 : 0), hair);
    rect(g, 5, 6, 4, 2, hair);
    if (hairStyle === 0) {
      rect(g, 5, 8, 2, 1, hairLight);
      rect(g, 10, 8, 2, 1, hairDark);
    } else if (hairStyle === 1) {
      rect(g, 5, 8, 5, 1, hair);
      put(g, 12, 5, hairLight);
    } else {
      rect(g, 9, 5, 3, 2, hairDark);
      rect(g, 5, 8, 3, 1, hair);
      put(g, 12, 9, hairLight);
    }
    rect(g, 5, 10, 2, 1, hairDark);
    rect(g, 10, 10, 2, 1, hairDark);
    rect(g, 5, 11, 2, 2, INK);
    rect(g, 10, 11, 2, 2, INK);
    put(g, 6, 12, '#ffffff');
    put(g, 11, 12, '#ffffff');
    put(g, 5, 13, skinLight);
    rect(g, 7, 13, 2, 1, skinDark);
    put(g, 9, 13, skinDark);
    put(g, 8, 12, skinDark);
    if (style === 2) {
      rect(g, 4, 10, 4, 1, '#2a2d33');
      rect(g, 9, 10, 4, 1, '#2a2d33');
      put(g, 8, 10, '#2a2d33');
    }
    if (style === 3 && hairStyle === 2) rect(g, 5, 14, 6, 1, hairDark);
  } else if (dir === 'up') {
    rect(g, 4, 6, 9, 8, hair);
    rect(g, 5, 13, 7, 2, hairDark);
    rect(g, 5, 6, 2, 4, hairLight);
    rect(g, 10, 8, 2, 3, hairDark);
    if (hairStyle === 1) rect(g, 4, 12, 8, 3, hair);
    if (hairStyle === 2) rect(g, 11, 10, 3, 4, hairDark);
    put(g, 4, 15, skinDark);
    put(g, 12, 15, skinDark);
  } else {
    rect(g, 3, 6, 6, 8, hair);
    rect(g, 9, 6, 3, 6, hair);
    rect(g, 3, 9, 1, 6, hairDark);
    rect(g, 9, 11, 2, 2, INK);
    put(g, 9, 12, '#ffffff');
    rect(g, 6, 13, 4, 1, skinDark);
    put(g, 4, 11, skin);
    put(g, 4, 12, skinDark);
    if (style === 2) rect(g, 8, 10, 4, 1, '#2a2d33');
    if (hairStyle === 2) rect(g, 2, 10, 2, 4, hairDark);
  }

  if (hat) {
    const hatStyle = (hash >>> 7) % 3;
    if (hatStyle === 0) {
      rect(g, 3, 3, 10, 4, hat);
      rect(g, 3, 3, 10, 1, lighten(hat, 0.22));
      rect(g, 3, 6, 10, 1, darken(hat, 0.35));
      if (dir !== 'up') rect(g, 2, 7, 12, 1, darken(hat, 0.25));
    } else if (hatStyle === 1) {
      rect(g, 4, 2, 8, 4, hat);
      rect(g, 4, 2, 8, 1, lighten(hat, 0.24));
      rect(g, 2, 6, 12, 2, hat);
      rect(g, 2, 7, 12, 1, darken(hat, 0.3));
      rect(g, 4, 5, 8, 1, darken(hat, 0.18));
    } else {
      rect(g, 4, 2, 8, 5, darken(hat, 0.12));
      rect(g, 5, 2, 6, 1, lighten(hat, 0.22));
      rect(g, 3, 6, 10, 2, hat);
      put(g, 4, 8, darken(hat, 0.3));
      put(g, 11, 8, darken(hat, 0.3));
    }
  }

  finish(g);
  return g;
}
