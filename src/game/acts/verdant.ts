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
  Fernick: [
    {
      id: 'unfurl',
      label: 'Wait it out',
      hint: 'Calm +2. Let the frond open on its own.',
      effect: 'calm_deep',
      line: 'You sit with it until the frond unrolls. It holds the new leaf out flat for you to look at, then checks that you are still looking.',
    },
    {
      id: 'cup_frond',
      label: 'Cup it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You close your hand over the curled frond. It forgets to unroll on schedule and walks the rest of the approach at a cat pace.',
    },
  ],
  Frondrake: [
    {
      id: 'praise',
      label: 'Praise',
      hint: 'Calm +2. Say the run was good.',
      effect: 'calm_deep',
      line: 'You tell it the run was good. Every frond down its spine lifts at once and it takes three proud steps before it remembers itself.',
    },
    {
      id: 'fold',
      label: 'Fold',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You point at the frond it folded away. It flattens all of them at once to hide, and the ridge over its back opens wide.',
    },
  ],
  Elderfrond: [
    {
      id: 'under_it',
      label: 'Stand under',
      hint: 'Calm +2. Stand in the drip.',
      effect: 'calm_deep',
      line: 'You stand under the canopy and let it drip on you. It shifts the whole grove an inch so the water misses you, and says nothing about it.',
    },
    {
      id: 'sweep',
      label: 'Sweep',
      hint: 'Calm +1, you recover a little HP.',
      effect: 'mend',
      line: 'You sweep the pooled rain out of its hollow back. It drinks while you work, and you get your breath back with it.',
    },
  ],
  Acorny: [
    {
      id: 'rattle',
      label: 'Rattle',
      hint: 'Calm +1. Rattle your pocket like an acorn.',
      effect: 'calm',
      line: 'You shake your pocket like an acorn. It pats the acorn through its bark, twice, and its knees stop knocking together.',
    },
    {
      id: 'knock',
      label: 'Knock',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You knock on its hollow belly. The answer comes back wrong, and the bark over the gap opens a crack while it listens.',
    },
  ],
  Oakenby: [
    {
      id: 'count',
      label: 'Count',
      hint: 'Calm +2. Count the stones out loud.',
      effect: 'calm_deep',
      line: 'You count the stones out loud as it sets them down. It lets you hold one, and does not ask for it back, which is the whole of its trust.',
    },
    {
      id: 'unload',
      label: 'Unload',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You lift the heaviest stone off the pile. Its shoulders come down with the weight, and its arms hang open at its sides.',
    },
  ],
  Timberlord: [
    {
      id: 'bird',
      label: 'Let it finish',
      hint: 'Calm +2. Wait for the woodpecker.',
      effect: 'calm_deep',
      line: 'You wait for the woodpecker to finish its round. It holds completely still for the bird, and then, a while longer, for you.',
    },
    {
      id: 'coat',
      label: 'Coat',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You straighten the bark of its coat where the bird has been at it. The seam under your hands gives, and shows the soft wood beneath.',
    },
  ],
  Vinesque: [
    {
      id: 'pretend',
      label: 'Look past',
      hint: 'Calm +1. Pretend not to see it.',
      effect: 'calm',
      line: 'You look straight past it and call the hedge empty. It holds the pose far too long, delighted, and forgets to be anything dangerous.',
    },
    {
      id: 'point',
      label: 'Point',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You point at the leaf that is not a leaf. It drops the whole act and has to gather its length back up, which it does slowly.',
    },
  ],
  Vinewrithe: [
    {
      id: 'along',
      label: 'Along',
      hint: 'Calm +2. Run a hand along the wall.',
      effect: 'calm_deep',
      line: 'You run your hand along it as though it were wall. It keeps every leaf flat and lets you get the whole length, which is not what it does for anyone.',
    },
    {
      id: 'lift',
      label: 'Lift',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You lift one flat leaf. The rest come with it, and the long stretch of it that was a wall turns out to be nothing but vine.',
    },
  ],
  Petalpuff: [
    {
      id: 'warm',
      label: 'Warm',
      hint: 'Calm +2. Breathe warm air at it.',
      effect: 'calm_deep',
      line: 'You breathe warm air over it. It rises a hand width, sulking, and then comes back down to sit near your shoulder.',
    },
    {
      id: 'seed',
      label: 'Seed',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You catch one of its seed-parachutes in your palm. It has to gather the rest close after that, and stops drifting anywhere.',
    },
  ],
  Petalash: [
    {
      id: 'edge',
      label: 'Edge',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You hold your hand where a petal would cut. It pulls the spin short rather than touch you, and the plating over its crown hangs open.',
    },
    {
      id: 'pluck',
      label: 'Pluck',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You pick the grey edge off one petal. It stops spinning to look at the damage, and spends the moment deciding whether to mind.',
    },
  ],
  Stalklet: [
    {
      id: 'upwind',
      label: 'Upwind',
      hint: 'Calm +2. Stand upwind of it.',
      effect: 'calm_deep',
      line: 'You stand upwind and take the gusts for it. It stops swaying on its stilts and looks at you as though you invented shelter.',
    },
    {
      id: 'fan',
      label: 'Fan',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You fan it with your hat. It stumbles back a step on its stilts and has to plant them wide before it can move again.',
    },
  ],
  Stalkthorn: [
    {
      id: 'watch',
      label: 'Watch back',
      hint: 'Calm +1, it is ready one step sooner.',
      effect: 'open',
      line: 'You watch it back without blinking. It decides you are not going to leave, and settles in to hear you out a step sooner.',
    },
    {
      id: 'hinge',
      label: 'Hinge',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You wait for the thorn jaw to part a crack. When it does you do not move, and the hinge stays open on its own.',
    },
  ],
  Rootling: [
    {
      id: 'stumble',
      label: 'Stumble',
      hint: 'Calm +2. Trip over its wire on purpose.',
      effect: 'calm_deep',
      line: 'You step over the wire and let yourself stumble. It digs back up and comes to look, absurdly pleased, entirely forgetting the trap.',
    },
    {
      id: 'spring',
      label: 'Spring',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You spring its own wire before it can. It turns to check the far end out of habit, and loses the moment it was building.',
    },
  ],
  Rootgrave: [
    {
      id: 'boot',
      label: 'Stand a boot',
      hint: 'Calm +2. Stand one boot upright again.',
      effect: 'calm_deep',
      line: 'You take one boot off the ring and stand it up. It looks at the gap for a long time, and then at you, and does not close the ring.',
    },
    {
      id: 'row',
      label: 'Row',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You line the boots up in a row. It shifts to keep them all in sight, and a root that was guarding them slides back into the soil.',
    },
  ],
};
