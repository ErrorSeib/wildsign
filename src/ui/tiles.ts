import { blit, grid, toDataUrl } from '../game/pixel';
import { TILE, tileGrid } from '../game/tileArt';
import type { ZonePalette } from '../game/zones';

const cache = new Map<string, string>();

function cached(key: string, build: () => string): string {
  const hit = cache.get(key);
  if (hit) return hit;
  const made = build();
  cache.set(key, made);
  return made;
}

/** Tiles that move, and how long one loop takes. */
export const TILE_ANIM: Record<string, number> = { g: 2400, w: 1500, F: 1900, f: 1900 };

/** Tiles whose art depends on which sides are not the same tile. */
export const TILE_EDGED = new Set(['w', 'g', '=']);

export function tileImage(
  zoneId: string,
  ch: string,
  pal: ZonePalette,
  variant: number,
  roof: boolean,
  edges = 0,
): string {
  return cached(`${zoneId}|${ch}|${variant}|${roof ? 1 : 0}|${edges}`, () =>
    toDataUrl(tileGrid(ch, pal, variant, roof, edges)),
  );
}

/** Frames laid out side by side so CSS can play them with background-position. */
export function tileStrip(
  zoneId: string,
  ch: string,
  pal: ZonePalette,
  variant: number,
  roof: boolean,
  edges: number,
  frames: number,
): string {
  return cached(`strip|${zoneId}|${ch}|${variant}|${roof ? 1 : 0}|${edges}|${frames}`, () => {
    const strip = grid(TILE * frames, TILE);
    for (let f = 0; f < frames; f++) {
      blit(strip, tileGrid(ch, pal, variant, roof, edges, f), f * TILE, 0);
    }
    return toDataUrl(strip);
  });
}


