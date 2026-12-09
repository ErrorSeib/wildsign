/**
 * Tile-step timing, shared by the input loop, the walk cycle and the CSS
 * transitions so a held key cannot outrun the animation.
 */
export const WALK_STEP_MS = 190;
export const RUN_STEP_MS = 112;

/** Walk speed multiplier, set from the console. 1 is the normal stride. */
let walkScale = 1;
export function setWalkScale(n: number): void {
  walkScale = Math.max(0.5, Math.min(3, n));
}
export function getWalkScale(): number {
  return walkScale;
}

export function stepMs(running: boolean): number {
  return Math.round((running ? RUN_STEP_MS : WALK_STEP_MS) / walkScale);
}
