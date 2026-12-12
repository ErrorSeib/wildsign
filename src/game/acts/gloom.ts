import type { ActDef } from '../act';

/** Authored ACT pairs, Gloom. See `acts/verdant.ts` for the shape. */
export const GLOOM_ACTS: Record<string, [ActDef, ActDef]> = {
  Shadeling: [
    {
      id: 'stay',
      label: 'Stay',
      hint: 'Calm +1. Do not leave it behind.',
      effect: 'calm',
      line: 'You sit down in the patch of shade it followed you into and stay there. It thickens, and stops trying to be somewhere else.',
    },
    {
      id: 'lamp_low',
      label: 'Lower the lamp',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You turn the lamp down instead of up. It comes closer, and the hood of itself loosens enough to see there is nothing in it to fear.',
    },
  ],
  Duskwisp: [
    {
      id: 'practise',
      label: 'Practise with it',
      hint: 'Calm +2. Let it be a person for a while.',
      effect: 'calm_deep',
      line: 'You hold out your hand for it to try a hand back. It practises the shape with you until it is nearly right, and then holds it.',
    },
    {
      id: 'open_door',
      label: 'Open a door',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You open the door it keeps making and walk through it, slowly. Nothing happens, and the raised part of it comes down.',
    },
  ],
  Hollowling: [
    {
      id: 'voice',
      label: 'Answer the voice',
      hint: 'Calm +1. Answer it, even if it is not them.',
      effect: 'calm',
      line: 'You answer the voice it borrowed, gently, as though it were the person. It stops copying and just listens to you for a while.',
    },
    {
      id: 'borrow',
      label: 'Lend your voice',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You lend it a sentence of yours to say. It tries the words out, gets them wrong, and forgets the fight trying again.',
    },
  ],
  Hollowmaw: [
    {
      id: 'name_it',
      label: 'Name the missing',
      hint: 'Calm +2. Say who you miss.',
      effect: 'calm_deep',
      line: 'You say who you miss, out loud, and let it have the name. It repeats it carefully and gives it back to you instead of keeping it.',
    },
    {
      id: 'fill',
      label: 'Fill the gap',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You hold your hand in the gap where its chest should be. It does not close on you, and the edges of the gap go soft.',
    },
  ],
  Veilpup: [
    {
      id: 'call',
      label: 'Call into the fog',
      hint: 'Calm +1. Call, and wait for the bark.',
      effect: 'calm',
      line: 'You call into the fog and wait. The bark comes back from much closer than you expected, and then a nose in your hand.',
    },
    {
      id: 'clear_fog',
      label: 'Clear the fog',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You wave the fog apart with your coat. It stands in the clear air, blinking, and does not try to hide in the thick of it again.',
    },
  ],
  Veilhound: [
    {
      id: 'walk_line',
      label: 'Walk the line',
      hint: 'Calm +2. Walk the edge with it.',
      effect: 'calm_deep',
      line: 'You walk the fog-line beside it, step for step. At the end of the lane it sits down, which it has never done for anyone.',
    },
    {
      id: 'lantern_edge',
      label: 'Set a lantern',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You set a lantern at the edge of the fog and leave it. It stands in the light, shaking, and the growl goes out of its chest.',
    },
  ],
  Dimmoth: [
    {
      id: 'snuff_willing',
      label: 'Give it the light',
      hint: 'Calm +1. Let it eat the lamp.',
      effect: 'calm',
      line: 'You hold the lamp up and let it drink the light down. When the wick goes out it sits in your hand, full and drowsy.',
    },
    {
      id: 'glow',
      label: 'Glow',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You cup a single ember in your palm so there is light it cannot take. It circles the glow, slow and confused, and settles.',
    },
  ],
  Gloomwing: [
    {
      id: 'pattern',
      label: 'Read the wings',
      hint: 'Calm +2. Read the pattern aloud.',
      effect: 'calm_deep',
      line: 'You read the pattern on its wings like a page. It spreads them wider to be read properly, and the dusk stays where it is.',
    },
    {
      id: 'lamp_back',
      label: 'Give the light back',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You relight the lamp it emptied and set it down between you. It comes to the light with its guard open, and stays.',
    },
  ],
  Sablet: [
    {
      id: 'coat',
      label: 'Hold the coat',
      hint: 'Calm +1. Take the hem of the too-big dark.',
      effect: 'calm',
      line: 'You take the hem of the dark coat and hold it up off the ground. It stands taller in it, and does not pull away.',
    },
    {
      id: 'size',
      label: 'Take it in',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You fold the extra dark back at the cuffs, out of the way of its feet. It walks without tripping, and much more slowly.',
    },
  ],
  Grimlet: [
    {
      id: 'last_page',
      label: 'Read the last page',
      hint: 'Calm +1. Read the last page with it.',
      effect: 'calm',
      line: 'You read the last page first, the way it does. It watches your face for the ending, and then lets you have the book.',
    },
    {
      id: 'bookmark',
      label: 'Mark the place',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You put a scrap of paper in at the page it keeps returning to. It holds the book open with both hands, and forgets to guard.',
    },
  ],
  Nocturne: [
    {
      id: 'hum_along',
      label: 'Hum along',
      hint: 'Calm +2. Hum under the sleepy note.',
      effect: 'calm_deep',
      line: 'You hum under its note until the whole room is yawning. It loses the thread of the song and, for the first time, looks sleepy itself.',
    },
    {
      id: 'cover_ears',
      label: 'Cover your ears',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You put wax in your ears. It sings the whole verse before noticing nothing is happening, and by then it has lost the moment.',
    },
  ],
  Umbrawraith: [
    {
      id: 'coat_rack',
      label: 'Hang it up',
      hint: 'Calm +1. Hang the coat on the hook.',
      effect: 'calm',
      line: 'You hang the coat-shaped dark on the actual hook and step back. It stays there, testing the arrangement, and then relaxes into it.',
    },
    {
      id: 'corner',
      label: 'Sit in the corner',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You sit down in the low corner with it and put your back to the wall. It pools beside you and the edges of it go thin.',
    },
  ],
  Nightwarden: [
    {
      id: 'lamplight',
      label: 'Step into the light',
      hint: 'Calm +2. Step to the edge of the light.',
      effect: 'calm_deep',
      line: 'You step to the very edge of the lamplight, where it stands, and stay. It does not come closer, but it does not leave either.',
    },
    {
      id: 'long_coat',
      label: 'Straighten the coat',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You straighten the long coat where it has slipped off one shoulder. It lets you, and the shape under it stops bracing to be feared.',
    },
  ],
  Hush: [
    {
      id: 'answer',
      label: 'Answer',
      hint: 'Calm +2. Answer the voice it borrowed.',
      effect: 'calm_deep',
      line: 'It speaks in a voice you know. You answer it anyway, in your own, and it goes so still that the whole valley hears it.',
    },
    {
      id: 'no_sound',
      label: 'No sound',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You hold one finger up and give it no sound to work with. It has nothing left to say in its own voice, and the moment goes by.',
    },
  ],
};
