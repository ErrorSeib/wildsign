import { ellipse, get, grid, mix, put, rect, type Grid } from './pixel';
// Tiles keep their authored colours but share the creature lighting rule: warm
// highlights, cool shadows. See `hueLift`/`hueSink` in `palette.ts`.
import { hueLift as lighten, hueSink as darken } from './palette';
import type { ZonePalette } from './zones';
import { activeMode, richTile } from './palette';

export const TILE = 16;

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

/** Neighbour bits for shorelines: 1 up, 2 right, 4 down, 8 left. */
export const EDGE_UP = 1;
export const EDGE_RIGHT = 2;
export const EDGE_DOWN = 4;
export const EDGE_LEFT = 8;

/*
 * 0.76.149 — the interior version of the world art pass.
 *
 * `lowPolyMap.ts` draws outdoor ground at 64 px a cell, so it can paint one light across a cell. An interior is
 * drawn here at 16 px a tile, four times smaller, and every tile is its own little picture. The pass is therefore
 * applied per tile, at the same corners and with smaller numbers, so that a room reads as one lit space instead of a
 * grid of lit squares.
 *
 * The exact numbers, so the next interior pass can follow them without guessing:
 *
 * - Wash: every pixel of the tile is mixed toward the room tint. Default 10% and taken from the zone's own mood. A
 *   room may override the tint and the strength by id in `ROOM_WASH`. Kept low: a room is dim, not hazy.
 * - Light: one diagonal from the top-left corner of each tile to the bottom-right. `x + y <= 6` is the lit corner,
 *   mixed 5% toward `#fff0d2`. The mid plane is untouched. `x + y >= 21` is the shaded corner, mixed 8% toward
 *   `#2e3a5c`. Nothing is a flat fill.
 * - No dither indoors (0.76.150). A 12x9 room is stretched to about 1193x668 px on the stage, so one source pixel is
 *   about 5 screen px and a 2x2 block was about 10: the checker read as a pattern, not a soft step. The three light
 *   bands carry it instead.
 * - Enclosure: a tile that touches a wall is darkened toward `#12131c` in a four-pixel ramp off that side, 10%, 7%,
 *   4%, 2%, so the light falls off toward the walls and the room does not float.
 * - Seam: one pixel between a wall tile and a floor tile, drawn by the wall, never between two tiles of the same kind.
 *   It is `#1a1a2e` at half strength: mixed 50% into the pixel already there, so the line carries half the ink of the
 *   1 px outdoor seam, because here the thinnest line the renderer has is already about 5 screen px wide.
 */
const ROOM_LIT = '#fff0d2';
const ROOM_LIT_MIX = 0.05;
const ROOM_SHADE = '#2e3a5c';
const ROOM_SHADE_MIX = 0.08;
const ROOM_SEAM_MIX = 0.5;
const ROOM_WALL = '#12131c';
const ROOM_WALL_RAMP = [0.1, 0.07, 0.04, 0.02];
export const ROOM_SEAM = '#1a1a2e';

/** The wash of a room that has taken this pass. Any other interior keeps its own flat look. */
export const ROOM_WASH = new Map<string, { tint: string; mix: number }>([
  // Warm and dim: the tint is darker than the forge's own floor, so the room goes warmer without going brighter.
  ['workshop', { tint: '#a0673a', mix: 0.16 }],
  // The vault is the exception: its floor is dark brown, and a low wash over that stays brown, so this room takes a
  // cold blue at 34% before the stone reads blue at all.
  ['bell_vault', { tint: '#3f5375', mix: 0.34 }],
  // The village houses are lived in: warm, and only a little of the fire is missing.
  ['brann_house', { tint: '#b8804a', mix: 0.14 }],
  ['tamsin_house', { tint: '#c09360', mix: 0.13 }],
  // The office and the counting room are worked in, not lived in: cold and dry, with no warmth in the stone at all.
  // Both floors are a warm brown under the boards, so a light cool wash only makes them grey-brown: these two rooms
  // need about half the floor replaced before the stone reads cold, and they take different casts so they stay apart.
  ['quarry_office', { tint: '#5f6f8a', mix: 0.48 }],
  ['counting_room', { tint: '#6f8a80', mix: 0.46 }],
  // The drowned shift is under the water table: the wettest, strangest room in the game, so it takes the strongest
  // wash of any interior and the one with the most blue in it.
  ['drowned_shift', { tint: '#3f7f86', mix: 0.3 }],

  // 0.76.151: the rest of the rooms. Each tint comes from the room's trade and its zone's own colour, and no two rooms
  // in one zone share a tint, so a room can be told from its neighbour by its light alone.
  // Alder Hollow, the vale: green and warm outside, so the rooms are told apart by how much daylight they get.
  ['alder_bridge_office', { tint: '#9aa4a8', mix: 0.52 }],
  ['alder_cooperage', { tint: '#3f4a2e', mix: 0.55 }],
  ['rook_cellar', { tint: '#4a5560', mix: 0.5 }],
  // Bellwether, the bell town: warm cream stone, so the rooms run gold, wool and cold stone.
  ['bell_lamp_room', { tint: '#c99a4e', mix: 0.34 }],
  ['bell_wool_loft', { tint: '#c9bda6', mix: 0.36 }],
  ['bell_vault_ossuary', { tint: '#7a7a86', mix: 0.38 }],
  // Saltmarch: salt and cold, so both rooms are cold and the difference is how wet they are.
  ['salt_net_loft', { tint: '#7f9aa6', mix: 0.42 }],
  ['salt_brine_house', { tint: '#9fb8b8', mix: 0.46 }],
  // Coppervale: copper, so the assay is dust, the mold loft is heat, and the dye works is the one room in the game
  // allowed a strong hue, because dye is the trade.
  ['copper_assay_office', { tint: '#8a6a4e', mix: 0.38 }],
  ['copper_dye_works', { tint: '#8f3f6a', mix: 0.45 }],
  ['copper_mold_loft', { tint: '#a05a3a', mix: 0.4 }],
  // Highfen: fen green, so the apothecary is green and the reed loft is dry reed.
  ['fen_apothecary', { tint: '#5f8a6a', mix: 0.42 }],
  ['fen_reed_loft', { tint: '#8a8a5f', mix: 0.4 }],
  // Thornhollow: dark pine, so the cellar is dark amber, the shed is fresh cut wood and the press is green fruit.
  ['thorn_cider_cellar', { tint: '#5e2f18', mix: 0.55 }],
  ['thorn_grafting_shed', { tint: '#b08a58', mix: 0.46 }],
  ['thorn_press_room', { tint: '#5f7a34', mix: 0.5 }],
]);

/** What a tile needs to know about its room. `near` is which sides touch a wall: 1 up, 2 right, 4 down, 8 left. */
export interface RoomLook {
  tint: string;
  mix: number;
  near: number;
}

/** Wash, light, dither and wall falloff for one 16x16 interior tile. */
function roomPass(g: Grid, room: RoomLook): void {
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const px = g[y][x];
      // Alpha strings are composite shadows, not palette colours; leave them alone.
      if (!px || px[0] !== '#') continue;
      let c = mix(px, room.tint, room.mix);
      const d = x + y;
      if (d <= 6) c = mix(c, ROOM_LIT, ROOM_LIT_MIX);
      else if (d >= 21) c = mix(c, ROOM_SHADE, ROOM_SHADE_MIX);
      let wall = -1;
      if (room.near & EDGE_UP) wall = Math.max(wall, y);
      if (room.near & EDGE_LEFT) wall = Math.max(wall, x);
      if (room.near & EDGE_RIGHT) wall = Math.max(wall, TILE - 1 - x);
      if (room.near & EDGE_DOWN) wall = Math.max(wall, TILE - 1 - y);
      if (wall >= 0 && wall < ROOM_WALL_RAMP.length) c = mix(c, ROOM_WALL, ROOM_WALL_RAMP[wall]);
      put(g, x, y, c);
    }
  }
}

/** Wall 2, floor 0. Doors and stairs are floor: they are walked, and their own art frames them. */
export function roomSurface(ch: string): number {
  return ch === 'H' || ch === 'N' ? 2 : 0;
}

/** One pixel of navy where a wall meets a floor, drawn only by the wall tile. */
export function roomSeams(map: Grid, tiles: string[]): void {
  const rows = tiles.length;
  const cols = tiles[0].length;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const here = roomSurface(tiles[y][x]);
      if (here === 0) continue;
      const side = (dx: number, dy: number): boolean => {
        const nx = x + dx;
        const ny = y + dy;
        if (ny < 0 || ny >= rows || nx < 0 || nx >= cols) return false;
        return roomSurface(tiles[ny][nx]) < here;
      };
      // Half ink: the pixel that is already there, mixed halfway to navy, so the line reads as a soft edge at the
      // wall base instead of a five-screen-pixel bar.
      const edge = (px: number, py: number): void => {
        const under = get(map, px, py);
        if (under && under[0] === '#') put(map, px, py, mix(under, ROOM_SEAM, ROOM_SEAM_MIX));
      };
      for (let i = 0; i < TILE; i++) {
        if (side(0, -1)) edge(x * TILE + i, y * TILE);
        if (side(0, 1)) edge(x * TILE + i, y * TILE + TILE - 1);
        if (side(-1, 0)) edge(x * TILE, y * TILE + i);
        if (side(1, 0)) edge(x * TILE + TILE - 1, y * TILE + i);
      }
    }
  }
}

/** 16x16 GBA tile. Drawn at 4x in the world. */
export function tileGrid(
  ch: string,
  pal: ZonePalette,
  variant: number,
  roof = false,
  edges = 0,
  frame = 0,
  room?: RoomLook,
): Grid {
  const g = grid(TILE, TILE);
  const rnd = seeded(variant * 977 + ch.charCodeAt(0) * 31 + 7);
  // 0.76.57: the ground goes onto the rich palette too, one step behind the creatures in saturation,
  // so the creature stays the brightest thing on screen.
  if (activeMode() !== 'old') {
    pal = Object.fromEntries(
      Object.entries(pal).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('#') ? richTile(v) : v]),
    ) as ZonePalette;
  }

  const speckle = (base: string, n: number, spread: number) => {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(rnd() * TILE);
      const y = Math.floor(rnd() * TILE);
      put(g, x, y, rnd() > 0.5 ? lighten(base, spread) : darken(base, spread));
    }
  };

  /** A ground tile: flat colour, optionally dusted. Most outdoor tiles start here. */
  const fill = (color: string, n = 0, spread = 0.07): void => {
    rect(g, 0, 0, TILE, TILE, color);
    if (n) speckle(color, n, spread);
  };

  /** One flower: a stem, a two-pixel head and a shadowed petal, on a 1px sway. */
  const bloom = (x: number, y: number, color: string, sway: number): void => {
    rect(g, x, y + 1, 1, 3, darken(pal.grass, 0.04));
    put(g, x + sway, y, color);
    put(g, x + 1 + sway, y, lighten(color, 0.3));
    put(g, x + sway, y - 1, darken(color, 0.12));
    put(g, x, y + 1, lighten(pal.grass, 0.1));
  };

  switch (ch) {
    case ' ':
      rect(g, 0, 0, TILE, TILE, '#07090d');
      break;

    case '.': {
      const base = pal.path;
      fill(base, 6, 0.08);
      // pebbles
      put(g, 4, 11, darken(base, 0.22));
      put(g, 11, 5, lighten(base, 0.16));
      put(g, 12, 6, darken(base, 0.14));
      // 0.76.194: a worn two-tone lip wherever the path meets something else, plus scattered grit, so a path
      // edge is a transition and not a straight line. The grit is placed from the tile's own seed.
      const lip = lighten(base, 0.14);
      const lipDark = darken(base, 0.2);
      if (edges & EDGE_UP) {
        rect(g, 0, 0, TILE, 1, lip);
        rect(g, 0, 1, TILE, 1, lipDark);
      }
      if (edges & EDGE_DOWN) {
        rect(g, 0, TILE - 1, TILE, 1, lipDark);
        rect(g, 0, TILE - 2, TILE, 1, lip);
      }
      for (let i = 0; i < 3; i++) {
        const gx = Math.floor(rnd() * TILE);
        const gy = Math.floor(rnd() * TILE);
        put(g, gx, gy, i % 2 ? lip : lipDark);
      }
      break;
    }

    case ',': {
      const base = pal.ground;
      fill(base, 8, 0.07);
      for (let i = 0; i < 3; i++) {
        const x = 2 + Math.floor(rnd() * 12);
        const y = 3 + Math.floor(rnd() * 11);
        put(g, x, y, darken(pal.grass, 0.05));
        put(g, x, y + 1, darken(pal.grass, 0.18));
      }
      break;
    }

    case 'g': {
      // Tall grass is drawn as dense tufts over the normal ground, so a patch
      // blends into the field instead of reading as a filled rectangle. Blades
      // lean by one pixel between frames, which is the whole wind cycle.
      rect(g, 0, 0, TILE, TILE, pal.grass);
      speckle(pal.grass, 5, 0.07);
      const root = darken(pal.grass, 0.34);
      const mid = lighten(pal.grass, 0.18);
      const tip = lighten(pal.grass, 0.5);
      const deep = darken(pal.grass, 0.12);
      const lean = frame === 1 ? 1 : frame === 2 ? -1 : 0;
      // Blades thin out where the patch meets open ground, so a clump fades
      // into the field instead of ending on a straight tile edge.
      const thin = (x: number, y: number, h: number): boolean => {
        if (edges & EDGE_LEFT && x < 4) return true;
        if (edges & EDGE_RIGHT && x > TILE - 5) return true;
        if (edges & EDGE_DOWN && y > TILE - 5) return true;
        if (edges & EDGE_UP && y - h < 4) return true;
        return false;
      };
      for (let i = 0; i < 16; i++) {
        const x = Math.floor(rnd() * 14);
        const y = 4 + Math.floor(rnd() * 11);
        const h = 4 + Math.floor(rnd() * 4);
        if (thin(x, y, h)) continue;
        rect(g, x, y - h, 1, h, mid);
        put(g, x, y - h + 1, tip);
        put(g, x + lean, y - h - 1, tip);
        put(g, x, y, root);
        if (x + 3 < TILE) {
          rect(g, x + 3, y - h + 2, 1, Math.max(1, h - 2), deep);
          put(g, x + lean, y - h + 1, mid);
          put(g, x + 3, y, root);
        }
      }
      break;
    }

    case 'w': {
      rect(g, 0, 0, TILE, TILE, pal.water);
      const wave = lighten(pal.water, 0.28);
      const deep = darken(pal.water, 0.16);
      for (let y = 2; y < TILE; y += 6) {
        for (let x = 0; x < TILE; x++) {
          const p = (x + y + frame * 3) % 8;
          if (p < 3) put(g, x, y, wave);
          else if (p === 5) put(g, x, y, deep);
        }
      }
      // Highlights that drift downstream, one per frame of the loop.
      for (let i = 0; i < 5; i++) {
        const sx = 1 + ((i * 5 + frame * 2) % 13);
        const sy = 2 + ((i * 7 + frame * 3) % 12);
        put(g, sx, sy, lighten(pal.water, 0.55));
        put(g, sx + 1, sy, lighten(pal.water, 0.36));
      }
      // Bank wherever the water meets land, so a river has a shore instead of
      // ending in a straight edge.
      const bank = lighten(pal.path, 0.06);
      const bankDark = darken(pal.path, 0.18);
      const lip = darken(pal.water, 0.38);
      if (edges & EDGE_UP) {
        rect(g, 0, 0, TILE, 2, bank);
        rect(g, 0, 1, TILE, 1, bankDark);
        rect(g, 0, 2, TILE, 1, lip);
      }
      if (edges & EDGE_RIGHT) {
        rect(g, TILE - 2, 0, 2, TILE, bank);
        rect(g, TILE - 2, 0, 1, TILE, bankDark);
        rect(g, TILE - 3, 0, 1, TILE, lip);
      }
      if (edges & EDGE_DOWN) {
        rect(g, 0, TILE - 2, TILE, 2, bank);
        rect(g, 0, TILE - 2, TILE, 1, bankDark);
        rect(g, 0, TILE - 3, TILE, 1, lip);
      }
      if (edges & EDGE_LEFT) {
        rect(g, 0, 0, 2, TILE, bank);
        rect(g, 1, 0, 1, TILE, bankDark);
        rect(g, 2, 0, 1, TILE, lip);
      }
      break;
    }

    case 'T': {
      rect(g, 0, 0, TILE, TILE, pal.ground);
      speckle(pal.ground, 4, 0.06);
      // Variants shift the canopy, so a row of trees is not machine-stamped.
      const cx = 7 + (variant % 2);
      const cy = variant === 2 ? 6 : 7;
      const rx = 6 + (variant === 1 ? 1 : 0);
      const ry = 5 + (variant === 2 ? 1 : 0);
      // Trunk first, then a cast shadow, then the canopy on top.
      rect(g, cx - 1, cy + 3, 3, 6, '#5a3a22');
      rect(g, cx - 1, cy + 3, 1, 6, '#3f2716');
      ellipse(g, cx + 1, cy + ry - 1, rx, Math.max(2, ry - 2), darken(pal.grass, 0.32));
      ellipse(g, cx, cy, rx, ry, pal.tree);
      ellipse(g, cx - 2, cy - 2, 4, 3, lighten(pal.tree, 0.18));
      ellipse(g, cx + 3, cy + 1, 4, 3, darken(pal.tree, 0.22));
      put(g, cx - 3, cy - 4, lighten(pal.tree, 0.3));
      put(g, cx + 4, cy + 3, darken(pal.tree, 0.3));
      break;
    }

    case 'H': {
      rect(g, 0, 0, TILE, TILE, pal.wall);
      const timber = mix(pal.wall, '#3a2717', 0.72);
      const timberDark = darken(timber, 0.24);
      if (roof) {
        const shingle = darken(pal.wall, 0.46);
        rect(g, 0, 0, TILE, TILE, shingle);
        // Staggered shingle courses with a lit top and a shadowed lip.
        for (let ry = 1; ry < TILE; ry += 4) {
          rect(g, 0, ry, TILE, 1, darken(shingle, 0.3));
          rect(g, 0, ry + 1, TILE, 1, lighten(shingle, 0.14));
          const off = ((ry / 4) | 0) % 2 ? 2 : 0;
          for (let x = off; x < TILE; x += 4) rect(g, x, ry + 2, 1, 2, darken(shingle, 0.22));
        }
        // Ridge cap and the eave that overhangs the wall below.
        rect(g, 0, 0, TILE, 1, lighten(shingle, 0.3));
        rect(g, 0, TILE - 3, TILE, 3, darken(shingle, 0.5));
        rect(g, 0, TILE - 1, TILE, 1, darken(shingle, 0.62));
        // Rafter tails break the eave into an actual overhang.
        for (let x = 1; x < TILE; x += 4) {
          rect(g, x, TILE - 4, 2, 3, timber);
          put(g, x, TILE - 4, lighten(timber, 0.18));
        }
        // Bargeboards only appear where the roof ends, so terraces stay joined.
        if (edges & EDGE_LEFT) {
          rect(g, 0, 0, 2, TILE, timber);
          rect(g, 1, 0, 1, TILE, timberDark);
        }
        if (edges & EDGE_RIGHT) {
          rect(g, TILE - 2, 0, 2, TILE, timber);
          rect(g, TILE - 3, 0, 1, TILE, timberDark);
        }
        // One weathered chimney and one attic window per roof run at most.
        if (edges & EDGE_LEFT) {
          rect(g, 9, 0, 4, 7, mix(pal.wall, '#8c6a55', 0.5));
          rect(g, 8, 0, 6, 2, darken(timber, 0.12));
          rect(g, 9, 2, 3, 1, '#2b2621');
          put(g, 9, 3, '#2b2621');
        }
        if (edges & EDGE_RIGHT) {
          rect(g, 4, 2, 7, 5, timberDark);
          rect(g, 5, 3, 5, 3, '#5f97b8');
          put(g, 6, 3, '#b8e2ef');
          rect(g, 4, 6, 7, 1, timber);
        }
        if (variant === 0) {
          put(g, 3, TILE - 5, mix(pal.tree, shingle, 0.35));
          put(g, 4, TILE - 4, mix(pal.tree, shingle, 0.5));
          put(g, 12, TILE - 6, mix(pal.tree, shingle, 0.4));
        }
      } else {
        // Timber-framed wall: plaster panels between a beam frame, a stone
        // footing where the house meets the ground, and a proud window sill.
        for (let y = 4; y < TILE - 2; y += 4) rect(g, 0, y, TILE, 1, darken(pal.wall, 0.14));
        rect(g, 0, 0, TILE, 1, lighten(pal.wall, 0.24));
        rect(g, 0, 1, TILE, 2, timber);
        rect(g, 0, 2, TILE, 1, timberDark);
        if (edges & EDGE_LEFT) {
          rect(g, 0, 0, 2, TILE, timber);
          rect(g, 1, 0, 1, TILE, timberDark);
        }
        if (edges & EDGE_RIGHT) {
          rect(g, TILE - 2, 0, 2, TILE, timber);
          rect(g, TILE - 3, 0, 1, TILE, timberDark);
        }
        // Thin studs at every tile seam break long walls into bays instead of
        // one flat plank run.
        rect(g, 0, 2, 1, 10, timberDark);
        rect(g, TILE - 1, 2, 1, 10, timberDark);
        if (edges & EDGE_DOWN) {
          const footing = mix(pal.path, '#77736a', 0.55);
          rect(g, 0, 12, TILE, 4, footing);
          rect(g, 0, 12, TILE, 1, lighten(footing, 0.18));
          rect(g, 2, 14, 4, 1, darken(footing, 0.18));
          rect(g, 9, 13, 3, 1, darken(footing, 0.22));
        }
        if (variant === 3) {
          const wx = 3;
          const wy = 3;
          rect(g, wx - 1, wy - 1, 12, 10, timberDark);
          rect(g, wx, wy, 10, 8, '#2b4358');
          rect(g, wx + 1, wy + 1, 8, 6, '#5f97b8');
          rect(g, wx + 1, wy + 1, 8, 1, '#b8e2ef');
          rect(g, wx + 4, wy + 1, 1, 6, '#20303d');
          rect(g, wx + 1, wy + 4, 8, 1, '#20303d');
          rect(g, wx - 1, wy + 8, 12, 2, timber);
          rect(g, wx, wy + 10, 10, 4, '#6b4327');
          rect(g, wx, wy + 10, 10, 1, '#8f5e35');
          for (const [fx, fy, fc] of [
            [4, 12, '#ffd9e6'],
            [7, 11, '#ffe9a8'],
            [10, 12, '#c9a6ff'],
            [12, 13, '#ffd9e6'],
          ] as [number, number, string][]) {
            put(g, fx, fy, fc);
            put(g, fx, fy + 1, darken(fc, 0.22));
          }
        } else if (variant === 1 && edges & EDGE_RIGHT) {
          // A wall lantern beside a door or alley, with a warm pool below it.
          rect(g, 11, 3, 2, 7, timberDark);
          rect(g, 10, 4, 4, 4, '#3a2d24');
          rect(g, 11, 5, 2, 2, '#f0c46a');
          put(g, 13, 7, 'rgba(240,196,106,0.55)');
          put(g, 12, 8, '#b8964c');
        } else if (variant === 2 && edges & EDGE_LEFT) {
          // Ivy creeping up the cool side of a house.
          const ivy = mix(pal.tree, pal.grass, 0.45);
          for (let i = 0; i < 5; i++) {
            put(g, 2 + (i % 2), 5 + i * 2, ivy);
            put(g, 4 + (i % 2), 6 + i * 2, lighten(ivy, 0.22));
          }
        }
      }
      break;
    }

    case 'D': {
      // Door: frame, lintel, boards, handles, a little sky-lit pane and a step.
      rect(g, 0, 0, TILE, TILE, pal.wall);
      const door = '#503525';
      const doorDark = '#33200f';
      const trim = '#9a7448';
      rect(g, 1, 1, 14, 14, doorDark);
      rect(g, 2, 2, 12, 12, door);
      rect(g, 2, 2, 12, 1, '#6b4a2a');
      for (let x = 5; x < 14; x += 4) rect(g, x, 2, 1, 12, doorDark);
      rect(g, 2, 8, 12, 1, trim);
      rect(g, 3, 12, 3, 1, '#b8964c');
      rect(g, 10, 12, 3, 1, '#b8964c');
      rect(g, 3, 3, 4, 4, '#2b4358');
      rect(g, 4, 4, 2, 2, '#5f97b8');
      put(g, 4, 4, '#b8e2ef');
      put(g, 10, 7, '#e0c070');
      put(g, 10, 8, '#b8964c');
      rect(g, 0, 14, 16, 2, mix(pal.path, '#77736a', 0.45));
      rect(g, 0, 14, 16, 1, lighten(mix(pal.path, '#77736a', 0.45), 0.2));
      break;
    }

    case 'v': {
      // A bank you hop down: grass overhang on top, exposed soil face under it,
      // and shadow pooled at the foot. Reads as a drop in the ground, not a prop.
      fill(pal.ground, 4, 0.05);
      const turf = lighten(pal.grass, 0.04);
      const turfLit = lighten(pal.grass, 0.34);
      const soil = '#6f4d33';
      rect(g, 0, 0, TILE, 5, turf);
      for (let x = 1; x < TILE; x += 4) {
        put(g, x, 0, turfLit);
        put(g, x + 1, 1, lighten(pal.grass, 0.18));
        put(g, x + 2, 0, lighten(pal.grass, 0.1));
      }
      rect(g, 0, 5, TILE, 1, darken(pal.grass, 0.5));
      rect(g, 0, 6, TILE, 7, soil);
      rect(g, 0, 6, TILE, 1, lighten(soil, 0.24));
      for (let i = 0; i < 6; i++) {
        const cx = 1 + ((i * 5) % 14);
        rect(g, cx, 7 + (i % 3), 1, 2 + (i % 2), darken(soil, 0.3));
      }
      put(g, 3, 11, lighten(soil, 0.16));
      put(g, 11, 10, lighten(soil, 0.1));
      rect(g, 0, 13, TILE, 3, darken(pal.ground, 0.34));
      rect(g, 0, 13, TILE, 1, darken(pal.ground, 0.46));
      break;
    }

    case 'R': {
      // 0.76.194: one continuous contact shadow along the bottom of the tile, and the top face lifted a step,
      // so a cluster of these tiles reads as stones on the floor and not as a stain in it.
      fill(pal.ground);
      const stone = '#8b8b8b';
      rect(g, 0, TILE - 3, TILE, 3, darken(pal.ground, 0.42));
      rect(g, 0, TILE - 2, TILE, 2, darken(pal.ground, 0.5));
      ellipse(g, 8, 9, 7, 4, stone);
      ellipse(g, 8, 8, 6, 3, lighten(stone, 0.16));
      ellipse(g, 6, 7, 3, 2, lighten(stone, 0.34));
      ellipse(g, 10, 11, 4, 2, darken(stone, 0.3));
      put(g, 5, 12, darken(stone, 0.12));
      put(g, 11, 6, lighten(stone, 0.45));
      break;
    }

    case 'F': {
      // Meadow: a few flowers scattered over open ground.
      fill(pal.ground);
      const blooms: [number, number, string][] = [
        [3, 5, '#ffd9e6'],
        [10, 3, '#ffe9a8'],
        [11, 10, '#c9a6ff'],
        [5, 11, '#ffd9e6'],
      ];
      const sway = frame === 1 ? -1 : 0;
      for (const [x, y, c] of blooms) bloom(x, y, c, sway);
      break;
    }

    case '=': {
      // Split-rail fence. Rails only run toward neighbouring fence, and every
      // tile keeps a post, so a boundary turns a corner instead of stamping
      // identical posts in a row.
      fill(pal.ground, 4, 0.05);
      const rail = '#a97f4d';
      const railDark = darken(rail, 0.34);
      const railLit = lighten(rail, 0.2);
      // An edge bit means the neighbour is NOT fence, so a rail is drawn where
      // the bit is clear: runs join up, and a lone post stays a lone post.
      for (const ry of [4, 10]) {
        if (!(edges & EDGE_LEFT)) {
          rect(g, 0, ry, 8, 2, rail);
          rect(g, 0, ry, 8, 1, railLit);
          rect(g, 0, ry + 1, 8, 1, railDark);
        }
        if (!(edges & EDGE_RIGHT)) {
          rect(g, 8, ry, 8, 2, rail);
          rect(g, 8, ry, 8, 1, railLit);
          rect(g, 8, ry + 1, 8, 1, railDark);
        }
      }
      if (!(edges & EDGE_UP)) {
        rect(g, 6, 0, 2, 8, rail);
        rect(g, 6, 0, 1, 8, railLit);
      }
      if (!(edges & EDGE_DOWN)) {
        rect(g, 6, 8, 2, 8, rail);
        rect(g, 6, 8, 1, 8, railLit);
      }
      rect(g, 6, 2, 4, 13, rail);
      rect(g, 6, 2, 1, 13, railLit);
      rect(g, 9, 2, 1, 13, railDark);
      rect(g, 6, 2, 4, 1, lighten(rail, 0.35));
      rect(g, 6, 14, 4, 1, darken(rail, 0.5));
      rect(g, 6, 15, 4, 1, darken(pal.ground, 0.34));
      break;
    }

    case 'c': {
      // A cluster rather than one boulder, so a run of them reads as scree.
      fill(pal.ground, 4, 0.06);
      const rock = '#8d8b86';
      const rockDark = darken(rock, 0.36);
      ellipse(g, 6, 10, 5, 4, rockDark);
      ellipse(g, 6, 9, 5, 4, rock);
      ellipse(g, 5, 8, 2, 2, lighten(rock, 0.3));
      ellipse(g, 11, 12, 4, 3, rockDark);
      ellipse(g, 11, 11, 4, 3, lighten(rock, 0.06));
      ellipse(g, 10, 10, 2, 1, lighten(rock, 0.32));
      ellipse(g, 12, 6, 3, 2, darken(rock, 0.18));
      put(g, 12, 5, lighten(rock, 0.22));
      put(g, 4, 13, darken(pal.ground, 0.3));
      put(g, 13, 14, darken(pal.ground, 0.3));
      break;
    }

    case 'f': {
      // A planted bed: nine blooms so the tile reads as one mass.
      fill(pal.ground, 5, 0.06);
      const sway = frame === 1 ? -1 : frame === 2 ? 1 : 0;
      const petals = ['#ffd9e6', '#ffe9a8', '#c9a6ff', '#ffb3c7', '#f2eeff'];
      for (let i = 0; i < 9; i++) {
        const x = 1 + Math.floor(rnd() * 12);
        const y = 3 + Math.floor(rnd() * 10);
        bloom(x, y, petals[i % petals.length], sway);
      }
      break;
    }

    case 's': {
      // Worn stone steps: lit tread, shadowed riser, grass cheeks at the sides.
      fill(pal.ground, 4, 0.05);
      const stone = '#9a968c';
      const stoneLit = lighten(stone, 0.24);
      const stoneDark = darken(stone, 0.42);
      for (let i = 0; i < 4; i++) {
        const y = 2 + i * 3;
        rect(g, 2, y, 12, 2, stone);
        rect(g, 2, y, 12, 1, stoneLit);
        rect(g, 2, y + 2, 12, 1, stoneDark);
        put(g, 5 + ((i * 5) % 7), y + 1, darken(stone, 0.2));
      }
      rect(g, 0, 0, 2, TILE, darken(pal.ground, 0.24));
      rect(g, 14, 0, 2, TILE, darken(pal.ground, 0.24));
      break;
    }

    case 'b': {
      // A bunk seen from above: frame, mattress, pillow at the head.
      rect(g, 0, 0, TILE, TILE, pal.wall);
      rect(g, 1, 1, 14, 14, '#5a3a22');
      rect(g, 2, 2, 12, 12, '#e6dfd0');
      rect(g, 2, 2, 12, 5, '#f2ecdf');
      rect(g, 4, 3, 5, 3, '#ffffff');
      rect(g, 4, 3, 5, 1, '#d8d2c4');
      rect(g, 2, 7, 12, 7, '#7c5a76');
      rect(g, 2, 7, 12, 1, '#95708f');
      for (let x = 3; x < 14; x += 4) rect(g, x, 8, 1, 6, '#6a4a64');
      rect(g, 0, 0, TILE, 1, darken(pal.wall, 0.3));
      break;
    }

    case 'k': {
      // A crate or counter: slatted lid, iron band, shadow at the foot.
      rect(g, 0, 0, TILE, TILE, pal.wall);
      rect(g, 1, 3, 14, 10, '#9a7448');
      rect(g, 1, 3, 14, 2, '#b28a5a');
      rect(g, 1, 11, 14, 2, '#6b4a2a');
      for (let x = 3; x < 14; x += 4) rect(g, x, 5, 1, 5, '#7c5a38');
      rect(g, 1, 7, 14, 1, '#4a3120');
      rect(g, 6, 5, 4, 3, '#3a3a3a');
      rect(g, 7, 6, 2, 1, '#8a8a8a');
      rect(g, 1, 13, 14, 2, darken(pal.wall, 0.34));
      break;
    }

    case '1': {
      // Cold flagstone: big slabs, dark mortar, chipped corners. Used by the
      // cellar, the brine house and the ossuary rather than one global floor.
      const slab = mix(pal.ground, '#8f8b80', 0.38);
      rect(g, 0, 0, TILE, TILE, darken(slab, 0.32));
      for (let y = 0; y < TILE; y += 8) {
        for (let x = 0; x < TILE; x += 8) {
          const off = (y / 8) % 2 ? 4 : 0;
          const bx = (x + off) % TILE;
          rect(g, bx + 1, y + 1, 6, 6, slab);
          rect(g, bx + 1, y + 1, 6, 1, lighten(slab, 0.15));
          rect(g, bx + 1, y + 6, 6, 1, darken(slab, 0.2));
        }
      }
      put(g, 3, 10, darken(slab, 0.32));
      put(g, 12, 3, lighten(slab, 0.2));
      break;
    }

    case '2': {
      // Warm plank floor: long boards, nails at the joists, a little grain.
      const wood = mix(pal.ground, '#a06a3c', 0.4);
      rect(g, 0, 0, TILE, TILE, wood);
      for (let y = 0; y < TILE; y += 4) {
        rect(g, 0, y, TILE, 1, darken(wood, 0.28));
        rect(g, 0, y + 1, TILE, 1, lighten(wood, 0.12));
        put(g, (y * 3) % 15, y + 2, darken(wood, 0.34));
        put(g, (y * 7 + 5) % 15, y + 2, lighten(wood, 0.22));
      }
      rect(g, 0, 15, TILE, 1, darken(wood, 0.42));
      break;
    }

    case '3': {
      // Packed earth and moss: the fen rooms are older than their floorboards.
      const earth = mix(pal.ground, '#63543b', 0.32);
      rect(g, 0, 0, TILE, TILE, earth);
      speckle(earth, 10, 0.09);
      for (const [x, y] of [[2, 4], [7, 2], [11, 9], [5, 13], [13, 12]] as const) {
        rect(g, x, y, 2, 1, darken(pal.grass, 0.1));
        put(g, x + 1, y - 1, lighten(pal.grass, 0.16));
      }
      put(g, 8, 14, darken(earth, 0.3));
      break;
    }

    case '4': {
      // Glazed checker tile. The assay office and dye works get a floor that
      // looks scrubbed, not a recoloured patch of dirt.
      const light = mix(pal.path, '#d8cfb6', 0.34);
      const dark = mix(pal.wall, '#7a4a3a', 0.28);
      for (let y = 0; y < TILE; y += 8) {
        for (let x = 0; x < TILE; x += 8) {
          const tile = (x / 8 + y / 8) % 2 ? dark : light;
          rect(g, x, y, 8, 8, tile);
          rect(g, x, y, 8, 1, lighten(tile, 0.16));
          rect(g, x, y + 7, 8, 1, darken(tile, 0.22));
        }
      }
      rect(g, 0, 0, 1, TILE, darken(light, 0.35));
      rect(g, 0, 0, TILE, 1, darken(light, 0.35));
      break;
    }

    case '5': {
      // Iron catwalk: open grating with rivets and a worn centre lane.
      const iron = mix(pal.ground, '#59636a', 0.45);
      rect(g, 0, 0, TILE, TILE, darken(iron, 0.4));
      for (let y = 2; y < TILE; y += 4) {
        rect(g, 0, y, TILE, 2, iron);
        rect(g, 0, y, TILE, 1, lighten(iron, 0.2));
        rect(g, 0, y + 2, TILE, 1, darken(pal.ground, 0.5));
      }
      for (let x = 2; x < TILE; x += 5) {
        rect(g, x, 0, 1, TILE, darken(iron, 0.26));
        put(g, x, 4, lighten(iron, 0.35));
        put(g, x, 12, lighten(iron, 0.35));
      }
      break;
    }

    case '7': {
      // Plank stair treads, lit at the nose and shadowed under it.
      const step = mix(pal.ground, '#a06a3c', 0.36);
      rect(g, 0, 0, TILE, TILE, darken(step, 0.3));
      for (let y = 1; y < TILE; y += 5) {
        rect(g, 1, y, 14, 3, step);
        rect(g, 1, y, 14, 1, lighten(step, 0.22));
        rect(g, 1, y + 3, 14, 1, darken(step, 0.32));
        put(g, 13, y + 1, darken(step, 0.42));
      }
      break;
    }

    case '8': {
      // Stone stair treads for the cellar and the split-level office.
      const step = mix(pal.path, '#9a968c', 0.45);
      rect(g, 0, 0, TILE, TILE, darken(step, 0.34));
      for (let y = 1; y < TILE; y += 5) {
        rect(g, 1, y, 14, 3, step);
        rect(g, 1, y, 14, 1, lighten(step, 0.2));
        rect(g, 1, y + 3, 14, 1, darken(step, 0.3));
        put(g, 5, y + 1, darken(step, 0.26));
        put(g, 11, y + 2, lighten(step, 0.2));
      }
      break;
    }

    case 'N': {
      // A niche wall: a row of arched recesses with a shelf and a small bell.
      // Used by the ossuary; blocked, like every other wall.
      rect(g, 0, 0, TILE, TILE, pal.wall);
      rect(g, 0, 0, TILE, 1, lighten(pal.wall, 0.25));
      for (let x = 2; x < TILE; x += 7) {
        rect(g, x, 3, 5, 9, darken(pal.wall, 0.48));
        rect(g, x, 2, 5, 2, darken(pal.wall, 0.3));
        rect(g, x + 1, 4, 3, 5, '#171412');
        rect(g, x, 11, 5, 1, lighten(pal.wall, 0.16));
        put(g, x + 2, 8, '#b8964c');
        put(g, x + 2, 9, '#e0c070');
      }
      break;
    }

    case 'M': {
      // The doormat inside a hub room: a woven rectangle with a worn centre.
      // It is walkable, so it can sit exactly under the return path.
      fill(pal.ground);
      rect(g, 2, 4, 12, 9, '#6b4a2a');
      rect(g, 2, 4, 12, 1, '#b8964c');
      rect(g, 2, 12, 12, 1, '#3a2a1c');
      for (let x = 3; x < 14; x += 3) rect(g, x, 5, 1, 7, '#8a6238');
      for (let x = 3; x < 14; x += 3) put(g, x, 4, '#d3a162');
      rect(g, 1, 13, 2, 1, '#6b4a2a');
      rect(g, 13, 13, 2, 1, '#6b4a2a');
      break;
    }

    case '~': {
      const wood = '#9a7448';
      rect(g, 0, 0, TILE, TILE, wood);
      for (let y = 3; y < TILE; y += 4) rect(g, 0, y, TILE, 1, darken(wood, 0.3));
      rect(g, 0, 0, TILE, 1, lighten(wood, 0.16));
      put(g, 3, 1, '#6b4a2a');
      put(g, 12, 7, '#6b4a2a');
      break;
    }

    default:
      rect(g, 0, 0, TILE, TILE, pal.ground);
  }

  if (room) roomPass(g, room);

  return g;
}
