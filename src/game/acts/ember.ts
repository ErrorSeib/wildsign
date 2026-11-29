import type { ActDef } from '../act';

/** Authored ACT pairs, Ember. See `acts/verdant.ts` for the shape. */
export const EMBER_ACTS: Record<string, [ActDef, ActDef]> = {
  Wickling: [
    {
      id: 'trim',
      label: 'Trim the wick',
      hint: 'Calm +1. Trim it, do not pinch it.',
      effect: 'calm',
      line: 'You trim the black off its wick with your nail. It flares once, gratefully, and settles into a steadier flame.',
    },
    {
      id: 'snuff',
      label: 'Snuff',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You pinch the tip out for a second and let it relight itself. It comes back slower, and considerably more polite.',
    },
  ],
  Torchling: [
    {
      id: 'carry',
      label: 'Carry the torch',
      hint: 'Calm +2. Take the weight of it.',
      effect: 'calm_deep',
      line: 'You take the torch out of its hand and carry it for a while. It walks beside you with nothing to hold, and relaxes.',
    },
    {
      id: 'wind',
      label: 'Cup the flame',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You cup the flame against the wind. It leans into your hands and the hard shell of it opens to the warmth.',
    },
  ],
  Pyrelord: [
    {
      id: 'tend',
      label: 'Tend the fire',
      hint: 'Calm +2. Feed it, properly.',
      effect: 'calm_deep',
      line: 'You feed it the way a fire wants to be fed: one piece at a time, in the middle. It burns down to something almost domestic.',
    },
    {
      id: 'bank',
      label: 'Bank the coals',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You rake the coals flat and bank them under ash. The blaze drops to a glow, and the heat goes out of its shoulders.',
    },
  ],
  Ashling: [
    {
      id: 'name',
      label: 'Say a name',
      hint: 'Calm +1. Give it a name it has not got.',
      effect: 'calm',
      line: 'You say a name it has never been called. It writes it in the air with a spark and keeps it, carefully, where it can see it.',
    },
    {
      id: 'take_name',
      label: 'Take a name',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You take one of the burnt names out of its coat and read it back. It lets you hold it, and stops guarding the rest.',
    },
  ],
  Ashwarden: [
    {
      id: 'roll_call',
      label: 'Roll call',
      hint: 'Calm +2. Read the names with it.',
      effect: 'calm_deep',
      line: 'You read the list with it, out loud, all the way through. When you finish it closes the book and stands easier.',
    },
    {
      id: 'shelter_ash',
      label: 'Shelter',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You step under its coat out of the ashfall. It makes room, and the armour of names on its back loosens.',
    },
  ],
  Sootling: [
    {
      id: 'pawprint',
      label: 'Read the prints',
      hint: 'Calm +1. Follow its pawprints.',
      effect: 'calm',
      line: 'You put your boot in one of its soot prints and follow the trail to it. It looks delighted to have been tracked.',
    },
    {
      id: 'wipe',
      label: 'Wipe the paws',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You wipe the grey off its paws with your sleeve. It walks carefully after, not wanting to make new ones.',
    },
  ],
  Sootclaw: [
    {
      id: 'mark_wall',
      label: 'Mark the wall',
      hint: 'Calm +2. Leave a print beside its print.',
      effect: 'calm_deep',
      line: 'You press your palm to the wall beside its print, deliberately. It checks the two marks together and accepts the arrangement.',
    },
    {
      id: 'clean',
      label: 'Clean the claws',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You scrape the packed soot out from under its claws. It lets you, one foot at a time, and the claws come open.',
    },
  ],
  Kindlet: [
    {
      id: 'stifle',
      label: 'Stifle a sneeze',
      hint: 'Calm +1. Hold your breath with it.',
      effect: 'calm',
      line: 'You hold your breath and pinch your nose at the same moment it does. It wins the contest, and sets nothing on fire.',
    },
    {
      id: 'wet',
      label: 'Wet the brush',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You pour the kettle over the dry brush between you. It sneezes at the steam, twice, and loses interest in the fight.',
    },
  ],
  Kindlemaw: [
    {
      id: 'cook',
      label: 'Cook with it',
      hint: 'Calm +2. Put something on its fire.',
      effect: 'calm_deep',
      line: 'You set a pot on the heat of its back and cook an actual meal. It holds still for the whole thing, and eats first.',
    },
    {
      id: 'clear',
      label: 'Clear the brush',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You rake the dry brush away from its feet. It looks at the bare ground, then at you, and the jaw closes.',
    },
  ],
  Charco: [
    {
      id: 'map',
      label: 'Read the map',
      hint: 'Calm +1. Trace the old fire lines.',
      effect: 'calm',
      line: 'You trace one of the cracks across its hide and ask what burned there. It answers by not moving while you trace the next.',
    },
    {
      id: 'oil',
      label: 'Oil the cracks',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You work a little oil into the cracked hide. The plates lift and let you, and the map underneath is not a scar.',
    },
  ],
  Charhide: [
    {
      id: 'shelter_hide',
      label: 'Shelter under the hide',
      hint: 'Calm +2. Stand under it out of the wind.',
      effect: 'calm_deep',
      line: 'You stand under the ridge of its back out of the wind. It shifts to widen the shelter, and does not move again.',
    },
    {
      id: 'ash_bath',
      label: 'Ash bath',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You dig your hands into the cool ash and rub it along its side. It leans in, and forgets it was going anywhere.',
    },
  ],
  Hearthbug: [
    {
      id: 'bread',
      label: 'Bake bread',
      hint: 'Calm +1. Put dough in the oven.',
      effect: 'calm',
      line: 'You set dough in the oven and close the door on it. The bug settles against the heat, and the whole room smells like a promise.',
    },
    {
      id: 'sweep',
      label: 'Sweep the oven',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You sweep the old ash out of the oven floor. It backs out slowly, blinking, and does not go far.',
    },
  ],
  Scoria: [
    {
      id: 'cool_stone',
      label: 'Cool stone',
      hint: 'Calm +2. Pour water on the stone.',
      effect: 'calm_deep',
      line: 'You pour water on the stone and let it hiss itself out. Something inside it stops straining, and the stone goes quiet.',
    },
    {
      id: 'turn',
      label: 'Turn it over',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You turn it over with your boot. The underside is glass, and still warm, and it lets you look.',
    },
  ],
  Cindertail: [
    {
      id: 'read',
      label: 'Read the sparks',
      hint: 'Calm +1. Read what it writes.',
      effect: 'calm',
      line: 'You read the sparks out loud as they come. It writes faster, pleased to be read, and then writes your name.',
    },
    {
      id: 'still_dusk',
      label: 'Still the dusk',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You wait for the wind to drop. It waits with you and its tail goes still, and the moment passes it by.',
    },
  ],
};
