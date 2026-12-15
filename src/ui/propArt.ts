import { darken, ellipse, grid, lighten, mix, put, rect, type Grid } from '../game/pixel';
import type { DecorKind } from '../game/zones';

export const PROP_SIZE = 16;

/** The outline for world props, the same navy the people take. */
const PROP_INK = '#1a1a2e';
/** The two ends every prop surface is lit between: warm light, cool shadow. */
const PROP_LIGHT = '#ffe3bd';
const PROP_SHADOW = '#2e3a5c';

function rgbOf(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

/**
 * The contact shadow under a prop is not a surface. It takes no light, it gets no outline, and it is the one
 * thing on the tile allowed to be near-black.
 */
function isContactShadow(hex: string): boolean {
  const [r, g, b] = rgbOf(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b < 32;
}

/**
 * Small, readable street furniture. These are scenery only; they never enter
 * collision or interaction code, so a barrel can sit beside a door without
 * closing it.
 */
/**
 * How tall each prop is drawn. A prop under 16 rows is drawn in a 16 by 16 cell as it always was; a prop
 * that has to stand taller than a tile gets a taller grid and is anchored on its bottom row, so the ground
 * line stays on the tile. 0.76.191: the lamp and the free-standing door need more than one tile.
 */
const PROP_HEIGHT: Partial<Record<DecorKind, number>> = {
  // 0.76.230: the far moor's gate stands taller than a tile, so its posts and bar fit.
  gate_post: 26,
  gate_bar: 16,
  lamp: 26,
  odd_door: 28,
};

export function propGrid(kind: DecorKind): Grid {
  const g = grid(PROP_SIZE, PROP_HEIGHT[kind] ?? PROP_SIZE);
  /** The ground row of this grid. A 16-row prop has it at 15, the lamp at 25, the door at 27. */
  const base = g.length - 1;
  const shadow = (cx: number, cy: number, rx: number, ry: number) =>
    ellipse(g, cx, cy, rx, ry, '#241b15');

  switch (kind) {
    case 'barrel': {
      shadow(8, 14, 6, 1);
      // Bulging staved barrel with two iron hoop bands and a pale lid.
      rect(g, 4, 3, 8, 2, '#8a5a32');
      rect(g, 3, 4, 10, 2, '#9c6a3d');
      rect(g, 2, 6, 12, 5, '#9c6a3d');
      rect(g, 3, 11, 10, 2, '#8a5a32');
      rect(g, 4, 13, 8, 1, '#6b4326');
      ellipse(g, 8, 4, 5, 2, '#b9854e');
      ellipse(g, 8, 4, 3, 1, '#d3a162');
      put(g, 6, 3, '#e0bc82');
      // Lit left staves and shaded right staves.
      rect(g, 4, 8, 2, 3, '#b9854e');
      rect(g, 11, 8, 2, 3, '#7c5a38');
      for (const x of [6, 9, 12]) rect(g, x, 8, 1, 3, '#6b4326');
      // Iron hoops.
      rect(g, 2, 6, 12, 2, '#565e57');
      rect(g, 2, 11, 10, 1, '#4d594f');
      rect(g, 3, 6, 4, 1, '#969f86');
      rect(g, 3, 11, 3, 1, '#969f86');
      rect(g, 2, 7, 12, 1, '#3a3a35');
      break;
    }
    case 'crate': {
      shadow(8, 15, 7, 1);
      // Slatted wooden crate: pale top rail, three front slats, dark gaps, corner battens and nails.
      rect(g, 2, 3, 12, 11, '#9a7448');
      rect(g, 2, 3, 12, 2, '#c49a62');
      rect(g, 2, 3, 12, 1, '#e0bc82');
      rect(g, 2, 5, 1, 8, '#b28a5a');
      rect(g, 13, 5, 1, 8, '#7c5a38');
      rect(g, 3, 5, 10, 2, '#b28a5a');
      rect(g, 3, 5, 10, 1, '#d3a162');
      rect(g, 3, 7, 10, 1, '#5a3a22');
      rect(g, 3, 8, 10, 2, '#a17d57');
      rect(g, 3, 8, 10, 1, '#c49a62');
      rect(g, 3, 10, 10, 1, '#5a3a22');
      rect(g, 3, 11, 10, 2, '#9a7448');
      rect(g, 3, 11, 10, 1, '#b9854e');
      rect(g, 3, 13, 10, 1, '#5a3a22');
      rect(g, 3, 5, 2, 8, '#8a5a32');
      rect(g, 3, 5, 1, 8, '#b9854e');
      rect(g, 11, 5, 2, 8, '#8a5a32');
      rect(g, 11, 5, 1, 8, '#b9854e');
      for (const y of [6, 9, 12]) {
        put(g, 3, y, '#e0bc82');
        put(g, 12, y, '#e0bc82');
      }
      put(g, 4, 4, '#e0bc82');
      put(g, 9, 4, '#e0bc82');
      break;
    }
    case 'bench': {
      shadow(8, 15, 7, 1);
      // Painted green slat back, warm wood seat and dark iron armrests.
      rect(g, 2, 4, 12, 2, '#7d8b72');
      rect(g, 2, 4, 12, 1, '#969f86');
      rect(g, 2, 5, 12, 1, '#5d6b5a');
      rect(g, 2, 7, 12, 2, '#5d6b5a');
      rect(g, 2, 7, 12, 1, '#7d8b72');
      for (const x of [4, 8, 12]) rect(g, x, 4, 1, 5, '#4d594f');
      rect(g, 1, 9, 14, 2, '#9a7448');
      rect(g, 1, 9, 14, 1, '#e0bc82');
      rect(g, 2, 11, 12, 1, '#5a3a22');
      // Armrests curl out on both sides.
      rect(g, 1, 7, 2, 2, '#5d6b5a');
      rect(g, 13, 7, 2, 2, '#5d6b5a');
      put(g, 1, 7, '#969f86');
      put(g, 13, 7, '#7d8b72');
      rect(g, 2, 11, 2, 3, '#3a3a35');
      rect(g, 12, 11, 2, 3, '#3a3a35');
      rect(g, 1, 13, 2, 1, '#3a3a35');
      rect(g, 13, 13, 2, 1, '#3a3a35');
      put(g, 2, 11, '#7b7a75');
      put(g, 12, 11, '#7b7a75');
      break;
    }
    case 'planter': {
      shadow(8, 14, 6, 1);
      // Wooden trough brimming with leaves and bright flowers.
      rect(g, 2, 9, 12, 5, '#9c6a3d');
      rect(g, 2, 9, 12, 1, '#c49a62');
      rect(g, 2, 10, 12, 1, '#5a3a22');
      rect(g, 3, 11, 10, 3, '#9c6a3d');
      for (const x of [5, 8, 11]) rect(g, x, 11, 1, 3, '#5a3a22');
      put(g, 3, 11, '#c49a62');
      rect(g, 4, 12, 2, 1, '#5a3a22');
      rect(g, 10, 12, 2, 1, '#5a3a22');
      // Foliage mound.
      rect(g, 3, 7, 10, 2, '#4c7a3d');
      rect(g, 2, 8, 12, 1, '#4c7a3d');
      rect(g, 4, 6, 3, 2, '#5f8a4a');
      rect(g, 8, 6, 3, 2, '#5f8a4a');
      put(g, 2, 8, '#7dbb5b');
      put(g, 5, 6, '#7dbb5b');
      put(g, 10, 7, '#7dbb5b');
      // Flowers: pink and yellow with bright highlights.
      rect(g, 4, 3, 2, 2, '#f4b8cf');
      put(g, 4, 3, '#ffd9e6');
      put(g, 5, 4, '#c98b3f');
      rect(g, 8, 2, 2, 2, '#f2d37a');
      put(g, 8, 2, '#ffe9a8');
      put(g, 9, 3, '#c98b3f');
      rect(g, 11, 4, 2, 2, '#f4b8cf');
      put(g, 11, 4, '#ffd9e6');
      put(g, 12, 5, '#c98b3f');
      put(g, 6, 5, '#ffe9a8');
      put(g, 10, 3, '#ffe9a8');
      put(g, 3, 5, '#7dbb5b');
      break;
    }
    case 'gate_post': {
      shadow(8, 25, 5, 1);
      // Weathered square gate post with a cap, iron bands, a side hinge shoulder and a stone footing.
      const post = '#6c5e53';
      const lit = '#a09580';
      const dark = '#443a36';
      rect(g, 7, 1, 2, 1, dark);
      rect(g, 6, 2, 4, 1, post);
      rect(g, 5, 3, 6, 1, post);
      put(g, 5, 3, lit);
      rect(g, 5, 4, 6, 20, post);
      rect(g, 5, 4, 2, 20, lit);
      rect(g, 8, 4, 1, 20, '#8f8b82');
      rect(g, 9, 4, 2, 20, dark);
      for (const y of [8, 17]) {
        rect(g, 5, y, 6, 2, '#3a3a35');
        put(g, 5, y, '#7b7a75');
        put(g, 6, y + 1, '#7b7a75');
        put(g, 9, y + 1, '#171412');
      }
      // Side shoulder bracket with hinge pin and ring.
      rect(g, 10, 11, 4, 2, dark);
      rect(g, 10, 11, 4, 1, lit);
      rect(g, 12, 13, 3, 2, '#3a3a35');
      put(g, 13, 13, '#7b7a75');
      put(g, 12, 14, '#171412');
      // Stone footing.
      rect(g, 4, 24, 8, 2, '#5d5a52');
      rect(g, 4, 24, 8, 1, '#8f8b82');
      rect(g, 6, 23, 4, 1, '#77736a');
      put(g, 6, 23, '#ada89c');
      break;
    }
    case 'gate_bar': {
      shadow(8, 15, 7, 1);
      // Heavy barred gate: thick beam, iron bands, two braces and a brass lock.
      const bar = '#6c5e53';
      const lit = '#a09580';
      const dark = '#443a36';
      rect(g, 1, 5, 14, 4, bar);
      rect(g, 1, 5, 14, 1, lit);
      rect(g, 1, 8, 14, 1, dark);
      for (const x of [5, 9]) rect(g, x, 6, 1, 2, dark);
      rect(g, 2, 5, 2, 4, '#3a3a35');
      rect(g, 11, 5, 2, 4, '#3a3a35');
      put(g, 2, 5, '#7b7a75');
      put(g, 11, 5, '#7b7a75');
      put(g, 3, 8, '#171412');
      put(g, 12, 8, '#171412');
      // Braces to the ground.
      rect(g, 3, 9, 2, 5, bar);
      rect(g, 3, 9, 1, 5, lit);
      rect(g, 11, 9, 2, 5, bar);
      rect(g, 11, 9, 1, 5, lit);
      rect(g, 2, 13, 4, 1, dark);
      rect(g, 10, 13, 4, 1, dark);
      // Brass latch and padlock.
      rect(g, 12, 9, 2, 3, '#d9b23a');
      rect(g, 11, 9, 1, 1, '#f0c46a');
      put(g, 12, 9, '#fff0b0');
      put(g, 13, 11, '#fff0b0');
      put(g, 12, 10, '#7a2e28');
      break;
    }
    case 'stone_row': {
      shadow(8, 15, 6, 1);
      const rock = '#8f8b82';
      const lit = '#b9b3a2';
      const hi = '#c2bdb5';
      const dark = '#5d5a52';
      // Left low stone.
      ellipse(g, 4, 13, 3, 2, rock);
      rect(g, 2, 11, 4, 1, lit);
      put(g, 2, 11, hi);
      rect(g, 2, 14, 5, 1, dark);
      // Tall centre standing stone.
      rect(g, 8, 7, 2, 1, rock);
      rect(g, 7, 8, 4, 1, rock);
      rect(g, 6, 9, 5, 5, rock);
      rect(g, 7, 8, 1, 1, hi);
      rect(g, 6, 9, 1, 5, lit);
      rect(g, 10, 9, 1, 5, dark);
      rect(g, 7, 14, 4, 1, dark);
      put(g, 8, 11, '#5f8a4a');
      put(g, 9, 12, '#4c7a3d');
      put(g, 9, 10, hi);
      // Right small stone.
      rect(g, 11, 11, 4, 3, rock);
      rect(g, 12, 10, 2, 1, rock);
      rect(g, 11, 11, 2, 1, lit);
      put(g, 13, 11, hi);
      rect(g, 11, 14, 4, 1, dark);
      put(g, 14, 13, dark);
      break;
    }
    case 'lamp': {
      // Lit town lamp: broad glowing lantern cage, iron hood, slim post and stepped foot.
      shadow(8, base, 5, 1);
      rect(g, 7, 1, 2, 1, '#d9b23a');
      rect(g, 6, 2, 4, 1, '#3a2d24');
      rect(g, 4, 3, 8, 1, '#3a2d24');
      rect(g, 3, 4, 10, 1, '#2a1f18');
      rect(g, 4, 5, 8, 6, '#4a3b33');
      rect(g, 5, 6, 6, 4, '#f0c46a');
      rect(g, 6, 6, 4, 3, '#fff0b0');
      rect(g, 5, 6, 1, 4, '#f2d37a');
      rect(g, 10, 6, 1, 4, '#f2d37a');
      rect(g, 7, 6, 1, 4, '#4a3b33');
      rect(g, 6, 9, 4, 1, '#f0c46a');
      rect(g, 4, 11, 8, 1, '#3a2d24');
      rect(g, 5, 11, 6, 1, '#8a6a3f');
      rect(g, 7, 12, 2, 11, '#3a2d24');
      rect(g, 7, 12, 1, 11, '#7a5a3a');
      rect(g, 6, 15, 4, 1, '#4a3b33');
      rect(g, 6, 20, 4, 1, '#4a3b33');
      rect(g, 5, 23, 6, 2, '#3a2d24');
      rect(g, 4, 25, 8, 1, '#2a1f18');
      put(g, 5, 23, '#7a5a3a');
      put(g, 6, 12, '#7a5a3a');
      break;
    }
    case 'laundry': {
      shadow(8, 14, 7, 1);
      // Two posts, a sagging rope, a white sheet and a blue shirt with pins.
      rect(g, 1, 3, 2, 11, '#6b4a2a');
      rect(g, 1, 3, 1, 11, '#9c6a3d');
      rect(g, 13, 3, 2, 11, '#6b4a2a');
      rect(g, 13, 3, 1, 11, '#9c6a3d');
      rect(g, 3, 4, 3, 1, '#c9b99a');
      rect(g, 6, 5, 4, 1, '#c9b99a');
      rect(g, 10, 4, 3, 1, '#c9b99a');
      // White sheet, left.
      rect(g, 3, 5, 4, 5, '#f4edde');
      rect(g, 3, 5, 4, 1, '#ffffff');
      rect(g, 3, 5, 1, 5, '#ffffff');
      rect(g, 6, 6, 1, 4, '#d8d2c4');
      rect(g, 4, 7, 1, 3, '#d8d2c4');
      put(g, 3, 10, '#f4edde');
      put(g, 6, 10, '#f4edde');
      put(g, 7, 9, '#f4edde');
      rect(g, 5, 4, 1, 1, '#c98b3f');
      put(g, 8, 4, '#c98b3f');
      // Blue shirt, right.
      rect(g, 9, 5, 4, 5, '#9fb8d6');
      rect(g, 8, 6, 1, 2, '#9fb8d6');
      rect(g, 13, 6, 1, 2, '#9fb8d6');
      rect(g, 9, 5, 4, 1, '#c6d8ee');
      rect(g, 10, 6, 1, 3, '#c6d8ee');
      rect(g, 12, 7, 1, 3, '#8094af');
      put(g, 11, 5, '#8094af');
      put(g, 9, 9, '#9fb8d6');
      put(g, 12, 9, '#9fb8d6');
      put(g, 7, 5, '#c98b3f');
      put(g, 10, 4, '#c98b3f');
      break;
    }
    case 'well': {
      shadow(8, 14, 7, 1);
      // Teal-roofed stone well with posts, rope and a hanging bucket.
      rect(g, 3, 4, 2, 7, '#6b4a2a');
      rect(g, 3, 4, 1, 7, '#9c6a3d');
      rect(g, 11, 4, 2, 7, '#6b4a2a');
      rect(g, 11, 4, 1, 7, '#9c6a3d');
      rect(g, 6, 1, 4, 1, '#5d9690');
      rect(g, 4, 2, 8, 1, '#3d7577');
      rect(g, 2, 3, 12, 1, '#2f5a5c');
      rect(g, 1, 4, 14, 1, '#26343a');
      put(g, 5, 2, '#5d9690');
      put(g, 10, 2, '#3d7577');
      put(g, 3, 3, '#5d9690');
      put(g, 8, 3, '#3d7577');
      put(g, 11, 3, '#2f5a5c');
      put(g, 8, 4, '#c9b99a');
      put(g, 8, 5, '#c9b99a');
      put(g, 8, 6, '#c9b99a');
      rect(g, 6, 7, 4, 2, '#8a5a32');
      rect(g, 6, 7, 4, 1, '#d3a162');
      rect(g, 7, 9, 2, 1, '#5a3a22');
      // Stone ring.
      ellipse(g, 8, 10, 6, 3, '#77736a');
      rect(g, 2, 10, 12, 3, '#8f8b82');
      ellipse(g, 8, 12, 6, 2, '#77736a');
      rect(g, 2, 10, 12, 1, '#ada89c');
      rect(g, 3, 11, 2, 1, '#5d5a52');
      rect(g, 7, 11, 2, 1, '#5d5a52');
      rect(g, 11, 11, 2, 1, '#5d5a52');
      rect(g, 5, 13, 2, 1, '#5d5a52');
      rect(g, 9, 13, 2, 1, '#5d5a52');
      put(g, 2, 11, '#ada89c');
      put(g, 13, 12, '#5d5a52');
      // Dark mouth and water glint.
      ellipse(g, 8, 10, 4, 2, '#26343a');
      ellipse(g, 8, 10, 3, 1, '#3d7577');
      put(g, 6, 10, '#5d9690');
      put(g, 10, 11, '#2f5a5c');
      break;
    }
    case 'stall': {
      shadow(8, 15, 7, 1);
      // Market stall: red-and-cream striped awning with a scalloped edge, timber counter and three goods.
      rect(g, 1, 5, 2, 9, '#5a3a22');
      rect(g, 1, 5, 1, 9, '#8a5a32');
      rect(g, 13, 5, 2, 9, '#5a3a22');
      rect(g, 13, 5, 1, 9, '#8a5a32');
      rect(g, 1, 1, 14, 1, '#7a2e28');
      for (let x = 1; x < 15; x += 2) {
        const red = ((x - 1) / 2) % 2 === 0;
        const c = red ? '#b34a3a' : '#f4edde';
        rect(g, x, 2, 2, 3, c);
        if (red) put(g, x, 5, '#b34a3a');
        else put(g, x + 1, 5, '#f4edde');
      }
      // Counter and front slats.
      rect(g, 1, 9, 14, 4, '#8a5a32');
      rect(g, 1, 9, 14, 2, '#c49a62');
      rect(g, 1, 9, 14, 1, '#f2d37a');
      rect(g, 2, 11, 12, 1, '#5a3a22');
      for (const x of [4, 7, 10, 13]) rect(g, x, 11, 1, 3, '#5a3a22');
      // Goods: round loaf, green apples and a yellow cheese wheel.
      rect(g, 3, 7, 3, 2, '#c98b3f');
      put(g, 3, 7, '#f2d37a');
      put(g, 4, 7, '#f2d37a');
      put(g, 4, 8, '#5a3a22');
      ellipse(g, 8, 8, 2, 1, '#4c7a3d');
      put(g, 7, 7, '#7dbb5b');
      put(g, 8, 7, '#7dbb5b');
      put(g, 9, 8, '#4c7a3d');
      rect(g, 11, 7, 2, 2, '#f2d37a');
      put(g, 11, 7, '#c49a62');
      put(g, 12, 8, '#c98b3f');
      break;
    }
    case 'wick_rack': {
      shadow(8, 14, 5, 1);
      // T-stand with four wax-dipped wicks drying from the crossbar.
      rect(g, 5, 13, 6, 1, '#6b4a2a');
      rect(g, 6, 12, 4, 1, '#8a5a32');
      rect(g, 7, 5, 2, 8, '#8a5a32');
      rect(g, 7, 5, 1, 8, '#b9854e');
      rect(g, 2, 3, 12, 2, '#6b4a2a');
      rect(g, 3, 3, 10, 1, '#c49a62');
      const wicks = [
        [2, 6],
        [5, 5],
        [9, 4],
        [12, 6],
      ] as const;
      for (const [x, len] of wicks) {
        put(g, x, 5, '#6b4326');
        rect(g, x, 6, 2, len - 1, '#f2d37a');
        put(g, x, 6, '#fff0b0');
        put(g, x + 1, 6 + len - 2, '#c98b3f');
        put(g, x, 5 + len, '#c98b3f');
      }
      put(g, 3, 13, '#b9854e');
      put(g, 10, 5, '#f2d37a');
      break;
    }
    case 'loom': {
      shadow(8, 15, 7, 1);
      // Upright wooden loom: stretched cream warp threads and a woven plum cloth with a check and fringe.
      rect(g, 1, 2, 2, 12, '#5a3a22');
      rect(g, 1, 2, 1, 12, '#8a5a32');
      rect(g, 13, 2, 2, 12, '#5a3a22');
      rect(g, 13, 2, 1, 12, '#8a5a32');
      rect(g, 1, 2, 14, 2, '#8a5a32');
      rect(g, 1, 2, 14, 1, '#c49a62');
      rect(g, 2, 5, 12, 4, '#4d594f');
      for (let x = 3; x < 14; x += 2) rect(g, x, 5, 1, 4, '#d8cfb6');
      rect(g, 2, 9, 12, 4, '#7a3f55');
      rect(g, 2, 9, 12, 1, '#b35a75');
      for (let x = 4; x < 13; x += 2) put(g, x, 10, '#f4b8cf');
      rect(g, 2, 11, 12, 1, '#5e3646');
      for (let x = 3; x < 14; x += 2) put(g, x, 12, '#f4b8cf');
      put(g, 4, 6, '#d8cfb6');
      put(g, 10, 6, '#d8cfb6');
      break;
    }
    case 'net_rack': {
      shadow(8, 15, 7, 1);
      // Draped fishing net on a rack: diamond mesh, cork floats and a blue glass buoy.
      rect(g, 1, 2, 1, 12, '#5a3a22');
      rect(g, 14, 2, 1, 12, '#5a3a22');
      rect(g, 1, 2, 14, 2, '#b9854e');
      rect(g, 1, 2, 14, 1, '#e0bc82');
      rect(g, 2, 4, 12, 3, '#2e3b38');
      rect(g, 3, 7, 10, 2, '#2e3b38');
      rect(g, 4, 9, 8, 2, '#2e3b38');
      rect(g, 5, 11, 6, 2, '#2e3b38');
      for (let y = 5; y < 12; y++) {
        for (let x = 2; x < 14; x++) {
          if ((x + y) % 3 === 0 && g[y][x]) put(g, x, y, '#5f7f78');
          if ((x + y) % 3 === 1 && g[y][x]) put(g, x, y, '#8fa8a0');
        }
      }
      // Cork floats on the top cord.
      for (const x of [2, 6, 10, 12]) {
        rect(g, x, 3, 2, 1, '#c98b3f');
        put(g, x, 3, '#f2d37a');
      }
      // Glass buoy hanging at the right corner.
      rect(g, 11, 11, 3, 3, '#5d9690');
      rect(g, 12, 11, 2, 1, '#9fd0e6');
      put(g, 12, 12, '#c6d8ee');
      put(g, 11, 13, '#2f5a5c');
      rect(g, 4, 13, 3, 1, '#4a3120');
      put(g, 11, 10, '#c9b99a');
      break;
    }
    case 'brine_kettle': {
      shadow(8, 15, 6, 1);
      // Copper cauldron on iron feet with pale brine, ring handles and three small steam curls.
      rect(g, 4, 13, 2, 1, '#3a2a1c');
      rect(g, 10, 13, 2, 1, '#3a2a1c');
      ellipse(g, 8, 10, 6, 4, '#8a5a3a');
      rect(g, 2, 9, 12, 3, '#b9854e');
      rect(g, 2, 9, 2, 4, '#d3a162');
      rect(g, 11, 9, 2, 4, '#8a5a3a');
      rect(g, 1, 8, 14, 1, '#4a3b33');
      ellipse(g, 8, 8, 5, 1, '#d3a162');
      ellipse(g, 8, 8, 4, 1, '#c6d8ee');
      put(g, 6, 8, '#ffffff');
      put(g, 9, 8, '#ffffff');
      // Ring handles.
      rect(g, 1, 8, 1, 2, '#d3a162');
      put(g, 1, 10, '#8a5a3a');
      rect(g, 14, 8, 1, 2, '#b9854e');
      put(g, 14, 10, '#6b4a2a');
      // Steam curls.
      for (const [x, y] of [[4, 6], [5, 6], [5, 5], [6, 4], [5, 3], [4, 3]] as const) put(g, x, y, '#f4edde');
      for (const [x, y] of [[8, 5], [9, 5], [9, 4], [8, 3]] as const) put(g, x, y, '#f4edde');
      for (const [x, y] of [[11, 6], [12, 6], [12, 5], [11, 4], [11, 3]] as const) put(g, x, y, '#d8d2c4');
      break;
    }
    case 'assay_scale': {
      shadow(8, 15, 6, 1);
      // Brass balance scale: finial, beam, chains, two hanging pans, tall post and foot.
      rect(g, 4, 12, 8, 2, '#6b5a49');
      rect(g, 4, 12, 8, 1, '#c2bdb5');
      rect(g, 6, 14, 4, 1, '#4a3b33');
      rect(g, 7, 4, 2, 8, '#7b7a75');
      rect(g, 7, 4, 1, 8, '#c2bdb5');
      rect(g, 7, 3, 2, 1, '#d9b23a');
      put(g, 7, 3, '#fff0b0');
      rect(g, 2, 5, 12, 1, '#d9b23a');
      rect(g, 3, 5, 10, 1, '#f0c46a');
      put(g, 2, 5, '#fff0b0');
      put(g, 13, 5, '#fff0b0');
      rect(g, 6, 4, 4, 1, '#b8964c');
      // Chains.
      for (const x of [2, 13]) {
        put(g, x, 6, '#4d594f');
        put(g, x, 7, '#565e57');
      }
      // Two bowls.
      rect(g, 1, 8, 4, 1, '#d9b23a');
      rect(g, 1, 8, 4, 1, '#f0c46a');
      rect(g, 2, 9, 2, 1, '#b8964c');
      put(g, 1, 8, '#fff0b0');
      rect(g, 11, 8, 4, 1, '#d9b23a');
      rect(g, 12, 9, 2, 1, '#b8964c');
      put(g, 14, 8, '#f0c46a');
      put(g, 2, 8, '#fff0b0');
      break;
    }
    case 'dye_vat': {
      shadow(8, 15, 7, 1);
      // Wooden dye tub full of magenta dye, cloth over the rim and a stirring paddle.
      rect(g, 2, 8, 12, 5, '#8a5a32');
      ellipse(g, 8, 13, 6, 2, '#5a3a22');
      rect(g, 2, 9, 2, 3, '#c49a62');
      rect(g, 11, 9, 2, 4, '#5a3a22');
      rect(g, 1, 10, 14, 1, '#565e57');
      rect(g, 1, 12, 14, 1, '#565e57');
      put(g, 2, 10, '#969f86');
      // Dye surface.
      ellipse(g, 8, 8, 6, 2, '#7a3f55');
      ellipse(g, 8, 8, 5, 1, '#b35a75');
      ellipse(g, 8, 8, 2, 1, '#f4b8cf');
      put(g, 5, 8, '#f4b8cf');
      // Draped cloth.
      rect(g, 1, 7, 3, 4, '#7a3f55');
      rect(g, 1, 7, 3, 1, '#b35a75');
      put(g, 2, 11, '#7a3f55');
      put(g, 3, 11, '#7a3f55');
      // Paddle leaning out top right.
      for (let i = 0; i < 6; i++) {
        rect(g, 11 - i, 2 + i, 2, 1, '#c49a62');
        put(g, 12 - i, 2 + i, '#8a5a32');
      }
      put(g, 10, 7, '#b35a75');
      put(g, 9, 8, '#b35a75');
      break;
    }
    case 'mold_shelf': {
      shadow(8, 15, 7, 1);
      // Three-tier foundry shelf with two rows of grey ingot molds holding bright copper bars.
      rect(g, 1, 3, 2, 11, '#5a3a22');
      rect(g, 13, 3,2, 11, '#5a3a22');
      rect(g, 2, 3, 12, 2, '#8a5a32');
      rect(g, 2, 3, 12, 1, '#c49a62');
      rect(g, 1, 8, 14, 2, '#8a5a32');
      rect(g, 1, 8, 14, 1, '#c49a62');
      rect(g, 1, 13, 14, 2, '#6b4a2a');
      rect(g, 1, 13, 14, 1, '#b9854e');
      for (const y of [5, 10]) {
        for (const x of [2, 6, 10]) {
          rect(g, x, y, 4, 1, '#ada89c');
          rect(g, x, y + 1, 1, 2, '#77736a');
          rect(g, x + 1, y + 1, 2, 1, '#d3a162');
          put(g, x + 1, y + 1, '#ffe9a8');
          rect(g, x + 3, y + 1, 1, 2, '#5d5a52');
          rect(g, x + 1, y + 2, 2, 1, '#8a5a3a');
        }
      }
      break;
    }
    case 'herb_drier': {
      shadow(8, 15, 6, 1);
      // Open wooden herb drying rack with three upside-down bunches of leaves and flowers.
      rect(g, 2, 2, 12, 2, '#6b4a2a');
      rect(g, 3, 2, 10, 1, '#a17d57');
      rect(g, 2, 4, 2, 9, '#6b4a2a');
      rect(g, 2, 4, 1, 9, '#8a5a32');
      rect(g, 12, 4, 2, 9, '#6b4a2a');
      rect(g, 12, 4, 1, 9, '#8a5a32');
      rect(g, 2, 13, 2, 1, '#5a3a22');
      rect(g, 12, 13, 2, 1, '#5a3a22');
      // Bunch 1: green leaves.
      rect(g, 4, 4, 1, 2, '#c9b99a');
      rect(g, 4, 6, 1, 1, '#5f8a4a');
      rect(g, 3, 7, 3, 2, '#4c7a3d');
      rect(g, 4, 9, 2, 1, '#5f8a4a');
      put(g, 3, 7, '#7dbb5b');
      put(g, 5, 8, '#4c7a3d');
      put(g, 4, 10, '#8a6238');
      // Bunch 2: yellow flowers.
      rect(g, 8, 4, 1, 2, '#c9b99a');
      rect(g, 7, 6, 3, 2, '#5f8a4a');
      rect(g, 8, 7, 2, 2, '#f2d37a');
      put(g, 9, 8, '#c98b3f');
      put(g, 7, 9, '#4c7a3d');
      put(g, 8, 10, '#8a6238');
      // Bunch 3: pink blossoms.
      rect(g, 11, 4, 1, 2, '#c9b99a');
      rect(g, 10, 6, 3, 2, '#5f8a4a');
      rect(g, 10, 8, 2, 2, '#4c7a3d');
      put(g, 11, 6, '#f4b8cf');
      put(g, 12, 7, '#ffd9e6');
      put(g, 10, 9, '#7dbb5b');
      put(g, 11, 10, '#8a6238');
      break;
    }
    case 'reed_bundle': {
      shadow(8, 14, 6, 1);
      // Tied sheaf of reeds: narrow at the cord, fanning top and bottom, with cattail heads and green blades.
      const spans: Array<[number, number, number]> = [
        [2, 5, 10], [3, 4, 11], [4, 3, 12], [5, 2, 13], [6, 2, 13], [7, 3, 12],
        [8, 5, 10], [9, 5, 10],
        [10, 4, 11], [11, 3, 12], [12, 2, 13], [13, 3, 12],
      ];
      for (const [y, x0, x1] of spans) {
        for (let x = x0; x <= x1; x++) {
          const c = x % 4 === 0 ? '#c9b870' : x % 5 === 0 ? '#8a7a3a' : '#b0a05a';
          put(g, x, y, c);
        }
      }
      // Green blades at the edges.
      rect(g, 1, 5, 1, 3, '#5f8a4a');
      put(g, 2, 4, '#7dbb5b');
      put(g, 1, 8, '#5f8a4a');
      rect(g, 14, 4, 1, 3, '#5f8a4a');
      put(g, 13, 3, '#7dbb5b');
      put(g, 14, 7, '#5f8a4a');
      // Cattail heads above the sheaf.
      rect(g, 4, 1, 2, 2, '#6b4326');
      put(g, 4, 1, '#8a5a32');
      rect(g, 10, 1, 2, 2, '#6b4326');
      put(g, 10, 1, '#8a5a32');
      // Cord tie.
      rect(g, 5, 8, 6, 2, '#6b4a2a');
      rect(g, 5, 8, 6, 1, '#b9854e');
      // Cut ends at the bottom.
      rect(g, 3, 13, 2, 1, '#e0bc82');
      rect(g, 6, 13, 2, 1, '#c9b870');
      rect(g, 10, 13, 2, 1, '#e0bc82');
      break;
    }
    case 'cider_casks': {
      shadow(8, 15, 7, 1);
      // Three small banded casks: two below and one stacked above, with a brass tap.
      // Bottom left cask.
      rect(g, 3, 8, 2, 1, '#c49a62');
      rect(g, 2, 8, 4, 1, '#c49a62');
      rect(g, 1, 9, 6, 1, '#9c6a3d');
      rect(g, 1, 9, 2, 1, '#b9854e');
      rect(g, 1, 10, 6, 1, '#4d594f');
      put(g, 1, 10, '#969f86');
      put(g, 2, 10, '#969f86');
      rect(g, 1, 11, 6, 1, '#9c6a3d');
      put(g, 3, 11, '#6b4326');
      rect(g, 1, 12, 6, 1, '#7c5a38');
      rect(g, 2, 13, 4, 1, '#5a3a22');
      // Bottom right cask.
      rect(g, 11, 8, 2, 1, '#c49a62');
      rect(g, 10, 8, 4, 1, '#c49a62');
      rect(g, 9, 9, 6, 1, '#9c6a3d');
      rect(g, 9, 9, 2, 1, '#b9854e');
      rect(g, 9, 10, 6, 1, '#4d594f');
      put(g, 9, 10, '#969f86');
      put(g, 10, 10, '#969f86');
      rect(g, 9, 11, 6, 1, '#9c6a3d');
      put(g, 12, 11, '#6b4326');
      rect(g, 9, 12, 6, 1, '#7c5a38');
      rect(g, 10, 13, 4, 1, '#5a3a22');
      // Top cask.
      rect(g, 6, 2, 4, 1, '#c49a62');
      rect(g, 5, 3, 6, 1, '#9c6a3d');
      rect(g, 5, 3, 2, 1, '#b9854e');
      rect(g, 5, 4, 6, 1, '#4d594f');
      put(g, 5, 4, '#969f86');
      put(g, 6, 4, '#969f86');
      rect(g, 5, 5, 6, 1, '#9c6a3d');
      put(g, 8, 5, '#6b4326');
      rect(g, 5, 6, 6, 1, '#7c5a38');
      rect(g, 6, 7, 4, 1, '#5a3a22');
      // Brass tap on the right cask.
      put(g, 13, 11, '#d9b23a');
      put(g, 12, 11, '#d9b23a');
      put(g, 12, 10, '#d9b23a');
      break;
    }
    case 'graft_table': {
      shadow(8, 15, 7, 1);
      // Potting and grafting table: wooden top, two terracotta pots, seedlings, a pink bloom and a knife.
      rect(g, 1, 8, 14, 2, '#b28a5a');
      rect(g, 1, 8, 14, 1, '#e0bc82');
      rect(g, 2, 10, 12, 1, '#6b4a2a');
      rect(g, 2, 10, 2, 4, '#6b4a2a');
      rect(g, 2, 10, 1, 4, '#b28a5a');
      rect(g, 12, 10, 2, 4, '#6b4a2a');
      rect(g, 12, 10, 1, 4, '#b28a5a');
      // Left pot and sprout.
      rect(g, 3, 5, 3, 1, '#e0bc82');
      rect(g, 3, 6, 3, 2, '#c98b3f');
      put(g, 3, 6, '#e0bc82');
      put(g, 5, 7, '#8a5a3a');
      rect(g, 4, 3, 1, 2, '#4c7a3d');
      rect(g, 3, 3, 2, 1, '#7dbb5b');
      put(g, 5, 2, '#7dbb5b');
      put(g, 4, 2, '#4c7a3d');
      // Right pot with grafted seedling and tape.
      rect(g, 10, 6, 3, 1, '#e0bc82');
      rect(g, 10, 7, 3, 2, '#c98b3f');
      put(g, 12, 8, '#8a5a3a');
      rect(g, 11, 3, 1, 3, '#4c7a3d');
      rect(g, 10, 3, 2, 1, '#7dbb5b');
      put(g, 12, 2, '#7dbb5b');
      put(g, 11, 5, '#d8d2c4');
      put(g, 12, 4, '#d8d2c4');
      rect(g, 10, 2, 2, 1, '#f4b8cf');
      put(g, 10, 1, '#f4b8cf');
      // Knife on the table.
      rect(g, 6, 7, 2, 1, '#d8d2c4');
      rect(g, 8, 7, 2, 1, '#6b4a2a');
      put(g, 7, 8, '#6b4a2a');
      break;
    }
    case 'press_screw': {
      shadow(8, 14, 7, 1);
      // Screw press: wide turning bar with dark knobs, thick threaded screw, press plate and banded tub.
      rect(g, 3, 1, 10, 1, '#8a5a32');
      rect(g, 2, 1, 12, 1, '#c49a62');
      rect(g, 1, 2, 14, 2, '#8a5a32');
      rect(g, 3, 2, 10, 1, '#c49a62');
      rect(g, 1, 2, 2, 2, '#6b4a2a');
      rect(g, 13, 2, 2, 2, '#6b4a2a');
      put(g, 1, 2, '#c49a62');
      put(g, 14, 3, '#4d594f');
      // Threaded screw shaft.
      rect(g, 6, 4, 4, 6, '#c2bdb5');
      for (let y = 4; y < 10; y++) {
        for (let dx = 0; dx < 2; dx++) put(g, 6 + ((y - 4 + dx) % 4), y, '#4d594f');
      }
      // Press plate and banded tub.
      rect(g, 2, 10, 12, 1, '#c49a62');
      rect(g, 2, 10, 1, 1, '#6b4a2a');
      rect(g, 13, 10, 1, 1, '#6b4a2a');
      rect(g, 2, 11, 12, 3, '#6b4a2a');
      rect(g, 2, 11, 12, 1, '#8a5a32');
      rect(g, 2, 12, 12, 1, '#4d594f');
      rect(g, 3, 11, 1, 1, '#c49a62');
      rect(g, 5, 11, 1, 1, '#c49a62');
      rect(g, 10, 11, 1, 1, '#8a5a32');
      rect(g, 8, 13, 2, 1, '#d9b23a');
      break;
    }
    case 'ossuary_niche': {
      shadow(8, 15, 6, 1);
      // Stone wall niche with an arched dark recess, a pale skull and bone ends.
      rect(g, 1, 2, 14, 12, '#6c5e53');
      rect(g, 1, 2, 14, 1, '#ada89c');
      rect(g, 1, 13, 14, 1, '#443a36');
      rect(g, 2, 3, 1, 10, '#8a7a5a');
      rect(g, 13, 3, 1, 10, '#51443a');
      ellipse(g, 8, 6, 4, 4, '#171412');
      rect(g, 4, 6, 8, 6, '#171412');
      // Recess ledge.
      rect(g, 3, 12, 10, 1, '#ada89c');
      put(g, 3, 12, '#d8d2c4');
      rect(g, 4, 11, 8, 1, '#443a36');
      // Skull.
      rect(g, 6, 5, 3, 1, '#f4edde');
      rect(g, 5, 6, 5, 2, '#f4edde');
      rect(g, 5, 6, 1, 2, '#ffffff');
      rect(g, 6, 7, 1, 1, '#171412');
      rect(g, 8, 7, 1, 1, '#171412');
      put(g, 7, 8, '#171412');
      rect(g, 5, 8, 5, 1, '#d8d2c4');
      rect(g, 6, 9, 3, 1, '#f4edde');
      put(g, 7, 9, '#51443a');
      rect(g, 6, 10, 3, 1, '#c2bdb5');
      put(g, 9, 6, '#c2bdb5');
      // Bone ends on the ledge.
      rect(g, 3, 10, 2, 1, '#d8d2c4');
      put(g, 3, 9, '#f4edde');
      put(g, 4, 10, '#ada89c');
      rect(g, 11, 10, 2, 1, '#d8d2c4');
      put(g, 12, 9, '#f4edde');
      put(g, 11, 10, '#ada89c');
      // Tiny candle on the ledge.
      rect(g, 4, 11, 1, 1, '#f2d37a');
      put(g, 4, 10, '#fff0b0');
      break;
    }
    case 'odd_armchair': {
      shadow(8, 15, 7, 1);
      // Oversized plum wingback armchair: tall back, curled wings, rolled arms, tufting and a cream doily.
      rect(g, 2, 1, 12, 10, '#8a5a6a');
      rect(g, 3, 1, 10, 1, '#b35a75');
      rect(g, 2, 1, 2, 10, '#b35a75');
      rect(g, 12, 1, 2, 10, '#4e2f3f');
      put(g, 2, 1, '#f4b8cf');
      rect(g, 1, 3, 2, 7, '#b35a75');
      rect(g, 13, 3, 2, 7, '#4e2f3f');
      for (const [x, y] of [[5, 5], [8, 6], [11, 5], [6, 8], [11, 8]] as const) put(g, x, y, '#f4b8cf');
      rect(g, 6, 2, 4, 2, '#f4edde');
      put(g, 5, 3, '#f4edde');
      put(g, 10, 3, '#f4edde');
      put(g, 8, 2, '#f4b8cf');
      rect(g, 3, 9, 10, 3, '#b35a75');
      rect(g, 3, 9, 10, 1, '#f4b8cf');
      rect(g, 4, 11, 8, 1, '#7a3f55');
      rect(g, 1, 8, 3, 4, '#8a5a6a');
      rect(g, 12, 8, 3, 4, '#7a3f55');
      put(g, 1, 8, '#f4b8cf');
      put(g, 2, 10, '#4e2f3f');
      rect(g, 2, 13, 2, 2, '#4a3120');
      rect(g, 12, 13, 2, 2, '#4a3120');
      break;
    }
    case 'odd_door': {
      shadow(8, base, 6, 1);
      // Tall freestanding three-panel door: dark frame, lit edges, iron hinges, brass knob and stone step.
      rect(g, 1, base - 1, 14, 1, '#3a3a35');
      rect(g, 2, 1, 12, 25, '#4a3120');
      rect(g, 2, 1, 12, 1, '#c49a62');
      rect(g, 2, 1, 1, 25, '#c49a62');
      rect(g, 3, 2, 10, 24, '#9c6a3d');
      rect(g, 3, 2, 10, 1, '#c49a62');
      rect(g, 3, 2, 1, 24, '#c49a62');
      for (const y of [4, 12, 19]) {
        rect(g, 5, y, 6, 7, '#6b4326');
        rect(g, 6, y + 1, 4, 5, '#7c5a38');
        rect(g, 6, y + 1, 4, 1, '#9c6a3d');
      }
      rect(g, 5, 11, 6, 1, '#6b4326');
      rect(g, 5, 18, 6, 1, '#6b4326');
      // Iron hinges on the left.
      for (const y of [6, 21]) rect(g, 2, y, 3, 2, '#3a3a35');
      // Brass knob and keyhole.
      rect(g, 10, 13, 2, 2, '#d9b23a');
      put(g, 11, 14, '#6b4326');
      rect(g, 10, 16, 1, 2, '#3a3a35');
      // Kick plate.
      rect(g, 4, 24, 8, 1, '#7c5a38');
      put(g, 5, 24, '#d9b23a');
      put(g, 10, 24, '#d9b23a');
      break;
    }
    case 'odd_chair': {
      shadow(8, 15, 5, 1);
      // Wooden ladder-back chair: open slats, wider top rail, broad seat, front and rear legs.
      rect(g, 4, 1, 2, 8, '#8a5a32');
      rect(g, 4, 1, 2, 1, '#c49a62');
      rect(g, 4, 1, 1, 8, '#b9854e');
      rect(g, 10, 1, 2, 8, '#6b4326');
      rect(g, 10, 1, 2, 1, '#b9854e');
      rect(g, 3, 2, 10, 2, '#9c6a3d');
      rect(g, 3, 2, 10, 1, '#e0bc82');
      rect(g, 4, 3, 8, 1, '#7c5a38');
      rect(g, 5, 6, 6, 2, '#9c6a3d');
      rect(g, 5, 6, 6, 1, '#c49a62');
      rect(g, 2, 9, 12, 2, '#b9854e');
      rect(g, 2, 9, 12, 1, '#e0bc82');
      rect(g, 3, 10, 10, 1, '#7c5a38');
      rect(g, 3, 11, 2, 3, '#6b4a2a');
      rect(g, 3, 11, 1, 3, '#9c6a3d');
      rect(g, 11, 11, 2, 3, '#6b4a2a');
      rect(g, 11, 11, 1, 3, '#9c6a3d');
      rect(g, 6, 11, 1, 2, '#5a3a22');
      rect(g, 9, 11, 1, 2, '#5a3a22');
      rect(g, 4, 12, 8, 1, '#6b4a2a');
      break;
    }
    default:
      break;
  }

    lightProp(g);
  outlineProp(g);
  return g;
}

/**
 * Snap a tone onto the nearest declared world tone. The light pass never invents a colour: every lit and every
 * shaded pixel lands on a tone that `WORLD_PALETTE` already carries, so the declared list stays the whole
 * truth about the world set. Distance is plain squared RGB distance, which is close enough at this size.
 */
const SNAP_CACHE = new Map<string, string>();

function snapTone(hex: string): string {
  const key = hex.toLowerCase();
  // 0.76.193: memoised. The light pass asks for the same derived tone on every patch of the same material,
  // and the search is a linear walk of the whole palette, so the answer is cached once per input.
  const cached = SNAP_CACHE.get(key);
  if (cached) return cached;
  let best = key;
  let bestD = Infinity;
  const r0 = parseInt(key.slice(1, 3), 16);
  const g0 = parseInt(key.slice(3, 5), 16);
  const b0 = parseInt(key.slice(5, 7), 16);
  for (const tone of WORLD_PALETTE) {
    const t = tone.toLowerCase();
    const dr = parseInt(t.slice(1, 3), 16) - r0;
    const dg = parseInt(t.slice(3, 5), 16) - g0;
    const db = parseInt(t.slice(5, 7), 16) - b0;
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = t; }
  }
  SNAP_CACHE.set(key, best);
  return best;
}

/**
 * One light for every prop. Each patch of one colour is lit as its own material: the warm plane takes the
 * top-left of the patch, the cool plane the bottom-right, and the 2x2 dither sits on the step between mid and
 * shadow on any patch over 8 px. The hand-drawn tones stay where they are, and every derived tone is snapped
 * onto a declared world tone, so the one light adds no colour the palette does not name.
 */
function lightProp(g: Grid): void {
  const h = g.length;
  const w = g[0].length;
  const seen = g.map((r) => r.map(() => false));
  for (let y0 = 0; y0 < h; y0++) {
    for (let x0 = 0; x0 < w; x0++) {
      const first = g[y0][x0];
      if (!first || seen[y0][x0] || isContactShadow(first)) continue;
      const colour = first.toLowerCase();
      const cells: [number, number][] = [];
      const stack: [number, number][] = [[x0, y0]];
      seen[y0][x0] = true;
      let minX = x0;
      let maxX = x0;
      let minY = y0;
      let maxY = y0;
      while (stack.length) {
        const [x, y] = stack.pop() as [number, number];
        cells.push([x, y]);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as [number, number][]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[ny][nx]) continue;
          const c = g[ny][nx];
          if (!c || c.toLowerCase() !== colour) continue;
          seen[ny][nx] = true;
          stack.push([nx, ny]);
        }
      }
      // A patch under 12 px is a detail - a stave, a candle, a knob, a buckle - and keeps its own colour, so
      // the one light never eats the marks that make the prop readable at 1x.
      if (cells.length < 12) continue;
      const lit = snapTone(mix(lighten(colour, 0.1), PROP_LIGHT, 0.1));
      const shade = snapTone(mix(darken(colour, 0.14), PROP_SHADOW, 0.1));
      const spanX = maxX - minX;
      const spanY = maxY - minY;
      for (const [x, y] of cells) {
        const u = spanX ? (x - minX) / spanX : 0;
        const v = spanY ? (y - minY) / spanY : 0;
        const t = 0.45 * u + 0.55 * v;
        let out = colour;
        if (t < 0.26) out = lit;
        else if (t >= 0.66) out = shade;
        else if (t >= 0.58) out = (x + y) & 1 ? shade : colour;
        g[y][x] = out;
      }
    }
  }
}

/**
 * One pixel of navy around the outside of the prop, and no line inside it. Only the space open to the edge of the
 * tile is outlined, so an opening through a prop (a rack's hollow, a niche) stays open instead of filling with ink.
 */
function outlineProp(g: Grid): void {
  const h = g.length;
  const w = g[0].length;
  const solid = g.map((r) => r.map((c) => (c && !isContactShadow(c) ? 1 : 0)));
  const outside = g.map((r) => r.map(() => false));
  const stack: [number, number][] = [];
  const seed = (x: number, y: number): void => {
    if (x < 0 || y < 0 || x >= w || y >= h || solid[y][x] || outside[y][x]) return;
    outside[y][x] = true;
    stack.push([x, y]);
  };
  for (let x = 0; x < w; x++) {
    seed(x, 0);
    seed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    seed(0, y);
    seed(w - 1, y);
  }
  while (stack.length) {
    const [x, y] = stack.pop() as [number, number];
    seed(x - 1, y);
    seed(x + 1, y);
    seed(x, y - 1);
    seed(x, y + 1);
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!outside[y][x]) continue;
      const near = solid[y - 1]?.[x] || solid[y + 1]?.[x] || solid[y][x - 1] || solid[y][x + 1];
      if (near) g[y][x] = PROP_INK;
    }
  }
}

/**
 * `WORLD_PALETTE`: the tones the world set is drawn in. It is the union of every colour the 24 props put
 * down, sorted. The props are mixed by hand on purpose and are not snapped to the creature
 * ramp, so this list is the palette they are checked against: a prop pixel outside it fails the art gate.
 * Add a tone here first when a prop needs one.
 */
export const WORLD_PALETTE: readonly string[] = [
  '#171412', '#1a1a2e', '#222e36', '#241b15', '#251e1c', '#262622', '#26343a', '#293434',
  '#2a1f18', '#2e3b38', '#2f5a5c', '#322925', '#3a2a1c', '#3a2d24', '#3a3a35', '#3d7577',
  '#3e2e27', '#3e3431', '#443a36', '#4a3120', '#4a3323', '#4a3426', '#4a3b33', '#4c7a3d',
  '#4d594f', '#4e2f3f', '#505859', '#51443a', '#52463d', '#565e57', '#573a27', '#573f2a',
  '#577774', '#5a3a22', '#5d5a52', '#5d6b5a', '#5d9690', '#5e3646', '#5f7f78', '#5f8a4a',
  '#605247', '#63364b', '#633f4f', '#654b34', '#6b4326', '#6b4a2a', '#6b5a49', '#6c5644',
  '#6c5849', '#6c5e53', '#704b30', '#704b36', '#704b5b', '#726559', '#77675b', '#77736a',
  '#7a2e28', '#7a3f55', '#7a4a5a', '#7a5a3a', '#7a5d45', '#7b7a75', '#7c5a38', '#7c776c',
  '#7c8573', '#7d5838', '#7d5963', '#7d8b72', '#7dbb5b', '#8094af', '#865c71', '#876449',
  '#876a4c', '#8a5a32', '#8a5a3a', '#8a5a6a', '#8a6238', '#8a6a3f', '#8a7a3a', '#8a7a5a',
  '#8e714f', '#8f4b64', '#8f8b82', '#8fa8a0', '#93534b', '#93616f', '#936a73', '#937a44',
  '#957757', '#969f86', '#9a7448', '#9a8a4a', '#9a968c', '#9c5a70', '#9c6a3d', '#9fb8d6',
  '#9fd0e6', '#a09580', '#a17753', '#a17759', '#a17780', '#a17d57', '#a87086', '#a88255',
  '#ad8c64', '#ada89c', '#af845b', '#b0a05a', '#b28a5a', '#b2c3d7', '#b34a3a', '#b35a75',
  '#b8964c', '#b9854e', '#b98896', '#b9b3a2', '#be9e5b', '#bfd0e4', '#c19e73', '#c27789',
  '#c2bdb5', '#c49a62', '#c5a868', '#c69969', '#c6d8ee', '#c98b3f', '#c9b870', '#c9b99a',
  '#c9c1b0', '#cfaa7a', '#d3a162', '#d3c4a7', '#d7b25d', '#d8cfb6', '#d8d2c4', '#d9b23a',
  '#dbb07a', '#e0bc82', '#e0c070', '#f0c46a', '#f2d37a', '#f3cd80', '#f4b8cf', '#f4edde',
  '#f6eedd', '#ffd9e6', '#ffe9a8', '#fff0b0', '#ffffff',
];
