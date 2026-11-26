import { blit, grid, toDataUrl } from '../game/pixel';
import { TILE, tileGrid } from '../game/tileArt';
import { tileAt } from '../game/zones';
import type { Zone, ZonePalette } from '../game/zones';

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
export const TILE_EDGED = new Set(['w', 'g', '=', 'H']);

/** The per-cell art inputs, shared by the baked map and the animated overlays. */
export function tileLook(zone: Zone, x: number, y: number) {
  const ch = zone.tiles[y][x];
  const roof = ch === 'H' && tileAt(zone, x, y - 1) !== 'H';
  const midWall =
    ch === 'H' && tileAt(zone, x, y - 1) === 'H' && tileAt(zone, x, y + 1) === 'H';
  const base = x * 7 + y * 13;
  const variant =
    ch === 'H' && midWall ? base % 4 : midWall ? 3 : base % 3;
  const edges = TILE_EDGED.has(ch)
    ? (tileAt(zone, x, y - 1) !== ch ? 1 : 0) |
      (tileAt(zone, x + 1, y) !== ch ? 2 : 0) |
      (tileAt(zone, x, y + 1) !== ch ? 4 : 0) |
      (tileAt(zone, x - 1, y) !== ch ? 8 : 0)
    : 0;
  return { ch, roof, variant, edges, loop: TILE_ANIM[ch] };
}

/**
 * One baked 16px-per-tile image for a whole zone. Rendering 500+ tile divs and
 * animating dozens of background strips is what made the camera pan stutter on
 * software renderers; this is one background image with GPU-friendly movement.
 */
export function zoneMapImage(zone: Zone): string {
  return cached(`zonemap|${zone.id}`, () => {
    const rows = zone.tiles.length;
    const cols = zone.tiles[0].length;
    const map = grid(cols * TILE, rows * TILE);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const look = tileLook(zone, x, y);
        blit(
          map,
          tileGrid(look.ch, zone.palette, look.variant, look.roof, look.edges, 0),
          x * TILE,
          y * TILE,
        );
      }
    }
    return toDataUrl(map);
  });
}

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


