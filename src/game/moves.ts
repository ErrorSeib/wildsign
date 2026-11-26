import type { TypeName } from './types';

export type StatusName = 'burn' | 'poison' | 'sleep' | 'paralysis' | 'frostbite';

export const STATUS_INFO: Record<
  StatusName,
  { label: string; short: string; color: string; icon: string; blurb: string }
> = {
  burn: {
    label: 'Burn',
    short: 'BRN',
    color: '#dd5a2a',
    icon: '▲',
    blurb: 'loses health each turn, attacks weaker',
  },
  poison: {
    label: 'Poison',
    short: 'PSN',
    color: '#8d5bb5',
    icon: '◆',
    blurb: 'loses growing amounts of health',
  },
  sleep: {
    label: 'Sleep',
    short: 'SLP',
    color: '#5b7fa8',
    icon: '☾',
    blurb: 'cannot act for a few turns',
  },
  paralysis: {
    label: 'Paralysis',
    short: 'PAR',
    color: '#c9a520',
    icon: 'ϟ',
    blurb: 'slowed, and may seize up',
  },
  frostbite: {
    label: 'Frostbite',
    short: 'FRZ',
    color: '#5fc4bd',
    icon: '❄',
    blurb: 'loses health each turn, attacks weaker',
  },
};

export type StatKey = 'atk' | 'def' | 'spd';

export interface Move {
  id: string;
  name: string;
  type: TypeName;
  power: number;
  acc: number;
  pp: number;
  kind: 'damage' | 'status' | 'buff' | 'debuff' | 'heal';
  status?: StatusName;
  statusChance?: number;
  stat?: StatKey;
  stages?: number;
  heal?: number;
  drain?: number;
  recoil?: number;
  desc: string;
}

export const MOVES: Record<string, Move> = {
  // ---------------------------------------------------------------- Verdant
  sprout_tap: {
    id: 'sprout_tap', name: 'Sprout Tap', type: 'Verdant', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A quick flick of new growth.',
  },
  vine_snap: {
    id: 'vine_snap', name: 'Vine Snap', type: 'Verdant', power: 65, acc: 95, pp: 20,
    kind: 'damage', desc: 'A whip of tough vine.',
  },
  root_quake: {
    id: 'root_quake', name: 'Root Quake', type: 'Verdant', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'Roots tear up through the ground.',
  },
  bloom_burst: {
    id: 'bloom_burst', name: 'Bloom Burst', type: 'Verdant', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'A violent unfurling of every bud at once.',
  },
  spore_cloud: {
    id: 'spore_cloud', name: 'Spore Cloud', type: 'Verdant', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'poison', desc: 'Choking spores that poison the target.',
  },
  mend: {
    id: 'mend', name: 'Mend', type: 'Verdant', power: 0, acc: 100, pp: 10,
    kind: 'heal', heal: 0.33, desc: 'Knits its own wounds with living fibre.',
  },

  // ------------------------------------------------------------------ Ember
  ember_flick: {
    id: 'ember_flick', name: 'Ember Flick', type: 'Ember', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A flicked ember that stings on landing.',
  },
  cinder_lash: {
    id: 'cinder_lash', name: 'Cinder Lash', type: 'Ember', power: 65, acc: 95, pp: 20,
    kind: 'damage', status: 'burn', statusChance: 10, desc: 'A scorching whip. May leave a burn.',
  },
  furnace_roar: {
    id: 'furnace_roar', name: 'Furnace Roar', type: 'Ember', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'A blast of furnace heat from the throat.',
  },
  inferno_crest: {
    id: 'inferno_crest', name: 'Inferno Crest', type: 'Ember', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'A crest of white fire that falls like an axe.',
  },
  scalding_dust: {
    id: 'scalding_dust', name: 'Scalding Dust', type: 'Ember', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'burn', desc: 'Hot ash that settles into the skin.',
  },
  focus: {
    id: 'focus', name: 'Focus', type: 'Ember', power: 0, acc: 100, pp: 15,
    kind: 'buff', stat: 'atk', stages: 1, desc: 'Stokes its own fire. Raises attack.',
  },

  // ------------------------------------------------------------------- Tide
  ripple_slap: {
    id: 'ripple_slap', name: 'Ripple Slap', type: 'Tide', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A slap of hard water.',
  },
  undertow: {
    id: 'undertow', name: 'Undertow', type: 'Tide', power: 65, acc: 95, pp: 20,
    kind: 'damage', desc: 'Drags the target a little deeper.',
  },
  tidal_crush: {
    id: 'tidal_crush', name: 'Tidal Crush', type: 'Tide', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'A wall of water folds over the target.',
  },
  maelstrom: {
    id: 'maelstrom', name: 'Maelstrom', type: 'Tide', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'A spinning column of seawater.',
  },
  chill_brine: {
    id: 'chill_brine', name: 'Chill Brine', type: 'Tide', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'frostbite', desc: 'Bitter cold brine that bites at the skin.',
  },
  brace: {
    id: 'brace', name: 'Brace', type: 'Tide', power: 0, acc: 100, pp: 15,
    kind: 'buff', stat: 'def', stages: 1, desc: 'Settles low and firms up. Raises defence.',
  },

  // ------------------------------------------------------------------- Volt
  spark_nip: {
    id: 'spark_nip', name: 'Spark Nip', type: 'Volt', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A small, rude shock.',
  },
  arc_lash: {
    id: 'arc_lash', name: 'Arc Lash', type: 'Volt', power: 65, acc: 95, pp: 20,
    kind: 'damage', desc: 'An arc of current across the gap.',
  },
  thunderclap: {
    id: 'thunderclap', name: 'Thunderclap', type: 'Volt', power: 90, acc: 90, pp: 12,
    kind: 'damage', status: 'paralysis', statusChance: 15, desc: 'A flat crack of thunder. May paralyse.',
  },
  sky_fracture: {
    id: 'sky_fracture', name: 'Sky Fracture', type: 'Volt', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'A bolt that splits the air above the target.',
  },
  static_snare: {
    id: 'static_snare', name: 'Static Snare', type: 'Volt', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'paralysis', desc: 'A crawl of current that locks the muscles.',
  },
  hasten: {
    id: 'hasten', name: 'Hasten', type: 'Volt', power: 0, acc: 100, pp: 15,
    kind: 'buff', stat: 'spd', stages: 1, desc: 'Overclocks its own nerves. Raises speed.',
  },

  // ------------------------------------------------------------------ Stone
  pebble_toss: {
    id: 'pebble_toss', name: 'Pebble Toss', type: 'Stone', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A few well-aimed stones.',
  },
  rock_slam: {
    id: 'rock_slam', name: 'Rock Slam', type: 'Stone', power: 65, acc: 95, pp: 20,
    kind: 'damage', desc: 'Brings a chunk of rock down hard.',
  },
  quarry_crush: {
    id: 'quarry_crush', name: 'Quarry Crush', type: 'Stone', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'A whole quarry face, delivered at once.',
  },
  fault_line: {
    id: 'fault_line', name: 'Fault Line', type: 'Stone', power: 110, acc: 80, pp: 8,
    kind: 'damage', desc: 'Cracks the ground open underfoot.',
  },
  tremor_grip: {
    id: 'tremor_grip', name: 'Tremor Grip', type: 'Stone', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'paralysis', desc: 'Shakes the target rigid.',
  },
  bedrock: {
    id: 'bedrock', name: 'Bedrock', type: 'Stone', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'def', stages: 2, desc: 'Sets its stance like a foundation. Sharply raises defence.',
  },

  // ------------------------------------------------------------------- Gale
  gust_nip: {
    id: 'gust_nip', name: 'Gust Nip', type: 'Gale', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A hard little buffet of wind.',
  },
  wing_slash: {
    id: 'wing_slash', name: 'Wing Slash', type: 'Gale', power: 65, acc: 95, pp: 20,
    kind: 'damage', desc: 'A pass at speed with a stiffened wing.',
  },
  cyclone_cut: {
    id: 'cyclone_cut', name: 'Cyclone Cut', type: 'Gale', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'A spinning blade of moving air.',
  },
  skyfall: {
    id: 'skyfall', name: 'Skyfall', type: 'Gale', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'Drops out of the high air like a thrown knife.',
  },
  lulling_gale: {
    id: 'lulling_gale', name: 'Lulling Gale', type: 'Gale', power: 0, acc: 85, pp: 15,
    kind: 'status', status: 'sleep', desc: 'A soft, steady wind that puts the target under.',
  },
  updraft: {
    id: 'updraft', name: 'Updraft', type: 'Gale', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'atk', stages: 1, desc: 'Rides a rising thermal. Raises attack.',
  },

  // ------------------------------------------------------------------ Frost
  chill_touch: {
    id: 'chill_touch', name: 'Chill Touch', type: 'Frost', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A cold press of the hand.',
  },
  rime_grip: {
    id: 'rime_grip', name: 'Rime Grip', type: 'Frost', power: 65, acc: 95, pp: 20,
    kind: 'damage', status: 'frostbite', statusChance: 10, desc: 'A grip that leaves frost behind.',
  },
  glacier_slam: {
    id: 'glacier_slam', name: 'Glacier Slam', type: 'Frost', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'A shelf of ice comes down.',
  },
  absolute_zero: {
    id: 'absolute_zero', name: 'Absolute Zero', type: 'Frost', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'A breath cold enough to stop the air.',
  },
  freezing_mist: {
    id: 'freezing_mist', name: 'Freezing Mist', type: 'Frost', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'frostbite', desc: 'A mist that settles into the joints.',
  },
  thaw: {
    id: 'thaw', name: 'Thaw', type: 'Frost', power: 0, acc: 100, pp: 10,
    kind: 'heal', heal: 0.33, desc: 'Refreezes its own cracks shut.',
  },

  // ------------------------------------------------------------------ Gloom
  shadow_nip: {
    id: 'shadow_nip', name: 'Shadow Nip', type: 'Gloom', power: 40, acc: 100, pp: 25,
    kind: 'damage', desc: 'A bite out of the corner of the eye.',
  },
  siphon: {
    id: 'siphon', name: 'Siphon', type: 'Gloom', power: 65, acc: 95, pp: 20,
    kind: 'damage', drain: 0.5, desc: 'Drinks deep and gives half of it back to itself.',
  },
  umbral_claw: {
    id: 'umbral_claw', name: 'Umbral Claw', type: 'Gloom', power: 90, acc: 90, pp: 12,
    kind: 'damage', desc: 'A claw that arrives before it is seen.',
  },
  hollow_requiem: {
    id: 'hollow_requiem', name: 'Hollow Requiem', type: 'Gloom', power: 110, acc: 75, pp: 8,
    kind: 'damage', desc: 'A note that empties the room it is sung in.',
  },
  umbral_ichor: {
    id: 'umbral_ichor', name: 'Umbral Ichor', type: 'Gloom', power: 0, acc: 90, pp: 15,
    kind: 'status', status: 'poison', desc: 'A drip of something that will not wash out.',
  },

  // -------------------------------------------------------- keeper's signature
  unsealing: {
    id: 'unsealing', name: 'Unsealing', type: 'Gloom', power: 120, acc: 90, pp: 6,
    kind: 'damage', drain: 0.3,
    desc: 'The sound of eight seals breaking at once. It gives some of it back.',
  },
  wither: {
    id: 'wither', name: 'Wither', type: 'Gloom', power: 0, acc: 100, pp: 15,
    kind: 'debuff', stat: 'atk', stages: 1, desc: 'Wrings the strength out of the target.',
  },
};

export const STRUGGLE: Move = {
  id: 'struggle', name: 'Struggle', type: 'Stone', power: 50, acc: 100, pp: 1,
  kind: 'damage', recoil: 0.25, desc: 'A last, desperate flail that hurts the user too.',
};

export const MOVE_POOL: Record<
  TypeName,
  { t1: string; status: string; t2: string; buff: string; t3: string; t4: string }
> = {
  Verdant: { t1: 'sprout_tap', status: 'spore_cloud', t2: 'vine_snap', buff: 'mend', t3: 'root_quake', t4: 'bloom_burst' },
  Ember: { t1: 'ember_flick', status: 'scalding_dust', t2: 'cinder_lash', buff: 'focus', t3: 'furnace_roar', t4: 'inferno_crest' },
  Tide: { t1: 'ripple_slap', status: 'chill_brine', t2: 'undertow', buff: 'brace', t3: 'tidal_crush', t4: 'maelstrom' },
  Volt: { t1: 'spark_nip', status: 'static_snare', t2: 'arc_lash', buff: 'hasten', t3: 'thunderclap', t4: 'sky_fracture' },
  Stone: { t1: 'pebble_toss', status: 'tremor_grip', t2: 'rock_slam', buff: 'bedrock', t3: 'quarry_crush', t4: 'fault_line' },
  Gale: { t1: 'gust_nip', status: 'lulling_gale', t2: 'wing_slash', buff: 'updraft', t3: 'cyclone_cut', t4: 'skyfall' },
  Frost: { t1: 'chill_touch', status: 'freezing_mist', t2: 'rime_grip', buff: 'thaw', t3: 'glacier_slam', t4: 'absolute_zero' },
  Gloom: { t1: 'shadow_nip', status: 'umbral_ichor', t2: 'siphon', buff: 'wither', t3: 'umbral_claw', t4: 'hollow_requiem' },
};

export function getMove(id: string): Move {
  return MOVES[id] ?? STRUGGLE;
}
