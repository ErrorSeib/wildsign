/**
 * How big the stage is drawn, as a pure function of the viewport.
 *
 * This lived inside an effect in `App.tsx`, which meant the only way to find
 * out what the game did at a given window size was to open a browser at that
 * size. BL-093 starts by making the decision assertable: the numbers below are
 * pinned by `scripts/smoke.ts`, so the responsive work has a floor it cannot
 * silently move.
 */
import type { WindowScale } from '../game/prefs';

/** The board every layout is measured against. */
export const STAGE_W = 1280;
export const STAGE_H = 720;

/**
 * Room the page leaves around the frame: 40 px across and 50 px down once the
 * 24 px top offset is taken off. A fit that respected the frame alone would run
 * its shadow and border off the window.
 */
export const STAGE_GUTTER_X = 40;
export const STAGE_GUTTER_Y = 50;
export const STAGE_TOP_OFFSET = 24;

/** Fit means fit: below this the frame is cropped rather than shrunk. */
export const MIN_SCALE = 0.25;
export const MAX_SCALE = 2.5;
/** Scales snap to sixteenths so the art does not shimmer between sizes. */
export const SCALE_STEPS = 16;

/**
 * The largest scale that fits, snapped down to a sixteenth.
 *
 * Fractional scales are deliberate: the art is nearest-neighbour, so 0.9375
 * stays crisp, where rounding to whole numbers dropped a 1366x768 laptop to
 * half size.
 */
export function fitScaleFor(
  frameW: number,
  frameH: number,
  viewportW: number,
  viewportH: number,
): number {
  const raw = Math.min(
    viewportW / (frameW + STAGE_GUTTER_X),
    (viewportH - STAGE_TOP_OFFSET) / (frameH + STAGE_GUTTER_Y),
  );
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.floor(raw * SCALE_STEPS) / SCALE_STEPS));
}

export function fitScale(viewportW: number, viewportH: number): number {
  return fitScaleFor(STAGE_W, STAGE_H, viewportW, viewportH);
}

/**
 * The board a phone gets instead of a postage stamp.
 *
 * The tiles are drawn at a fixed 64 px, so a board's width is what decides how
 * many of them a player sees. 1280 px shows twenty; on a 390x844 phone the same
 * board fits at 0.25 and every tile lands at 16 px — a tiny board in a large
 * empty page. 480 px is 3/8 of the desktop board, so it shows seven and a half
 * tiles at 64 px, and at 0.75 that is 48 px per tile on the glass.
 *
 * Portrait and landscape phones get the same board, turned over: the board's
 * long side follows the longer side of the screen.
 */
export const PHONE_FRAME_W = 480;
export const PHONE_FRAME_H = 1040;

/** Below this fitted scale the desktop board is too small to be a game. */
export const PHONE_SCALE_FLOOR = 0.5;

export interface Frame {
  w: number;
  h: number;
}

/** The board this viewport should be drawn on. */
export function frameFor(viewportW: number, viewportH: number): Frame {
  if (fitScale(viewportW, viewportH) >= PHONE_SCALE_FLOOR) {
    return { w: STAGE_W, h: STAGE_H };
  }
  return viewportH >= viewportW
    ? { w: PHONE_FRAME_W, h: PHONE_FRAME_H }
    : { w: PHONE_FRAME_H, h: PHONE_FRAME_W };
}

/**
 * Apply the player's window-size preference on top of the fit.
 *
 * `whole` never goes below 1x, and a fixed size never spills past the window,
 * because the game has no scrollbars to escape with.
 */
export function applyWindowScale(mode: WindowScale, fit: number): number {
  if (mode === 'whole') return Math.max(1, Math.floor(fit));
  return mode === 'fit' ? fit : Math.max(MIN_SCALE, Math.min(mode, fit));
}

/** The stage's outer box in CSS pixels at this scale. */
export function stageBoxFor(
  frameW: number,
  frameH: number,
  scale: number,
): { width: number; height: number } {
  return { width: frameW * scale, height: frameH * scale };
}

export function stageBox(scale: number): { width: number; height: number } {
  return stageBoxFor(STAGE_W, STAGE_H, scale);
}
