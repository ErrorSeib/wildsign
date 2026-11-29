import type { ActDef } from '../act';

/**
 * Authored ACT pairs, Verdant.
 *
 * One file per type so a batch can be reviewed on its own, and so the store's
 * act table stays readable. Every entry names an effect from the vocabulary in
 * `act.ts`; the two options always do different things, one of them always
 * builds calm, and the line describes what the numbers do.
 */
export const VERDANT_ACTS: Record<string, [ActDef, ActDef]> = {
  Sunbloom: [
    {
      id: 'noon',
      label: 'Wait for noon',
      hint: 'Calm +2. Stand in its light until it opens.',
      effect: 'calm_deep',
      line: 'You stand in the light it is saving and wait. At noon it opens all at once, and lets you see the inside.',
    },
    {
      id: 'shade',
      label: 'Shade',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You put your shadow over its face. It closes, sulking, and forgets to turn with the sun.',
    },
  ],
  Creepcap: [
    {
      id: 'ask',
      label: 'Ask',
      hint: 'Calm +1. Ask it what it thinks.',
      effect: 'calm',
      line: 'You ask the mushroom what it thinks. It thinks for a long time, then leans toward you, which is an opinion.',
    },
    {
      id: 'spore',
      label: 'Clear spores',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You fan the spore cloud away with your hat. It deflates, and the cap that was braced for a fight goes soft.',
    },
  ],
  Boughbeast: [
    {
      id: 'harvest',
      label: 'Harvest',
      hint: 'Calm +2. Pick one apple, and ask first.',
      effect: 'calm_deep',
      line: 'You reach slowly, pick one apple, and hold it up where it can see. It lowers a branch and lets you take it.',
    },
    {
      id: 'prune',
      label: 'Prune',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You snap the dead wood off its lowest bough. Under the bark the old orchard rows are still legible.',
    },
  ],
  Thistlewick: [
    {
      id: 'dust',
      label: 'Dust',
      hint: 'Calm +1. Kick dust into its thorns.',
      effect: 'calm',
      line: 'You scuff dust over its thorns and it stops to roll in it, which is the closest a thistle gets to purring.',
    },
    {
      id: 'comb_thorns',
      label: 'Comb thorns',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You drag a stick through its thorns to clear the burrs. It stands still for the whole job, and walks carefully after.',
    },
  ],
};
