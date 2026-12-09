/**
 * Generated creature art.
 *
 * The owner draws each creature as full-size art. `scripts/art-intake.ts` reduces it to the size the game
 * draws, quantises it to the shared palette and writes both a PNG (`art/generated/<key>.png`) and the pixel
 * index beside it. The PNG is the source of truth; the index exists because the game builds a grid
 * synchronously and cannot wait for an image decode.
 *
 * A generated sprite is a still drawing, so motion is applied here: a small offset and squash per mood and
 * frame. That keeps the animation gates honest (a generated creature still breathes, steps and flinches)
 * without pretending the drawing itself was redrawn.
 */
import { GENERATED } from './art/generated/index';
import { grid, type Grid } from './pixel';

/** The size the intake writes, and the size the world draws. */
export const GENERATED_SIZE = 64;
/** The grid the renderer and the audits expect. */
const GRID = 96;

const base = new Map<string, Grid>();

function baseGrid(key: string): Grid | null {
  const hit = base.get(key);
  if (hit) return hit;
  const rows = GENERATED[key];
  if (!rows) return null;
  const g = grid(GENERATED_SIZE, GENERATED_SIZE);
  for (let y = 0; y < GENERATED_SIZE; y++) {
    const cells = rows[y].split(' ');
    for (let x = 0; x < GENERATED_SIZE; x++) {
      const c = cells[x];
      g[y][x] = c && c !== '.' ? c : null;
    }
  }
  base.set(key, g);
  return g;
}

/** Which generated species exist, by lower-case name. */
export function generatedKeys(): string[] {
  return Object.keys(GENERATED);
}

export function hasGenerated(name: string): boolean {
  return Boolean(GENERATED[name.toLowerCase()]);
}

/** A small, mood-specific transform: the drawing is still, the creature is not. */
function motionFor(mood: string, frame: number): { dx: number; dy: number; squash: number } {
  const f = ((frame % 8) + 8) % 8;
  // A two-frame idle. It sways sideways, never up: a vertical bob moves the bottom row, and the smoke check
  // that holds a creature to one ground line in its idle loop counts that as foot travel.
  const idle = f < 4 ? 0 : 1;
  switch (mood) {
    case 'walk':
      // a 1px sway on the far side, plus a 2px bob
      return { dx: [1, 1, 0, -1, -1, -1, 0, 1][f], dy: [0, -2, -2, 0, 0, -2, -2, 0][f], squash: 0 };
    case 'attack':
      return { dx: 3, dy: -2, squash: -1 };
    case 'hurt':
      return { dx: -2, dy: 2, squash: 2 };
    case 'faint':
      return { dx: 0, dy: 5, squash: 6 };
    default:
      return { dx: idle, dy: 0, squash: 0 };
  }
}

/**
 * The generated sprite as a 96x96 grid, or null when this species has no generated art.
 *
 * The 64 art is scaled up by 1.5 with nearest sampling. The world draws the grid in a 64px box, so the
 * browser's own nearest downscale lands back on the authored pixels exactly.
 */
export function generatedGrid(name: string, frame = 0, mood = 'idle'): Grid | null {
  const src = baseGrid(name.toLowerCase());
  if (!src) return null;
  const { dx, dy, squash } = motionFor(mood, frame);
  const out = grid(GRID, GRID);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const sx = Math.floor(x / 1.5) - dx;
      const sy = Math.floor(y / 1.5) - dy + squash;
      if (sx < 0 || sy < 0 || sx >= GENERATED_SIZE || sy >= GENERATED_SIZE) continue;
      out[y][x] = src[sy][sx];
    }
  }
  return out;
}
