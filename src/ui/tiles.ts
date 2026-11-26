import { toDataUrl } from '../game/pixel';
import { tileGrid } from '../game/tileArt';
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
