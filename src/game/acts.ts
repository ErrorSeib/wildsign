import type { Species } from './creatures';
import { actLine } from './act';
import type { TypeName } from './types';

export type { ActOption } from './act';
export { actOptionsFor } from './act';

/**
 * The last-resort reply when an act has no authored line, chosen by type. Every
 * act a species can actually be given has its own line in `act.ts`; this exists
 * so a newly added act can never answer with an empty box.
 */
const TYPE_REACTIONS: Record<TypeName, string> = {
  Verdant: 'It rustles, embarrassed, and pretends it was a bush the whole time.',
  Ember: 'A few sparks pop off its shoulders. That is probably a laugh.',
  Tide: 'It makes a small, wet sound that is almost a giggle.',
  Volt: 'Its fur stands up, then settles in a wave. Show-off.',
  Stone: 'It grinds one plate against another. In stone, that is a chuckle.',
  Gale: 'It circles once, then comes back to the same spot. That is a yes.',
  Frost: 'A little snow falls off it, mostly on purpose.',
  Gloom: 'The shadow behind it gets a little less interested in eating you.',
};

const BANTER: Record<TypeName, string[]> = {
  Verdant: [
    'It is trying very hard to look like a shrub. It is not very good at it.',
    'A leaf falls off it. It watches the leaf go with visible regret.',
  ],
  Ember: [
    'Its embers pop in a rhythm that might be a laugh.',
    'It has singed a perfect circle around itself and is pretending that was intentional.',
  ],
  Tide: [
    'It has already decided your bag is a rock pool.',
    'It makes a small wave at you. You are not sure it meant to.',
  ],
  Volt: [
    'It is standing on a loose wire and pretending that is normal.',
    'It shocks itself, then looks around to see if anyone noticed.',
  ],
  Stone: [
    'It has not blinked. You are not sure it can.',
    'A pebble rolls off its back and it watches it go like an old friend.',
  ],
  Gale: [
    'It keeps checking whether you are still watching.',
    'A gust arrives from the wrong direction. It looks away guiltily.',
  ],
  Frost: [
    'A small snowfall follows it around, mostly on purpose.',
    'It breathes out and a tiny cloud freezes into the shape of a fish.',
  ],
  Gloom: [
    'It is doing its best to be a shadow with opinions.',
    'The light bends away from it, then gives up and comes back.',
  ],
};



export function actReaction(sp: Species, actionId: string): string {
  if (actionId === 'check') return `CHECK \u2014 ${sp.name}`;
  return actLine(sp, actionId) || TYPE_REACTIONS[sp.types[0]];
}

export function battleBanter(sp: Species): string {
  const lines = BANTER[sp.types[0]];
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * The species' one field note, read in the wild (BL-004).
 *
 * This is deliberately the same authored line the Guide and CHECK use: the
 * anatomy, behaviour and tell live in one place, so a wild encounter, a guide
 * page and a CHECK cannot drift apart. `store.beginBattle` pushes it after the
 * type banter, which makes the creature on screen read as itself.
 */
export function wildFieldNote(sp: Species): string {
  return sp.flavor;
}

export function checkText(sp: Species, level: number, hp: number, maxHp: number): string[] {
  return [
    `CHECK \u2014 ${sp.name}`,
    `Lv ${level} \u00b7 HP ${Math.max(0, hp)}/${maxHp} \u00b7 ${sp.types.join(' / ')}`,
    sp.flavor,
  ];
}
