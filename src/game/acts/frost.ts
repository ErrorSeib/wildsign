import type { ActDef } from '../act';

/** Authored ACT pairs, Frost. See `acts/verdant.ts` for the shape. */
export const FROST_ACTS: Record<string, [ActDef, ActDef]> = {
  Snowlet: [
    {
      id: 'melt',
      label: 'Warm your hands',
      hint: 'Calm +1. Warm your hands, then offer one.',
      effect: 'calm',
      line: 'You breathe on your hands until they are warm and hold one out. It presses its face into your palm and leaves it there.',
    },
    {
      id: 'fresh_sheet',
      label: 'Fresh sheet',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You break the ice sheet it sleeps on and make it new, flat and unmarked. It lies down and forgets it had somewhere to be.',
    },
  ],
  Frostail: [
    {
      id: 'tail',
      label: 'Hold the tail',
      hint: 'Calm +2. Let it wrap its tail round your arm.',
      effect: 'calm_deep',
      line: 'You hold out your arm and let the cold tail wrap round it. You do not pull away, and it decides you are worth the frostbite.',
    },
    {
      id: 'track',
      label: 'Read the tracks',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You read the tracks it left in the frost and name where it has been. It comes back along them, guard down, to hear the rest.',
    },
  ],
  Icikle: [
    {
      id: 'drip',
      label: 'Wait for the thaw',
      hint: 'Calm +1. Wait until it drips.',
      effect: 'calm',
      line: 'You wait in the sun with it until the first drop falls. It watches the drop land and looks, briefly, relieved.',
    },
    {
      id: 'steady',
      label: 'Steady it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You put your hand under the point of it so it cannot fall. It stops being an icicle for a moment and leans on you.',
    },
  ],
  Iciknight: [
    {
      id: 'salute',
      label: 'Salute',
      hint: 'Calm +2. Salute the icicle that grew legs.',
      effect: 'calm_deep',
      line: 'You salute it, properly, back straight. It returns the salute with a crack of ice and then cannot keep the pose for grinning.',
    },
    {
      id: 'pommel',
      label: 'Take the pommel',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You take the frozen pommel of its blade and hold it. The arm drops, and the ice sword points at the ground instead.',
    },
  ],
  Flurrit: [
    {
      id: 'make_it',
      label: 'Name the shape',
      hint: 'Calm +1. Name what the snow is shaped like.',
      effect: 'calm',
      line: 'You look at the shape it has blown and say what it is. It stops, checks, and then makes the shape again, better.',
    },
    {
      id: 'warm_cup',
      label: 'Warm cup',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You pour a warm cup and set it in the snow. It gathers round the steam, and the blowing slows down to nothing.',
    },
  ],
  Flurrend: [
    {
      id: 'missing',
      label: 'Ask who',
      hint: 'Calm +2. Ask who the shape is.',
      effect: 'calm_deep',
      line: 'You ask who the snow-shape is. It holds the shape steady while you look at it, which is the most honest thing it can do.',
    },
    {
      id: 'shelter_drift',
      label: 'Shelter in the drift',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You sit down in the drift it made and let it cover you. It leaves a gap for your face, and the tight cold goes out of it.',
    },
  ],
  Chillbug: [
    {
      id: 'tap_shell',
      label: 'Tap the shell',
      hint: 'Calm +1. Tap it, and wait for the crack.',
      effect: 'calm',
      line: 'You tap the shell twice and wait. It cracks the air back at you, in the same rhythm, which is a hello.',
    },
    {
      id: 'warm_stone',
      label: 'Warm stone',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You put a sun-warmed stone beside it. It climbs on and stays, and the air round it stops cracking.',
    },
  ],
  Chillcarapace: [
    {
      id: 'crack_air',
      label: 'Answer the crack',
      hint: 'Calm +2. Click back at the cold.',
      effect: 'calm_deep',
      line: 'You click your tongue at the exact pitch the shell makes. It answers, and then walks a slow circle round you without meaning to fight.',
    },
    {
      id: 'seam_frost',
      label: 'Warm the seam',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You breathe on the seam between two plates until the frost leaves it. The plate lifts, and what is under it is not armour.',
    },
  ],
  Frostcub: [
    {
      id: 'fish',
      label: 'Fish with it',
      hint: 'Calm +1. Sit at the hole and wait.',
      effect: 'calm',
      line: 'You sit at the hole it froze and drop a line in beside its paw. It watches your float instead of the water, and forgets to hunt.',
    },
    {
      id: 'break_ice',
      label: 'Break the ice',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You break the new skin of ice so it can breathe the water. It drinks, and the brace goes out of its shoulders.',
    },
  ],
  Frostjaw: [
    {
      id: 'share',
      label: 'Share the catch',
      hint: 'Calm +2. Split the fish with it.',
      effect: 'calm_deep',
      line: 'You split the fish and give it the bigger half. It eats with one eye on you the whole time, and does not take the rest.',
    },
    {
      id: 'thaw',
      label: 'Thaw the jaw',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You hold your hands round its jaw until the frost loosens. The bite opens, and the head comes down to your height.',
    },
  ],
  Rimecliff: [
    {
      id: 'age',
      label: 'Ask its age',
      hint: 'Calm +2. Ask how old the ice is.',
      effect: 'calm_deep',
      line: 'You ask how old it is and wait out the long silence. When it finally answers, the whole mass of it settles an inch.',
    },
    {
      id: 'blue',
      label: 'Find the blue',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You scrape the surface snow off until the old blue ice shows. It lets you see the deep part of itself, which it does not do.',
    },
  ],
  Snowveil: [
    {
      id: 'not_look',
      label: 'Look away',
      hint: 'Calm +1. Look at it sideways, not straight on.',
      effect: 'calm',
      line: 'You turn your head and watch it from the side. It stays together longer than it has all winter, and drifts closer.',
    },
    {
      id: 'hold',
      label: 'Hold it together',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You cup your hands round the falling part of it. It stops coming apart, and hangs there, undecided and slow.',
    },
  ],
  Permafrost: [
    {
      id: 'thaw_ground',
      label: 'Thaw the ground',
      hint: 'Calm +2. Warm one handful of earth.',
      effect: 'calm_deep',
      line: 'You warm a handful of earth in your fists and press it to it. Something under the ice remembers being soil, and softens.',
    },
    {
      id: 'fault',
      label: 'Read the fault',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You trace the fault line across its chest and say where it will give. It listens, and the whole front of it eases.',
    },
  ],
  Glacierine: [
    {
      id: 'road',
      label: 'Walk the road',
      hint: 'Calm +2. Walk the road it blocks.',
      effect: 'calm_deep',
      line: 'You walk the length of the road it has been blocking and come back. It watches you go and, when you return, steps aside.',
    },
    {
      id: 'melt_edge',
      label: 'Melt the edge',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You lay your cloak over the melt-edge and let the sun work. The blue opens up, and the old shape inside it shows.',
    },
  ],
  Rimecolossus: [
    {
      id: 'cairn',
      label: 'Build the cairn',
      hint: 'Calm +2. Add a stone to its cairn.',
      effect: 'calm_deep',
      line: 'You add one stone to the cairn it is building, in the place it would have put it. It looks at the fit, and lets you stay.',
    },
    {
      id: 'stand_in',
      label: 'Stand in the cairn',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You step inside the ring of stones and stand where it stands. The blue ice relaxes by one whole degree, and it stops moving.',
    },
  ],
};
