import { blit, grid, toDataUrl } from '../game/pixel';
import { TILE, tileGrid } from '../game/tileArt';
import type { ZonePalette } from '../game/zones';

const cache = new Map<string, string>();

export function tileImage(
  zoneId: string,
  ch: string,
  pal: ZonePalette,
  variant: number,
  roof: boolean,
  edges = 0,
): string {
  const key = `${zoneId}|${ch}|${variant}|${roof ? 1 : 0}|${edges}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const url = toDataUrl(tileGrid(ch, pal, variant, roof, edges));
  cache.set(key, url);
  return url;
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
  const key = `strip|${zoneId}|${ch}|${variant}|${roof ? 1 : 0}|${edges}|${frames}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const strip = grid(TILE * frames, TILE);
  for (let f = 0; f < frames; f++) {
    blit(strip, tileGrid(ch, pal, variant, roof, edges, f), f * TILE, 0);
  }
  const url = toDataUrl(strip);
  cache.set(key, url);
  return url;
}

/** Tiles that move: swaying grass, flowing water, nodding flowers. */
export const ANIMATED = new Set(['g', 'w', 'F', 'f']);
