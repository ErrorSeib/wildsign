import type { Arch, Species } from './creatures';
import type { TypeName } from './types';

export interface ActOption {
  id: string;
  label: string;
  hint: string;
}

const CHECK: ActOption = {
  id: 'check',
  label: 'Check',
  hint: 'Read its level, HP, type and nature.',
};

const ARCH_ACTS: Record<Arch, ActOption[]> = {
  quad: [
    { id: 'pet', label: 'Pet', hint: 'Scratch the good spot behind the ears.' },
    { id: 'fetch', label: 'Fetch', hint: 'Throw a loose pebble and see what happens.' },
  ],
  biped: [
    { id: 'bow', label: 'Bow', hint: 'Give it the kind of respect it expects.' },
    { id: 'joke', label: 'Joke', hint: 'Tell it the one about the two sigils.' },
  ],
  serpent: [
    { id: 'hiss', label: 'Hiss', hint: 'Answer in its own language.' },
    { id: 'charm', label: 'Charm', hint: 'Move slowly and let it make the first choice.' },
  ],
  avian: [
    { id: 'whistle', label: 'Whistle', hint: 'Match the note it is holding.' },
    { id: 'compliment', label: 'Compliment', hint: 'Tell it the wings are doing a lot of work.' },
  ],
  blob: [
    { id: 'poke', label: 'Poke', hint: 'Gently. It is mostly water and opinions.' },
    { id: 'joke', label: 'Joke', hint: 'Tell it the one about the puddle.' },
  ],
  insect: [
    { id: 'admire', label: 'Admire', hint: 'Compliment the shell. Everyone likes the shell.' },
    { id: 'poke', label: 'Poke', hint: 'Tap once and wait to see if it taps back.' },
  ],
};

/**
 * A creature's answer to being spoken to. These are keyed on the act, not on
 * the type: Pet and Fetch used to produce the same sentence, which taught the
 * player that the second option did nothing. The act decides what happens;
 * the type only colours the fallback for an act added later without a line.
 */
const ACT_LINES: Record<string, string> = {
  pet: 'It leans into your hand, then remembers it is supposed to be wild and pretends it did not.',
  fetch: 'It watches the pebble land, looks back at you, and does not move. Point made.',
  bow: 'It returns the bow, slightly deeper, because it has decided it outranks you.',
  joke: 'It laughs. Then it checks whether you laughed, and laughs again, harder.',
  hiss: 'It hisses back: the polite version, the one that means noted.',
  charm: 'It takes one slow step toward you. From something with that many teeth, that is a compliment.',
  whistle: 'It answers your note, then adds one of its own that you cannot follow.',
  compliment: 'It puffs up, forgets to be intimidating, and has to start over.',
  poke: 'It jiggles. It would like it noted that it did not have to.',
  admire: 'It turns so the shell catches the light, which is the entire point of having a shell.',
};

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

export function actOptionsFor(sp: Species): ActOption[] {
  return [CHECK, ...ARCH_ACTS[sp.arch]];
}

export function actReaction(sp: Species, actionId: string): string {
  if (actionId === 'check') return `CHECK \u2014 ${sp.name}`;
  return ACT_LINES[actionId] ?? TYPE_REACTIONS[sp.types[0]];
}

export function battleBanter(sp: Species): string {
  const lines = BANTER[sp.types[0]];
  return lines[Math.floor(Math.random() * lines.length)];
}

export function checkText(sp: Species, level: number, hp: number, maxHp: number): string[] {
  return [
    `CHECK \u2014 ${sp.name}`,
    `Lv ${level} \u00b7 HP ${Math.max(0, hp)}/${maxHp} \u00b7 ${sp.types.join(' / ')}`,
    sp.flavor,
  ];
}
