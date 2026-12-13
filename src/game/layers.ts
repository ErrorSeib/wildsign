/**
 * Named depths for anything that draws over the world (0.76.221).
 *
 * One value, held in one place, so a mark and an overlay cannot drift apart. The world's own rows use `rowZ`;
 * anything that must sit above the player, the fog painted into the map included, takes this instead.
 */
export const LAYER_OVERLAY = 5000;
