import { darken, lighten, mix } from '../game/pixel';
import { ZONES, tileAt } from '../game/zones';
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
const KX = 0.49;
/** Screen depth of one north/south ground unit relative to one east/west unit. */
export const GROUND_DEPTH = 0.72;
/**
 * The south-east shear slides every top face left by `height * KX`, so the
 * last column of a baked map leaves a wedge of unpainted pixels at its east
 * edge. Baking one neighbour column into that wedge keeps zone seams solid.
 */
export const WORLD_BLEED = Math.ceil(MAX_TERRACE * TERRACE * KX);
/** A raised last row also leaves its own bank height unpainted at the bottom. */
export const WORLD_BLEED_Y = MAX_TERRACE * TERRACE;
const TALL_TOP = TILE + 150;
const TALL_PAD = 112;
const TALL_HEIGHT = TALL_TOP + TILE;

/**
 * Town-house massing. Keep the roof and the two-storey wall in proportion to
 * the 44 px person: the old 112 + 58 px house read as a facade twice the
 * height of the street. This keeps the same footprint and door tile while
 * letting the roof sit on the building instead of becoming a dark lid.
 */
const WALL_H = 84;
const ROOF_RISE = 42;
const ROOF_OVERHANG = 6;
const EAVE_H = WALL_H - 4;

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

/* ---- stage 3 of the world art pass (0.76.144): the first zone and its town ------- */

/**
 * The ground wash, one tint per zone that has taken this pass. Each tint comes from the zone's own mood and is
 * pulled so the zone's signature colours still read.
 *
 * - millrace_path / alder_hollow `#cfeadd`: pale mint, from the damp valley mood, pulled toward green so the grass
 *   stays green and the water stays blue.
 * - slagmoor_road `#b4c2c9`: rain slate, from the cold grey-blue mood, pulled toward blue so the road reads rained
 *   on and the moor ahead does not.
 * - slagmoor `#c3b7ab`: ash dust, from the warm grey mood, pulled toward tan so the olive grass and the pale path
 *   keep their own colours while the air reads thicker than the road's.
 * - cairn_hollow `#a98ad8` at 45%: the hollow where the weather stops, so the first ground with a real hue. The mood
 *   is a pale blue-grey `#bcc9dd`; the tint pushes past it into a still violet, so the olive ground and grass both
 *   turn mauve and nothing in the zone reads as weather any more.
 * - ashgate `#c9774f` at 40%: gate clay. The gate's mood is a warm `#d29a72`; clay is redder, so the ground under it
 *   reads baked earth with a green cast, and the green sitting inside the red keeps it apart from the foundry.
 * - foundry_yard `#e8804a` at 45%: hot rust, from the yard's own orange mood `#e08a52`. Its palette is dark, so a
 *   strong orange mix burns the browns to rust; the same lightness as ashgate but with no green left in it.
 * - bellwether `#b3bbc9` at 34%: stone at night. The first cold breath after the foundry: cool and pale, but a light
 *   mix over the town's own warm walls leaves a little heat in the ground, so the cold has not closed in yet.
 * - saltmarch `#d9e6e8` at 42%: salt light. Fully cold and fully bright: the mix both cools and lifts the pale
 *   palette, so the town reads white and dry-cold, one step harder than bellwether in every direction.
 * - highfen `#7fb3b0` at 40%: fen water. A bluer, wetter green than the vale's dry verdigris, which is what the fen
 *   palette's own water and reeds ask for, so the two greens are never mistaken for each other.
 * - thornhollow `#30553c` at 46%: thorn green. The darkest ground of the walk: a strong mix of a deep pine. A mid
 *   green tint left the town as bright as the fen, because this palette's ground is already green, so the tint has to
 *   sit well under it for the hollow to read dark. The path goes mossy with it, which is the point of the place.
 * - vesper_keep `#8a86a8` at 40%: dusk on stone. The one zone in the walk that is not green: its palette is already
 *   grey stone, and the tint takes it to a grey-lilac, with the grass going with it, because nothing here is alive
 *   any more.
 * - coppervale `#8fc39f` at 44%: verdigris. The green comes back, and it comes back as the green of copper left out in
 *   weather, so the vale keeps its name while the ground stops being rust. The mix has to be over 40%, because copper
 *   brown under a light green still measures as khaki.
 */
export const GROUND_TINT = new Map<string, string>([
  ['millrace_path', '#cfeadd'],
  ['alder_hollow', '#cfeadd'],
  ['slagmoor_road', '#b4c2c9'],
  ['slagmoor', '#c3b7ab'],
  ['cairn_hollow', '#a98ad8'],
  ['ashgate', '#c9774f'],
  ['foundry_yard', '#e8804a'],
  ['bellwether', '#b3bbc9'],
  ['saltmarch', '#d9e6e8'],
  ['coppervale', '#8fc39f'],
  ['highfen', '#7fb3b0'],
  ['thornhollow', '#30553c'],
  ['vesper_keep', '#8a86a8'],
]);

/**
 * How much of the tint goes into the ground colour. The grey zones take 20% and stay close to their own palette. The
 * hollow and the two fire zones take more, because a light mix of any hue over dark olive still reads as grey: cairn
 * hollow has to be the first ground in the game with a real hue, and ashgate and foundry have to stay apart from it.
 */
export const GROUND_MIX = new Map<string, number>([
  ['cairn_hollow', 0.45],
  ['ashgate', 0.4],
  ['foundry_yard', 0.45],
  ['bellwether', 0.34],
  ['saltmarch', 0.42],
  ['coppervale', 0.44],
  ['highfen', 0.4],
  ['thornhollow', 0.46],
  ['vesper_keep', 0.4],
]);

/** The zones this stage washes. */
export const STARTER_GROUND = new Set(GROUND_TINT.keys());
/** The two ends of the ground light, so the ground takes the same light as the people and the props. */
const GROUND_LIT = '#fff0d2';
const GROUND_SHADE = '#2e3a5c';
/** One navy edge where two different surface kinds meet, the same navy the people and the props take. */
const GROUND_EDGE = '#1a1a2e';

/** One fog colour per zone that has it, low contrast and no texture. */
export function zoneFog(zoneId: string): string | null {
  if (zoneId === 'millrace_path') return '#dcefe8';
  if (zoneId === 'alder_hollow') return '#e6efe4';
  if (zoneId === 'slagmoor_road') return '#d3dbe2';
  if (zoneId === 'slagmoor') return '#ded5cc';
  if (zoneId === 'cairn_hollow') return '#e4e6f4';
  if (zoneId === 'ashgate') return '#e6c2a6';
  if (zoneId === 'foundry_yard') return '#eec1a0';
  if (zoneId === 'bellwether') return '#dde2ea';
  if (zoneId === 'saltmarch') return '#eef4f4';
  if (zoneId === 'coppervale') return '#e4ecdf';
  if (zoneId === 'highfen') return '#dbe6e4';
  if (zoneId === 'thornhollow') return '#dee3d4';
  if (zoneId === 'vesper_keep') return '#dcdbe8';
  return null;
}

/**
 * What a tile is made of, for the one edge the ground is allowed: water, path and ground. Everything else -
 * trees, rocks, buildings, fences and the void - is not a surface you see from above, so it takes no edge.
 */
function surfaceClass(ch: string): number {
  if (ch === 'w') return 3;
  if (ch === '.' || ch === '~') return 2;
  if (ch === ',' || ch === 'g' || ch === 'f' || ch === 's') return 1;
  return -1;
}

function topColor(
  ch: string,
  pal: ZonePalette,
  rnd: () => number,
  level: number,
  gx: number,
  gy: number,
  wash?: string,
  amount = 0.2,
): string {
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
  // Broad value changes should cross tile boundaries. Per-tile dice made a
  // checkerboard of clean rectangles; this low-frequency wash keeps the board
  // quiet enough for the props and paths to carry the composition.
  const broad = valueNoise(gx * 0.085, gy * 0.085, 0x51ed) - 0.5;
  const grain = (rnd() - 0.5) * 0.012;
  const tone = broad * 0.05 + grain;
  const varied = tone >= 0 ? lighten(base, tone) : darken(base, -tone);
  // High terraces catch more light; low ground settles into the valley shade.
  const toned = level >= 2 ? lighten(varied, 0.018 * (level - 1)) : varied;
  return wash ? mix(toned, wash, amount) : toned;
}

/** One shared pitched-roof tone for every building in a palette. */
function roofTone(pal: ZonePalette): string {
  // Slate should sit one value below the wall, not become a black silhouette.
  return mix(darken(pal.wall, 0.26), '#394c57', 0.46);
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

function computeField(zone: Zone): Int8Array {
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const n = rows * cols;
  const field = new Int8Array(n);
  if (!zone.world) return field;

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

  // Streets stay out of canyons. A terrace three levels high beside a path
  // threw a 33 px rock bank across the walkway, which read as the road running
  // underneath the ground. Ground that touches a path, step or bridge now sits
  // at most one terrace up; the far side of the valley keeps its full relief.
  const nearWalkway = (x: number, y: number): boolean => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ch = tileAt(zone, x + dx, y + dy);
        if (ch === '.' || ch === 's' || ch === '~') return true;
      }
    }
    return false;
  };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (field[i] > 1 && nearWalkway(x, y)) field[i] = 1;
    }
  }
  // Restore the one-step rule the lowering above can break.
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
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

  return field;
}

/**
 * Every outdoor zone is solved together, then the shared edges are levelled.
 * Two zones used to choose their own terraces from their own noise, so a
 * border could be one step higher on one side of the seam than the other and
 * the join read as a crack. Reconciling the edges keeps the valley continuous.
 */
let worldFieldsBuilt = false;

function buildWorldFields(): void {
  worldFieldsBuilt = true;
  const fields = new Map<Zone, Int8Array>();
  for (const z of Object.values(ZONES)) {
    if (z.world) fields.set(z, computeField(z));
  }
  // Some authored maps share a row or two of world space (the quarry town and
  // its road overlap). One ground cell must not have two heights, or the upper
  // canvas paints its own step over the lower one.
  const owners = new Map<string, { zone: Zone; field: Int8Array; i: number }[]>();
  for (const [zone, field] of fields) {
    const cols = zone.tiles[0].length;
    for (let y = 0; y < zone.tiles.length; y++) {
      for (let x = 0; x < cols; x++) {
        const key = `${zone.world!.x + x},${zone.world!.y + y}`;
        const list = owners.get(key);
        const entry = { zone, field, i: y * cols + x };
        if (list) list.push(entry);
        else owners.set(key, [entry]);
      }
    }
  }
  for (const list of owners.values()) {
    if (list.length < 2) continue;
    const value = Math.min(...list.map((e) => e.field[e.i]));
    for (const e of list) e.field[e.i] = value;
  }

  // Adjacent zones keep their own relief: a path meeting a tree bank is a real
  // step. Reading across the seam (see terrainHeight) is what stops that step
  // from turning into a phantom cliff at the border.
  for (const [zone, field] of fields) levelCache.set(zone.id, field);
}

function levelField(zone: Zone): Int8Array {
  const hit = levelCache.get(zone.id);
  if (hit) return hit;
  if (!worldFieldsBuilt) buildWorldFields();
  const built = levelCache.get(zone.id);
  if (built) return built;
  const solo = computeField(zone);
  levelCache.set(zone.id, solo);
  return solo;
}

let worldCells: Map<string, Zone> | null = null;

/** The outdoor zone that owns a world tile, if any. */
function zoneAtWorld(wx: number, wy: number): Zone | undefined {
  if (!worldCells) {
    worldCells = new Map();
    for (const z of Object.values(ZONES)) {
      if (!z.world) continue;
      for (let y = 0; y < z.tiles.length; y++) {
        for (let x = 0; x < z.tiles[0].length; x++) {
          worldCells.set(`${z.world.x + x},${z.world.y + y}`, z);
        }
      }
    }
  }
  return worldCells.get(`${wx},${wy}`);
}

/**
 * Cosmetic height in pixels of a tile's top face above the flat board.
 *
 * Neighbouring zones share one world grid, so an edge tile must read the zone
 * on the far side of the seam instead of falling back to zero. The old
 * out-of-bounds zero painted a phantom cliff down every zone border, even
 * where both sides were level ground.
 */
export function terrainHeight(zone: Zone, x: number, y: number): number {
  if (!zone.world) return 0;
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  if (x >= 0 && x < cols && y >= 0 && y < rows) {
    return levelField(zone)[y * cols + x] * TERRACE;
  }
  const wx = zone.world.x + x;
  const wy = zone.world.y + y;
  const beyond = zoneAtWorld(wx, wy);
  if (!beyond?.world) return 0;
  const lx = wx - beyond.world.x;
  const ly = wy - beyond.world.y;
  return levelField(beyond)[ly * beyond.tiles[0].length + lx] * TERRACE;
}

function drawGround(ctx: Ctx2, X: number, Y: number, h: number, color: string, facet = false): void {
  const x0 = X - h * KX;
  const y = Y - h;
  const a: [number, number] = [x0, y];
  const b: [number, number] = [x0 + TILE, y];
  const c: [number, number] = [x0 + TILE, y + TILE];
  const d: [number, number] = [x0, y + TILE];
  quad(ctx, a, b, c, d, color);
  if (facet) {
    // The washed ground takes the same one light as the people and the props: a warm lit corner on the upper
    // left, the mid plane across the cell, a cool shaded corner on the lower right, and the 2x2 dither on the
    // mid-to-shadow step. Kept soft, because 64 ground cells sharing one facet would read as a lattice.
    const lit = mix(color, GROUND_LIT, 0.055);
    const shade = mix(color, GROUND_SHADE, 0.075);
    tri(ctx, a, [x0 + TILE * 0.5, y], [x0, y + TILE * 0.5], lit);
    const sx = x0 + TILE * 0.52;
    const sy = y + TILE * 0.52;
    tri(ctx, b, c, [x0 + TILE * 0.5, y + TILE], shade);
    tri(ctx, b, [x0 + TILE, y + TILE * 0.5], [sx, sy], shade);
    // The dither walks the edge of the shade, one 2x2 checker wide.
    for (let i = 0; i < TILE * 0.48; i += 2) {
      ctx.fillStyle = i % 4 === 0 ? shade : color;
      ctx.fillRect(x0 + TILE - 2 - i, y + TILE * 0.52 + i, 2, 2);
      ctx.fillStyle = i % 4 === 0 ? color : shade;
      ctx.fillRect(x0 + TILE * 0.52 + i, y + TILE - 2 - i, 2, 2);
    }
    return;
  }
  // A broad, quiet surface. The old strong two-triangle split made every tile
  // a visible square; relief and cliff shadows now do the depth work instead.
  // Keep one fixed diagonal so the facets read as a single ground plane under
  // one light source. Alternating the split per tile produced visible noise
  // that competed with paths and props.
  tri(ctx, a, b, c, mix(color, '#ffffff', 0.012));
  tri(ctx, a, c, d, mix(color, '#05090b', 0.014));
}

/**
 * The one edge the ground is allowed: a 1 px navy line where two different surface kinds meet on flat ground.
 * Only the higher kind draws it, so a seam is one pixel and never two, and two tiles of the same kind never
 * draw anything - there is no grid line anywhere.
 */
function drawSurfaceEdges(ctx: Ctx2, zone: Zone): void {
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  ctx.fillStyle = GROUND_EDGE;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const mine = surfaceClass(zone.tiles[y][x]);
      if (mine < 0) continue;
      const h = terrainHeight(zone, x, y);
      const x0 = x * TILE - h * KX;
      const y0 = y * TILE - h;
      const side = (nx: number, ny: number): number => {
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return -1;
        return surfaceClass(zone.tiles[ny][nx]);
      };
      const sameHeight = (nx: number, ny: number): boolean =>
        nx >= 0 && ny >= 0 && nx < cols && ny < rows && terrainHeight(zone, nx, ny) === h;
      const up = side(x, y - 1);
      if (up >= 0 && up !== mine && up < mine && sameHeight(x, y - 1)) ctx.fillRect(x0, y0, TILE, 1);
      const down = side(x, y + 1);
      if (down >= 0 && down !== mine && down < mine && sameHeight(x, y + 1)) ctx.fillRect(x0, y0 + TILE - 1, TILE, 1);
      const left = side(x - 1, y);
      if (left >= 0 && left !== mine && left < mine && sameHeight(x - 1, y)) ctx.fillRect(x0, y0, 1, TILE);
      const right = side(x + 1, y);
      if (right >= 0 && right !== mine && right < mine && sameHeight(x + 1, y)) ctx.fillRect(x0 + TILE - 1, y0, 1, TILE);
    }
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
  // The lip is sunlit grass; the face below it is earth. Keeping both green was
  // what made every terrace read as a flat plate cut into the ground.
  const lipColor = mix(ch === 'g' || ch === 'T' ? pal.grass : pal.ground, '#f2ffd8', 0.1);
  const soil = mix(pal.groundAlt, '#3b2c1e', 0.62);
  const eastSoil = mix(soil, '#1d1712', 0.22);
  const southBottom = Y + TILE - hSouth;
  const southX = X - hSouth * KX;

  if (hSouth < h) {
    const from = top + TILE;
    const lip = Math.min(7, southBottom - from);
    // The south face leans with the camera, so its bottom edge is also the
    // lower terrace's projected top edge. Two large rock facets keep it from
    // reading as a flat brown strip.
    quad(ctx, [topX, from], [topX + TILE, from], [southX + TILE, southBottom], [southX, southBottom], soil);
    // Tonal bands lighten the face under the grass lip and deepen it toward the
    // base, so a terrace edge reads as a bank rather than a flat slab.
    const span = Math.max(1, southBottom - from);
    for (let band = 1; band <= 3; band++) {
      const t0 = band / 4;
      const t1 = (band + 1) / 4;
      const ya = from + span * t0;
      const yb = from + span * t1;
      const xa = topX + (southX - topX) * t0;
      const xb = topX + (southX - topX) * t1;
      quad(ctx, [xa, ya], [xa + TILE, ya], [xb + TILE, yb], [xb, yb], mix(soil, '#05090b', 0.05 * band));
    }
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
    // Grass hangs a few pixels over the lip, then the face picks up a contact
    // shadow directly under it; the step stops slicing the ground in two.
    const tuft = mix(pal.grass, '#20261a', 0.12);
    for (let i = 0; i < 5; i++) {
      const tx = topX + TILE * ((i + 0.5) / 5) + ((i % 2) - 0.5) * 5;
      const drop = 3 + ((i * 7 + 3) % 4);
      tri(ctx, [tx - 5, from + lip - 1], [tx + 5, from + lip - 1], [tx - 1, from + lip + drop], darken(tuft, 0.14));
    }
    quad(
      ctx,
      [topX, from + lip],
      [topX + TILE, from + lip],
      [southX + TILE, from + lip + 2.5],
      [southX, from + lip + 2.5],
      'rgba(6, 12, 8, 0.2)',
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
    // opens a narrow strip of rock on the tile's east edge. It gets the same
    // grass lip, tonal falloff and brush as the south face, otherwise a bank
    // running beside a road reads as a flat green slab cut into it.
    quad(
      ctx,
      [topX + TILE, top],
      [topX + TILE, from],
      [eastX, bottom],
      [eastX, Y - hEast],
      eastSoil,
    );
    const spanE = Math.max(1, from - top);
    for (let band = 1; band <= 3; band++) {
      const t0 = band / 4;
      const t1 = (band + 1) / 4;
      quad(
        ctx,
        [topX + TILE, top + spanE * t0],
        [topX + TILE, top + spanE * t1],
        [eastX, Y - hEast + spanE * t1],
        [eastX, Y - hEast + spanE * t0],
        mix(eastSoil, '#05090b', 0.06 * band),
      );
    }
    tri(
      ctx,
      [topX + TILE, top],
      [topX + TILE, from],
      [eastX, bottom],
      darken(eastSoil, 0.18),
    );
    // Grass overhang along the top of the east face, with brush under it.
    const tuft = mix(pal.grass, '#20261a', 0.12);
    quad(
      ctx,
      [topX + TILE - 4, top],
      [topX + TILE, top],
      [eastX, Y - hEast],
      [eastX - 4, Y - hEast],
      darken(tuft, 0.18),
    );
    for (let i = 0; i < 4; i++) {
      const ty = top + ((i + 0.5) / 4) * (from - top);
      const sideways = (4 - hEast * KX * 0.5) * (i % 2 ? 1 : 0.6);
      tri(
        ctx,
        [topX + TILE - 2, ty - 3],
        [topX + TILE - 2, ty + 3],
        [topX + TILE - 2 - sideways, ty],
        darken(tuft, 0.26),
      );
    }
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
  if (showTop) drawGround(ctx, X, Y, h, top);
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

interface Footprint {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

function isBuilding(ch: string): boolean {
  return ch === 'H' || ch === 'D';
}

/**
 * A whole town house, drawn one 64 px depth slice at a time so the existing
 * per-row tall strips can still sort it against actors. The ridge runs north
 * to south: the front of the house is a real gable, the east wall is visible,
 * and both roof slopes catch different light.
 */
function roofShape(fp: Footprint): { left: number; right: number; ridge: number } {
  const left = fp.x0 * TILE - ROOF_OVERHANG;
  const right = (fp.x1 + 1) * TILE + ROOF_OVERHANG;
  return { left, right, ridge: (left + right) / 2 };
}

function drawRoofSlope(
  ctx: Ctx2,
  x0: number,
  x1: number,
  h0: number,
  h1: number,
  nearY: number,
  farY: number,
  fill: string,
): void {
  quad(
    ctx,
    [x0 - h0 * KX, nearY - h0],
    [x1 - h1 * KX, nearY - h1],
    [x1 - h1 * KX, farY - h1],
    [x0 - h0 * KX, farY - h0],
    fill,
  );
}

function drawRoofSlice(
  ctx: Ctx2,
  fp: Footprint,
  baseY: number,
  roof: string,
  rise: number,
): void {
  const { left, right, ridge } = roofShape(fp);
  const ridgeH = EAVE_H + rise;
  // West slope is turned toward the north-west sun; east slope is the shaded
  // side the south-east camera sees most of.
  drawRoofSlope(ctx, left, ridge, EAVE_H, ridgeH, baseY, baseY + TILE, lighten(roof, 0.3));
  drawRoofSlope(ctx, ridge, right, ridgeH, EAVE_H, baseY, baseY + TILE, darken(roof, 0.22));
  // A couple of depth-panel seams keep each large slope from reading as one
  // flat polygon.
  for (const d of [18, 46]) {
    quad(
      ctx,
      [left - EAVE_H * KX, baseY + d - EAVE_H],
      [ridge - ridgeH * KX, baseY + d - ridgeH],
      [ridge - ridgeH * KX, baseY + d + 1 - ridgeH],
      [left - EAVE_H * KX, baseY + d + 1 - EAVE_H],
      'rgba(8, 12, 14, 0.18)',
    );
    quad(
      ctx,
      [ridge - ridgeH * KX, baseY + d - ridgeH],
      [right - EAVE_H * KX, baseY + d - EAVE_H],
      [right - EAVE_H * KX, baseY + d + 1 - EAVE_H],
      [ridge - ridgeH * KX, baseY + d + 1 - ridgeH],
      'rgba(8, 12, 14, 0.18)',
    );
  }

  // Shingle courses run from eave up to ridge. They stay parallel to the
  // roof edge and are deliberately sparse so the low-poly facets still read.
  for (const f of [0.2, 0.4, 0.6, 0.8]) {
    const westX = left + (ridge - left) * f;
    const westH = EAVE_H + rise * f;
    const westPx = westX - westH * KX;
    quad(
      ctx,
      [westPx, baseY - westH],
      [westPx + 0.8, baseY - westH],
      [westPx + 0.8, baseY + TILE - westH],
      [westPx, baseY + TILE - westH],
      'rgba(8, 12, 14, 0.28)',
    );
    const eastX = ridge + (right - ridge) * f;
    const eastH = ridgeH - rise * f;
    const eastPx = eastX - eastH * KX;
    quad(
      ctx,
      [eastPx, baseY - eastH],
      [eastPx + 0.8, baseY - eastH],
      [eastPx + 0.8, baseY + TILE - eastH],
      [eastPx, baseY + TILE - eastH],
      'rgba(8, 12, 14, 0.3)',
    );
  }

  // Ridge cap and the two eave boards.
  const ridgePx = ridge - ridgeH * KX;
  quad(
    ctx,
    [ridgePx - 2.5, baseY - ridgeH],
    [ridgePx + 2.5, baseY - ridgeH],
    [ridgePx + 2.5, baseY + TILE - ridgeH],
    [ridgePx - 2.5, baseY + TILE - ridgeH],
    lighten(roof, 0.3),
  );
  quad(
    ctx,
    [ridgePx + 1, baseY - ridgeH],
    [ridgePx + 2.5, baseY - ridgeH],
    [ridgePx + 2.5, baseY + TILE - ridgeH],
    [ridgePx + 1, baseY + TILE - ridgeH],
    darken(roof, 0.3),
  );
  for (const [x, h] of [
    [left, EAVE_H],
    [right, EAVE_H],
  ] as const) {
    const px = x - h * KX;
    quad(
      ctx,
      [px - 2.5, baseY - h],
      [px + 2.5, baseY - h],
      [px + 2.5, baseY + TILE - h],
      [px - 2.5, baseY + TILE - h],
      darken(roof, 0.35),
    );
    quad(
      ctx,
      [px - 1, baseY - h],
      [px + 1, baseY - h],
      [px + 1, baseY + TILE - h],
      [px - 1, baseY + TILE - h],
      lighten(roof, 0.23),
    );
  }
}

function drawSideWall(ctx: Ctx2, right: number, baseY: number, wall: string): void {
  const bottom = baseY + TILE;
  const topShift = WALL_H * KX;
  quad(
    ctx,
    [right, baseY],
    [right, bottom],
    [right - topShift, bottom - WALL_H],
    [right - topShift, baseY - WALL_H],
    darken(wall, 0.34),
  );
  // Light corner board separates the side plane from the front facade.
  quad(ctx, [right - 1, baseY], [right + 2, baseY], [right + 2, bottom], [right - 1, bottom], lighten(wall, 0.2));
  // Stone foundation and a few siding courses give the wall real height.
  quad(
    ctx,
    [right, baseY],
    [right, bottom],
    [right - 10 * KX, bottom - 10],
    [right - 10 * KX, baseY - 10],
    darken(wall, 0.5),
  );
  for (const h of [16, 28, 40, 52, 64, 76]) {
    const px = right - h * KX;
    quad(
      ctx,
      [px, baseY - h],
      [px + 1, baseY - h],
      [px + 1, bottom - h],
      [px, bottom - h],
      'rgba(10, 16, 18, 0.24)',
    );
  }
}

function facadeWindow(
  ctx: Ctx2,
  front: number,
  x: number,
  w: number,
  bottomH: number,
  topH: number,
): void {
  const at = (xx: number, h: number): [number, number] => [xx - h * KX, front - h];
  quad(ctx, at(x, bottomH), at(x + w, bottomH), at(x + w, topH), at(x, topH), '#d8c9aa');
  quad(
    ctx,
    at(x + 3, bottomH + 3),
    at(x + w - 3, bottomH + 3),
    at(x + w - 3, topH - 3),
    at(x + 3, topH - 3),
    '#31566c',
  );
  quad(
    ctx,
    at(x + 4, topH - 5),
    at(x + w - 4, topH - 5),
    at(x + w - 4, topH - 3),
    at(x + 4, topH - 3),
    '#a9ced8',
  );
  quad(
    ctx,
    at(x + w / 2 - 1, bottomH + 3),
    at(x + w / 2 + 1, bottomH + 3),
    at(x + w / 2 + 1, topH - 3),
    at(x + w / 2 - 1, topH - 3),
    '#d8c9aa',
  );
}

function drawFrontFacade(ctx: Ctx2, fp: Footprint, baseY: number, pal: ZonePalette, rise: number, entry: number): void {
  const bx = fp.x0 * TILE;
  const right = (fp.x1 + 1) * TILE;
  const front = baseY + TILE;
  const width = right - bx;
  const wall = lighten(pal.wall, 0.04);
  const at = (x: number, h: number): [number, number] => [x - h * KX, front - h];

  // The full storey-height wall, not a thin strip below a roof lid.
  quad(ctx, at(bx, WALL_H), at(right, WALL_H), at(right, 0), at(bx, 0), wall);

  // Foundation course.
  quad(ctx, at(bx, 10), at(right, 10), at(right, 0), at(bx, 0), darken(wall, 0.4));
  for (let x = bx + 14; x < right; x += 22) {
    quad(ctx, at(x, 10), at(x + 1, 10), at(x + 1, 0), at(x, 0), 'rgba(12, 18, 18, 0.32)');
  }

  // Siding lines. They sit behind every opening.
  for (const h of [16, 28, 40, 52, 64, 76]) {
    quad(
      ctx,
      at(bx, h),
      at(right, h),
      at(right, h - 1),
      at(bx, h - 1),
      'rgba(12, 18, 20, 0.24)',
    );
  }

  // Shadow under the eave grounds the roof on the wall.
  quad(
    ctx,
    at(bx, WALL_H),
    at(right, WALL_H),
    at(right, WALL_H - 9),
    at(bx, WALL_H - 9),
    'rgba(6, 10, 12, 0.3)',
  );

  // Corner boards.
  for (const x of [bx, right - 4]) {
    quad(ctx, at(x, WALL_H), at(x + 4, WALL_H), at(x + 4, 10), at(x, 10), lighten(wall, 0.18));
    quad(ctx, at(x, WALL_H), at(x + 1, WALL_H), at(x + 1, 10), at(x, 10), darken(wall, 0.2));
  }

  const winW = Math.max(14, Math.min(22, width * 0.15));
  const upperBottom = 58;
  const upperTop = 72;
  facadeWindow(ctx, front, bx + width * 0.15, winW, upperBottom, upperTop);
  facadeWindow(ctx, front, bx + width * 0.7, winW, upperBottom, upperTop);
  if (width >= 170) {
    facadeWindow(ctx, front, bx + width * 0.12, winW, 16, 32);
    facadeWindow(ctx, front, bx + width * 0.73, winW, 16, 32);
  }

  // A person-sized door under the gable.
  const doorW = Math.min(34, Math.max(24, width * 0.2));
  const doorH = 42;
  const doorX = entry - doorW / 2;
  quad(ctx, at(doorX - 3, doorH + 4), at(doorX + doorW + 3, doorH + 4), at(doorX + doorW + 3, 0), at(doorX - 3, 0), '#2d1d14');
  quad(ctx, at(doorX, doorH), at(doorX + doorW, doorH), at(doorX + doorW, 0), at(doorX, 0), '#70452a');
  quad(ctx, at(doorX + 4, doorH - 4), at(doorX + doorW / 2 - 2, doorH - 4), at(doorX + doorW / 2 - 2, 20), at(doorX + 4, 20), '#875431');
  quad(ctx, at(doorX + doorW / 2 + 2, doorH - 4), at(doorX + doorW - 4, doorH - 4), at(doorX + doorW - 4, 20), at(doorX + doorW / 2 + 2, 20), '#875431');
  quad(ctx, at(doorX + doorW - 8, 22), at(doorX + doorW - 5, 22), at(doorX + doorW - 5, 17), at(doorX + doorW - 8, 17), '#e4c466');
  // A lintel and a worn stone threshold make the door an entrance rather
  // than a brown rectangle painted on a flat wall.
  quad(ctx, at(doorX - 4, doorH + 7), at(doorX + doorW + 4, doorH + 7), at(doorX + doorW + 4, doorH + 1), at(doorX - 4, doorH + 1), '#4a3221');
  quad(ctx, at(doorX - 4, 5), at(doorX + doorW + 4, 5), at(doorX + doorW + 4, 0), at(doorX - 4, 0), lighten('#9a968c', 0.08));
  quad(ctx, at(doorX - 4, 2), at(doorX + doorW + 4, 2), at(doorX + doorW + 4, 0), at(doorX - 4, 0), darken('#9a968c', 0.24));
  quad(ctx, at(bx + 4, 4), at(right - 4, 4), at(right - 4, 0), at(bx + 4, 0), lighten(wall, 0.22));

  // South-facing gable triangle above the wall.
  const gableH = WALL_H + rise - 4;
  const ridge = (bx + right) / 2;
  const apex = at(ridge, gableH);
  tri(ctx, at(bx, WALL_H), at(right, WALL_H), apex, lighten(wall, 0.18));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...at(bx, WALL_H));
  ctx.lineTo(...at(right, WALL_H));
  ctx.lineTo(...apex);
  ctx.closePath();
  ctx.clip();
  for (const h of [88, 96, 104, 112]) {
    quad(ctx, at(bx, h), at(right, h), at(right, h - 1), at(bx, h - 1), 'rgba(12, 18, 20, 0.2)');
  }
  ctx.restore();

  // Half-timber the gable: tie beam, king post and braces. This is the cue
  // that makes the front face read as a real triangular gable rather than a
  // painted wedge above the windows.
  const timber = darken('#5a3a22', 0.18);
  const beam = (a: [number, number], b: [number, number], w = 4) => {
    ctx.save();
    ctx.strokeStyle = timber;
    ctx.lineWidth = w;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.restore();
  };
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...at(bx, WALL_H));
  ctx.lineTo(...at(right, WALL_H));
  ctx.lineTo(...apex);
  ctx.closePath();
  ctx.clip();
  beam(at(bx + 5, WALL_H + 5), at(right - 5, WALL_H + 5), 5);
  beam(at(ridge, WALL_H), at(ridge, gableH), 5);
  beam(at(bx + width * 0.28, WALL_H + 6), at(ridge, WALL_H + rise * 0.46), 4);
  beam(at(right - width * 0.28, WALL_H + 6), at(ridge, WALL_H + rise * 0.46), 4);
  // Vertical battens make the triangular face feel boarded, not painted on.
  for (const f of [0.26, 0.74]) {
    const bxv = bx + width * f;
    const edgeH = WALL_H + rise * (1 - Math.abs(f - 0.5) * 2);
    beam(at(bxv, WALL_H), at(bxv, edgeH - 5), 3);
  }
  ctx.restore();

  // Round attic vent in the gable.
  const ventH = WALL_H + rise * 0.62;
  const [vx, vy] = at(ridge, ventH);
  ctx.beginPath();
  ctx.ellipse(vx, vy, 7, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d8c9aa';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(vx, vy, 5, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#31566c';
  ctx.fill();
  quad(ctx, [vx - 5, vy], [vx + 5, vy], [vx + 5, vy + 1], [vx - 5, vy + 1], '#d8c9aa');
}

function drawGableTrim(ctx: Ctx2, fp: Footprint, baseY: number, roof: string, rise: number): void {
  const { left, right, ridge } = roofShape(fp);
  const front = baseY + TILE;
  const ridgeH = EAVE_H + rise;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [width, color] of [
    [9, darken(roof, 0.46)],
    [4, lighten(roof, 0.36)],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(left - EAVE_H * KX, front - EAVE_H);
    ctx.lineTo(ridge - ridgeH * KX, front - ridgeH);
    ctx.lineTo(right - EAVE_H * KX, front - EAVE_H);
    ctx.stroke();
  }
  ctx.restore();
}

// The ridge pitch, roofing and street detail follow each settlement's trade.
const ROOFS: Record<string, readonly [string, number]> = {
  alder_hollow: ['#966346', 41], slagmoor: ['#506372', 23],
  bellwether: ['#a94e46', 36], saltmarch: ['#527d8d', 28],
  coppervale: ['#508777', 32], highfen: ['#9b8750', 53],
  thornhollow: ['#79445a', 46], vesper_keep: ['#41495f', 20],
  foundry_yard: ['#604d48', 14],
};

/** Details in facade-local pixels, sheared with the wall and above foot level. */
function streetDetail(ctx: Ctx2, id: string, x: number, y: number, w: number): void {
  ctx.save();
  ctx.transform(1, 0, KX, 1, x, y);
  const bar = (left: number, top: number, width: number, height: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(left, top, width, height);
  };
  switch (id) {
    case 'bellwether': // Canvas valance over the market frontage.
      for (let i = 0; i < 12; i++) bar(w * (.08 + i * .07), -55, w * .07 + 1, i % 2 ? 11 : 14, i % 2 ? '#f4dfb8' : '#ab4548');
      break;
    case 'vesper_keep':
      for (const f of [.24, .82]) {
        bar(w*f, -79, 15, 39, '#583555');
        tri(ctx, [w*f,-40], [w*f+15,-40], [w*f+7,-32], '#583555');
        bar(w*f+6,-72,3,23,'#d5ac62');
      }
      break;
    case 'coppervale': case 'foundry_yard':
      for (const f of [.08,.89]) {
        bar(w*f,-80,9,65,'#9b5940'); bar(w*f+2,-80,2,65,'#e1a36e');
        for (const h of [-62,-31]) bar(w*f-2,h,13,4,'#494946');
      }
      break;
    case 'saltmarch': // Rope swags hung from dock pegs.
      ctx.strokeStyle = '#dec9a2'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(6,-62);
      for (let i=0;i<4;i++) ctx.quadraticCurveTo((i+.5)*(w-12)/4+6,-35,(i+1)*(w-12)/4+6,-62);
      ctx.stroke(); break;
    case 'highfen':
      for (let i=5;i<w-4;i+=7) bar(i,-82,5,9+(i%9),'#c0ab6b');
      break;
    case 'slagmoor':
      for (let i=0;i<w;i+=26) bar(i,-14,Math.min(24,w-i),10,'#78818a');
      break;
    case 'thornhollow':
      for (const f of [.15,.70]) {
        bar(w*f-2,-58,28,6,'#5c4033');
        for(let j=0;j<5;j++) {bar(w*f+j*5,-63-j%3,5,7,'#59713e');bar(w*f+j*5,-63-j%3,3,3,'#e69bb1');}
      }
      break;
  }
  ctx.restore();
}

function drawBuildingSlice(ctx: Ctx2, fp: Footprint, y: number, baseY: number, zone: Zone): void {
  const left = fp.x0 * TILE;
  const right = (fp.x1 + 1) * TILE;
  const pal = zone.palette;
  const [tone, pitch] = ROOFS[zone.id] ?? [roofTone(pal), ROOF_RISE];
  // Stable per-house variation: neighbouring roofs belong together, not to a stamp.
  const variant = (fp.x0 + fp.y0 * 3) % 5;
  const roof = mix(tone, variant % 2 ? '#eed0a4' : '#292b33', variant * .035);
  const rise = pitch + variant - 2;
  drawSideWall(ctx, right, baseY, pal.wall);
  drawRoofSlice(ctx, fp, baseY, roof, rise);
  if (y === fp.y1) {
    const door = zone.tiles[y].indexOf('D', fp.x0);
    const entry = door >= fp.x0 && door <= fp.x1 ? (door + .5) * TILE : (left + right) / 2;
    drawFrontFacade(ctx, fp, baseY, pal, rise, entry);
    streetDetail(ctx, zone.id, left, baseY + TILE, right - left);
    drawGableTrim(ctx, fp, baseY, roof, rise);
  }
}

/**
 * Brush under a seam the neighbouring map already hedges. Without it the
 * partner's border row was a bare green strip beside the treeline; with a
 * second full tree row it read as a doubled hedge. A brushy margin makes the
 * two tiles read as one forest edge.
 */
function drawUndergrowth(ctx: Ctx2, X: number, Y: number, pal: ZonePalette, rnd: () => number): void {
  const base = Y + 52;
  const dark = mix(pal.tree, '#16220f', 0.4);
  const light = mix(pal.tree, '#557a3c', 0.28);
  for (let i = 0; i < 5; i++) {
    const cx = X + 7 + i * 12 + (rnd() - 0.5) * 5;
    const w = 8 + rnd() * 5;
    const h = 7 + rnd() * 7;
    tri(ctx, [cx - w, base], [cx, base - h], [cx + w, base], i % 2 ? dark : light);
  }
  quad(ctx, [X, base], [X + TILE, base], [X + TILE, base + 4], [X, base + 4], 'rgba(4, 9, 6, 0.24)');
}

/**
 * Border trees belong to one side of a shared seam only. Both maps used to
 * draw a hedge against the border, so the join showed two trunk rows with a
 * lane between them. The west/north map keeps the treeline; the other side
 * paints brush, and the seam reads as a single believable edge.
 */
export function drawsSeamHedge(zone: Zone, x: number, y: number): boolean {
  if (!edgeScenery(zone, x, y) || tileAt(zone, x, y) !== 'T') return false;
  if (!zone.world) return true;
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  const wx = zone.world.x + x;
  const wy = zone.world.y + y;
  const sides: Array<[number, number, boolean]> = [];
  if (x === 0) sides.push([-1, 0, false]);
  if (x === cols - 1) sides.push([1, 0, true]);
  if (y === 0) sides.push([0, -1, false]);
  if (y === rows - 1) sides.push([0, 1, true]);
  let shared = false;
  for (const [dx, dy, owns] of sides) {
    const other = zoneAtWorld(wx + dx, wy + dy);
    if (!other?.world || other === zone) continue;
    if (tileAt(other, wx + dx - other.world.x, wy + dy - other.world.y) !== 'T') continue;
    shared = true;
    if (owns) return true;
  }
  return !shared;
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
  const top = Y + 30;
  // Timber, tinted a third of the way to the zone's own walls, so a rail line in
  // Vesper Keep's cold stone does not look borrowed from a warm village.
  const rail = mix('#a97f4d', zone.palette.wall, 0.34);
  const F = (fx: number, fy: number) => tileAt(zone, fx, fy) === '=';
  // A fence may never paint a pixel outside its own tile: the tile is the
  // barrier, the pixels either side belong to ground the player can stand on.
  const left = F(x - 1, y);
  const right = F(x + 1, y);
  const up = F(x, y - 1);
  const down = F(x, y + 1);
  const hasH = left || right;
  const hasV = up || down;
  // Which tile of its horizontal run this is. Posts are placed by run position,
  // not once per tile, so a two-tile run reads as one fence and not two panels.
  let runStart = x;
  while (F(runStart - 1, y)) runStart -= 1;
  let runEnd = x;
  while (F(runEnd + 1, y)) runEnd += 1;
  const idx = x - runStart;
  const runLen = runEnd - runStart + 1;

  const post = (px: number) => {
    quad(ctx, [px, base], [px + 5, base], [px + 5, top], [px, top], darken(rail, 0.4));
    quad(ctx, [px, top], [px + 1, top], [px + 1, base], [px, base], lighten(rail, 0.12));
    quad(ctx, [px, top - 2], [px + 5, top - 2], [px + 5, top], [px, top], darken(rail, 0.18));
  };

  // Rails: post to post along the row, stopping at the tile edge only when the
  // run continues, so adjacent tiles join without a seam and without bleed.
  const x0 = left ? X : X + 6;
  const x1 = right ? X + TILE : X + 58;
  if (hasH) {
    quad(ctx, [x0, base], [x1, base], [x1, base + 2], [x0, base + 2], 'rgba(24,34,22,0.26)');
    for (const ry of [Y + 36, Y + 48]) {
      quad(ctx, [x0, ry], [x1, ry], [x1, ry + 4], [x0, ry + 4], rail);
      quad(ctx, [x0, ry], [x1, ry + 1], [x1, ry + 2], [x0, ry + 2], lighten(rail, 0.2));
    }
    // A run that follows a terrace break steps down with the ground. Capping the
    // rail at the break keeps the step reading as a fence built on a slope rather
    // than as two fences that happen to end near each other.
    const stepL = left && terrainHeight(zone, x - 1, y) !== terrainHeight(zone, x, y);
    const stepR = right && terrainHeight(zone, x + 1, y) !== terrainHeight(zone, x, y);
    if (!left || stepL) post(X + 4);
    if (!right || stepR) post(X + 55);
    if (idx % 2 === 0) post(X + 29);
    // A short run is a panel, not part of a long line. A diagonal stay at each
    // capped end braces it, so two posts and a rail read as installed fence
    // rather than a stick lying in the grass.
    if (runLen <= 2) {
      if (!left) {
        quad(ctx, [X + 9, Y + 38], [X + 12, Y + 38], [X + 24, base], [X + 21, base], darken(rail, 0.24));
      }
      if (!right) {
        quad(ctx, [X + 50, Y + 38], [X + 53, Y + 38], [X + 41, base], [X + 38, base], darken(rail, 0.24));
      }
    }
  }

  // A run running north-south is seen edge-on. Its rail lives in the depth
  // direction: it starts one row up — only ever inside another fence tile — and
  // ends on this row's base line, which is exactly where the next tile's rail
  // begins, so a long run has no joint at the row boundary.
  if (hasV) {
    const yTop = up ? Y - 6 : top;
    quad(ctx, [X + 15, yTop], [X + 19, yTop], [X + 19, base], [X + 15, base], 'rgba(24,34,22,0.24)');
    quad(ctx, [X + 30, yTop], [X + 34, yTop], [X + 34, base], [X + 30, base], rail);
    quad(ctx, [X + 30, yTop], [X + 31, yTop], [X + 31, base], [X + 30, base], lighten(rail, 0.16));
    quad(ctx, [X + 30, yTop], [X + 34, yTop], [X + 34, yTop + 2], [X + 30, yTop + 2], darken(rail, 0.3));
    post(X + 26);
  } else if (!hasH) {
    // A lone post: an end marker with a leaning stay, never a two-post panel.
    post(X + 26);
    quad(ctx, [X + 31, Y + 34], [X + 36, Y + 34], [X + 44, base], [X + 38, base], darken(rail, 0.22));
    quad(ctx, [X + 31, Y + 34], [X + 36, Y + 34], [X + 35, Y + 40], [X + 31, Y + 40], rail);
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

function drawWater(ctx: Ctx2, X: number, Y: number, pal: ZonePalette): void {
  const water = pal.water;
  drawGround(ctx, X, Y, 0, water);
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

/** Worn ruts and a few loose stones give the paths a direction and a scale. */
function drawPathWear(
  ctx: Ctx2,
  X: number,
  Y: number,
  zone: Zone,
  x: number,
  y: number,
  rnd: () => number,
): void {
  const up = tileAt(zone, x, y - 1) === '.';
  const down = tileAt(zone, x, y + 1) === '.';
  const left = tileAt(zone, x - 1, y) === '.';
  const right = tileAt(zone, x + 1, y) === '.';
  const vertical = (up || down) && !left && !right;
  const horizontal = (left || right) && !up && !down;

  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#5b4028';
  ctx.lineWidth = 3;
  if (vertical) {
    for (const offset of [20, 44]) {
      ctx.beginPath();
      ctx.moveTo(X + offset, Y);
      ctx.lineTo(X + offset, Y + TILE);
      ctx.stroke();
    }
  } else if (horizontal) {
    for (const offset of [20, 44]) {
      ctx.beginPath();
      ctx.moveTo(X, Y + offset);
      ctx.lineTo(X + TILE, Y + offset);
      ctx.stroke();
    }
  }
  ctx.restore();

  if (rnd() > 0.42) {
    const px = X + 8 + rnd() * 48;
    const py = Y + 10 + rnd() * 40;
    quad(ctx, [px, py], [px + 3, py], [px + 3, py + 2], [px, py + 2], 'rgba(84, 61, 40, 0.34)');
    quad(ctx, [px + 1, py], [px + 3, py], [px + 3, py + 1], [px + 1, py + 1], 'rgba(214, 191, 145, 0.34)');
  }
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
  const gx = zone.world ? zone.world.x + x : x;
  const gy = zone.world ? zone.world.y + y : y;
  const tint = GROUND_TINT.get(zone.id);
  const washed = tint !== undefined;
  drawCliff(ctx, X, Y, h, hSouth, hEast, pal, ch);
  drawGround(ctx, X, Y, h, topColor(ch, pal, rnd, h / TERRACE, gx, gy, tint, GROUND_MIX.get(zone.id)), washed);
  drawTerraceShade(ctx, X, Y, h, hNorth, hWest);
  const top = Y - h;
  const topX = X - h * KX;

  if (ch === '.') drawPathWear(ctx, topX, top, zone, x, y, rnd);

  if (ch === 'w') {
    drawWater(ctx, topX, top, pal);
    // 0.76.194: the shore. A water tile that has land above or below gets a sand lip and a few reeds,
    // placed by the tile's own random source, so the channel edge is broken and varied, not one straight line.
    // 0.76.195: a pond has a shore on all four sides. The channel only needed two, so an open body read as a
    // flat rectangle with one edge; every land side is passed in now.
    const shore = {
      north: zone.tiles[y - 1]?.[x] !== 'w',
      south: zone.tiles[y + 1]?.[x] !== 'w',
      west: zone.tiles[y]?.[x - 1] !== 'w',
      east: zone.tiles[y]?.[x + 1] !== 'w',
    };
    drawShore(ctx, topX, top, pal, shore, rnd);
    return;
  }

  if (ch === 'T') {
    // Border trees never need a live depth strip: collision keeps the player
    // off their tile, and their canopy cannot overlap the next column. Baking
    // them into the ground removes most full-width transparent strips.
    if (edgeScenery(zone, x, y)) {
      if (drawsSeamHedge(zone, x, y)) {
        castShadow(ctx, topX, top, 'tree');
        drawTree(ctx, topX, top, pal, rnd);
      } else {
        drawUndergrowth(ctx, topX, top, pal, rnd);
      }
    }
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
    // 0.76.194: a deck slab over the water, a shadow row under its south edge, and a bank lip at each end
    // where the deck meets land, so the crossing reads as a bridge and not as a plank.
    quad(ctx, [topX, top + 2], [topX + TILE, top + 2], [topX + TILE, top + 16], [topX, top + 16], wood);
    quad(ctx, [topX, top + 15], [topX + TILE, top + 15], [topX + TILE, top + 20], [topX, top + 20], darken(pal.water, 0.5));
    if (zone.tiles[y - 1]?.[x] !== '~') {
      quad(ctx, [topX, top - 1], [topX + TILE, top - 1], [topX + TILE, top + 2], [topX, top + 2], lighten(pal.path, 0.08));
    }
    if (zone.tiles[y + 1]?.[x] !== '~') {
      quad(ctx, [topX, top + 16], [topX + TILE, top + 16], [topX + TILE, top + 19], [topX, top + 19], darken(pal.path, 0.12));
    }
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

/**
 * The shore of a water tile (0.76.194). A sand lip is laid along whichever edge has land on it, and two or
 * three reeds stand on that lip. The reed count and height come from the tile's random source, so a channel
 * edge varies along its length instead of repeating one tile.
 */
function drawShore(
  ctx: Ctx2,
  x: number,
  y: number,
  pal: ZonePalette,
  shore: { north: boolean; south: boolean; west: boolean; east: boolean },
  rnd: () => number,
): void {
  const sand = lighten(pal.path, 0.1);
  const sandDark = darken(pal.path, 0.16);
  // 0.76.195: a wet band just inside the sand, so the water reads as meeting the shore instead of being cut.
  const wet = darken(pal.water, 0.24);
  const pebble = darken(pal.path, 0.3);
  const reed = darken(pal.grass, 0.1);
  const reedTip = lighten(pal.grass, 0.2);
  const reeds = (ex: number, edgeY: number, dir: number): void => {
    // 0.76.196: one shore in three carries no reeds. A long straight bank with a tuft on every tile read as a
    // hedge; skipping a third of them from the tile's own seed leaves a bank with gaps in it.
    if (rnd() < 0.36) return;
    const count = 3 + Math.floor(rnd() * 2);
    for (let i = 0; i < count; i++) {
      const rx = ex + 2 + Math.floor(rnd() * (TILE - 4));
      const h = 3 + Math.floor(rnd() * 3);
      quad(ctx, [rx, edgeY], [rx + 1, edgeY], [rx + 1, edgeY + h * dir], [rx, edgeY + h * dir], reed);
      quad(ctx, [rx, edgeY + h * dir], [rx + 1, edgeY + h * dir], [rx + 1, edgeY + (h + 1) * dir], [rx, edgeY + (h + 1) * dir], reedTip);
    }
  };
  // 0.76.196: a ditch is one tile across, so a three-pixel band on each side would leave four pixels of
  // water and read as a trench with sand in it. When land is on both sides of the row, both bands thin to
  // one pixel of sand and one of wet, which keeps twelve pixels of water.
  const thinNS = shore.north && shore.south;
  const nTop = thinNS ? 1 : 3;
  const sTop = thinNS ? 13 : 13;
  if (shore.north) {
    quad(ctx, [x, y], [x + TILE, y], [x + TILE, y + nTop], [x, y + nTop], sand);
    quad(ctx, [x, y + nTop - 1], [x + TILE, y + nTop - 1], [x + TILE, y + nTop], [x, y + nTop], sandDark);
    quad(ctx, [x, y + nTop], [x + TILE, y + nTop], [x + TILE, y + nTop + 1], [x, y + nTop + 1], wet);
    reeds(x, y, 1);
  }
  if (shore.south) {
    quad(ctx, [x, y + sTop], [x + TILE, y + sTop], [x + TILE, y + 16], [x, y + 16], sand);
    quad(ctx, [x, y + sTop], [x + TILE, y + sTop], [x + TILE, y + sTop + 1], [x, y + sTop + 1], sandDark);
    quad(ctx, [x, y + sTop - 1], [x + TILE, y + sTop - 1], [x + TILE, y + sTop], [x, y + sTop], wet);
    reeds(x, y + 16, -1);
  }
  // 0.76.197: the same rule across a column, so a one-tile puddle keeps its water on the sides too.
  const thinWE = shore.west && shore.east;
  const wLeft = thinWE ? 1 : 3;
  const eLeft = 16 - wLeft;
  if (shore.west) {
    quad(ctx, [x, y], [x + wLeft, y], [x + wLeft, y + 16], [x, y + 16], sand);
    quad(ctx, [x + wLeft - 1, y], [x + wLeft, y], [x + wLeft, y + 16], [x + wLeft - 1, y + 16], sandDark);
    quad(ctx, [x + wLeft, y], [x + wLeft + 1, y], [x + wLeft + 1, y + 16], [x + wLeft, y + 16], wet);
    if (rnd() > 0.4) quad(ctx, [x + wLeft - 2, y + 5 + Math.floor(rnd() * 6)], [x + wLeft - 1, y + 5], [x + wLeft - 1, y + 6], [x + wLeft - 2, y + 6], pebble);
  }
  if (shore.east) {
    quad(ctx, [x + eLeft, y], [x + TILE, y], [x + TILE, y + 16], [x + eLeft, y + 16], sand);
    quad(ctx, [x + eLeft, y], [x + eLeft + 1, y], [x + eLeft + 1, y + 16], [x + eLeft, y + 16], sandDark);
    quad(ctx, [x + eLeft - 1, y], [x + eLeft, y], [x + eLeft, y + 16], [x + eLeft - 1, y + 16], wet);
    if (rnd() > 0.4) quad(ctx, [x + eLeft + 1, y + 5 + Math.floor(rnd() * 6)], [x + eLeft + 2, y + 5], [x + eLeft + 2, y + 6], [x + eLeft + 1, y + 6], pebble);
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
  if (isBuilding(ch)) {
    // Only the west-most tile of a building row paints the slice. The whole
    // width is drawn at once so the ridge, gable and side wall line up.
    let x0 = x;
    while (isBuilding(tileAt(zone, x0 - 1, y))) x0--;
    if (x !== x0) return false;
    let x1 = x;
    while (isBuilding(tileAt(zone, x1 + 1, y))) x1++;
    const rowHasBuilding = (yy: number): boolean => {
      for (let xx = x0; xx <= x1; xx++) if (isBuilding(tileAt(zone, xx, yy))) return true;
      return false;
    };
    let y0 = y;
    while (rowHasBuilding(y0 - 1)) y0--;
    let y1 = y;
    while (rowHasBuilding(y1 + 1)) y1++;
    drawBuildingSlice(ctx, { x0, x1, y0, y1 }, y, baseY, zone);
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

/**
 * One frame's worth of idle work: the next prewarm slice runs when the main
 * thread has a gap, so the board is ready before the zone edge is on screen.
 */
export type IdleSlice = () => Promise<void>;

/** Encode a finished canvas off the hot frame. Blob URLs are same-origin and work in `url(...)`. */
function encodeCanvas(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(canvas.toDataURL('image/png'));
      return;
    }
    canvas.toBlob((blob) => {
      resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png'));
    }, 'image/png');
  });
}

type GroundBuild = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; rnd: () => number };

function startGround(zone: Zone): GroundBuild | null {
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = cols * TILE + (zone.world ? WORLD_BLEED : 0);
  canvas.height = rows * TILE + (zone.world ? WORLD_BLEED_Y : 0);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return { canvas, ctx, rnd: seeded(hashString(zone.id)) };
}

function groundRows(zone: Zone, build: GroundBuild, y0: number, y1: number): void {
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  for (let y = y0; y < Math.min(y1, rows); y++) {
    for (let x = 0; x < cols; x++) drawGroundTile(build.ctx, zone, x, y, build.rnd);
  }
}

function finishGround(zone: Zone, build: GroundBuild): void {
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const ctx = build.ctx;
  // Fill the shear wedge with the zone on the far side of the seam, so the
  // next map continues the same ground instead of a strip of empty stage.
  if (zone.world) {
    for (let y = 0; y < rows; y++) {
      const other = zoneAtWorld(zone.world.x + cols, zone.world.y + y);
      if (!other?.world || other === zone) continue;
      const lx = zone.world.x + cols - other.world.x;
      const ly = zone.world.y + y - other.world.y;
      ctx.save();
      ctx.translate(cols * TILE - lx * TILE, 0);
      drawGroundTile(ctx, other, lx, ly, seeded(hashString(`${other.id}:bleed`)));
      ctx.restore();
    }
    // The same wedge exists at the bottom edge, one bank height tall.
    for (let x = 0; x < cols; x++) {
      const other = zoneAtWorld(zone.world.x + x, zone.world.y + rows);
      if (!other?.world || other === zone) continue;
      const lx = zone.world.x + x - other.world.x;
      const ly = zone.world.y + rows - other.world.y;
      ctx.save();
      ctx.translate(x * TILE - lx * TILE, rows * TILE - ly * TILE);
      drawGroundTile(ctx, other, lx, ly, seeded(hashString(`${other.id}:bleed-y`)));
      ctx.restore();
    }
  }
  if (STARTER_GROUND.has(zone.id)) drawSurfaceEdges(ctx, zone);
}

/** One cached low-poly ground board per zone, at 64 px per tile. */
export function lowPolyZoneImage(zone: Zone): string {
  const cached = mapCache.get(zone.id);
  if (cached) return cached;
  const build = startGround(zone);
  if (!build) return '';
  const rows = zone.tiles.length;
  groundRows(zone, build, 0, rows);
  finishGround(zone, build);
  const image = build.canvas.toDataURL('image/png');
  mapCache.set(zone.id, image);
  return image;
}

export interface TallRow {
  y: number;
  url: string;
}

const tallCache = new Map<string, TallRow[]>();

function buildTallRow(zone: Zone, cols: number, y: number, rnd: () => number): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas');
  canvas.width = cols * TILE + TALL_PAD * 2;
  canvas.height = TALL_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  // Padding on both sides keeps a tall canopy on the west edge from being
  // clipped when the oblique camera shears it left.
  ctx.translate(TALL_PAD, 0);
  let drew = false;
  for (let x = 0; x < cols; x++) {
    const baseY = TALL_TOP - terrainHeight(zone, x, y);
    // The ground plane is squashed on screen; stretch the strip about each
    // tile's base by the same factor so trees and roofs keep their true
    // height instead of shrinking with the depth compression.
    ctx.save();
    ctx.translate(0, baseY);
    ctx.scale(1, 1 / GROUND_DEPTH);
    ctx.translate(0, -baseY);
    if (drawTallTile(ctx, zone, x, y, baseY, rnd)) drew = true;
    ctx.restore();
  }
  return drew ? canvas : null;
}

/**
 * Trees, rocks and buildings live in their own strip per map row so the world
 * can draw them above actors behind them and below actors in front. Each strip
 * is full width with a fixed overhang, tall enough for the pre-stretched
 * roofs at every zone's pitch.
 */
export function lowPolyTallRows(zone: Zone): TallRow[] {
  const cached = tallCache.get(zone.id);
  if (cached) return cached;
  const rows = zone.tiles.length;
  const cols = zone.tiles[0].length;
  const result: TallRow[] = [];
  const rnd = seeded(hashString(`${zone.id}:tall`));
  for (let y = 0; y < rows; y++) {
    const canvas = buildTallRow(zone, cols, y, rnd);
    if (canvas) result.push({ y, url: canvas.toDataURL('image/png') });
  }
  tallCache.set(zone.id, result);
  return result;
}

/**
 * Bake one outdoor zone in small idle slices: a few ground rows per slice,
 * then one tall strip per slice, with each PNG encoded asynchronously into a
 * blob URL. The result is the exact same board the synchronous path builds,
 * cached under the same keys, so entering the zone is a cache hit instead of a
 * long canvas paint plus PNG encode on the entry frame.
 */
export async function prewarmLowPolyZone(zone: Zone, idle: IdleSlice): Promise<void> {
  if (!zone.world) return;
  if (!mapCache.has(zone.id)) {
    const build = startGround(zone);
    if (build) {
      const rows = zone.tiles.length;
      const band = 1;
      for (let y = 0; y < rows && !mapCache.has(zone.id); y += band) {
        groundRows(zone, build, y, y + band);
        if (y + band < rows) await idle();
      }
      if (!mapCache.has(zone.id)) {
        finishGround(zone, build);
        const url = await encodeCanvas(build.canvas);
        if (!mapCache.has(zone.id)) mapCache.set(zone.id, url);
      }
    }
  }
  if (!tallCache.has(zone.id)) {
    const rows = zone.tiles.length;
    const cols = zone.tiles[0].length;
    const result: TallRow[] = [];
    const rnd = seeded(hashString(`${zone.id}:tall`));
    for (let y = 0; y < rows && !tallCache.has(zone.id); y++) {
      const canvas = buildTallRow(zone, cols, y, rnd);
      if (!canvas) continue;
      await idle();
      if (tallCache.has(zone.id)) return;
      const url = await encodeCanvas(canvas);
      result.push({ y, url });
      if (y % 2 === 1) await idle();
    }
    if (!tallCache.has(zone.id)) tallCache.set(zone.id, result);
  }
}

export const WORLD_TALL_TOP = TALL_TOP;
export const WORLD_TALL_PAD = TALL_PAD;
export const WORLD_SHEAR = KX;
