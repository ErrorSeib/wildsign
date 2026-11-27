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

  // ---------------------------------------------------- late and secondary kit
  // Every type gets a quick second early attack, a draining hit and two late
  // finishers. Arch plans in creatures.ts choose these by body shape, so a
  // winged hunter, a burrowing blob and a stone-backed quadruped do not read as
  // the same four buttons with a different coat of paint.
  bramble_hook: {
    id: 'bramble_hook', name: 'Bramble Hook', type: 'Verdant', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A hooked thorn drags the target off balance.',
  },
  sap_siphon: {
    id: 'sap_siphon', name: 'Sap Siphon', type: 'Verdant', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Drinks deep from a wound and keeps half of it.',
  },
  heartwood_break: {
    id: 'heartwood_break', name: 'Heartwood Break', type: 'Verdant', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'Splits the oldest growth down the middle.',
  },
  worldroot: {
    id: 'worldroot', name: 'Worldroot', type: 'Verdant', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'Every root in the valley pulls at once.',
  },
  cinder_pop: {
    id: 'cinder_pop', name: 'Cinder Pop', type: 'Ember', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A bright crackle that leaves a smarting mark.',
  },
  flame_drink: {
    id: 'flame_drink', name: 'Flame Drink', type: 'Ember', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Swallows the heat of the target and grows hotter.',
  },
  sunforge: {
    id: 'sunforge', name: 'Sunforge', type: 'Ember', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'Calls down a hammer-blow of concentrated noon.',
  },
  pyre_apocalypse: {
    id: 'pyre_apocalypse', name: 'Pyre Apocalypse', type: 'Ember', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'A whole skyline of fire arrives at once.',
  },
  brine_flick: {
    id: 'brine_flick', name: 'Brine Flick', type: 'Tide', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A stinging spray thrown from the wrist.',
  },
  tide_leech: {
    id: 'tide_leech', name: 'Tide Leech', type: 'Tide', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Clings and drinks, then lets the current take it.',
  },
  abyss_press: {
    id: 'abyss_press', name: 'Abyss Press', type: 'Tide', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'The weight of the deep arrives in one step.',
  },
  world_current: {
    id: 'world_current', name: 'World Current', type: 'Tide', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'The sea takes the field and moves it somewhere else.',
  },
  static_jab: {
    id: 'static_jab', name: 'Static Jab', type: 'Volt', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A sharp, close shock delivered at the speed of a blink.',
  },
  voltage_drain: {
    id: 'voltage_drain', name: 'Voltage Drain', type: 'Volt', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Pulls the current out of the target and into itself.',
  },
  storm_engine: {
    id: 'storm_engine', name: 'Storm Engine', type: 'Volt', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'A whole thunderhead is wound up and let go.',
  },
  thunder_regalia: {
    id: 'thunder_regalia', name: 'Thunder Regalia', type: 'Volt', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'The sky answers in a single, crown-shaped bolt.',
  },
  shard_toss: {
    id: 'shard_toss', name: 'Shard Toss', type: 'Stone', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A fistful of sharp stone, thrown flat and fast.',
  },
  ore_siphon: {
    id: 'ore_siphon', name: 'Ore Siphon', type: 'Stone', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Draws the iron out of the target and wears it.',
  },
  mountain_drop: {
    id: 'mountain_drop', name: 'Mountain Drop', type: 'Stone', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'Brings a mountain shoulder down on the field.',
  },
  continental_shift: {
    id: 'continental_shift', name: 'Continental Shift', type: 'Stone', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'The ground forgets where it was supposed to be.',
  },
  feather_cut: {
    id: 'feather_cut', name: 'Feather Cut', type: 'Gale', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A single stiff feather, thrown like a knife.',
  },
  breath_steal: {
    id: 'breath_steal', name: 'Breath Steal', type: 'Gale', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Takes the air out of the target and puts it to use.',
  },
  tempest_crown: {
    id: 'tempest_crown', name: 'Tempest Crown', type: 'Gale', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'A ring of wind closes and then drops.',
  },
  eye_of_storm: {
    id: 'eye_of_storm', name: 'Eye of the Storm', type: 'Gale', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'The quiet centre arrives, and takes everything with it.',
  },
  icicle_flick: {
    id: 'icicle_flick', name: 'Icicle Flick', type: 'Frost', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A needle of ice snapped off and thrown.',
  },
  cold_draw: {
    id: 'cold_draw', name: 'Cold Draw', type: 'Frost', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Pulls the warmth out of the target and keeps it.',
  },
  glacier_crown: {
    id: 'glacier_crown', name: 'Glacier Crown', type: 'Frost', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'A shelf of blue ice settles over the field.',
  },
  year_without_sun: {
    id: 'year_without_sun', name: 'A Year Without Sun', type: 'Frost', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'The air forgets the shape of warmth.',
  },
  shade_prick: {
    id: 'shade_prick', name: 'Shade Prick', type: 'Gloom', power: 55, acc: 100, pp: 20,
    kind: 'damage', desc: 'A thin dark point finds the gap in a guard.',
  },
  soul_sip: {
    id: 'soul_sip', name: 'Soul Sip', type: 'Gloom', power: 70, acc: 95, pp: 10,
    kind: 'damage', drain: 0.5, desc: 'Takes a mouthful of whatever the target is using for a soul.',
  },
  nightfall: {
    id: 'nightfall', name: 'Nightfall', type: 'Gloom', power: 125, acc: 75, pp: 8,
    kind: 'damage', desc: 'The light goes out around the target, and stays out.',
  },
  empty_throne: {
    id: 'empty_throne', name: 'Empty Throne', type: 'Gloom', power: 150, acc: 65, pp: 5,
    kind: 'damage', desc: 'A seat is left where the target used to be.',
  },
  bark_shelter: {
    id: 'bark_shelter', name: 'Bark Shelter', type: 'Verdant', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'def', stages: 2, desc: 'Closes over itself like a knot in old wood. Sharply raises defence.',
  },
  forge_heart: {
    id: 'forge_heart', name: 'Forge Heart', type: 'Ember', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'atk', stages: 2, desc: 'Works its own core white-hot. Sharply raises attack.',
  },
  deep_breath: {
    id: 'deep_breath', name: 'Deep Breath', type: 'Tide', power: 0, acc: 100, pp: 8,
    kind: 'heal', heal: 0.5, desc: 'Fills its lungs with the cold undercurrent and closes its wounds.',
  },
  overclock: {
    id: 'overclock', name: 'Overclock', type: 'Volt', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'spd', stages: 2, desc: 'Runs its own current past the safe mark. Sharply raises speed.',
  },
  stone_stand: {
    id: 'stone_stand', name: 'Stone Stand', type: 'Stone', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'def', stages: 2, desc: 'Sets its weight down through the floor. Sharply raises defence.',
  },
  clear_air: {
    id: 'clear_air', name: 'Clear Air', type: 'Gale', power: 0, acc: 100, pp: 8,
    kind: 'heal', heal: 0.4, desc: 'Finds the still pocket above the fight and rests there a moment.',
  },
  still_air: {
    id: 'still_air', name: 'Still Air', type: 'Frost', power: 0, acc: 100, pp: 10,
    kind: 'buff', stat: 'def', stages: 2, desc: 'Lets the cold settle into a shell. Sharply raises defence.',
  },
  dread: {
    id: 'dread', name: 'Dread', type: 'Gloom', power: 0, acc: 100, pp: 10,
    kind: 'debuff', stat: 'atk', stages: 2, desc: 'Makes the target certain it has already lost. Sharply lowers attack.',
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

export interface TypeMovePool {
  t1: string;
  t1b: string;
  status: string;
  t2: string;
  buff: string;
  t3: string;
  t4: string;
  drain: string;
  t5: string;
  t6: string;
  late: string;
}

export const MOVE_POOL: Record<TypeName, TypeMovePool> = {
  Verdant: { t1: 'sprout_tap', t1b: 'bramble_hook', status: 'spore_cloud', t2: 'vine_snap', buff: 'mend', t3: 'root_quake', t4: 'bloom_burst', drain: 'sap_siphon', t5: 'heartwood_break', t6: 'worldroot', late: 'bark_shelter' },
  Ember: { t1: 'ember_flick', t1b: 'cinder_pop', status: 'scalding_dust', t2: 'cinder_lash', buff: 'focus', t3: 'furnace_roar', t4: 'inferno_crest', drain: 'flame_drink', t5: 'sunforge', t6: 'pyre_apocalypse', late: 'forge_heart' },
  Tide: { t1: 'ripple_slap', t1b: 'brine_flick', status: 'chill_brine', t2: 'undertow', buff: 'brace', t3: 'tidal_crush', t4: 'maelstrom', drain: 'tide_leech', t5: 'abyss_press', t6: 'world_current', late: 'deep_breath' },
  Volt: { t1: 'spark_nip', t1b: 'static_jab', status: 'static_snare', t2: 'arc_lash', buff: 'hasten', t3: 'thunderclap', t4: 'sky_fracture', drain: 'voltage_drain', t5: 'storm_engine', t6: 'thunder_regalia', late: 'overclock' },
  Stone: { t1: 'pebble_toss', t1b: 'shard_toss', status: 'tremor_grip', t2: 'rock_slam', buff: 'bedrock', t3: 'quarry_crush', t4: 'fault_line', drain: 'ore_siphon', t5: 'mountain_drop', t6: 'continental_shift', late: 'stone_stand' },
  Gale: { t1: 'gust_nip', t1b: 'feather_cut', status: 'lulling_gale', t2: 'wing_slash', buff: 'updraft', t3: 'cyclone_cut', t4: 'skyfall', drain: 'breath_steal', t5: 'tempest_crown', t6: 'eye_of_storm', late: 'clear_air' },
  Frost: { t1: 'chill_touch', t1b: 'icicle_flick', status: 'freezing_mist', t2: 'rime_grip', buff: 'thaw', t3: 'glacier_slam', t4: 'absolute_zero', drain: 'cold_draw', t5: 'glacier_crown', t6: 'year_without_sun', late: 'still_air' },
  Gloom: { t1: 'shadow_nip', t1b: 'shade_prick', status: 'umbral_ichor', t2: 'siphon', buff: 'wither', t3: 'umbral_claw', t4: 'hollow_requiem', drain: 'soul_sip', t5: 'nightfall', t6: 'empty_throne', late: 'dread' },
};

export function getMove(id: string): Move {
  return MOVES[id] ?? STRUGGLE;
}
