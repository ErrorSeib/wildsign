import { ZONES } from '../game/zones';
import type { Zone } from '../game/zones';
import { GROUND_DEPTH } from './lowPolyMap';

/**
 * Keep even the shallowest outdoor boards tall enough to fill the frame. The
 * frame is 712 px inside its border and the ground plane is compressed, so a
 * "tile" of view is shorter than a screen tile.
 */
export const WORLD_ZOOM = 0.98;

/** The frame the camera is being asked to fill. Desktop is the only size today. */
export const FRAME_W = 1280;
export const FRAME_H = 720;
/** The frame draws a 4 px border on each side; the map fills the inner box. */
export const FRAME_BORDER = 4;
/** A 1280 px frame shows twenty tiles across. */
export const FRAME_TILES_W = 20;

export interface WorldWindow {
  viewW: number;
  viewH: number;
}

/**
 * The camera's tile window for a frame of a given size.
 *
 * These were constants that silently encoded 1280x720: `20 / WORLD_ZOOM` wide
 * and `712 / 64 / ...` tall, where 712 is the frame's inner height and 20 is a
 * tile count nobody had named. BL-093 needs a narrower frame to show fewer
 * tiles at a larger scale, so the window is derived from the frame it fills
 * instead. At the desktop size it returns exactly the numbers it used to, and
 * `scripts/smoke.ts` pins that.
 */
export function worldViewFor(frameW = FRAME_W, frameH = FRAME_H): WorldWindow {
  const tilesWide = FRAME_TILES_W * (frameW / FRAME_W);
  const innerH = frameH - FRAME_BORDER * 2;
  return {
    viewW: tilesWide / WORLD_ZOOM,
    viewH: innerH / 64 / (WORLD_ZOOM * GROUND_DEPTH),
  };
}

const desktopWindow = worldViewFor();
export const WORLD_VIEW_W = desktopWindow.viewW;
export const WORLD_VIEW_H = desktopWindow.viewH;

/**
 * Camera in world tiles for the shared outdoor grid.
 *
 * Kept free of React so the headless checks can assert that crossing a zone
 * boundary never snaps the frame.
 */
export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Outdoor zones sit in one shared tile grid, so they can be drawn together. */
export const WORLD_ZONES: Zone[] = Object.values(ZONES).filter((z) => z.world);

/**
 * Camera in world tiles. Outdoors it is free to travel across a boundary, but
 * only as far as the zones that actually cover the visible band can fill it —
 * that is what stops the pan from revealing empty grid past the map edge.
 */
export function cameraFor(
  zone: Zone,
  px: number,
  py: number,
  viewW: number,
  viewH: number,
): { camX: number; camY: number } {
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  if (!zone.world) {
    return {
      camX: clamp(px - Math.floor(viewW / 2), 0, Math.max(0, cols - viewW)),
      camY: clamp(py - Math.floor(viewH / 2), 0, Math.max(0, rows - viewH)),
    };
  }

  const x0 = zone.world.x;
  const y0 = zone.world.y;

  const centreX = x0 + px - Math.floor(viewW / 2);
  const centreY = y0 + py - Math.floor(viewH / 2);

  /** Every outdoor zone the frame would show, centred on these coordinates. */
  const visible = (cx: number, cy: number) =>
    WORLD_ZONES.filter((z) => {
      const s = z.world!;
      // Inclusive on every side: a zone that merely touches the frame still
      // fills it. With strict comparisons a third map dropped out of the union
      // exactly on the boundary row and the camera jumped ten tiles sideways.
      return (
        s.x <= cx + viewW &&
        s.x + z.tiles[0].length >= cx &&
        s.y <= cy + viewH &&
        s.y + z.tiles.length >= cy
      );
    });

  // Settle the camera against the zones that actually fill the view. Clamping
  // to the current zone alone pinned the frame to its east edge, then let the
  // next zone pull the camera a whole screen across the moment the player
  // stepped over the seam. Using the union of the visible zones makes the pan
  // continuous: the next map is already in frame before it is entered.
  let camX = clamp(centreX, x0, Math.max(x0, x0 + cols - viewW - 1));
  let camY = clamp(centreY, y0, Math.max(y0, y0 + rows - viewH - 1));
  for (let i = 0; i < 4; i++) {
    const across = visible(centreX, camY);
    if (across.length) {
      const lo = Math.min(...across.map((z) => z.world!.x));
      const hi = Math.max(...across.map((z) => z.world!.x + z.tiles[0].length));
      camX = clamp(centreX, lo, Math.max(lo, hi - viewW - 1));
    }
    const down = visible(camX, centreY);
    if (down.length) {
      const lo = Math.min(...down.map((z) => z.world!.y));
      const hi = Math.max(...down.map((z) => z.world!.y + z.tiles.length));
      camY = clamp(centreY, lo, Math.max(lo, hi - viewH - 1));
    }
  }
  return { camX, camY };
}
