/**
 * Tile-step timing, shared by the input loop, the walk cycle and the CSS
 * transitions so a held key cannot outrun the animation.
 */
export const WALK_STEP_MS = 190;
export const RUN_STEP_MS = 112;

export function stepMs(running: boolean): number {
  return running ? RUN_STEP_MS : WALK_STEP_MS;
}
