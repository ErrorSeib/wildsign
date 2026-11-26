import type { Arch, Species } from './creatures';
import type { Look } from './looks';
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

function eye(g: Grid, x: number, y: number, w = 4, h = 5): void {
  rect(g, x, y, w, h, EYE_W);
  rect(g, x + w - 2, y + 1, 2, h - 2, INK);
  put(g, x + 1, y + 1, '#ffffff');
  rect(g, x, y + h, w, 1, INK); // lower lid
}

function eyes(g: Grid, x1: number, x2: number, y: number, w = 4, h = 5): void {
  eye(g, x1, y, w, h);
  eye(g, x2, y, w, h);
}

function leg(g: Grid, p: Pal, x: number, y: number, w: number, h: number): void {
  rect(g, x, y, w, h, p.body);
  rect(g, x + w - 2, y, 2, h, p.dark);
  rect(g, x - 1, y + h, w + 2, 4, p.belly);
  rect(g, x - 1, y + h, w + 2, 1, lighten(p.belly, 0.2));
  rect(g, x - 1, y + h + 3, w + 2, 1, p.dark);
}

interface Ctx {
  g: Grid;
  p: Pal;
  rnd: () => number;
  detail: number;
  type: TypeName;
  type2?: TypeName;
  bob: number;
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
  const { g, p, bob, detail } = ctx;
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
  eyes(g, 45, 52, cy - 17 + bob);
  // brow
  rect(g, 45, cy - 18 + bob, 4, 1, p.dark);
  rect(g, 52, cy - 18 + bob, 4, 1, p.dark);
  if (detail > 0) ears(ctx, 47, cy - 20, false);
  if (detail > 1) {
    for (let i = 0; i < 3; i++) {
      const bx = 27 + i * 6;
      poly(g, [[bx, cy - 5 + bob], [bx + 2, cy - 12 + bob], [bx + 5, cy - 5 + bob]], p.accent);
    }
  }
}

function biped(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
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
  eyes(g, 24, 34, cy - 22 + bob);
  rect(g, 24, cy - 23 + bob, 4, 1, p.dark);
  rect(g, 34, cy - 23 + bob, 4, 1, p.dark);
  if (detail > 0) ears(ctx, 32, cy - 26, ctx.type === 'Verdant');
  if (detail > 1) horn(ctx, 32, cy - 28);
  // chest spike
  if (detail > 0) poly(g, [[32, cy - 4 + bob], [29, cy + 3 + bob], [35, cy + 3 + bob]], p.accent);
}

function serpent(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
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
  eyes(g, 29, 37, 5 + bob);
  rect(g, 29, 4 + bob, 4, 1, p.dark);
  rect(g, 37, 4 + bob, 4, 1, p.dark);
  // belly scutes
  for (let i = 0; i < 7; i++) rect(g, 18 + i * 2, 47 - i * 5, 3, 1, p.belly);
  if (detail > 0) {
    poly(g, [[32, 1 + bob], [28, 6 + bob], [36, 6 + bob]], p.accent);
    for (let i = 0; i < 3; i++) {
      const y = 40 - i * 8;
      poly(g, [[14 + i * 3, y], [6 + i * 3, y - 5], [13 + i * 3, y + 4]], p.accent2);
    }
  }
  if (detail > 1) horn(ctx, 31, 2);
}

function avian(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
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
  eyes(g, 28, 36, cy - 18 + bob);
  rect(g, 28, cy - 19 + bob, 4, 1, p.dark);
  rect(g, 36, cy - 19 + bob, 4, 1, p.dark);
  // crest
  if (detail > 0) {
    poly(g, [[32, cy - 22 + bob], [29, cy - 29 + bob], [35, cy - 25 + bob]], p.accent);
  }
  if (detail > 1) {
    poly(g, [[34, cy - 23 + bob], [40, cy - 30 + bob], [40, cy - 21 + bob]], p.accent2);
  }
}

function blob(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  const cy = 40;
  rect(g, 24, cy + 14, 6, 4, p.belly);
  rect(g, 35, cy + 14, 6, 4, p.belly);
  ellipse(g, 32, cy + bob, 18, 15, p.body);
  ellipse(g, 32, cy + 5 + bob, 13, 9, p.belly);
  eyes(g, 23, 36, cy - 5 + bob);
  // mouth
  rect(g, 28, cy + 3 + bob, 1, 1, INK);
  rect(g, 29, cy + 4 + bob, 5, 1, INK);
  rect(g, 34, cy + 3 + bob, 1, 1, INK);
  // cheeks
  put(g, 20, cy + 3 + bob, p.accent);
  put(g, 44, cy + 3 + bob, p.accent);
  if (detail > 0) {
    rect(g, 31, cy - 19 + bob, 2, 6, p.accent2);
    ellipse(g, 26, cy - 21 + bob, 5, 3, p.accent);
    ellipse(g, 38, cy - 21 + bob, 5, 3, p.accent);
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
  const { g, p, bob, detail } = ctx;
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
  eyes(g, 25, 34, cy - 21 + bob, 5, 6);
  if (detail > 0) {
    rect(g, 27, cy - 27 + bob, 1, 4, p.accent2);
    rect(g, 36, cy - 27 + bob, 1, 4, p.accent2);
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
  DRAW[species.arch]({ g, p, rnd, detail, type, type2, bob: frame });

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

function personCell(look: Look, dir: PersonDir, frame: number): Grid {
  const g = grid(PERSON_W, PERSON_H);
  const shirt = look.shirt;
  const shirtDark = darken(shirt, 0.3);
  const shirtLight = lighten(shirt, 0.14);
  const skin = '#e9bb92';
  const skinDark = '#c9926a';
  const hair = look.hair;
  const hairDark = darken(hair, 0.32);
  const hat = look.hat;
  const pants = '#39445c';
  const pantsDark = '#28303f';
  const boot = '#1b212c';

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

  // torso
  rect(g, 4, 15, 9, 10, shirt);
  rect(g, 4, 15, 2, 10, shirtDark);
  rect(g, 11, 15, 2, 10, shirtDark);
  rect(g, 6, 16, 5, 7, shirtLight);

  // arms
  if (dir === 'side') {
    rect(g, 6, 16, 3, 8, shirtDark);
    rect(g, 6, 23, 3, 2, skin);
  } else {
    const la = 15 + swing;
    const ra = 15 - swing;
    rect(g, 2, la, 2, 8, shirt);
    rect(g, 12, ra, 2, 8, shirt);
    rect(g, 2, la + 8, 2, 2, skin);
    rect(g, 12, ra + 8, 2, 2, skin);
  }

  // head
  rect(g, 4, 6, 9, 10, skin);
  rect(g, 4, 6, 9, 2, hair);
  if (dir === 'down') {
    rect(g, 3, 6, 3, 7, hair);
    rect(g, 11, 6, 2, 7, hair);
    rect(g, 5, 15, 7, 1, skinDark);
    rect(g, 5, 11, 2, 2, INK);
    rect(g, 10, 11, 2, 2, INK);
    put(g, 6, 12, '#ffffff');
    put(g, 11, 12, '#ffffff');
    rect(g, 7, 13, 3, 1, skinDark);
  } else if (dir === 'up') {
    rect(g, 4, 6, 9, 8, hair);
    rect(g, 5, 13, 7, 2, hairDark);
    put(g, 4, 15, skinDark);
    put(g, 12, 15, skinDark);
  } else {
    rect(g, 3, 6, 6, 8, hair);
    rect(g, 9, 6, 3, 6, hair);
    rect(g, 9, 11, 2, 2, INK);
    put(g, 9, 12, '#ffffff');
    rect(g, 6, 13, 4, 1, skinDark);
  }

  if (hat) {
    rect(g, 3, 3, 10, 4, hat);
    rect(g, 3, 3, 10, 1, lighten(hat, 0.22));
    rect(g, 3, 6, 10, 1, darken(hat, 0.35));
    if (dir !== 'up') rect(g, 2, 7, 12, 1, darken(hat, 0.25));
  }

  finish(g);
  return g;
}
