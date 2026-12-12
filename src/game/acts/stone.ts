import type { ActDef } from '../act';

/** Authored ACT pairs, Stone. See `acts/verdant.ts` for the shape. */
export const STONE_ACTS: Record<string, [ActDef, ActDef]> = {
  Gritling: [
    {
      id: 'interesting',
      label: 'Show it something',
      hint: 'Calm +1. Find what it is digging for.',
      effect: 'calm',
      line: 'You turn over a stone with a fossil in it and hold it out. It stops punching the ground to look, and does not start again.',
    },
    {
      id: 'brace_grit',
      label: 'Brace',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You put your boot where it is about to hit and take the blow on the sole. It shakes its fist out and lowers it.',
    },
  ],
  Shalefist: [
    {
      id: 'shale_plate',
      label: 'Peel a plate',
      hint: 'Calm +2. Take the loose shale off.',
      effect: 'calm_deep',
      line: 'You peel the loose shale off its knuckles, flake by flake. It holds the other hand out for the same without being asked.',
    },
    {
      id: 'spar',
      label: 'Spar',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You put up your hands and let it throw one, then tap its wrist. It laughs in gravel and drops the guard you tapped.',
    },
  ],
  Bedrockon: [
    {
      id: 'sit',
      label: 'Sit with it',
      hint: 'Calm +2. Sit at the bottom of the quarry.',
      effect: 'calm_deep',
      line: 'You sit at the bottom of its quarry and let the day go by. It sits down too, which takes a while, and stays.',
    },
    {
      id: 'seam',
      label: 'Read the seam',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You follow the seam across its chest with a finger and name the layers. It lets you read it, and the armour opens along the line.',
    },
  ],
  Flintlet: [
    {
      id: 'strike',
      label: 'Strike for sparks',
      hint: 'Calm +1. Give it something to spark off.',
      effect: 'calm',
      line: 'You hold out a striker and let it hit. The spark lands, it stares at the bright spot, and the boredom goes out of it.',
    },
    {
      id: 'dull',
      label: 'Dull the edge',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You drag its edge along the wet stone until the keenness goes. It moves carefully after, as though something might break.',
    },
  ],
  Flintlance: [
    {
      id: 'aim',
      label: 'Set the aim',
      hint: 'Calm +2. Point it at the target, not at you.',
      effect: 'calm_deep',
      line: 'You turn the lance toward the quarry wall and hold the line for it. It takes the aim, and the whole body relaxes around it.',
    },
    {
      id: 'haft',
      label: 'Grip the haft',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You put your hand on the haft where it cannot see and press down. It lowers the point to keep the balance, and forgets to charge.',
    },
  ],
  Marlbug: [
    {
      id: 'dig_out',
      label: 'Dig it out',
      hint: 'Calm +1. Help it out of the clay.',
      effect: 'calm',
      line: 'You dig the wet clay away from its back with your hands. It comes out blinking and does not immediately bury itself again.',
    },
    {
      id: 'sun',
      label: 'Warm the clay',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You break the clay crust so the sun gets at it. It slows down to be warm, which is the whole point of being a marlbug.',
    },
  ],
  Marlcarapace: [
    {
      id: 'wade',
      label: 'Wade out',
      hint: 'Calm +2. Stand in the clay with it.',
      effect: 'calm_deep',
      line: 'You wade into the clay up to your knees and stand there. It surfaces beside you, and the two of you are ridiculous together.',
    },
    {
      id: 'clear_eyes',
      label: 'Clear its eyes',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You wipe the clay off its eye-ridges. It can see you properly for the first time, and the shell gapes open.',
    },
  ],
  Quarrycub: [
    {
      id: 'throw_far',
      label: 'Throw it far',
      hint: 'Calm +1. Give it a stone to chase.',
      effect: 'calm',
      line: 'You throw a stone across the quarry and it digs the whole way to it. It brings the stone back, which is not the game, but it tries.',
    },
    {
      id: 'fill_hole',
      label: 'Fill the hole',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You fill in the hole it just made. It looks at the flat ground, then at you, and sits down to think about it.',
    },
  ],
  Quarryclaw: [
    {
      id: 'vein',
      label: 'Follow the vein',
      hint: 'Calm +2. Dig alongside it.',
      effect: 'calm_deep',
      line: 'You take the other side of the vein and dig toward it. When you meet in the middle it makes a sound that is almost a purr.',
    },
    {
      id: 'blunt',
      label: 'Blunt the claws',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You work the grit out from between its claws with a chisel. The paw goes loose in your hand and the arm drops.',
    },
  ],
  Gneissel: [
    {
      id: 'band',
      label: 'Read the bands',
      hint: 'Calm +1. Count the bands on its back.',
      effect: 'calm',
      line: 'You count the bands down its back, oldest first. It lies still for the count, which takes most of the afternoon.',
    },
    {
      id: 'uncoil',
      label: 'Loosen the coil',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You put a hand under the tightest coil and lift. It unwinds a turn and stays unwound, too tired to tighten again.',
    },
  ],
  Sandwrithe: [
    {
      id: 'smooth',
      label: 'Smooth the sand',
      hint: 'Calm +2. Rake the sand flat in front of it.',
      effect: 'calm_deep',
      line: 'You rake the sand flat and step back. It writes something in the new surface, and what it writes is your name.',
    },
    {
      id: 'grit',
      label: 'Take the grit',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You brush the loose grit off its plates. Underneath they are smooth, and patterned, and it lets you see the pattern.',
    },
  ],
  Basaltine: [
    {
      id: 'warm',
      label: 'Warm it',
      hint: 'Calm +1. Sit on the warm side.',
      effect: 'calm',
      line: 'You sit on the side the sun has been on all morning. It leans a degree toward you and goes on refusing to move.',
    },
    {
      id: 'roll',
      label: 'Roll it',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You put your shoulder to it and roll it one turn to a cooler patch. It grumbles the whole way, and then stays.',
    },
  ],
  Obsidrake: [
    {
      id: 'glass',
      label: 'Look through the glass',
      hint: 'Calm +2. Hold its edge up to the light.',
      effect: 'calm_deep',
      line: 'You hold one of its shed scales to the light and look at the valley through it. It watches you do it, and then does not take the scale back.',
    },
    {
      id: 'temper',
      label: 'Temper it',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You pour a little water where the glass is still hot. It cracks, harmlessly, and the temper goes out of the whole flank.',
    },
  ],
  Monolith: [
    {
      id: 'rings',
      label: 'Count the rings',
      hint: 'Calm +2. Count the quarry rings.',
      effect: 'calm_deep',
      line: 'You count the rings the quarry left across its back, aloud, one per year. It stands through the count and then sits, which it has not done in a decade.',
    },
    {
      id: 'lean',
      label: 'Lean on it',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You lean your whole weight on the old stone. A plate shifts under your shoulder, and the seam behind it opens.',
    },
  ],
  Sunder: [
    {
      id: 'rest',
      label: 'Rest',
      hint: 'Calm +2. Tell it it can stop.',
      effect: 'calm_deep',
      line: 'You sit down at its foot and tell it it can stop now. It sags a hand width against the anchor, and the grinding in it goes quiet.',
    },
    {
      id: 'ease_seal',
      label: 'Ease the seal',
      hint: 'Calm +1, it is ready one step sooner.',
      effect: 'open',
      line: 'You put your weight against the seal it has held for twenty years. It leans off the job for one breath, and is ready that much sooner.',
    },
  ],
  Wildsign: [
    {
      id: 'sigils',
      label: 'Sigils',
      hint: 'Calm +1, it is ready one step sooner.',
      effect: 'open',
      line: 'You lay the eight sigils out where it can see them. It reads them in order, slowly, and settles before the last one.',
    },
    {
      id: 'names',
      label: 'Names',
      hint: 'Calm +2. Name the three it was made of.',
      effect: 'calm_deep',
      line: 'You name Sunder, Hush and Wander, one at a time. Each name quiets a part of it, and by the third it is standing still.',
    },
  ],
};
