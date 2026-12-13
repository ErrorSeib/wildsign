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
      rect(g, 3, 4, 10, 10, '#8a5a32');
      rect(g, 3, 4, 7, 10, '#9c6a3d');
      rect(g, 2, 6, 12, 2, '#4a3b33');
      rect(g, 2, 10, 12, 2, '#4a3b33');
      rect(g, 2, 6, 12, 1, '#77675b');
      rect(g, 2, 10, 12, 1, '#77675b');
      ellipse(g, 8, 4, 5, 2, '#b9854e');
      ellipse(g, 8, 4, 3, 1, '#d3a162');
      for (const x of [4, 7, 10, 13]) rect(g, x, 5, 1, 9, '#6b4326');
      put(g, 12, 7, '#d3a162');
      put(g, 4, 12, '#d3a162');
      break;
    }
    case 'crate': {
      shadow(8, 15, 7, 1);
      rect(g, 2, 4, 12, 10, '#9a7448');
      rect(g, 2, 4, 12, 1, '#b28a5a');
      rect(g, 2, 13, 12, 1, '#6b4a2a');
      for (const x of [4, 7, 10, 13]) rect(g, x, 5, 1, 8, '#7c5a38');
      rect(g, 2, 8, 12, 1, '#4a3120');
      rect(g, 3, 5, 2, 3, '#b28a5a');
      rect(g, 3, 12, 2, 1, '#6b4a2a');
      put(g, 12, 5, '#d3a162');
      put(g, 4, 12, '#d3a162');
      break;
    }
    // 0.76.228: a low stone row: three moor stones on one shared shadow, in the road's own rock greys. Sits on the
    // bay's edge so the wide spot reads as a place with an end.
    // 0.76.231: the far moor's gate is two tiles across the road. A post over the road at (28,9), and a bar across the
    // lane below it at (28,10) with a latch, so it reads as a gate that is shut and could be opened.
    // 0.76.232: a square post with a shoulder. The capped column read as a hinge plate; a plain square with one
    // shoulder step reads as a post holding a gate.
    case 'gate_post': {
      shadow(8, 25, 5, 1);
      const post = '#6b6152';
      const lit = '#8a7f6c';
      const dark = '#463f35';
      // The post, square and straight, four pixels wide.
      rect(g, 6, 8, 4, 18, post);
      rect(g, 6, 8, 1, 18, lit);
      rect(g, 9, 8, 1, 18, dark);
      // 0.76.233: the shoulder sits to one side, not across the post, so the two do not read as a plus.
      rect(g, 7, 12, 6, 3, post);
      rect(g, 7, 12, 6, 1, lit);
      rect(g, 7, 14, 6, 1, dark);
      // A stone footing so it stands on the moor.
      rect(g, 5, 24, 6, 2, '#57503f');
      break;
    }
    case 'gate_bar': {
      shadow(8, 14, 7, 1);
      const bar = '#6b6152';
      const barLit = '#8a7f6c';
      const barDark = '#463f35';
      // The bar across the road, meeting the post above.
      rect(g, 0, 6, 16, 4, bar);
      rect(g, 0, 6, 16, 1, barLit);
      rect(g, 0, 9, 16, 1, barDark);
      // Two braces down to the ground.
      rect(g, 2, 10, 2, 4, bar);
      rect(g, 12, 10, 2, 4, bar);
      // A latch on the near side, in a warm metal.
      rect(g, 7, 10, 2, 3, '#8a6a3a');
      rect(g, 8, 11, 2, 1, '#e8c46a');
      break;
    }
    case 'stone_row': {
      shadow(8, 15, 6, 1);
      const rock = '#8b887f';
      const rockLit = '#a9a69c';
      const rockDark = '#5f5c54';
      // Three low moor stones, each with its own lit top and dark foot, so they read as stones and not a bench.
      rect(g, 2, 11, 4, 4, rock);
      rect(g, 2, 11, 4, 1, rockLit);
      rect(g, 2, 14, 4, 1, rockDark);
      rect(g, 7, 9, 5, 6, rock);
      rect(g, 7, 9, 5, 1, rockLit);
      rect(g, 7, 14, 5, 1, rockDark);
      rect(g, 12, 12, 3, 3, rock);
      rect(g, 12, 12, 3, 1, rockLit);
      rect(g, 12, 14, 3, 1, rockDark);
      break;
    }
    case 'bench': {
      shadow(8, 15, 7, 1);
      // Painted slat back, a warm seat, and dark iron legs read apart from fences.
      const green = '#5d6b5a';
      const greenLit = '#7d8b72';
      rect(g, 2, 4, 12, 1, greenLit);
      rect(g, 2, 6, 12, 1, green);
      rect(g, 2, 8, 12, 1, greenLit);
      for (const x of [3, 6, 9, 12]) rect(g, x, 5, 1, 3, green);
      rect(g, 1, 9, 14, 2, '#9a7448');
      rect(g, 1, 9, 14, 1, '#c49a62');
      rect(g, 2, 11, 2, 3, '#3a3a35');
      rect(g, 12, 11, 2, 3, '#3a3a35');
      rect(g, 2, 13, 2, 1, '#262622');
      rect(g, 12, 13, 2, 1, '#262622');
      rect(g, 0, 8, 2, 2, green);
      rect(g, 14, 8, 2, 2, green);
      break;
    }
    case 'planter': {
      shadow(8, 14, 6, 1);
      rect(g, 3, 9, 10, 5, '#8a5a32');
      rect(g, 3, 9, 10, 1, '#b28a5a');
      rect(g, 2, 12, 12, 2, '#6b4a2a');
      for (let i = 0; i < 5; i++) {
        const x = 4 + i * 2;
        rect(g, x, 6, 1, 3, '#4c7a3d');
        put(g, x - 1, 6, '#7dbb5b');
        put(g, x + 1, 5, i % 2 ? '#ffd9e6' : '#ffe9a8');
        put(g, x, 4, i % 2 ? '#f4b8cf' : '#f2d37a');
      }
      rect(g, 3, 10, 10, 1, '#d3a162');
      break;
    }
    case 'lamp': {
      // 0.76.191: 26 rows, so the head sits at head height against a 32-row person. Same tones as before.
      shadow(8, base, 4, 1);
      // The post is two segments with a hand collar between them: the same tonal step the 16-row lamp had,
      // so the light pass derives no new tone from the longer shape.
      rect(g, 7, 17, 2, 8, '#3a2d24');
      rect(g, 8, 17, 1, 8, '#7a5a3a');
      rect(g, 5, 16, 6, 1, '#4a3b33');
      rect(g, 7, 11, 2, 5, '#3a2d24');
      rect(g, 8, 11, 1, 5, '#7a5a3a');
      rect(g, 5, base - 1, 6, 1, '#3a2d24');
      rect(g, 4, 10, 8, 1, '#4a3b33');
      rect(g, 5, 4, 6, 6, '#4a3b33');
      rect(g, 6, 5, 4, 4, '#f0c46a');
      rect(g, 7, 6, 2, 2, '#fff0b0');
      rect(g, 4, 3, 8, 1, '#2a1f18');
      rect(g, 6, 1, 4, 2, '#2a1f18');
      put(g, 8, 0, '#f0c46a');
      put(g, 5, 13, '#d7b25d');
      put(g, 10, 13, '#d7b25d');
      break;
    }
    case 'laundry': {
      shadow(8, 15, 7, 1);
      rect(g, 2, 3, 1, 11, '#6b4a2a');
      rect(g, 13, 3, 1, 11, '#6b4a2a');
      rect(g, 2, 3, 12, 1, '#c9b99a');
      rect(g, 2, 5, 4, 5, '#f4edde');
      rect(g, 2, 5, 4, 1, '#ffffff');
      rect(g, 8, 5, 4, 4, '#9fb8d6');
      rect(g, 8, 5, 4, 1, '#c6d8ee');
      rect(g, 3, 10, 2, 1, '#d8d2c4');
      rect(g, 9, 9, 2, 1, '#bfd0e4');
      put(g, 2, 10, '#f4edde');
      put(g, 8, 9, '#9fb8d6');
      break;
    }
    case 'stall': {
      shadow(8, 15, 7, 1);
      // Market counter with a striped awning and a few goods on top.
      rect(g, 2, 4, 1, 11, '#5a3a22');
      rect(g, 13, 4, 1, 11, '#5a3a22');
      rect(g, 1, 2, 14, 3, '#b34a3a');
      for (let x = 3; x < 14; x += 4) rect(g, x, 2, 2, 3, '#f4edde');
      rect(g, 1, 5, 14, 1, '#7a2e28');
      for (let x = 1; x < 15; x += 3) put(g, x, 6, '#d9b23a');
      rect(g, 2, 9, 12, 4, '#9a7448');
      rect(g, 1, 8, 14, 2, '#c49a62');
      rect(g, 1, 8, 14, 1, '#e0bc82');
      for (const x of [4, 7, 10, 13]) rect(g, x, 10, 1, 3, '#6b4a2a');
      rect(g, 3, 7, 3, 2, '#b34a3a');
      rect(g, 4, 6, 1, 1, '#ffd9e6');
      rect(g, 7, 7, 3, 2, '#c98b3f');
      rect(g, 8, 6, 1, 1, '#ffe9a8');
      rect(g, 11, 7, 2, 2, '#4c7a3d');
      put(g, 12, 6, '#9fd0e6');
      break;
    }
    case 'wick_rack': {
      shadow(8, 15, 6, 1);
      rect(g, 2, 2, 12, 1, '#4a3426');
      rect(g, 2, 2, 1, 11, '#4a3426');
      rect(g, 13, 2, 1, 11, '#4a3426');
      for (let x = 4; x < 13; x += 3) {
        rect(g, x, 3, 1, 5, '#c9b99a');
        rect(g, x, 8, 1, 3, '#8a6a3f');
        put(g, x, 8, '#e0c070');
      }
      rect(g, 2, 12, 12, 1, '#6b4a2a');
      put(g, 3, 13, '#d3a162');
      break;
    }
    case 'loom': {
      shadow(8, 15, 7, 1);
      rect(g, 1, 2, 2, 12, '#5a3a22');
      rect(g, 13, 2, 2, 12, '#5a3a22');
      rect(g, 1, 2, 14, 2, '#8a5a32');
      rect(g, 1, 4, 14, 1, '#c49a62');
      // The warp runs over a woven backing, so the gap between threads is cloth, not ink.
      rect(g, 2, 5, 12, 6, '#6b5a49');
      for (let x = 3; x < 14; x += 2) rect(g, x, 4, 1, 8, '#d8cfb6');
      rect(g, 2, 11, 12, 3, '#7a4a5a');
      rect(g, 2, 11, 12, 1, '#a87086');
      for (let x = 3; x < 14; x += 3) put(g, x, 8, '#f4edde');
      break;
    }
    case 'net_rack': {
      shadow(8, 15, 7, 1);
      rect(g, 1, 2, 1, 12, '#5a3a22');
      rect(g, 14, 2, 1, 12, '#5a3a22');
      rect(g, 1, 2, 14, 1, '#c9b99a');
      // The net hangs on a dark canvas, so the outline wraps the rack and not every knot.
      rect(g, 2, 3, 12, 10, '#2e3b38');
      for (let y = 4; y < 13; y += 2) {
        for (let x = 3; x < 14; x += 3) {
          put(g, x + (y % 4 === 0 ? 1 : 0), y, '#8fa8a0');
          put(g, x, y + 1, '#5f7f78');
        }
      }
      rect(g, 3, 13, 2, 1, '#4a3120');
      put(g, 12, 12, '#d3a162');
      break;
    }
    case 'brine_kettle': {
      shadow(8, 15, 6, 1);
      ellipse(g, 8, 10, 6, 4, '#4a3b33');
      ellipse(g, 8, 9, 5, 3, '#8a5a3a');
      ellipse(g, 8, 8, 4, 2, '#b9854e');
      rect(g, 3, 9, 1, 4, '#5a3a22');
      rect(g, 12, 9, 1, 4, '#5a3a22');
      rect(g, 2, 8, 12, 1, '#3a2d24');
      rect(g, 6, 4, 4, 4, '#c9b99a');
      rect(g, 7, 5, 2, 2, '#f4edde');
      put(g, 5, 4, '#d8d2c4');
      put(g, 11, 3, '#d8d2c4');
      put(g, 4, 2, '#b9b3a2');
      break;
    }
    case 'assay_scale': {
      shadow(8, 15, 6, 1);
      rect(g, 7, 8, 2, 6, '#6b5a49');
      rect(g, 4, 13, 8, 1, '#4a3b33');
      rect(g, 2, 5, 12, 2, '#b8964c');
      rect(g, 7, 3, 2, 3, '#d3a162');
      rect(g, 2, 6, 1, 3, '#c9b99a');
      rect(g, 13, 6, 1, 3, '#c9b99a');
      ellipse(g, 2, 9, 2, 1, '#9a968c');
      ellipse(g, 13, 9, 2, 1, '#9a968c');
      put(g, 2, 8, '#e0c070');
      put(g, 13, 8, '#7dbb5b');
      break;
    }
    case 'dye_vat': {
      shadow(8, 15, 7, 1);
      ellipse(g, 8, 8, 6, 3, '#4a3b33');
      ellipse(g, 8, 7, 6, 3, '#7a3f55');
      ellipse(g, 8, 7, 4, 1, '#b35a75');
      rect(g, 2, 8, 1, 5, '#5a3a22');
      rect(g, 13, 8, 1, 5, '#5a3a22');
      rect(g, 2, 12, 12, 2, '#6b4a2a');
      rect(g, 10, 3, 1, 7, '#c9b99a');
      rect(g, 9, 2, 3, 2, '#8a6238');
      put(g, 5, 4, '#d8cfb6');
      put(g, 6, 3, '#e0c070');
      break;
    }
    case 'mold_shelf': {
      shadow(8, 15, 7, 1);
      rect(g, 1, 3, 14, 1, '#5a3a22');
      rect(g, 1, 8, 14, 1, '#5a3a22');
      rect(g, 1, 12, 14, 2, '#6b4a2a');
      rect(g, 2, 3, 1, 9, '#8a5a32');
      rect(g, 13, 3, 1, 9, '#8a5a32');
      for (const [x, y] of [[3, 5], [6, 5], [9, 5], [12, 5], [3, 10], [6, 10], [9, 10], [12, 10]] as const) {
        ellipse(g, x, y, 2, 1, '#9a968c');
        put(g, x, y - 1, '#c9c1b0');
      }
      break;
    }
    case 'herb_drier': {
      shadow(8, 15, 6, 1);
      rect(g, 2, 2, 12, 1, '#6b4a2a');
      rect(g, 2, 2, 1, 10, '#6b4a2a');
      rect(g, 13, 2, 1, 10, '#6b4a2a');
      // A cloth back behind the bunches, so the gaps between them are cloth and not outline.
      rect(g, 3, 3, 10, 9, '#c9b99a');
      for (let x = 4; x < 13; x += 3) {
        rect(g, x, 3, 1, 4, '#4c7a3d');
        put(g, x - 1, 5, '#7dbb5b');
        put(g, x + 1, 6, '#5f8a4a');
        rect(g, x, 7, 1, 3, '#8a6238');
        put(g, x, 7, '#d3a162');
      }
      rect(g, 3, 12, 10, 1, '#5a3a22');
      break;
    }
    case 'reed_bundle': {
      shadow(8, 15, 7, 1);
      for (let i = 0; i < 5; i++) {
        const x = 2 + i * 3;
        rect(g, x, 4 + (i % 2), 2, 9, i % 2 ? '#9a8a4a' : '#b0a05a');
        rect(g, x, 4 + (i % 2), 1, 9, '#c9b870');
        put(g, x, 3 + (i % 2), '#8a7a3a');
      }
      rect(g, 1, 10, 14, 1, '#3a2a1c');
      rect(g, 1, 11, 14, 1, '#6b4a2a');
      rect(g, 5, 9, 1, 3, '#4a3120');
      rect(g, 10, 9, 1, 3, '#4a3120');
      break;
    }
    case 'cider_casks': {
      shadow(8, 15, 7, 1);
      for (const [x, y] of [[2, 6], [9, 6], [5, 10], [11, 10]] as const) {
        rect(g, x, y, 5, 4, '#8a5a32');
        rect(g, x, y, 5, 1, '#b9854e');
        rect(g, x, y + 3, 5, 1, '#5a3a22');
        rect(g, x + 1, y + 1, 3, 2, '#6b4326');
        put(g, x + 2, y + 1, '#d3a162');
      }
      break;
    }
    case 'graft_table': {
      shadow(8, 15, 7, 1);
      rect(g, 1, 8, 14, 2, '#9a7448');
      rect(g, 1, 8, 14, 1, '#c49a62');
      rect(g, 2, 10, 2, 4, '#5a3a22');
      rect(g, 12, 10, 2, 4, '#5a3a22');
      rect(g, 3, 5, 3, 3, '#8a5a32');
      rect(g, 3, 4, 3, 1, '#5f8a4a');
      put(g, 4, 3, '#7dbb5b');
      rect(g, 9, 5, 3, 3, '#8a5a32');
      rect(g, 9, 4, 3, 1, '#5f8a4a');
      put(g, 10, 3, '#ffd9e6');
      rect(g, 7, 6, 1, 2, '#c9b99a');
      put(g, 8, 6, '#d8cfb6');
      break;
    }
    case 'press_screw': {
      shadow(8, 15, 7, 1);
      rect(g, 2, 3, 12, 2, '#5a3a22');
      rect(g, 7, 5, 2, 5, '#6b5a49');
      for (let y = 5; y < 10; y += 2) rect(g, 6, y, 4, 1, '#3a2d24');
      rect(g, 2, 10, 12, 3, '#8a5a32');
      rect(g, 2, 10, 12, 1, '#b9854e');
      rect(g, 2, 13, 12, 1, '#4a3120');
      rect(g, 5, 2, 6, 1, '#c9b99a');
      break;
    }
    case 'ossuary_niche': {
      shadow(8, 15, 7, 1);
      rect(g, 1, 2, 14, 11, '#51443a');
      rect(g, 1, 2, 14, 1, '#6b5a49');
      ellipse(g, 8, 6, 4, 4, '#171412');
      rect(g, 4, 6, 8, 5, '#171412');
      rect(g, 4, 10, 8, 1, '#8a7a5a');
      rect(g, 6, 8, 4, 1, '#6b5a49');
      put(g, 7, 7, '#d3a162');
      put(g, 8, 7, '#e0c070');
      put(g, 9, 8, '#b8964c');
      break;
    }
    // Dreamcore dressing: three props drawn too big for their tile, or with no reason to be there. They are
    // kinds only. Nothing in any map places them yet, and they change no footprint, no collision and no rule.
    case 'odd_armchair': {
      shadow(8, 15, 7, 1);
      // One wingback chair, filling the whole tile so it reads as too large for the room it is in.
      rect(g, 1, 0, 14, 10, '#7a4a5a');
      rect(g, 1, 0, 14, 1, '#a87086');
      rect(g, 1, 0, 3, 12, '#8a5a6a');
      rect(g, 12, 0, 3, 12, '#5e3646');
      rect(g, 4, 8, 8, 2, '#b35a75');
      rect(g, 4, 10, 8, 3, '#9c5a70');
      rect(g, 4, 12, 8, 1, '#5e3646');
      rect(g, 0, 9, 3, 4, '#a87086');
      rect(g, 13, 9, 3, 4, '#5e3646');
      rect(g, 2, 13, 2, 2, '#4a3120');
      rect(g, 12, 13, 2, 2, '#4a3120');
      put(g, 7, 3, '#d8cfb6');
      break;
    }
    case 'odd_door': {
      shadow(8, base, 6, 1);
      // 0.76.191: 28 rows, a door at head height with its frame and nothing behind it. Same tones as before.
      rect(g, 2, 0, 12, 26, '#6b4a2a');
      rect(g, 2, 0, 12, 1, '#8a6238');
      rect(g, 2, 0, 1, 26, '#8a6238');
      rect(g, 13, 0, 1, 26, '#4a3120');
      // Three panels of the old height, stacked: the door is taller, but each patch keeps the size the
      // 16-row door had, so the light pass derives the same steps and no new tone.
      rect(g, 4, 2, 8, 8, '#9c6a3d');
      rect(g, 5, 3, 6, 6, '#7c5a38');
      rect(g, 4, 10, 8, 8, '#9c6a3d');
      rect(g, 5, 11, 6, 6, '#7c5a38');
      rect(g, 4, 18, 8, 8, '#9c6a3d');
      rect(g, 5, 19, 6, 6, '#7c5a38');
      rect(g, 4, 2, 8, 1, '#b28a5a');
      rect(g, 4, 10, 8, 1, '#b28a5a');
      rect(g, 4, 18, 8, 1, '#b28a5a');
      put(g, 10, 13, '#d9b23a');
      rect(g, 1, base - 1, 14, 1, '#5d5a52');
      break;
    }
    case 'odd_chair': {
      shadow(8, 15, 5, 1);
      // A single chair with no table, set apart and facing nothing.
      rect(g, 4, 3, 8, 7, '#8a5a32');
      rect(g, 4, 3, 8, 1, '#b28a5a');
      rect(g, 4, 3, 2, 7, '#9c6a3d');
      rect(g, 10, 3, 2, 7, '#6b4326');
      rect(g, 3, 10, 10, 2, '#9c6a3d');
      rect(g, 3, 10, 10, 1, '#c49a62');
      rect(g, 4, 12, 1, 3, '#5a3a22');
      rect(g, 11, 12, 1, 3, '#5a3a22');
      put(g, 8, 5, '#d8cfb6');
      break;
    }
    case 'well': {
      shadow(8, 14, 7, 1);
      ellipse(g, 8, 11, 6, 3, '#77736a');
      ellipse(g, 8, 10, 6, 2, '#9a968c');
      ellipse(g, 8, 10, 4, 1, '#26343a');
      rect(g, 3, 6, 1, 5, '#6b4a2a');
      rect(g, 12, 6, 1, 5, '#6b4a2a');
      rect(g, 2, 5, 12, 1, '#2f5a5c');
      rect(g, 3, 3, 10, 2, '#3d7577');
      rect(g, 3, 4, 10, 1, '#5d9690');
      rect(g, 5, 7, 1, 2, '#c9b99a');
      put(g, 6, 8, '#5a3a22');
      rect(g, 3, 12, 10, 1, '#5d5a52');
      put(g, 2, 10, '#8f8b82');
      put(g, 13, 10, '#8f8b82');
      break;
    }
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
