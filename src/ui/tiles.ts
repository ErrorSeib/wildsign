import { blit, grid, toDataUrl } from '../game/pixel';
import { ROOM_WASH, TILE, roomSeams, tileGrid } from '../game/tileArt';
import type { RoomLook } from '../game/tileArt';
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
// 0.76.194: a path knows its edges too, so its lip can follow the path.
export const TILE_EDGED = new Set(['w', 'g', '=', 'H', '.']);

/**
 * The path family (0.76.196). A path tile used to compare itself with `.` alone, so the steps `s` and the
 * bridge `~` counted as "not path" and the path drew a dark lip against them — a seam inside the road at
 * `slagmoor_road` and `millrace_path`. A tile in this family asks "is the neighbour a path of any kind?"
 * instead of "is the neighbour me?", so a road runs unbroken through steps and a bridge.
 */
const PATH_FAMILY = new Set(['.', 's', '~']);

/** The per-cell art inputs, shared by the baked map and the animated overlays. */
export function tileLook(zone: Zone, x: number, y: number) {
  const ch = zone.tiles[y][x];
  const roof = ch === 'H' && tileAt(zone, x, y - 1) !== 'H';
  const midWall =
    ch === 'H' && tileAt(zone, x, y - 1) === 'H' && tileAt(zone, x, y + 1) === 'H';
  const base = x * 7 + y * 13;
  const variant =
    ch === 'H' && midWall ? base % 4 : midWall ? 3 : base % 3;
  // A path tile measures its edge against the whole path family, so steps and a bridge are not an edge.
  const pathTile = PATH_FAMILY.has(ch);
  const same = (c: string | undefined): boolean => (pathTile ? PATH_FAMILY.has(c ?? '') : c === ch);
  const edges = TILE_EDGED.has(ch)
    ? (same(tileAt(zone, x, y - 1)) ? 0 : 1) |
      (same(tileAt(zone, x + 1, y)) ? 0 : 2) |
      (same(tileAt(zone, x, y + 1)) ? 0 : 4) |
      (same(tileAt(zone, x - 1, y)) ? 0 : 8)
    : 0;
  return { ch, roof, variant, edges, loop: TILE_ANIM[ch], room: roomLook(zone, x, y) };
}

/**
 * An interior tile's share of its room's light (0.76.149). Outdoor zones draw their own ground in `lowPolyMap.ts`,
 * so this only ever answers for a room, and only for a room that has taken the pass.
 */
function roomLook(zone: Zone, x: number, y: number): RoomLook | undefined {
  if (zone.kind !== 'interior') return undefined;
  const wash = ROOM_WASH.get(zone.id);
  if (!wash) return undefined;
  const wall = (dx: number, dy: number): boolean => {
    const ch = tileAt(zone, x + dx, y + dy);
    return ch === 'H' || ch === 'N';
  };
  const near =
    (wall(0, -1) ? 1 : 0) | (wall(1, 0) ? 2 : 0) | (wall(0, 1) ? 4 : 0) | (wall(-1, 0) ? 8 : 0);
  return { tint: wash.tint, mix: wash.mix, near };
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
          tileGrid(look.ch, zone.palette, look.variant, look.roof, look.edges, 0, look.room),
          x * TILE,
          y * TILE,
        );
      }
    }
    // The seam goes on after every tile is down: one pixel, drawn by the wall, only where a wall meets a floor.
    if (zone.kind === 'interior' && ROOM_WASH.has(zone.id)) roomSeams(map, zone.tiles);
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


