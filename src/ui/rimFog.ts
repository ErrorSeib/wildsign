/**
 * Rim fog (0.76.228).
 *
 * A soft ring at the frame's edges: the middle of the frame stays clear so the player's own sprite and the talk box
 * are never dimmed, and the road's far edges fade into the moor. Drawn as one gradient layer in `WorldView`; the
 * numbers live here so a test can prove the middle is clear.
 *
 * `clear` is the fraction of the frame's half-width that stays fully transparent. The ring reaches from there to the
 * frame edge, so the outer `1 - clear` of the half-width is fogged: at 0.62, the ring is the outer 38% of the
 * half-width, about 19% of the frame on each side.
 */
export const RIM_FOG = {
  /** Dark blue-grey, the moor's shade colour. */
  rgb: '18, 22, 30',
  /** How strongly the frame edge is fogged at the very rim. */
  alpha: 0.4,
  /** Where the fog starts, as a fraction of the half-width. Everything inside this stays clear. */
  clear: 0.62,
} as const;

/** The gradient layer's style, so `WorldView` and the CSS agree on one set of numbers. */
export function rimFogStyle(): Record<string, string> {
  return {
    '--rim-rgb': RIM_FOG.rgb,
    '--rim-alpha': String(RIM_FOG.alpha),
    '--rim-clear': `${RIM_FOG.clear * 100}%`,
  };
}
