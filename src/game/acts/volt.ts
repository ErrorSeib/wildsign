import type { ActDef } from '../act';

/** Authored ACT pairs, Volt. See `acts/verdant.ts` for the shape. */
export const VOLT_ACTS: Record<string, [ActDef, ActDef]> = {
  Coilit: [
    {
      id: 'hum_line',
      label: 'Hum with the wire',
      hint: 'Calm +1. Hum the line frequency.',
      effect: 'calm',
      line: 'You hum the note the power line holds. It uncoils one turn to hear it better, and then another.',
    },
    {
      id: 'ground_coil',
      label: 'Earth it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You drive a spike into the ground and touch the wire to it. A day of current leaves it, and it slides down the pole.',
    },
  ],
  Coilfang: [
    {
      id: 'warm_pylon',
      label: 'Warm the pylon',
      hint: 'Calm +2. Lean on the pylon with it.',
      effect: 'calm_deep',
      line: 'You lean on the warm pylon beside it. It tightens once, then lets the coil go slack all the way down.',
    },
    {
      id: 'ceramic',
      label: 'Cool the rings',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You wet the ceramic rings one at a time. They stop humming, and the gap between two of them opens.',
    },
  ],
  Staticub: [
    {
      id: 'hair',
      label: 'Ruffle its fur',
      hint: 'Calm +1. Ruffle it, against the charge.',
      effect: 'calm',
      line: 'You ruffle its fur the wrong way and take the shock on purpose. It stares at you, then leans in for more.',
    },
    {
      id: 'storm',
      label: 'Read the storm',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You name the weather coming in and how many hours it has. It has to listen to get the answer, and its hackles drop.',
    },
  ],
  Staticlaw: [
    {
      id: 'hold_still',
      label: 'Hold still',
      hint: 'Calm +2. Do not move while it reads you.',
      effect: 'calm_deep',
      line: 'You hold still and let it read the charge off you. After a long minute it decides you are not the storm, and sits.',
    },
    {
      id: 'discharge',
      label: 'Give it a rod',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You hold up the iron rod and let it dump everything into it. The run goes out of its legs and it walks after, slowly.',
    },
  ],
  Battic: [
    {
      id: 'click_back',
      label: 'Click back',
      hint: 'Calm +1. Answer in its code.',
      effect: 'calm',
      line: 'You click back at it, badly, in something like morse. It drops off the tower to correct your grammar.',
    },
    {
      id: 'relay',
      label: 'Warm the relay',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You tap the relay housing and it comes awake with a hum. It turns to listen to the traffic and forgets you entirely.',
    },
  ],
  Batticlaw: [
    {
      id: 'perch',
      label: 'Offer a perch',
      hint: 'Calm +2. Hold out your arm.',
      effect: 'calm_deep',
      line: 'You hold out your arm and wait. It lands, hooks in, and folds up small enough to be a different animal.',
    },
    {
      id: 'signal',
      label: 'Send a signal',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You flash a signal back down the line. It answers with its whole body, wings spread, and every plate on it opens.',
    },
  ],
  Pylonlet: [
    {
      id: 'measure',
      label: 'Measure it',
      hint: 'Calm +1. Mark how tall it is.',
      effect: 'calm',
      line: 'You scratch a mark on the fence at the top of it and stand back. It grows an inch, absurdly proud, and holds still to be measured again.',
    },
    {
      id: 'guy_wire',
      label: 'Tighten the guy wire',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You tighten the wire that holds it upright. It stops swaying, and only then notices how tired the swaying made it.',
    },
  ],
  Pyloncrest: [
    {
      id: 'crest',
      label: 'Salute the crest',
      hint: 'Calm +2. Acknowledge the height.',
      effect: 'calm_deep',
      line: 'You stand at the foot and look all the way up, and say so. It comes down a whole section to be nearer the compliment.',
    },
    {
      id: 'insulate',
      label: 'Insulate',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You wrap the bare joint in cloth. The hum goes quiet, the arms come down, and it stops bracing for the next strike.',
    },
  ],
  Joulet: [
    {
      id: 'apologise',
      label: 'Apologise',
      hint: 'Calm +1. Say sorry for the touch.',
      effect: 'calm',
      line: 'You say sorry for the shock before it can. It sparks twice, confused, and then leans its head against your knee.',
    },
    {
      id: 'glove',
      label: 'Wear the glove',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You put on the thick glove and let it bite down. With nothing to hurt, it loses interest in being fast.',
    },
  ],
  Joulefang: [
    {
      id: 'catch',
      label: 'Catch the spark',
      hint: 'Calm +2. Catch the spark in a jar.',
      effect: 'calm_deep',
      line: 'You catch one of its sparks in a jar and hold it up. It watches the little light with its whole attention, and forgets the fight.',
    },
    {
      id: 'jaw',
      label: 'Open the jaw',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You press the hinge behind its jaw with two fingers. The bite opens, surprised, and the whole head goes heavy.',
    },
  ],
  Capacitoad: [
    {
      id: 'drain_cheeks',
      label: 'Drain the cheeks',
      hint: 'Calm +2. Let the storm out slowly.',
      effect: 'calm_deep',
      line: 'You open the valve of the old battery and let it trickle out. The cheeks go down, the eyes close, and the summer leaves it.',
    },
    {
      id: 'shelter_toad',
      label: 'Shelter',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You step under its chin out of the rain. It makes room, and the tight skin over the charge goes slack.',
    },
  ],
  Dynamo: [
    {
      id: 'watch',
      label: 'Watch it spin',
      hint: 'Calm +1. Watch until it slows.',
      effect: 'calm',
      line: 'You sit down and watch it spin. After a while it is spinning for you, and after a while longer it is spinning slower.',
    },
    {
      id: 'brake',
      label: 'Brake it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You press a leather pad to the wheel. It fights the brake for a second, then leans into it and lets the street go dim.',
    },
  ],
  Thundershrike: [
    {
      id: 'answer_sea',
      label: 'Answer the sea',
      hint: 'Calm +2. Shout back at the water.',
      effect: 'calm_deep',
      line: 'You shout down at the sea with it, once. The sea answers, it looks at you, and something in the scream goes companionable.',
    },
    {
      id: 'perch_cliff',
      label: 'Give it the cliff',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You step back from the edge and let it have the whole wind. It takes the height, and comes back down heavy and quiet.',
    },
  ],
  Voltmane: [
    {
      id: 'brush',
      label: 'Brush the mane',
      hint: 'Calm +2. Brush it, slowly.',
      effect: 'calm_deep',
      line: 'You brush the mane with the flat of your hand, slow enough not to make a spark. It stands for the whole thing and then will not move away.',
    },
    {
      id: 'storm_ground',
      label: 'Ground the storm',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You hold the iron rail while it discharges. The mane flattens, the shoulders come down, and it looks smaller and much happier.',
    },
  ],
  Arcwyrm: [
    {
      id: 'ring',
      label: 'Read the rings',
      hint: 'Calm +1. Count the ceramic rings.',
      effect: 'calm',
      line: 'You count the ceramic rings down its length. At the last one it turns its head round to see you finish, and does not strike.',
    },
    {
      id: 'pylon_warm',
      label: 'Warm the pylon',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You lay a hand on the warm pylon it has been sleeping against. The nearest ring cracks open, and the soft part shows.',
    },
  ],
};
