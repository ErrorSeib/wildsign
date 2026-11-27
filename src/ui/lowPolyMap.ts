import { darken, lighten, mix } from '../game/pixel';
import { tileAt } from '../game/zones';
import type { Zone, ZonePalette } from '../game/zones';

const TILE = 64;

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

function topColor(ch: string, pal: ZonePalette, rnd: () => number): string {
  const base =
    ch === 'w'
      ? pal.water
      : ch === 'g' || ch === 'T'
        ? pal.grass
        : ch === '.'
          ? pal.path
          : ch === '~'
            ? '#9a7448'
            : ch === 'H' || ch === 'D' || ch === 'b' || ch === 'k'
              ? pal.wall
              : pal.ground;
  return rnd() > 0.58 ? lighten(base, 0.035) : rnd() < 0.25 ? darken(base, 0.025) : base;
}

function heightOf(ch: string, roof: boolean): number {
  if (ch === 'w') return 0;
  if (ch === 'H') return roof ? 58 : 34;
  if (ch === 'D') return 30;
  if (ch === 'v') return 0;
  if (ch === 's') return 10;
  if (ch === 'b') return 12;
  if (ch === 'k') return 18;
  if (ch === 'c') return 4;
  return 0;
}

function drawGround(ctx: Ctx2, X: number, Y: number, h: number, color: string, rnd: () => number): void {
  const y = Y - h;
  const a: [number, number] = [X, y];
  const b: [number, number] = [X + TILE, y];
  const c: [number, number] = [X + TILE, y + TILE];
  const d: [number, number] = [X, y + TILE];
  if (rnd() > 0.5) {
    tri(ctx, a, b, c, mix(color, '#ffffff', 0.055));
    tri(ctx, a, c, d, mix(color, '#05090b', 0.085));
  } else {
    tri(ctx, a, b, d, mix(color, '#ffffff', 0.035));
    tri(ctx, b, c, d, mix(color, '#05090b', 0.07));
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
): void {
  const y = Y - h;
  if (showSouth) {
    quad(
      ctx,
      [X, y + TILE],
      [X + TILE, y + TILE],
      [X + TILE, Y + TILE],
      [X, Y + TILE],
      roof ? darken(side, 0.38) : darken(side, 0.22),
    );
    // A hard eave line catches the light and makes the block read as solid.
    quad(ctx, [X, y + TILE], [X + TILE, y + TILE], [X + TILE, y + TILE + 3], [X, y + TILE + 3], lighten(top, 0.13));
  }
  if (showEast) {
    quad(
      ctx,
      [X + TILE, y],
      [X + TILE, y + TILE],
      [X + TILE, Y + TILE],
      [X + TILE, Y],
      darken(side, 0.4),
    );
  }
  drawGround(ctx, X, Y, h, top, () => 0.4);
  if (roof) {
    const a: [number, number] = [X, y];
    const b: [number, number] = [X + TILE, y];
    const c: [number, number] = [X + TILE, y + TILE];
    const d: [number, number] = [X, y + TILE];
    tri(ctx, a, b, d, lighten(top, 0.1));
    tri(ctx, b, c, d, darken(top, 0.12));
    quad(ctx, [X, y], [X + TILE, y], [X + TILE, y + 4], [X, y + 4], lighten(top, 0.18));
  }
}

function drawRoofBlock(
  ctx: Ctx2,
  X: number,
  Y: number,
  h: number,
  side: string,
  roof: string,
  showSouth: boolean,
  showEast: boolean,
): void {
  drawBlock(ctx, X, Y, h, roof, side, showSouth, showEast, true);
  const y = Y - h;
  // A broad lit back slope and a darker front slope turn a flat tile into a
  // pitched roof. The ridge lines up across a terrace because every tile uses
  // the same split.
  quad(ctx, [X, y], [X + TILE, y], [X + TILE, y + 30], [X, y + 30], lighten(roof, 0.14));
  quad(ctx, [X, y + 30], [X + TILE, y + 30], [X + TILE, y + TILE], [X, y + TILE], darken(roof, 0.18));
  quad(ctx, [X, y + 28], [X + TILE, y + 28], [X + TILE, y + 33], [X, y + 33], lighten(roof, 0.25));
  quad(ctx, [X, y + 30], [X + TILE, y + 30], [X + TILE, y + 34], [X, y + 34], darken(roof, 0.28));
  if (showEast) {
    tri(ctx, [X + TILE, y], [X + TILE, y + 30], [X + TILE, y + TILE], darken(roof, 0.3));
  }
}

function tileHeight(zone: Zone, x: number, y: number): number {
  const ch = tileAt(zone, x, y);
  if (ch === ' ') return -1;
  if (ch === 'H') return heightOf('H', tileAt(zone, x, y - 1) !== 'H');
  return heightOf(ch, false);
}

function drawTree(ctx: Ctx2, X: number, Y: number, pal: ZonePalette, rnd: () => number): void {
  const cx = X + 32 + Math.round((rnd() - 0.5) * 12);
  const base = Y + 60;
  ctx.save();
  ctx.globalAlpha = 0.34;
  tri(ctx, [cx - 40, base + 4], [cx + 8, base + 1], [cx + 42, base + 18], '#04080a');
  tri(ctx, [cx - 40, base + 4], [cx + 42, base + 18], [cx - 6, base + 20], '#04080a');
  ctx.restore();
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
    tri(ctx, [cx - half * 0.4, by - high * 0.35], [cx, by - high], [cx + half * 0.1, by - high * 0.35], mix(lit, '#f5fae8', 0.16));
  }
}

function drawRock(ctx: Ctx2, X: number, Y: number, rnd: () => number): void {
  const cx = X + 34 + (rnd() > 0.5 ? 7 : -5);
  const base = Y + 53;
  const rock = '#8b8981';
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.ellipse(cx, base + 4, 15, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#04080a';
  ctx.fill();
  ctx.restore();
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

function drawDoor(ctx: Ctx2, X: number, Y: number, h: number, wall: string, showSouth: boolean): void {
  if (!showSouth) return;
  const y = Y + TILE - h;
  quad(ctx, [X + 18, y + 2], [X + 46, y + 2], [X + 46, Y + TILE], [X + 18, Y + TILE], '#1b130e');
  quad(ctx, [X + 21, y + 7], [X + 43, y + 7], [X + 43, Y + TILE], [X + 21, Y + TILE], '#5b3a24');
  quad(ctx, [X + 22, y + 8], [X + 42, y + 8], [X + 42, y + 15], [X + 22, y + 15], '#7f4b2c');
  quad(ctx, [X + 2, Y + TILE - 10], [X + 62, Y + TILE - 10], [X + 62, Y + TILE], [X + 2, Y + TILE], lighten(wall, 0.18));
}

function drawWindow(ctx: Ctx2, X: number, Y: number, h: number): void {
  const y = Y + TILE - h + 12;
  quad(ctx, [X + 12, y], [X + 30, y], [X + 30, y + 16], [X + 12, y + 16], '#273c4a');
  quad(ctx, [X + 14, y + 2], [X + 28, y + 2], [X + 28, y + 12], [X + 14, y + 12], '#5f97b8');
  quad(ctx, [X + 14, y + 2], [X + 28, y + 2], [X + 28, y + 5], [X + 14, y + 5], '#b8e2ef');
  quad(ctx, [X + 36, y], [X + 52, y], [X + 52, y + 16], [X + 36, y + 16], '#273c4a');
  quad(ctx, [X + 38, y + 2], [X + 50, y + 2], [X + 50, y + 12], [X + 38, y + 12], '#5f97b8');
}

function drawTile(
  ctx: Ctx2,
  zone: Zone,
  x: number,
  y: number,
  rnd: () => number,
): void {
  const ch = zone.tiles[y][x];
  const X = x * TILE;
  const Y = y * TILE;
  const pal = zone.palette;

  if (ch === ' ') {
    ctx.fillStyle = '#06090c';
    ctx.fillRect(X, Y, TILE, TILE);
    return;
  }

  if (ch === 'w') {
    drawWater(ctx, X, Y, pal, rnd);
    return;
  }

  if (ch === 'H' || ch === 'D') {
    const roof = ch === 'H' && tileAt(zone, x, y - 1) !== 'H';
    const h = heightOf(ch, roof);
    const top = roof ? darken(pal.wall, 0.42) : pal.wall;
    const southH = tileHeight(zone, x, y + 1);
    const eastH = tileHeight(zone, x + 1, y);
    const showSouth = h > southH;
    const showEast = h > eastH;
    if (roof) drawRoofBlock(ctx, X, Y, h, pal.wall, top, showSouth, showEast);
    else drawBlock(ctx, X, Y, h, top, pal.wall, showSouth, showEast, false);
    if (ch === 'D') drawDoor(ctx, X, Y, h, pal.wall, showSouth);
    else if (!roof && showSouth) drawWindow(ctx, X, Y, h);
    return;
  }

  if (ch === 'T') {
    drawGround(ctx, X, Y, 0, topColor(ch, pal, rnd), rnd);
    drawTree(ctx, X, Y, pal, rnd);
    return;
  }

  if (ch === 'c') {
    drawGround(ctx, X, Y, 0, pal.ground, rnd);
    drawRock(ctx, X, Y, rnd);
    return;
  }

  if (ch === '=') {
    drawGround(ctx, X, Y, 0, pal.ground, rnd);
    drawFence(ctx, X, Y, zone, x, y);
    return;
  }

  if (ch === 'F' || ch === 'f') {
    drawGround(ctx, X, Y, 0, pal.ground, rnd);
    drawFlower(ctx, X, Y, rnd);
    if (ch === 'f') drawGrass(ctx, X, Y, pal, rnd);
    return;
  }

  if (ch === 'g') {
    drawGround(ctx, X, Y, 0, pal.grass, rnd);
    drawGrass(ctx, X, Y, pal, rnd);
    return;
  }

  if (ch === 's') {
    drawGround(ctx, X, Y, 0, pal.ground, rnd);
    drawSteps(ctx, X, Y);
    return;
  }

  if (ch === 'b') {
    drawBunk(ctx, X, Y);
    return;
  }

  if (ch === 'k') {
    drawCounter(ctx, X, Y);
    return;
  }

  if (ch === '~') {
    const wood = '#9a7448';
    drawGround(ctx, X, Y, 0, wood, rnd);
    for (let i = 0; i < 3; i++) {
      quad(ctx, [X, Y + 16 + i * 18], [X + TILE, Y + 16 + i * 18], [X + TILE, Y + 17 + i * 18], [X, Y + 17 + i * 18], darken(wood, 0.28));
    }
    return;
  }

  if (ch === 'v') {
    drawGround(ctx, X, Y, 0, pal.ground, rnd);
    quad(ctx, [X, Y], [X + TILE, Y], [X + TILE, Y + 10], [X, Y + 10], darken(pal.grass, 0.45));
    quad(ctx, [X, Y + 10], [X + TILE, Y + 10], [X + TILE, Y + 22], [X, Y + 22], '#6f4d33');
    return;
  }

  if (ch === '.') {
    drawGround(ctx, X, Y, 0, pal.path, rnd);
    return;
  }

  drawGround(ctx, X, Y, 0, topColor(ch, pal, rnd), rnd);
}

const mapCache = new Map<string, string>();

/** One cached isometric-ish low-poly board per zone, at 64 px per tile. */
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
  const rnd = seeded(
    zone.id.split('').reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0,
  );
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) drawTile(ctx, zone, x, y, rnd);
  }
  // Grounding shadows under the bottom edge of every building. They sit above
  // the terrain bake but below the live characters, so a house no longer looks
  // pasted onto the field.
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (zone.tiles[y][x] !== 'H' || tileAt(zone, x, y + 1) === 'H') continue;
      const X = x * TILE + 10;
      const Y = (y + 1) * TILE;
      tri(ctx, [X, Y], [X + 44, Y], [X + 66, Y + 18], 'rgba(3, 8, 10, 0.22)');
      tri(ctx, [X, Y], [X + 66, Y + 18], [X + 16, Y + 18], 'rgba(3, 8, 10, 0.14)');
    }
  }
  const image = canvas.toDataURL('image/png');
  mapCache.set(zone.id, image);
  return image;
}
