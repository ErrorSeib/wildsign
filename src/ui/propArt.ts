import { ellipse, grid, put, rect, type Grid } from '../game/pixel';
import type { DecorKind } from '../game/zones';

export const PROP_SIZE = 16;

/**
 * Small, readable street furniture. These are scenery only; they never enter
 * collision or interaction code, so a barrel can sit beside a door without
 * closing it.
 */
export function propGrid(kind: DecorKind): Grid {
  const g = grid(PROP_SIZE, PROP_SIZE);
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
      shadow(8, 15, 4, 1);
      rect(g, 7, 6, 2, 8, '#3a2d24');
      rect(g, 8, 6, 1, 8, '#7a5a3a');
      rect(g, 5, 14, 6, 1, '#3a2d24');
      rect(g, 5, 4, 6, 6, '#4a3b33');
      rect(g, 6, 5, 4, 4, '#f0c46a');
      rect(g, 7, 6, 2, 2, '#fff0b0');
      rect(g, 4, 4, 8, 1, '#2a1f18');
      rect(g, 6, 2, 4, 2, '#2a1f18');
      put(g, 8, 1, '#f0c46a');
      put(g, 5, 9, '#d7b25d');
      put(g, 10, 9, '#d7b25d');
      break;
    }
    case 'laundry': {
      shadow(8, 15, 7, 1);
      rect(g, 2, 3, 1, 11, '#6b4a2a');
      rect(g, 13, 3, 1, 11, '#6b4a2a');
      rect(g, 2, 3, 12, 1, '#c9b99a');
      rect(g, 2, 5, 4, 5, '#f2ecdf');
      rect(g, 2, 5, 4, 1, '#ffffff');
      rect(g, 8, 5, 4, 4, '#9fb8d6');
      rect(g, 8, 5, 4, 1, '#c6d8ee');
      rect(g, 3, 10, 2, 1, '#d8d2c4');
      rect(g, 9, 9, 2, 1, '#bfd0e4');
      put(g, 2, 10, '#f2ecdf');
      put(g, 8, 9, '#9fb8d6');
      break;
    }
    case 'stall': {
      shadow(8, 15, 7, 1);
      // Market counter with a striped awning and a few goods on top.
      rect(g, 2, 4, 1, 11, '#5a3a22');
      rect(g, 13, 4, 1, 11, '#5a3a22');
      rect(g, 1, 2, 14, 3, '#b34a3a');
      for (let x = 3; x < 14; x += 4) rect(g, x, 2, 2, 3, '#f2ecdf');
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

  return g;
}
