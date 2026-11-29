import type { ActDef } from '../act';

/** Authored ACT pairs, Tide. See `acts/verdant.ts` for the shape. */
export const TIDE_ACTS: Record<string, [ActDef, ActDef]> = {
  Eelip: [
    {
      id: 'hum_pipe',
      label: 'Hum',
      hint: 'Calm +1. Hum the note the pipes hold.',
      effect: 'calm',
      line: 'You hum the note the iron is holding. It stops swimming and lets the current carry it, listening.',
    },
    {
      id: 'earth',
      label: 'Earth it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You touch the rail with your knuckle and the charge leaves it. Its fins flatten, and it swims heavy.',
    },
  ],
  Slitherfin: [
    {
      id: 'ride',
      label: 'Ride along',
      hint: 'Calm +2. Grab the wheel and go.',
      effect: 'calm_deep',
      line: 'You put a hand on the mill wheel and let it turn you. It rides beside you, delighted to have a passenger.',
    },
    {
      id: 'dump',
      label: 'Bleed the charge',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You hold the iron bar out and let it dump a day of current into it. The plates on its back dim and loosen.',
    },
  ],
  Gulpip: [
    {
      id: 'spit',
      label: 'Spit it back',
      hint: 'Calm +1. Return what it swallowed.',
      effect: 'calm',
      line: 'You fish the little boat out of the shallows and hand it back. It swallows it again, gently, and watches you.',
    },
    {
      id: 'plug',
      label: 'Plug the mouth',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You hold your palm across its mouth for one second. It forgets what it was about to do for much longer than that.',
    },
  ],
  Mawtide: [
    {
      id: 'still',
      label: 'Stand in the mouth',
      hint: 'Calm +2. Stand where the channel goes quiet.',
      effect: 'calm_deep',
      line: 'You walk into the quiet it makes and stand there. The mouth closes by inches, and does not close on you.',
    },
    {
      id: 'silt',
      label: 'Clear the gill',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You pull the reed mat out of its gill. The plates behind it open to breathe, and stay open.',
    },
  ],
  Rayfin: [
    {
      id: 'string',
      label: 'Let out string',
      hint: 'Calm +1. Give it more line.',
      effect: 'calm',
      line: 'You let the imaginary string out. It banks wide and comes back to the same spot, checking you are still holding it.',
    },
    {
      id: 'slipstream',
      label: 'Slipstream',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You step into its wake and match it. It has to work to stay ahead, and the glide goes out of its wings.',
    },
  ],
  Skatide: [
    {
      id: 'kite',
      label: 'Fly it',
      hint: 'Calm +2. Run with the kite.',
      effect: 'calm_deep',
      line: 'You run the bank with your arm up and it follows the whole length, screaming the way kites scream.',
    },
    {
      id: 'fold',
      label: 'Fold',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You fold your coat over your arm, the way a handler does. It lands, folds too, and forgets to be sharp.',
    },
  ],
  Coralit: [
    {
      id: 'branch',
      label: 'Count rings',
      hint: 'Calm +1. Count its branches aloud.',
      effect: 'calm',
      line: 'You count the branches out loud, one per year. It holds very still to be counted correctly.',
    },
    {
      id: 'polyps',
      label: 'Clear polyps',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You brush the silt off its polyps with two fingers. They open all at once, and the hard face goes soft.',
    },
  ],
  Coralcrest: [
    {
      id: 'tide_line',
      label: 'Mark the tide',
      hint: 'Calm +2. Scratch the waterline on it.',
      effect: 'calm_deep',
      line: 'You scratch a line where the tide was. It settles, as though the day has been measured and can now be got through.',
    },
    {
      id: 'old_branch',
      label: 'Old branch',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You take the weight off its oldest branch and set it down. The crest that was raised against you lowers.',
    },
  ],
  Puddlet: [
    {
      id: 'rain_dance',
      label: 'Call rain',
      hint: 'Calm +1. Tap the water like rain.',
      effect: 'calm',
      line: 'You drum your fingers on the surface, rain-fashion. It ripples back at you in the same rhythm, waiting.',
    },
    {
      id: 'dam',
      label: 'Dam it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You build a lip of mud across its edge. It spreads out and settles, going nowhere in particular.',
    },
  ],
  Marshwake: [
    {
      id: 'reed_bed',
      label: 'Reed bed',
      hint: 'Calm +2. Part the reeds for it.',
      effect: 'calm_deep',
      line: 'You part the reeds and hold them. It slides through the gap you made and comes out the other side calmer.',
    },
    {
      id: 'drain',
      label: 'Drain',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You open the old field drain with your heel. The water leaves it, and what it was hiding under the surface shows.',
    },
  ],
  Depthlamp: [
    {
      id: 'lamp',
      label: 'Shield the lamp',
      hint: 'Calm +2. Cup your hands round its light.',
      effect: 'calm_deep',
      line: 'You cup your hands around the light and keep it from the wind. It presses into your palms and stays.',
    },
    {
      id: 'dark',
      label: 'Sit in the dark',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You sit down in the small darkness it carries and do not reach for a light. The lure closes, and the jaw with it.',
    },
  ],
  Krakenet: [
    {
      id: 'count_arms',
      label: 'Count arms',
      hint: 'Calm +1. Count its arms, slowly.',
      effect: 'calm',
      line: 'You count its arms one at a time, waiting at each. By the ninth it has stopped hiding them behind itself.',
    },
    {
      id: 'untangle',
      label: 'Untangle',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You unpick the net from its smallest arm. It holds still and lets you work, and moves slower for the kindness.',
    },
  ],
  Foamwright: [
    {
      id: 'shape',
      label: 'Make a shape',
      hint: 'Calm +1. Shape the foam back at it.',
      effect: 'calm',
      line: 'You scoop foam into a clumsy little tower. It looks at yours, then builds a better one, and waits for a verdict.',
    },
    {
      id: 'explain',
      label: 'Ask why',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You ask what the shape is supposed to be. It stops entirely to consider the question and forgets the fight.',
    },
  ],
};
