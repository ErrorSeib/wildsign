import type { ActDef } from '../act';

/** Authored ACT pairs, Gale. See `acts/verdant.ts` for the shape. */
export const GALE_ACTS: Record<string, [ActDef, ActDef]> = {
  Chirpet: [
    {
      id: 'answer',
      label: 'Answer',
      hint: 'Calm +1. Answer the note, badly.',
      effect: 'calm',
      line: 'You answer its note a third too low. It stops to correct you, and the flock lands to listen to the correction.',
    },
    {
      id: 'still_air',
      label: 'Still air',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You hold your coat closed and stand in its wind. The gust gives up before you do, and it drops a handspan.',
    },
  ],
  Warblewing: [
    {
      id: 'harmony',
      label: 'Harmonise',
      hint: 'Calm +2. Find the third above it.',
      effect: 'calm_deep',
      line: 'You find the third above its line and hold it. The whole flock goes quiet to hear the two notes together.',
    },
    {
      id: 'count_flock',
      label: 'Count the flock',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You count the flock aloud and it turns to watch you get it right. Its guard-feathers lie flat while it listens.',
    },
  ],
  Songstorm: [
    {
      id: 'sing_back',
      label: 'Sing back',
      hint: 'Calm +2. Sing the whole verse.',
      effect: 'calm_deep',
      line: 'You sing the verse it has been singing at you. It joins on the last line, and the storm in its throat turns to weather you can stand in.',
    },
    {
      id: 'shelter_ear',
      label: 'Cover your ears',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You cover one ear and keep the other open. It stops mid-blast, unsure whether it has been answered or dismissed.',
    },
  ],
  Pipwing: [
    {
      id: 'hat',
      label: 'Offer a hat',
      hint: 'Calm +1. Give it somewhere to land.',
      effect: 'calm',
      line: 'You hold out your hat. It lands on the brim and rides there, extremely pleased with the arrangement.',
    },
    {
      id: 'pebble',
      label: 'Catch the pebble',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You catch the pebble it drops before it hits you. It lands, impressed despite itself, and folds its wings.',
    },
  ],
  Swoopclaw: [
    {
      id: 'drop_line',
      label: 'Stand in the line',
      hint: 'Calm +2. Stand where it aims.',
      effect: 'calm_deep',
      line: 'You stand exactly where it is aiming and wait. It pulls up, circles twice, and decides you are not a target.',
    },
    {
      id: 'tally',
      label: 'Tally',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You point at each stone it has already dropped and count. It has to keep track with you, and loses its height.',
    },
  ],
  Galecrest: [
    {
      id: 'respect',
      label: 'Bow to the crest',
      hint: 'Calm +2. Acknowledge the crest.',
      effect: 'calm_deep',
      line: 'You bow, slowly, to the crest on its head. It bows back a full inch deeper, because it has been waiting all day.',
    },
    {
      id: 'updraft',
      label: 'Give it the updraft',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You step back from the cliff edge and let the whole updraft go to it. It climbs, and comes back down tired.',
    },
  ],
  Mothlet: [
    {
      id: 'lantern',
      label: 'Hold the lantern',
      hint: 'Calm +1. Be the light.',
      effect: 'calm',
      line: 'You hold the lantern still and let it come. It lands on the glass and stays there, warm, for as long as you hold it.',
    },
    {
      id: 'dim',
      label: 'Dim',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You cup the flame down to a bead. It follows the dark, confused, and forgets it was in the middle of anything.',
    },
  ],
  Veilmoth: [
    {
      id: 'veil',
      label: 'Lift the veil',
      hint: 'Calm +2. Lift the veil and look under it.',
      effect: 'calm_deep',
      line: 'You lift one corner of the veil and look underneath without flinching. It lets you, and then cannot think why it hid.',
    },
    {
      id: 'dust_wing',
      label: 'Brush the dust',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You brush the wing-dust off its shoulder. The pattern under it is a face, and it is not a frightening one.',
    },
  ],
  Driftling: [
    {
      id: 'wait',
      label: 'Wait it out',
      hint: 'Calm +1. Wait for it to come down.',
      effect: 'calm',
      line: 'You sit down and wait. Some time later it touches ground beside you, which it has not done for days.',
    },
    {
      id: 'anchor',
      label: 'Anchor',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You hold the hem of its drifting edge. It tugs, gives up, and lets itself be tethered for a while.',
    },
  ],
  Driftwing: [
    {
      id: 'thermals',
      label: 'Read the thermals',
      hint: 'Calm +2. Name the wind it is riding.',
      effect: 'calm_deep',
      line: 'You name the thermal it is riding and where it will break. It circles to check, finds you right, and trusts you.',
    },
    {
      id: 'roof',
      label: 'Give it a roof',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You hold up a board like a roof. It shelters under it and lets the wind out of its shoulders all at once.',
    },
  ],
  Swifttail: [
    {
      id: 'cool',
      label: 'Cool the wake',
      hint: 'Calm +1. Wet your sleeve, wave it.',
      effect: 'calm',
      line: 'You wet your sleeve and wave it through the hot wake. Steam, a pause, and it comes down to see what you did.',
    },
    {
      id: 'mark',
      label: 'Mark the pass',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You scratch a mark where its wake curls the leaves. It slows to read the mark, and does not build speed again.',
    },
  ],
  Talonstorm: [
    {
      id: 'stand',
      label: 'Stand in the wake',
      hint: 'Calm +2. Stand where it will pass.',
      effect: 'calm_deep',
      line: 'You stand in the lane it is tearing and do not move. It breaks the line to miss you, and lands furious and impressed.',
    },
    {
      id: 'heat',
      label: 'Vent the heat',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You open the flue of the old kiln and let it breathe the heat out. Its hackles cool, and the talons unclench.',
    },
  ],
  Cloudpup: [
    {
      id: 'call_name',
      label: 'Call it down',
      hint: 'Calm +1. Whistle it down.',
      effect: 'calm',
      line: 'You whistle the two-note call every dog knows. It drops out of the cloud and lands as a dog, tail going.',
    },
    {
      id: 'thunder',
      label: 'Answer the thunder',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You clap once, flat and loud. It barks back at the answer and forgets what it was going to do with the sky.',
    },
  ],
  Cloudhound: [
    {
      id: 'fetch',
      label: 'Throw the stick',
      hint: 'Calm +2. Throw something it can chase.',
      effect: 'calm_deep',
      line: 'You throw a stick into the field. It goes after it in a straight line of thunder, and brings it back to you.',
    },
    {
      id: 'rain',
      label: 'Let it rain',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You stop sheltering and let the rain come through it. The cloud thins, and the dog-shape underneath is smaller than it was.',
    },
  ],
  Breezlet: [
    {
      id: 'corner',
      label: 'Look sideways',
      hint: 'Calm +1. Look at it out of the corner of your eye.',
      effect: 'calm',
      line: 'You stop looking straight at it. It comes closer, out of the corner of your eye, and stays in view longer than usual.',
    },
    {
      id: 'stall',
      label: 'Still the air',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You close the shutters and the draught dies. It hangs in the still air, and cannot get up the speed to leave.',
    },
  ],
  Aetherplume: [
    {
      id: 'up',
      label: 'Let it fall up',
      hint: 'Calm +2. Open your hand and let go.',
      effect: 'calm_deep',
      line: 'You open your hand and let the feather go. It falls upward, and comes back down to you of its own accord.',
    },
    {
      id: 'weight',
      label: 'Lend it weight',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You set a flat stone in its palm. It takes the weight, surprised, and the light armour of it lies open.',
    },
  ],
  Wander: [
    {
      id: 'circle',
      label: 'Circle',
      hint: 'Calm +2. Walk its circle with it, once.',
      effect: 'calm_deep',
      line: 'You walk the circle with it, once, at your own pace. It lets you set it, which it has not done on this hill in twenty years.',
    },
    {
      id: 'still_air',
      label: 'Still air',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You stand in the middle of the hill and refuse to move. It has to slow to stay near you, and its circling pulls in tight.',
    },
  ],
};
