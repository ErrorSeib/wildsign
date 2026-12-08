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
export function fitScale(viewportW: number, viewportH: number): number {
  const raw = Math.min(
    viewportW / (STAGE_W + STAGE_GUTTER_X),
    (viewportH - STAGE_TOP_OFFSET) / (STAGE_H + STAGE_GUTTER_Y),
  );
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.floor(raw * SCALE_STEPS) / SCALE_STEPS));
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
export function stageBox(scale: number): { width: number; height: number } {
  return { width: STAGE_W * scale, height: STAGE_H * scale };
}
