import { darken, ellipse, grid, lighten, put, rect, type Grid } from './pixel';
import type { ZonePalette } from './zones';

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

/** 16x16 GBA tile. Drawn at 4x in the world. */
export function tileGrid(
  ch: string,
  pal: ZonePalette,
  variant: number,
  roof = false,
  edges = 0,
  frame = 0,
): Grid {
  const g = grid(TILE, TILE);
  const rnd = seeded(variant * 977 + ch.charCodeAt(0) * 31 + 7);

  const speckle = (base: string, n: number, spread: number) => {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(rnd() * TILE);
      const y = Math.floor(rnd() * TILE);
      put(g, x, y, rnd() > 0.5 ? lighten(base, spread) : darken(base, spread));
    }
  };

  switch (ch) {
    case ' ':
      rect(g, 0, 0, TILE, TILE, '#07090d');
      break;

    case '.': {
      const base = pal.path;
      rect(g, 0, 0, TILE, TILE, base);
      speckle(base, 6, 0.08);
      // pebbles
      put(g, 4, 11, darken(base, 0.22));
      put(g, 11, 5, lighten(base, 0.16));
      put(g, 12, 6, darken(base, 0.14));
      break;
    }

    case ',': {
      const base = pal.ground;
      rect(g, 0, 0, TILE, TILE, base);
      speckle(base, 8, 0.07);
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
      if (roof) {
        const shingle = darken(pal.wall, 0.46);
        rect(g, 0, 0, TILE, TILE, shingle);
        // Staggered shingle courses with a lit top and a shadowed lip.
        for (let ry = 0; ry < TILE; ry += 4) {
          rect(g, 0, ry, TILE, 1, darken(shingle, 0.3));
          rect(g, 0, ry + 1, TILE, 1, lighten(shingle, 0.14));
          const off = ((ry / 4) | 0) % 2 ? 2 : 0;
          for (let x = off; x < TILE; x += 4) rect(g, x, ry + 2, 1, 2, darken(shingle, 0.22));
        }
        // Ridge cap and the eave that overhangs the wall below.
        rect(g, 0, 0, TILE, 1, lighten(shingle, 0.3));
        rect(g, 0, TILE - 3, TILE, 3, darken(shingle, 0.5));
        rect(g, 0, TILE - 1, TILE, 1, darken(shingle, 0.62));
      } else {
        // Planked wall with a lit top edge and a baseboard shadow.
        for (let y = 4; y < TILE - 2; y += 4) rect(g, 0, y, TILE, 1, darken(pal.wall, 0.14));
        rect(g, 0, 0, TILE, 1, lighten(pal.wall, 0.24));
        rect(g, 0, TILE - 2, TILE, 2, darken(pal.wall, 0.32));
        if (variant === 3) {
          rect(g, 4, 5, 8, 7, '#2b4358');
          rect(g, 5, 6, 6, 5, '#5f97b8');
          rect(g, 7, 5, 1, 7, '#20303d');
          rect(g, 4, 8, 8, 1, '#20303d');
          rect(g, 5, 6, 2, 2, '#9fd0e6');
        }
      }
      break;
    }

    case 'D': {
      rect(g, 0, 0, TILE, TILE, '#4a3120');
      rect(g, 1, 0, 1, TILE, '#33200f');
      rect(g, 5, 0, 1, TILE, '#33200f');
      rect(g, 9, 0, 1, TILE, '#33200f');
      rect(g, 13, 0, 1, TILE, '#33200f');
      rect(g, 0, 0, TILE, 1, '#5c3f26');
      put(g, 11, 8, '#e0c070');
      put(g, 11, 9, '#b8964c');
      break;
    }

    case 'v': {
      // A bank you hop down: grass overhang on top, exposed soil face under it,
      // and shadow pooled at the foot. Reads as a drop in the ground, not a prop.
      rect(g, 0, 0, TILE, TILE, pal.ground);
      speckle(pal.ground, 4, 0.05);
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
      rect(g, 0, 0, TILE, TILE, pal.ground);
      ellipse(g, 8, 9, 6, 4, '#8b8b8b');
      ellipse(g, 6, 8, 3, 2, lighten('#8b8b8b', 0.24));
      ellipse(g, 10, 11, 3, 2, darken('#8b8b8b', 0.28));
      break;
    }

    case 'F': {
      rect(g, 0, 0, TILE, TILE, pal.ground);
      const blooms: [number, number, string][] = [
        [3, 5, '#ffd9e6'],
        [10, 3, '#ffe9a8'],
        [11, 10, '#c9a6ff'],
        [5, 11, '#ffd9e6'],
      ];
      const bob = frame === 1 ? -1 : 0;
      for (const [x, y, c] of blooms) {
        put(g, x, y + bob, c);
        put(g, x + 1, y + bob, lighten(c, 0.2));
        put(g, x, y + 1 + bob, darken(c, 0.25));
        put(g, x, y + 2, darken(pal.grass, 0.1));
      }
      break;
    }

    case '=': {
      // Split-rail fence. Rails only run toward neighbouring fence, and every
      // tile keeps a post, so a boundary turns a corner instead of stamping
      // identical posts in a row.
      rect(g, 0, 0, TILE, TILE, pal.ground);
      speckle(pal.ground, 4, 0.05);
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
      rect(g, 0, 0, TILE, TILE, pal.ground);
      speckle(pal.ground, 4, 0.06);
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
      // A planted clump: several blooms per tile so a bed reads as one mass,
      // and the whole clump sways a pixel between frames.
      rect(g, 0, 0, TILE, TILE, pal.ground);
      speckle(pal.ground, 5, 0.06);
      const leaf = darken(pal.grass, 0.04);
      const sway = frame === 1 ? -1 : frame === 2 ? 1 : 0;
      const petals = ['#ffd9e6', '#ffe9a8', '#c9a6ff', '#ffb3c7', '#f2eeff'];
      for (let i = 0; i < 9; i++) {
        const x = 1 + Math.floor(rnd() * 12);
        const y = 3 + Math.floor(rnd() * 10);
        const c = petals[i % petals.length];
        rect(g, x, y + 1, 1, 3, leaf);
        put(g, x + sway, y, c);
        put(g, x + 1 + sway, y, lighten(c, 0.3));
        put(g, x + sway, y - 1, darken(c, 0.12));
        put(g, x, y + 1, lighten(pal.grass, 0.1));
      }
      break;
    }

    case 's': {
      // Worn stone steps: lit tread, shadowed riser, grass cheeks at the sides.
      rect(g, 0, 0, TILE, TILE, pal.ground);
      speckle(pal.ground, 4, 0.05);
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

  return g;
}
