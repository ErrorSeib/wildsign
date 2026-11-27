import { darken, lighten, mix } from '../game/pixel';
import { tileAt } from '../game/zones';
import type { Zone, ZonePalette } from '../game/zones';

const TILE = 64;

/**
 * The overworld camera is a fixed three-quarter view from the south-east:
 * south and east faces are visible, the sun sits high in the north-west, and
 * height is drawn as stepped terraces. The tile grid itself stays rectangular,
 * so movement, collision and the camera remain unchanged.
 */
const TERRACE = 11;
const MAX_TERRACE = 3;
/** Horizontal parallax from the south-east camera: one pixel up shears left. */
const KX = 0.34;
const TALL_TOP = TILE + 32;
const TALL_PAD = 32;
const TALL_HEIGHT = TALL_TOP + TILE;

type Ctx2 = CanvasRenderingContext2D;

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x9e3779b9) >>> 0;
    let t = a ^ (a >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    return (t >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}

function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Continuous value noise, used only for cosmetic ground relief. */
function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const tx = smooth(x - xi);
  const ty = smooth(y - yi);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}

function tri(ctx: Ctx2, a: [number, number], b: [number, number], c: [number, number], fill: string): void {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function quad(
  ctx: Ctx2,
  a: [number, number],
  b: [number, number],
  c: [number, number],
  d: [number, number],
  fill: string,
): void {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.lineTo(d[0], d[1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function topColor(ch: string, pal: ZonePalette, rnd: () => number, level: number): string {
  const base =
    ch === 'w'
      ? pal.water
      : ch === 'g' || ch === 'T'
        ? pal.grass
        : ch === '.'
          ? pal.path
          : ch === '~'
            ? '#9a7448'
            : pal.ground;
  const varied = rnd() > 0.58 ? lighten(base, 0.035) : rnd() < 0.25 ? darken(base, 0.025) : base;
  // High terraces catch more light; low ground settles into the valley shade.
  return level >= 2 ? lighten(varied, 0.018 * (level - 1)) : varied;
}

function heightOf(ch: string): number {
  if (ch === 'w') return 0;
  if (ch === 'H' || ch === 'D') return 86;
  if (ch === 'v') return 0;
  if (ch === 's') return 10;
  if (ch === 'b') return 12;
  if (ch === 'k') return 18;
  if (ch === 'c') return 4;
  return 0;
}

/** One shared pitched-roof tone for every building in a palette. */
function roofTone(pal: ZonePalette): string {
  return mix(darken(pal.wall, 0.36), '#2c3d49', 0.55);
}

/**
 * A visual elevation field. It never feeds collision or movement: it only
 * decides how far a tile's top face is lifted and how tall its cliff is.
 *
 * Paths, bridges and water are cut down to zero. Open ground rolls through
 * three broad terraces, and solid scenery sits on a raised bank. The field is
 * smoothed and then limited to one step between neighbours, so the result
 * reads as a walkable landscape rather than a staircase of random blocks.
 */
const levelCache = new Map<string, Int8Array>();

function levelField(zone: Zone): Int8Array {
  const hit = levelCache.get(zone.id);
  if (hit) return hit;

  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const n = rows * cols;
  const field = new Int8Array(n);
  if (!zone.world) {
    levelCache.set(zone.id, field);
    return field;
  }

  const seed = hashString(zone.id);
  let src = new Float32Array(n);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = zone.tiles[y][x];
      if (ch === ' ' || ch === 'w' || ch === '.' || ch === '~' || ch === 's' || ch === 'v') continue;
      const gx = zone.world.x + x;
      const gy = zone.world.y + y;
      const broad = valueNoise(gx * 0.14, gy * 0.14, seed);
      const detail = valueNoise(gx * 0.34, gy * 0.34, seed + 97);
      src[y * cols + x] = broad * 0.68 + detail * 0.32;
    }
  }

  // Two softening passes remove single-tile pimples while keeping the broad
  // riverbank shapes that make the valley read as a place.
  for (let pass = 0; pass < 2; pass++) {
    const dst = new Float32Array(n);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let sum = 0;
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
            const ch = zone.tiles[ny][nx];
            if (ch === ' ' || ch === 'w' || ch === '.' || ch === '~' || ch === 's' || ch === 'v') continue;
            sum += src[ny * cols + nx];
            count++;
          }
        }
        dst[y * cols + x] = count ? sum / count : src[y * cols + x];
      }
    }
    src = dst;
  }

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const value = src[i];
      field[i] = value > 0.585 ? 3 : value > 0.535 ? 2 : value > 0.48 ? 1 : 0;
    }
  }

  // Buildings and interiors stay on the street grade. Only the open ground and
  // the tree/rock banks are terraced, so a house never floats on a one-tile
  // pedestal beside its own door.
  const forceFlat = (ch: string) =>
    ch === ' ' ||
    ch === 'w' ||
    ch === '.' ||
    ch === '~' ||
    ch === 's' ||
    ch === 'v' ||
    ch === 'H' ||
    ch === 'D' ||
    ch === 'b' ||
    ch === 'k';
  const tallScenery = (ch: string) => ch === 'T' || ch === 'c';

  // Limit every step to one terrace, then give solid scenery its bank back.
  for (let pass = 0; pass < 4; pass++) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (forceFlat(zone.tiles[y][x])) {
          field[i] = 0;
          continue;
        }
        let lowest = MAX_TERRACE;
        if (x > 0) lowest = Math.min(lowest, field[i - 1]);
        if (x + 1 < cols) lowest = Math.min(lowest, field[i + 1]);
        if (y > 0) lowest = Math.min(lowest, field[i - cols]);
        if (y + 1 < rows) lowest = Math.min(lowest, field[i + cols]);
        if (field[i] > lowest + 1) field[i] = lowest + 1;
      }
    }
  }

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = zone.tiles[y][x];
      const i = y * cols + x;
      if (forceFlat(ch)) field[i] = 0;
      else if (tallScenery(ch) && field[i] < 2) field[i] = 2;
    }
  }

  levelCache.set(zone.id, field);
  return field;
}

/** Cosmetic height in pixels of a tile's top face above the flat board. */
export function terrainHeight(zone: Zone, x: number, y: number): number {
  if (!zone.world) return 0;
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  if (x < 0 || x >= cols || y < 0 || y >= rows) return 0;
  return levelField(zone)[y * cols + x] * TERRACE;
}

function drawGround(ctx: Ctx2, X: number, Y: number, h: number, color: string, rnd: () => number): void {
  const x0 = X - h * KX;
  const y = Y - h;
  const a: [number, number] = [x0, y];
  const b: [number, number] = [x0 + TILE, y];
  const c: [number, number] = [x0 + TILE, y + TILE];
  const d: [number, number] = [x0, y + TILE];
  // A broad, quiet surface. The old strong two-triangle split made every tile
  // a visible square; relief and cliff shadows now do the depth work instead.
  quad(ctx, a, b, c, d, color);
  if (rnd() > 0.58) {
    tri(ctx, a, b, c, mix(color, '#ffffff', 0.022));
    tri(ctx, a, c, d, mix(color, '#05090b', 0.028));
  } else {
    tri(ctx, a, b, d, mix(color, '#ffffff', 0.014));
    tri(ctx, b, c, d, mix(color, '#05090b', 0.022));
  }
}

/**
 * The two visible faces of a terrace. South and east faces are always lit the
 * same way, so every cliff in the valley shares one camera angle. The grass
 * lip at the top keeps the step from looking like a floating tile.
 */
function drawCliff(
  ctx: Ctx2,
  X: number,
  Y: number,
  h: number,
  hSouth: number,
  hEast: number,
  pal: ZonePalette,
  ch: string,
): void {
  if (h <= 0) return;
  const top = Y - h;
  const topX = X - h * KX;
  const lipColor = mix(ch === 'g' || ch === 'T' ? pal.grass : pal.ground, '#20261a', 0.2);
  const soil = mix(pal.groundAlt, '#2a2119', 0.48);
  const southBottom = Y + TILE - hSouth;
  const southX = X - hSouth * KX;

  if (hSouth < h) {
    const from = top + TILE;
    const lip = Math.min(7, southBottom - from);
    // The south face leans with the camera, so its bottom edge is also the
    // lower terrace's projected top edge. Two large rock facets keep it from
    // reading as a flat brown strip.
    quad(ctx, [topX, from], [topX + TILE, from], [southX + TILE, southBottom], [southX, southBottom], soil);
    tri(ctx, [topX, from], [topX + TILE * 0.52, from], [southX + TILE * 0.52, southBottom], mix(soil, '#ffffff', 0.045));
    tri(ctx, [topX + TILE * 0.52, from], [topX + TILE, from], [southX + TILE, southBottom], darken(soil, 0.1));
    quad(
      ctx,
      [topX, from],
      [topX + TILE, from],
      [southX + TILE, from + lip],
      [southX, from + lip],
      darken(lipColor, 0.08),
    );
    // Two low strata lines sell the drop without turning it into striping.
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = '#100d0b';
    ctx.lineWidth = 1;
    for (let sy = from + 13; sy < southBottom - 2; sy += 12) {
      const t = (sy - from) / Math.max(1, southBottom - from);
      ctx.beginPath();
      ctx.moveTo(topX + 2 + (southX - topX) * t, sy);
      ctx.lineTo(topX + TILE - 2 + (southX - topX) * t, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (hEast < h) {
    const eastX = X + TILE - hEast * KX;
    const from = top + TILE;
    const bottom = Y + TILE - hEast;
    // This is the face the south-east camera sees: the height difference
    // opens a narrow strip of rock on the tile's east edge.
    quad(
      ctx,
      [topX + TILE, top],
      [topX + TILE, from],
      [eastX, bottom],
      [eastX, Y - hEast],
      darken(soil, 0.22),
    );
    tri(
      ctx,
      [topX + TILE, top],
      [topX + TILE, from],
      [eastX, bottom],
      darken(soil, 0.34),
    );
    quad(
      ctx,
      [topX + TILE - 3, top],
      [topX + TILE, top],
      [eastX, Y - hEast],
      [eastX - 3, Y - hEast],
      darken(lipColor, 0.2),
    );
  }
}

/** A high terrace drops a soft contact shadow onto the lower tile it faces. */
function drawTerraceShade(
  ctx: Ctx2,
  X: number,
  Y: number,
  h: number,
  hNorth: number,
  hWest: number,
): void {
  const top = Y - h;
  const x0 = X - h * KX;
  if (hNorth > h) {
    const depth = Math.min(20, (hNorth - h) * 0.6 + 5);
    quad(
      ctx,
      [x0, top],
      [x0 + TILE, top],
      [x0 + TILE, top + depth],
      [x0, top + depth],
      'rgba(3, 8, 10, 0.2)',
    );
    quad(
      ctx,
      [x0, top + depth * 0.42],
      [x0 + TILE, top + depth * 0.42],
      [x0 + TILE, top + depth],
      [x0, top + depth],
      'rgba(3, 8, 10, 0.1)',
    );
  }
  if (hWest > h) {
    const depth = Math.min(15, (hWest - h) * 0.4 + 4);
    quad(
      ctx,
      [x0, top],
      [x0 + depth, top],
      [x0 + depth, top + TILE],
      [x0, top + TILE],
      'rgba(3, 8, 10, 0.16)',
    );
  }
}

function drawBlock(
  ctx: Ctx2,
  X: number,
  Y: number,
  h: number,
  top: string,
  side: string,
  showSouth: boolean,
  showEast: boolean,
  roof: boolean,
  showTop = true,
): void {
  const y = Y - h;
  const x0 = X - h * KX;
  if (showSouth) {
    if (roof) {
      // Only the gable band between the roof surface and the storey below is
      // visible. Drawing the full 58 px drop here made every roof look like a
      // second brown wall.
      const gable = Math.max(0, h - 34);
      if (gable > 0) {
        quad(
          ctx,
          [x0, y + TILE],
          [x0 + TILE, y + TILE],
          [x0 + TILE, y + TILE + gable],
          [x0, y + TILE + gable],
          darken(side, 0.3),
        );
        quad(
          ctx,
          [x0, y + TILE],
          [x0 + TILE, y + TILE],
          [x0 + TILE, y + TILE + 3],
          [x0, y + TILE + 3],
          'rgba(4, 8, 10, 0.28)',
        );
      }
    } else {
      quad(
        ctx,
        [x0, y + TILE],
        [x0 + TILE, y + TILE],
        [X + TILE, Y + TILE],
        [X, Y + TILE],
        darken(side, 0.22),
      );
      // A hard eave line catches the light and makes the block read as solid.
      quad(
        ctx,
        [x0, y + TILE],
        [x0 + TILE, y + TILE],
        [x0 + TILE, y + TILE + 3],
        [x0, y + TILE + 3],
        lighten(top, 0.13),
      );
    }
  }
  if (showEast && !roof) {
    quad(
      ctx,
      [x0 + TILE, y],
      [x0 + TILE, y + TILE],
      [X + TILE, Y + TILE],
      [X + TILE, Y],
      darken(side, 0.4),
    );
  }
  if (showTop) drawGround(ctx, X, Y, h, top, () => 0.4);
  if (roof) {
    const a: [number, number] = [x0, y];
    const b: [number, number] = [x0 + TILE, y];
    const c: [number, number] = [x0 + TILE, y + TILE];
    const d: [number, number] = [x0, y + TILE];
    tri(ctx, a, b, d, lighten(top, 0.14));
    tri(ctx, b, c, d, darken(top, 0.16));
    quad(ctx, [x0, y], [x0 + TILE, y], [x0 + TILE, y + 4], [x0, y + 4], lighten(top, 0.24));
  }
}

/**
 * Roofs cover the whole footprint, with one continuous front facade. The old
 * per-row blocks fought each other: a south wall's top face painted over the
 * north roof, which is what made every house read as a tall brown slab.
 */
function drawRoofTile(
  ctx: Ctx2,
  X: number,
  Y: number,
  h: number,
  side: string,
  roof: string,
  showSouth: boolean,
  showEast: boolean,
  ridge: boolean,
): void {
  drawBlock(ctx, X, Y, h, roof, side, showSouth, showEast, false);
  const y = Y - h;
  const x0 = X - h * KX;
  // Broad north-lit plane, then shingle courses that line up across tiles.
  quad(ctx, [x0, y], [x0 + TILE, y], [x0 + TILE, y + 30], [x0, y + 30], lighten(roof, 0.12));
  quad(ctx, [x0, y + 30], [x0 + TILE, y + 30], [x0 + TILE, y + TILE], [x0, y + TILE], darken(roof, 0.1));
  for (const sy of [y + 13, y + 26, y + 40, y + 53]) {
    quad(ctx, [x0, sy], [x0 + TILE, sy], [x0 + TILE, sy + 1], [x0, sy + 1], darken(roof, 0.2));
    quad(ctx, [x0, sy + 1], [x0 + TILE, sy + 1], [x0 + TILE, sy + 2], [x0, sy + 2], lighten(roof, 0.1));
  }
  if (ridge) {
    quad(ctx, [x0, y + 2], [x0 + TILE, y + 2], [x0 + TILE, y + 8], [x0, y + 8], lighten(roof, 0.3));
    quad(ctx, [x0, y + 8], [x0 + TILE, y + 8], [x0 + TILE, y + 11], [x0, y + 11], darken(roof, 0.34));
  }
  // Eave shadow under the front edge, before the wall facade paints below it.
  if (showSouth) {
    quad(ctx, [x0, y + TILE - 3], [x0 + TILE, y + TILE - 3], [x0 + TILE, y + TILE], [x0, y + TILE], 'rgba(4, 8, 10, 0.26)');
  }
}

function tileHeight(zone: Zone, x: number, y: number): number {
  const ch = tileAt(zone, x, y);
  if (ch === ' ') return -1;
  return heightOf(ch);
}

function drawTree(ctx: Ctx2, X: number, Y: number, pal: ZonePalette, rnd: () => number): void {
  const cx = X + 32 + Math.round((rnd() - 0.5) * 12);
  const base = Y + 60;
  const trunk = darken(pal.tree, 0.55);
  quad(ctx, [cx - 3, base], [cx + 3, base], [cx + 2, base - 23], [cx - 2, base - 23], trunk);
  const green = pal.tree;
  const dark = darken(green, 0.25);
  const lit = lighten(green, 0.16);
  const tiers = [
    [24, 22, base - 18],
    [30, 26, base - 34],
    [23, 24, base - 49],
    [13, 18, base - 61],
  ] as const;
  for (const [half, high, by] of tiers) {
    tri(ctx, [cx - half, by], [cx, by - high], [cx, by], dark);
    tri(ctx, [cx, by - high], [cx + half, by], [cx, by], lit);
    tri(
      ctx,
      [cx - half * 0.4, by - high * 0.35],
      [cx, by - high],
      [cx + half * 0.1, by - high * 0.35],
      mix(lit, '#f5fae8', 0.16),
    );
  }
}

function drawRock(ctx: Ctx2, X: number, Y: number, rnd: () => number): void {
  const cx = X + 34 + (rnd() > 0.5 ? 7 : -5);
  const base = Y + 53;
  const rock = '#8b8981';
  tri(ctx, [cx - 16, base], [cx - 5, base - 22], [cx + 8, base - 12], darken(rock, 0.3));
  tri(ctx, [cx - 5, base - 22], [cx + 15, base - 28], [cx + 8, base - 12], lighten(rock, 0.14));
  tri(ctx, [cx + 8, base - 12], [cx + 15, base - 28], [cx + 17, base], mix(rock, '#55605e', 0.3));
  tri(ctx, [cx - 16, base], [cx + 8, base - 12], [cx + 17, base], darken(rock, 0.1));
}

function drawFence(ctx: Ctx2, X: number, Y: number, zone: Zone, x: number, y: number): void {
  const base = Y + 58;
  const rail = '#a97f4d';
  const left = tileAt(zone, x - 1, y) === '=';
  const right = tileAt(zone, x + 1, y) === '=';
  const top = Y + 30;
  quad(ctx, [X + 5, base], [X + 8, base], [X + 8, top], [X + 5, top], darken(rail, 0.38));
  quad(ctx, [X + 55, base], [X + 58, base], [X + 58, top], [X + 55, top], darken(rail, 0.38));
  for (const ry of [Y + 36, Y + 48]) {
    if (left) quad(ctx, [X - 4, ry], [X + 8, ry], [X + 8, ry + 4], [X - 4, ry + 4], rail);
    if (right) quad(ctx, [X + 55, ry], [X + 69, ry], [X + 69, ry + 4], [X + 55, ry + 4], rail);
    quad(ctx, [X + 4, ry], [X + 59, ry], [X + 59, ry + 3], [X + 4, ry + 3], lighten(rail, 0.12));
  }
}

function drawFlower(ctx: Ctx2, X: number, Y: number, rnd: () => number): void {
  const base = Y + 48;
  for (let i = 0; i < 6; i++) {
    const x = X + 9 + rnd() * 44;
    const h = 5 + rnd() * 7;
    const stem = '#4b7a44';
    ctx.strokeStyle = stem;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x + (rnd() - 0.5) * 3, base - h);
    ctx.stroke();
    const color = ['#f3c6d8', '#f5df9b', '#baa4e6', '#f0eee2'][i % 4];
    const top = base - h;
    tri(ctx, [x - 4, top], [x, top - 5], [x + 4, top], color);
    tri(ctx, [x, top - 5], [x + 4, top], [x, top + 2], darken(color, 0.18));
  }
}

function drawGrass(ctx: Ctx2, X: number, Y: number, pal: ZonePalette, rnd: () => number): void {
  const base = Y + 55;
  for (let i = 0; i < 8; i++) {
    const x = X + 5 + rnd() * 54;
    const h = 5 + rnd() * 10;
    tri(
      ctx,
      [x - 2, base],
      [x + (rnd() - 0.5) * 5, base - h],
      [x + 3, base],
      i % 3 === 0 ? lighten(pal.grass, 0.3) : darken(pal.grass, 0.14),
    );
  }
}

function drawWater(ctx: Ctx2, X: number, Y: number, pal: ZonePalette, rnd: () => number): void {
  const water = pal.water;
  drawGround(ctx, X, Y, 0, water, rnd);
  tri(ctx, [X, Y + 8], [X + TILE, Y - 4], [X + TILE, Y + 22], lighten(water, 0.12));
  tri(ctx, [X, Y + 26], [X + TILE, Y + 12], [X + TILE, Y + 46], darken(water, 0.12));
  tri(ctx, [X, Y + 44], [X + TILE, Y + 32], [X, Y + 62], lighten(water, 0.06));
  quad(ctx, [X, Y], [X + TILE, Y], [X + TILE, Y + 3], [X, Y + 3], lighten(pal.path, 0.12));
}

function drawBunk(ctx: Ctx2, X: number, Y: number): void {
  const h = 12;
  drawBlock(ctx, X, Y, h, '#e6dfd0', '#5a3a22', true, true, false);
  quad(ctx, [X + 6, Y + TILE - h], [X + 28, Y + TILE - h - 2], [X + 28, Y + TILE - h + 9], [X + 6, Y + TILE - h + 11], '#ffffff');
}

function drawCounter(ctx: Ctx2, X: number, Y: number): void {
  drawBlock(ctx, X, Y, 18, '#a77d4a', '#6b4a2a', true, true, false);
  quad(ctx, [X + 8, Y + TILE - 18], [X + 56, Y + TILE - 18], [X + 56, Y + TILE - 8], [X + 8, Y + TILE - 8], '#c69a61');
}

function drawSteps(ctx: Ctx2, X: number, Y: number): void {
  for (let i = 0; i < 4; i++) {
    const y = Y + 12 + i * 12;
    quad(ctx, [X + 4, y], [X + 60, y], [X + 60, y + 8], [X + 4, y + 8], lighten('#9a968c', i * 0.025));
    quad(ctx, [X + 4, y + 8], [X + 60, y + 8], [X + 60, y + 11], [X + 4, y + 11], darken('#9a968c', 0.3));
  }
}

function drawDoor(ctx: Ctx2, X: number, Y: number, wall: string, showSouth: boolean): void {
  if (!showSouth) return;
  // A person-sized opening in the lower half of the facade, not a garage door
  // stretching all the way to the eave.
  const doorH = 42;
  const y = Y + TILE - doorH;
  const shift = doorH * KX;
  quad(ctx, [X + 18 - shift, y + 2], [X + 46 - shift, y + 2], [X + 46, Y + TILE], [X + 18, Y + TILE], '#1b130e');
  quad(ctx, [X + 21 - shift, y + 7], [X + 43 - shift, y + 7], [X + 43, Y + TILE], [X + 21, Y + TILE], '#5b3a24');
  quad(ctx, [X + 22 - shift, y + 8], [X + 42 - shift, y + 8], [X + 42, y + 15], [X + 22, y + 15], '#7f4b2c');
  quad(ctx, [X + 2, Y + TILE - 8], [X + 62, Y + TILE - 8], [X + 62, Y + TILE], [X + 2, Y + TILE], lighten(wall, 0.18));
}

function drawWindow(ctx: Ctx2, X: number, Y: number, h: number): void {
  const y = Y + TILE - 36;
  const shift = (h - 36) * KX;
  quad(ctx, [X + 12 - shift, y], [X + 30 - shift, y], [X + 30, y + 16], [X + 12, y + 16], '#273c4a');
  quad(ctx, [X + 14 - shift, y + 2], [X + 28 - shift, y + 2], [X + 28, y + 12], [X + 14, y + 12], '#5f97b8');
  quad(ctx, [X + 14 - shift, y + 2], [X + 28 - shift, y + 2], [X + 28, y + 5], [X + 14, y + 5], '#b8e2ef');
  quad(ctx, [X + 36 - shift, y], [X + 52 - shift, y], [X + 52, y + 16], [X + 36, y + 16], '#273c4a');
  quad(ctx, [X + 38 - shift, y + 2], [X + 50 - shift, y + 2], [X + 50, y + 12], [X + 38, y + 12], '#5f97b8');
}

/** Soft shadows fall down-left from the north-west sun. */
function castShadow(ctx: Ctx2, X: number, Y: number, kind: 'tree' | 'rock' | 'building'): void {
  ctx.save();
  ctx.fillStyle = kind === 'building' ? 'rgba(3, 8, 10, 0.24)' : 'rgba(3, 8, 10, 0.2)';
  if (kind === 'tree') {
    const base = Y + 60;
    tri(ctx, [X + 8, base - 12], [X + 68, base - 10], [X + 44, base + 10], 'rgba(3, 8, 10, 0.22)');
    tri(ctx, [X + 8, base - 12], [X + 44, base + 10], [X + 16, base + 7], 'rgba(3, 8, 10, 0.15)');
  } else if (kind === 'rock') {
    const base = Y + 53;
    ctx.beginPath();
    ctx.ellipse(X + 37, base + 4, 19, 5, -0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const base = Y + TILE;
    quad(ctx, [X - 8, base - 8], [X + 66, base - 8], [X + 48, base + 8], [X - 14, base + 6], 'rgba(3, 8, 10, 0.18)');
  }
  ctx.restore();
}

function edgeScenery(zone: Zone, x: number, y: number): boolean {
  return x === 0 || x === zone.tiles[0].length - 1 || y === 0 || y === zone.tiles.length - 1;
}

function drawGroundTile(ctx: Ctx2, zone: Zone, x: number, y: number, rnd: () => number): void {
  const ch = zone.tiles[y][x];
  const X = x * TILE;
  const Y = y * TILE;
  const pal = zone.palette;
  if (ch === ' ') {
    ctx.fillStyle = '#06090c';
    ctx.fillRect(X, Y, TILE, TILE);
    return;
  }

  const h = terrainHeight(zone, x, y);
  const hSouth = terrainHeight(zone, x, y + 1);
  const hEast = terrainHeight(zone, x + 1, y);
  const hNorth = terrainHeight(zone, x, y - 1);
  const hWest = terrainHeight(zone, x - 1, y);
  drawCliff(ctx, X, Y, h, hSouth, hEast, pal, ch);
  drawGround(ctx, X, Y, h, topColor(ch, pal, rnd, h / TERRACE), rnd);
  drawTerraceShade(ctx, X, Y, h, hNorth, hWest);
  const top = Y - h;
  const topX = X - h * KX;

  if (ch === 'w') {
    drawWater(ctx, topX, top, pal, rnd);
    return;
  }

  if (ch === 'T') {
    castShadow(ctx, topX, top, 'tree');
    // Border trees never need a live depth strip: collision keeps the player
    // off their tile, and their canopy cannot overlap the next column. Baking
    // them into the ground removes most full-width transparent strips.
    if (edgeScenery(zone, x, y)) drawTree(ctx, topX, top, pal, rnd);
    return;
  }

  if (ch === 'c') {
    castShadow(ctx, topX, top, 'rock');
    if (edgeScenery(zone, x, y)) drawRock(ctx, topX, top, rnd);
    return;
  }

  if (ch === 'H' || ch === 'D') {
    castShadow(ctx, X, top, 'building');
    return;
  }

  if (ch === '=') {
    drawFence(ctx, topX, top, zone, x, y);
    return;
  }

  if (ch === 'F' || ch === 'f') {
    drawFlower(ctx, topX, top, rnd);
    if (ch === 'f') drawGrass(ctx, topX, top, pal, rnd);
    return;
  }

  if (ch === 'g') {
    drawGrass(ctx, topX, top, pal, rnd);
    return;
  }

  if (ch === 's') {
    drawSteps(ctx, topX, top);
    return;
  }

  if (ch === 'b') {
    castShadow(ctx, X, top, 'building');
    return;
  }

  if (ch === 'k') {
    castShadow(ctx, X, top, 'building');
    return;
  }

  if (ch === '~') {
    const wood = '#9a7448';
    for (let i = 0; i < 3; i++) {
      quad(
        ctx,
        [topX, top + 16 + i * 18],
        [topX + TILE, top + 16 + i * 18],
        [topX + TILE, top + 17 + i * 18],
        [topX, top + 17 + i * 18],
        darken(wood, 0.28),
      );
    }
    return;
  }

  if (ch === 'v') {
    quad(ctx, [topX, top], [topX + TILE, top], [topX + TILE, top + 10], [topX, top + 10], darken(pal.grass, 0.45));
    quad(ctx, [topX, top + 10], [topX + TILE, top + 10], [topX + TILE, top + 22], [topX, top + 22], '#6f4d33');
    return;
  }
}

/** Tall scenery is drawn into per-row strips, not into the ground bake. */
function drawTallTile(
  ctx: Ctx2,
  zone: Zone,
  x: number,
  y: number,
  baseY: number,
  rnd: () => number,
): boolean {
  const ch = zone.tiles[y][x];
  const X = x * TILE;
  const baseX = X - terrainHeight(zone, x, y) * KX;
  const pal = zone.palette;

  if ((ch === 'T' || ch === 'c') && edgeScenery(zone, x, y)) return false;

  if (ch === 'T') {
    drawTree(ctx, baseX, baseY, pal, rnd);
    return true;
  }
  if (ch === 'c') {
    drawRock(ctx, baseX, baseY, rnd);
    return true;
  }
  if (ch === 'H' || ch === 'D') {
    const ridge = tileAt(zone, x, y - 1) !== 'H';
    const h = heightOf(ch);
    const southH = tileHeight(zone, x, y + 1);
    const eastH = tileHeight(zone, x + 1, y);
    const showSouth = h > southH;
    const showEast = h > eastH;
    const top = roofTone(pal);
    drawRoofTile(ctx, baseX, baseY, h, pal.wall, top, showSouth, showEast, ridge);
    if (ch === 'D') drawDoor(ctx, baseX, baseY, pal.wall, showSouth);
    else if (showSouth) drawWindow(ctx, baseX, baseY, h);
    return true;
  }
  if (ch === 'b') {
    drawBunk(ctx, baseX, baseY);
    return true;
  }
  if (ch === 'k') {
    drawCounter(ctx, baseX, baseY);
    return true;
  }
  return false;
}

const mapCache = new Map<string, string>();

/** One cached low-poly ground board per zone, at 64 px per tile. */
export function lowPolyZoneImage(zone: Zone): string {
  const cached = mapCache.get(zone.id);
  if (cached) return cached;
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = cols * TILE;
  canvas.height = rows * TILE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const rnd = seeded(hashString(zone.id));
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) drawGroundTile(ctx, zone, x, y, rnd);
  }
  const image = canvas.toDataURL('image/png');
  mapCache.set(zone.id, image);
  return image;
}

export interface TallRow {
  y: number;
  url: string;
}

const tallCache = new Map<string, TallRow[]>();

/**
 * Trees, rocks and buildings live in their own strip per map row so the world
 * can draw them above actors behind them and below actors in front. Each strip
 * is full width and has a fixed 96 px overhang, enough for the tallest roof.
 */
export function lowPolyTallRows(zone: Zone): TallRow[] {
  const cached = tallCache.get(zone.id);
  if (cached) return cached;
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const result: TallRow[] = [];
  const rnd = seeded(hashString(`${zone.id}:tall`));
  for (let y = 0; y < rows; y++) {
    const canvas = document.createElement('canvas');
    canvas.width = cols * TILE + TALL_PAD * 2;
    canvas.height = TALL_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    // Padding on both sides keeps a tall canopy on the west edge from being
    // clipped when the oblique camera shears it left.
    ctx.translate(TALL_PAD, 0);
    let drew = false;
    for (let x = 0; x < cols; x++) {
      const baseY = TALL_TOP - terrainHeight(zone, x, y);
      if (drawTallTile(ctx, zone, x, y, baseY, rnd)) drew = true;
    }
    if (drew) result.push({ y, url: canvas.toDataURL('image/png') });
  }
  tallCache.set(zone.id, result);
  return result;
}

export const WORLD_TALL_TOP = TALL_TOP;
export const WORLD_TALL_PAD = TALL_PAD;
export const WORLD_SHEAR = KX;
