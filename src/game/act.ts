import type { Arch, Species } from './creatures';
import type { Stages } from './engine';
import type { TypeName } from './types';
import { VERDANT_ACTS } from './acts/verdant';
import { TIDE_ACTS } from './acts/tide';
import { EMBER_ACTS } from './acts/ember';
import { VOLT_ACTS } from './acts/volt';
import { STONE_ACTS } from './acts/stone';
import { GALE_ACTS } from './acts/gale';
import { GLOOM_ACTS } from './acts/gloom';
import { FROST_ACTS } from './acts/frost';

/**
 * ACT, with teeth (BL-010 / BL-011).
 *
 * Before this module every ACT option was a sentence: the fight read the
 * species' `arch`, printed a line, and added one point of calm regardless of
 * which of the two buttons the player pressed. The second option existed to be
 * ignored. That is the defect this file fixes, and the shapes below are the
 * fix:
 *
 *   - an ACT names an entry in `EFFECTS`, so an option without an effect is a
 *     type error rather than a design oversight;
 *   - the effect moves real battle state - calm, the foe's stat stages, your
 *     own HP, whether the foe gets its turn at all;
 *   - the narration is produced by the same function that applies the numbers,
 *     so a line cannot claim something the state does not show.
 *
 * `resolveAct` is the whole resolution path. `store.ts` keeps the turn order
 * and the log; it no longer decides what an act is worth.
 */

export interface ActOption {
  id: string;
  label: string;
  hint: string;
  /**
   * The effect this option applies. Absent only for Check, which reads the
   * battle out loud instead of changing it.
   */
  effect?: EffectId;
}

/** An ACT option plus the line it earns from this species. */
export interface ActDef extends ActOption {
  effect: EffectId;
  line: string;
}

/** The vocabulary ACT is allowed to speak. */
export type EffectId =
  | 'calm'
  | 'calm_deep'
  | 'guard_down'
  | 'slow'
  | 'reveal'
  | 'mend'
  | 'open'
  | 'delay';

export interface EffectSpec {
  /** Calm points, before the MERCY_CALM cap. Wild battles only. */
  calm: number;
  /** Stat stages taken off the foe (negative is a debuff, capped at -3). */
  weaken?: { stat: keyof Stages; stages: number };
  /** Fraction of the active creature's max HP restored. */
  mend?: number;
  /** The creature is one calm step short of leaving, from now on. */
  opens?: boolean;
  /** The foe loses this turn. */
  delay?: boolean;
}

/**
 * Every effect id resolves to exactly this table. The content audit fails on an
 * option that names an id which is not here, and on an id here that no act uses
 * - both halves of "no dangling effect ids".
 */
export const EFFECTS: Record<EffectId, EffectSpec> = {
  calm: { calm: 1 },
  calm_deep: { calm: 2 },
  guard_down: { calm: 1, weaken: { stat: 'atk', stages: 1 } },
  slow: { calm: 1, weaken: { stat: 'spd', stages: 1 } },
  reveal: { calm: 1, weaken: { stat: 'def', stages: 1 } },
  mend: { calm: 1, mend: 0.08 },
  open: { calm: 1, opens: true },
  delay: { calm: 1, delay: true },
};

const STAT_LABEL: Record<keyof Stages, string> = {
  atk: 'Attack',
  def: 'Defence',
  spd: 'Speed',
};

/** Three calm points is enough for a wild Undermon to accept being spared. */
export const MERCY_CALM = 3;

/** Calm needed to spare, which an opened creature reaches one act sooner. */
export function spareCalm(open: boolean): number {
  return open ? MERCY_CALM - 1 : MERCY_CALM;
}

export function spareReady(calm: number, open?: boolean): boolean {
  return calm >= spareCalm(!!open);
}

/** Each type gets a different way of being calmed; the words are the mechanic. */
const SOOTHE_LINES: Record<TypeName, (name: string) => string> = {
  Verdant: (name) =>
    `You crouch low and hold out an open hand. ${name} sniffs the moss on your sleeve.`,
  Tide: (name) => `You hum a slow tide-note. ${name}'s fins go still.`,
  Ember: (name) =>
    `You let your shoulders drop. ${name}'s embers dim to a low, steady orange.`,
  Volt: (name) => `You tap one slow beat on the path. ${name}'s sparks gutter and settle.`,
  Stone: (name) => `You sit down and wait. ${name} stops grinding its plates.`,
  Gale: (name) => `You breathe out, long and even. ${name}'s circling slows.`,
  Gloom: (name) =>
    `You meet its eyes and do not look away. ${name}'s shadow loosens its grip.`,
  Frost: (name) =>
    `You hold your hands where it can see them. ${name}'s frost softens at the edges.`,
};

const CHECK: ActOption = {
  id: 'check',
  label: 'Check',
  hint: 'Read its level, HP, type and nature.',
};

/**
 * Body-plan defaults. Every species has these until it is authored, and the two
 * are deliberately different weights: one reassures, one takes something away.
 * The content audit fails if a species' two options resolve to the same effect.
 */
const ARCH_ACTS: Record<Arch, [ActDef, ActDef]> = {
  quad: [
    {
      id: 'pet',
      label: 'Pet',
      hint: 'Calm +1. Scratches the good spot behind the ears.',
      effect: 'calm',
      line: 'It leans into your hand, then remembers it is supposed to be wild and pretends it did not.',
    },
    {
      id: 'fetch',
      label: 'Fetch',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'It watches the pebble land, looks back at you, and does not move. Point made, but it is slower to commit.',
    },
  ],
  biped: [
    {
      id: 'bow',
      label: 'Bow',
      hint: 'Calm +2. Gives it the kind of respect it expects.',
      effect: 'calm_deep',
      line: 'It returns the bow, slightly deeper, because it has decided it outranks you.',
    },
    {
      id: 'joke',
      label: 'Joke',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'It laughs, checks whether you laughed, and laughs again - harder, and with its guard down.',
    },
  ],
  serpent: [
    {
      id: 'hiss',
      label: 'Hiss',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'It hisses back: the polite version, the one that means noted. Its coils loosen.',
    },
    {
      id: 'charm',
      label: 'Charm',
      hint: 'Calm +2. Move slowly and let it choose first.',
      effect: 'calm_deep',
      line: 'It takes one slow step toward you. From something with that many teeth, that is a compliment.',
    },
  ],
  avian: [
    {
      id: 'whistle',
      label: 'Whistle',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'It answers your note, then adds one of its own that you cannot follow. It waits, and loses the wind.',
    },
    {
      id: 'compliment',
      label: 'Compliment',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'It puffs up, forgets to be intimidating, and has to start the whole approach over.',
    },
  ],
  blob: [
    {
      id: 'poke',
      label: 'Poke',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'It jiggles. It would like it noted that it did not have to allow that.',
    },
    {
      id: 'admire',
      label: 'Admire',
      hint: 'Calm +2. Compliment the shape it has chosen.',
      effect: 'calm_deep',
      line: 'It turns so the light catches its best side, which is the entire point of having a side.',
    },
  ],
  insect: [
    {
      id: 'admire_shell',
      label: 'Admire',
      hint: 'Calm +2. Everyone likes the shell.',
      effect: 'calm_deep',
      line: 'It turns so the shell catches the light, then holds still to be looked at properly.',
    },
    {
      id: 'tap',
      label: 'Tap',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You tap once and wait. It taps back, and the plate it was hiding behind opens a little.',
    },
  ],
};

/**
 * Species whose ACT is authored (BL-006's sibling for combat): the words, the
 * verb and what the verb costs the fight. Names, never ids - a rename would be
 * an owner decision, and this table must not survive one silently.
 */
const SPECIES_ACTS: Record<string, [ActDef, ActDef]> = {
  // The roster, one type file at a time (BL-011). A species appears in exactly
  // one table; the audit pins how many are authored so coverage can only grow.
  ...VERDANT_ACTS,
  ...TIDE_ACTS,
  ...EMBER_ACTS,
  ...VOLT_ACTS,
  ...STONE_ACTS,
  ...GALE_ACTS,
  ...GLOOM_ACTS,
  ...FROST_ACTS,
  Spriglet: [
    {
      id: 'cup',
      label: 'Cup',
      hint: 'Calm +1. Hold your hands like a seed.',
      effect: 'calm',
      line: 'You cup your hands like a seed. It leans in, thorns half-out, and decides you are not a bird.',
    },
    {
      id: 'prune',
      label: 'Prune',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You snap a dead bud off the fence post. It watches your fingers work and forgets to keep its feet moving.',
    },
  ],
  Thistlevine: [
    {
      id: 'groom',
      label: 'Groom',
      hint: 'Calm +2. Pull the burrs out of its collar.',
      effect: 'calm_deep',
      line: 'You pull a burr out of its thorn collar. It stops walking entirely so you can finish the job.',
    },
    {
      id: 'clear',
      label: 'Clear',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You clear the scratched fence post beside it. Its shoulders come down an inch, and stay there.',
    },
  ],
  Briarwold: [
    {
      id: 'nest',
      label: 'Nest',
      hint: 'Calm +2. Put the fallen chick back.',
      effect: 'calm_deep',
      line: 'You tuck a fallen chick back into the hedge of it. The whole hill goes quiet and lets you.',
    },
    {
      id: 'lean',
      label: 'Lean',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You lean on it, deliberately. The bark plates shift under your weight and one of them opens.',
    },
  ],
  Mossip: [
    {
      id: 'damp',
      label: 'Damp',
      hint: 'Calm +1, you recover a little HP.',
      effect: 'mend',
      line: 'You wet your palm and press it to its back. It soaks the water up and goes soft against your hand.',
    },
    {
      id: 'press',
      label: 'Press',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You press a thumb into its moss. It sinks happily into the shape of your thumb and stays low.',
    },
  ],
  Loamling: [
    {
      id: 'rain',
      label: 'Rain',
      hint: 'Calm +1. Tip your flask into its basin.',
      effect: 'calm',
      line: 'You tip your flask over its basin. It holds completely still to keep every drop of it.',
    },
    {
      id: 'sow',
      label: 'Sow',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You press a seed into its soil. It forgets to brace itself and the whole rim of it slumps.',
    },
  ],
  Mossheart: [
    {
      id: 'listen',
      label: 'Listen',
      hint: 'Calm +2. Put an ear to the hill.',
      effect: 'calm_deep',
      line: 'You put an ear to its hill and listen. It hums back, slow and low, and the ferns on it settle.',
    },
    {
      id: 'moss',
      label: 'Moss',
      hint: 'Calm +1, you recover a little HP.',
      effect: 'mend',
      line: 'You lift the ferns off its back and lay them down again, root by root. It breathes easier for it.',
    },
  ],
  Finlet: [
    {
      id: 'ripple',
      label: 'Ripple',
      hint: 'Calm +1. Trail a finger in the water.',
      effect: 'calm',
      line: 'You trail a finger in the water. It circles your ripple once, then comes back to it on purpose.',
    },
    {
      id: 'flash',
      label: 'Flash',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You flash your palm like a fin. It answers, loses the current it was riding, and drifts.',
    },
  ],
  Shoalfin: [
    {
      id: 'keep_time',
      label: 'Keep time',
      hint: 'Calm +1. Tap the dock post in its rhythm.',
      effect: 'calm',
      line: 'You tap the dock post in its rhythm. It falls in beside you instead of circling you.',
    },
    {
      id: 'fan',
      label: 'Fan',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You open your hand like its fan. Its fins spread wide to match, which leaves nothing guarded.',
    },
  ],
  Tidalisk: [
    {
      id: 'still_water',
      label: 'Still water',
      hint: 'Calm +2. Stand in the shallows and stop moving.',
      effect: 'calm_deep',
      line: 'You stand in the shallows and stop moving. The shoal it was herding settles around your ankles.',
    },
    {
      id: 'redirect',
      label: 'Redirect',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You block the channel with your shadow. It turns to the new current and its guard goes with it.',
    },
  ],
  Bubblit: [
    {
      id: 'bubble',
      label: 'Bubble',
      hint: 'Calm +1. Blow one slow bubble.',
      effect: 'calm',
      line: 'You blow one slow bubble. It tries to catch it, misses, and forgets for a moment to be afraid.',
    },
    {
      id: 'stir',
      label: 'Stir',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You stir the pool once with a stick. It drifts with the turn instead of swimming against it.',
    },
  ],
  Frothfin: [
    {
      id: 'skim',
      label: 'Skim',
      hint: 'Calm +1. Skip a flat stone across the pool.',
      effect: 'calm',
      line: 'You skim a flat stone across the pool. It follows every skip with its whole body, delighted.',
    },
    {
      id: 'foam',
      label: 'Foam',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You work the foam into a lather at the edge. It shakes itself out, and the froth-plating goes thin.',
    },
  ],
  Brinemaw: [
    {
      id: 'salt',
      label: 'Salt',
      hint: 'Calm +2. A pinch of salt in the channel.',
      effect: 'calm_deep',
      line: 'You put a pinch of salt in the channel. It opens its mouth and closes its eyes and simply tastes it.',
    },
    {
      id: 'tide_turn',
      label: 'Tide turn',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You wait for the tide to turn. It waits with you out of habit, and misses its own moment.',
    },
  ],
  Crabble: [
    {
      id: 'glass',
      label: 'Glass',
      hint: 'Calm +1. Hold bottle glass up to the light.',
      effect: 'calm',
      line: 'You hold a piece of bottle glass to the light. It comes all the way over to look through it.',
    },
    {
      id: 'shell',
      label: 'Shell',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You tap its shell twice, politely. It lifts to let you, and its claws come open on their own.',
    },
  ],
  Shellclaw: [
    {
      id: 'pack',
      label: 'Pack',
      hint: 'Calm +1. Press a shard into the gap.',
      effect: 'calm',
      line: 'You press a green shard into the gap in its shell. It holds still and lets you seat it properly.',
    },
    {
      id: 'weight',
      label: 'Weight',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You set a flat stone on its back. It accepts the weight as a compliment and drags from then on.',
    },
  ],
  Deepcarapace: [
    {
      id: 'door',
      label: 'Door',
      hint: 'Calm +2. Knock on the drowned door.',
      effect: 'calm_deep',
      line: 'You knock on the drowned door it wears. Something inside knocks back, once, and settles.',
    },
    {
      id: 'silt',
      label: 'Silt',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You clear the silt out of its hinges. It shifts, and a plate that has not opened in years parts.',
    },
  ],
  Fluffin: [
    {
      id: 'wind',
      label: 'Wind',
      hint: 'Calm +1. Let the wind do the work.',
      effect: 'calm',
      line: 'You hold a hand up and let the wind push it. It leans into your palm and stays leaned.',
    },
    {
      id: 'comb',
      label: 'Comb',
      hint: 'Calm +1, you recover a little HP.',
      effect: 'mend',
      line: 'You comb the burrs out of its fleece with your fingers. It sags with relief and lets you keep going.',
    },
  ],
  Skyswoop: [
    {
      id: 'updraft',
      label: 'Updraft',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You step into the updraft and hold position. It follows, and the climb costs it more than it planned.',
    },
    {
      id: 'call',
      label: 'Call',
      hint: 'Calm +2. One low call, and wait.',
      effect: 'calm_deep',
      line: 'You call once, low. It answers before it has decided to, and looks annoyed with itself.',
    },
  ],
  Tempestrel: [
    {
      id: 'shelter',
      label: 'Shelter',
      hint: 'Calm +2. Make a roof of your arms.',
      effect: 'calm_deep',
      line: 'You make a roof of your arms. The small storm inside it quiets down to a breeze you can stand in.',
    },
    {
      id: 'ground',
      label: 'Ground',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You set a hand on its chest and press down gently. It lands, and the wind goes out of its shoulders.',
    },
  ],
  Kitewing: [
    {
      id: 'roof',
      label: 'Catch',
      hint: 'Calm +1. Stand under the mill roof.',
      effect: 'calm',
      line: 'You hold your arms out under the mill roof. It leaps off anyway, and you catch it, and it screams with joy.',
    },
    {
      id: 'glide',
      label: 'Glide',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You throw a paper wing down the lane. It chases the whole length of it and forgets you entirely.',
    },
  ],
  Stormcrow: [
    {
      id: 'weather',
      label: 'Weather',
      hint: 'Calm +1, it is ready one step sooner.',
      effect: 'open',
      line: 'You open your coat to the coming rain and do not flinch. It decides you are worth waiting for.',
    },
    {
      id: 'note',
      label: 'Note',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You hum the note it carries. It drops its guard to hear the whole of it back.',
    },
  ],
  Emberling: [
    {
      id: 'ash',
      label: 'Ash',
      hint: 'Calm +1. Warm your hands at the ash pan.',
      effect: 'calm',
      line: 'You warm your hands at its ash pan. It banks its coals down so you can keep them there.',
    },
    {
      id: 'cinder',
      label: 'Cinder',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You kick ash across its trail. It has to pick its steps through the grey, and it hates that.',
    },
  ],
  Cinderpup: [
    {
      id: 'doorstep',
      label: 'Doorstep',
      hint: 'Calm +1. Sweep its cinders away.',
      effect: 'calm',
      line: 'You sweep its cinders off the doorstep it claimed. It watches, mortified, then wags.',
    },
    {
      id: 'cool',
      label: 'Cool',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You pour a little water on the stones. It backs off hissing, and the heat goes out of its jaw.',
    },
  ],
  Pyrewolf: [
    {
      id: 'pair',
      label: 'Pair',
      hint: 'Calm +2. Stand between it and its shadow.',
      effect: 'calm_deep',
      line: 'You step between it and its reflection in the millrace. It stops hunting and stands beside you instead.',
    },
    {
      id: 'print',
      label: 'Print',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You press your boot into one of its ember prints. It stops to check the mark, twice, and loses its run.',
    },
  ],
  Coalit: [
    {
      id: 'slag',
      label: 'Slag',
      hint: 'Calm +1. Offer it a piece of slag.',
      effect: 'calm',
      line: 'You offer it a piece of slag. It chews with its eyes half-closed, and its edges go dull.',
    },
    {
      id: 'iron',
      label: 'Iron',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You tap the iron taste onto your palm. It leans in for it and a seam of its crust opens.',
    },
  ],
  Slagmaw: [
    {
      id: 'funnel',
      label: 'Funnel',
      hint: 'Calm +1. Pour water down the throat-funnel.',
      effect: 'calm',
      line: 'You pour water down its throat-funnel. Steam, a long pause, and a breath that is almost a sigh.',
    },
    {
      id: 'scrape',
      label: 'Scrape',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You scrape the cooled crust off its jaw with a stick. It holds still for the whole job and then moves carefully.',
    },
  ],
  Magmafang: [
    {
      id: 'crust',
      label: 'Crust',
      hint: 'Calm +2. Both hands on the crust.',
      effect: 'calm_deep',
      line: 'You lay both hands flat on the crust of it. Whatever is moving underneath stops moving, and waits.',
    },
    {
      id: 'vent',
      label: 'Vent',
      hint: 'Calm +1, it misses its turn.',
      effect: 'delay',
      line: 'You open a vent in the rock with your heel. It turns to the heat and forgets it was in the middle of something.',
    },
  ],
  Pebblit: [
    {
      id: 'stack',
      label: 'Stack',
      hint: 'Calm +1. Stack three pebbles.',
      effect: 'calm',
      line: 'You stack three pebbles in front of it. It considers them, then adds a fourth, and looks up at you.',
    },
    {
      id: 'roll',
      label: 'Roll',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You roll one of its pebbles down the slope. It waddles after it, and comes back out of breath.',
    },
  ],
  Cragjaw: [
    {
      id: 'tooth',
      label: 'Tooth',
      hint: 'Calm +1. Work the loose stone out.',
      effect: 'calm',
      line: 'You work a loose stone out of its jaw. It lets you, then licks the gap like it has been waiting weeks.',
    },
    {
      id: 'brace',
      label: 'Brace',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You brace your boot under its chin and lean. It leans back, and its jaw unclenches all at once.',
    },
  ],
  Titanslate: [
    {
      id: 'age',
      label: 'Age',
      hint: 'Calm +2. Sit down at its foot and wait.',
      effect: 'calm_deep',
      line: 'You sit at its foot and wait. It has all the time there is, and decides you can have some too.',
    },
    {
      id: 'crack',
      label: 'Crack',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You trace the long crack in its slate with one finger. It shivers, and a plate slides open.',
    },
  ],
  Cobblet: [
    {
      id: 'count',
      label: 'Count',
      hint: 'Calm +1. Count its stones out loud.',
      effect: 'calm',
      line: 'You count its stones out loud. It wobbles in place, absurdly pleased to be counted accurately.',
    },
    {
      id: 'level',
      label: 'Level',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You level the path in front of it with your heel. It walks the new line carefully, one stone at a time.',
    },
  ],
  Cobbleknight: [
    {
      id: 'still',
      label: 'Still',
      hint: 'Calm +1, it is ready one step sooner.',
      effect: 'open',
      line: 'You stand as still as it does. After a while it decides you are part of the wall, and relaxes into it.',
    },
    {
      id: 'moss',
      label: 'Moss',
      hint: 'Calm +1, its Defence drops.',
      effect: 'reveal',
      line: 'You peel the moss off its shoulder. Underneath it is not armour at all, and it lets you see that.',
    },
  ],
  Zaplet: [
    {
      id: 'beat',
      label: 'Beat',
      hint: 'Calm +1. Tap one slow beat.',
      effect: 'calm',
      line: 'You tap one slow beat on the path with your boot. Its sparks gutter, then settle into the same rhythm.',
    },
    {
      id: 'wire',
      label: 'Wire',
      hint: 'Calm +1, its Attack drops.',
      effect: 'guard_down',
      line: 'You lift the live wire off its foot. It sags as the current leaves it, and does not try to take it back.',
    },
  ],
  Sparkspur: [
    {
      id: 'ground',
      label: 'Ground',
      hint: 'Calm +1, its Speed drops.',
      effect: 'slow',
      line: 'You drive a nail into the dirt for it. It discharges into the ground and comes away slow and quiet.',
    },
    {
      id: 'hum',
      label: 'Hum',
      hint: 'Calm +2. Hum under its frequency.',
      effect: 'calm_deep',
      line: 'You hum under its frequency, badly. It stops to correct you, and forgets to be a threat while it does.',
    },
  ],
};

/** The two authored acts for a species, or its body plan's pair. */
export function actsFor(sp: Species): [ActDef, ActDef] {
  return SPECIES_ACTS[sp.name] ?? ARCH_ACTS[sp.arch];
}

export function actOptionsFor(sp: Species): ActOption[] {
  return [CHECK, ...actsFor(sp)];
}

/** Where a species' act text came from - used by the content audit only. */
export function actSource(sp: Species): 'authored' | 'arch' {
  return SPECIES_ACTS[sp.name] ? 'authored' : 'arch';
}

export function authoredActSpecies(): string[] {
  return Object.keys(SPECIES_ACTS);
}

export function actLine(sp: Species, actionId: string): string {
  const option = actsFor(sp).find((a) => a.id === actionId);
  return option?.line ?? '';
}

export interface ActContext {
  kind: 'wild' | 'trainer';
  calm: number;
  /** Whether this creature has already opened. */
  open?: boolean;
  foeStages: Stages;
  activeHp: number;
  activeMaxHp: number;
  trainerName?: string;
}

export interface ActOutcome {
  lines: string[];
  calm: number;
  open: boolean;
  foeStages: Stages;
  activeHp: number;
  /** Whether the foe still gets its turn after this act. */
  foeActs: boolean;
}

/**
 * The one place an ACT becomes state. Store keeps the turn order; this decides
 * what the act is worth, what it says, and whether the foe still moves.
 */
export function resolveAct(sp: Species, actionId: string, ctx: ActContext): ActOutcome {
  const foeName = sp.name;
  const def: ActDef | undefined =
    actionId === 'soothe'
      ? {
          id: 'soothe',
          label: 'Soothe',
          hint: 'Calm +1.',
          effect: 'calm',
          line: SOOTHE_LINES[sp.types[0]](foeName),
        }
      : actsFor(sp).find((a) => a.id === actionId);

  if (!def) {
    return {
      lines: [`${foeName} does not understand that.`],
      calm: ctx.calm,
      open: false,
      foeStages: ctx.foeStages,
      activeHp: ctx.activeHp,
      foeActs: ctx.kind === 'trainer',
    };
  }

  const spec = EFFECTS[def.effect];
  const wild = ctx.kind === 'wild';
  const wasOpen = !!ctx.open;
  const calm = wild ? Math.min(MERCY_CALM, ctx.calm + spec.calm) : ctx.calm;
  const foeStages: Stages = { ...ctx.foeStages };
  if (spec.weaken) {
    const { stat, stages } = spec.weaken;
    foeStages[stat] = Math.max(-3, foeStages[stat] - stages);
  }
  const activeHp = spec.mend
    ? Math.min(ctx.activeMaxHp, Math.round(ctx.activeHp + ctx.activeMaxHp * spec.mend))
    : ctx.activeHp;
  const opened = wild && !!spec.opens;
  const open = wasOpen || opened;

  const lines =
    def.id === 'soothe' ? [def.line] : [`You try to ${def.label.toLowerCase()}.`, def.line];

  if (wild) {
    if (calm - ctx.calm >= 2) lines.push('That lands deeper than you expected.');
    if (spec.weaken) lines.push(`${foeName}'s ${STAT_LABEL[spec.weaken.stat]} drops.`);
    if (spec.mend) lines.push('You steady yourself while it watches.');
    if (spec.delay) lines.push(`${foeName} hesitates, and loses the moment.`);
    if (opened && !wasOpen) lines.push(`${foeName} has decided to hear you out.`);
    if (spareReady(calm, open)) {
      lines.push(`${foeName} lowers its guard. It is ready to be spared.`);
    } else if (calm === spareCalm(open) - 1) {
      lines.push(`${foeName} is beginning to trust you.`);
    } else {
      lines.push(`${foeName} is watching you more closely.`);
    }
  } else {
    lines.push(
      `${ctx.trainerName ?? 'The trainer'} does not look impressed, but the gesture lands.`,
    );
  }

  return {
    lines,
    calm,
    open: opened,
    foeStages,
    activeHp,
    foeActs: ctx.kind === 'trainer' || (!spareReady(calm, open) && !spec.delay),
  };
}
