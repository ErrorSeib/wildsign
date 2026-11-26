import type { TypeName } from './types';
import { MOVE_POOL } from './moves';

export type Arch = 'quad' | 'biped' | 'serpent' | 'avian' | 'blob' | 'insect';

interface LineDef {
  type: TypeName;
  /** Secondary type, applied to the final evolution only. */
  type2?: TypeName;
  names: string[];
  /** Levels at which each evolution step happens. */
  evo?: number[];
  arch: Arch;
  flavor: string;
  base?: [number, number, number, number];
  catch?: number;
}

export interface Species {
  id: number;
  name: string;
  types: TypeName[];
  stage: number;
  line: number;
  evolvesAt?: number;
  evoInto?: number;
  base: { hp: number; atk: number; def: number; spd: number };
  total: number;
  catchRate: number;
  flavor: string;
  arch: Arch;
  learnset: { level: number; moveId: string }[];
  /** The keepers live outside the field guide's 151. */
  legendary?: boolean;
}

const LINES: LineDef[] = [
  // ============================================================== VERDANT (24)
  { type: 'Verdant', type2: 'Stone', arch: 'quad', evo: [14, 30], names: ['Spriglet', 'Thistlevine', 'Briarwold'],
    flavor: 'A seed-nibbling sprout that grows a new thorn every time it is startled.' },
  { type: 'Verdant', type2: 'Tide', arch: 'blob', evo: [16, 32], names: ['Mossip', 'Loamling', 'Mossheart'],
    flavor: 'Sleeps in damp hollows. The moss on its back is older than the tree above it.' },
  { type: 'Verdant', type2: 'Gale', arch: 'quad', evo: [18, 34], names: ['Fernick', 'Frondrake', 'Elderfrond'],
    flavor: 'Its fronds unfurl to catch the first light of morning.' },
  { type: 'Verdant', type2: 'Stone', arch: 'biped', evo: [20, 36], names: ['Acorny', 'Oakenby', 'Timberlord'],
    flavor: 'A walking sapling that hoards acorns in its hollow belly.' },
  { type: 'Verdant', type2: 'Gloom', arch: 'serpent', evo: [22], names: ['Vinesque', 'Vinewrithe'],
    flavor: 'Lies perfectly still until something warm walks past.' },
  { type: 'Verdant', type2: 'Gale', arch: 'blob', evo: [24], names: ['Petalpuff', 'Petalash'],
    flavor: 'Drifts on warm air, scattering petals that smell faintly of rain.' },
  { type: 'Verdant', type2: 'Gloom', arch: 'biped', evo: [24], names: ['Stalklet', 'Stalkthorn'],
    flavor: 'Stalks the tall grass on stilt-like roots.' },
  { type: 'Verdant', type2: 'Stone', arch: 'blob', evo: [26], names: ['Rootling', 'Rootgrave'],
    flavor: 'Burrows under footpaths and trips travellers with a stray root.' },
  { type: 'Verdant', arch: 'blob', names: ['Sunbloom'],
    flavor: 'Opens only at noon, and closes with a sound like a held breath.' },
  { type: 'Verdant', arch: 'blob', names: ['Creepcap'],
    flavor: 'A mushroom with opinions. Do not eat.' },
  { type: 'Verdant', arch: 'quad', names: ['Boughbeast'],
    flavor: 'An old orchard grown legs, still heavy with fruit.' },
  { type: 'Verdant', arch: 'biped', names: ['Thistlewick'],
    flavor: 'Rolls its thorns in the dust to keep them sharp.' },

  // ================================================================= TIDE (22)
  { type: 'Tide', type2: 'Frost', arch: 'serpent', evo: [14, 30], names: ['Finlet', 'Shoalfin', 'Tidalisk'],
    flavor: 'Swims in tight circles around anything that splashes.' },
  { type: 'Tide', type2: 'Frost', arch: 'quad', evo: [16, 32], names: ['Bubblit', 'Frothfin', 'Brinemaw'],
    flavor: 'Blows rings of bubbles to fence its food into a corner.' },
  { type: 'Tide', type2: 'Stone', arch: 'insect', evo: [18, 34], names: ['Crabble', 'Shellclaw', 'Deepcarapace'],
    flavor: 'A crab that armours itself in bottle glass and river pebbles.' },
  { type: 'Tide', type2: 'Volt', arch: 'serpent', evo: [24], names: ['Eelip', 'Slitherfin'],
    flavor: 'Slips through the millrace and hums against the iron pipes.' },
  { type: 'Tide', type2: 'Gloom', arch: 'blob', evo: [25], names: ['Gulpip', 'Mawtide'],
    flavor: 'Opens its mouth wide enough to swallow a bucket, and does.' },
  { type: 'Tide', type2: 'Gale', arch: 'avian', evo: [26], names: ['Rayfin', 'Skatide'],
    flavor: 'Glides the shallows like a kite on a very short string.' },
  { type: 'Tide', type2: 'Stone', arch: 'blob', evo: [27], names: ['Coralit', 'Coralcrest'],
    flavor: 'Grows a new branch for every year it survives.' },
  { type: 'Tide', type2: 'Verdant', arch: 'quad', evo: [22], names: ['Puddlet', 'Marshwake'],
    flavor: 'A puddle with a pulse, waiting for rain that always comes.' },
  { type: 'Tide', arch: 'blob', names: ['Depthlamp'],
    flavor: 'Carries its own lantern, and its own small darkness.' },
  { type: 'Tide', arch: 'serpent', names: ['Krakenet'],
    flavor: 'Nine arms, and every one of them shy.' },
  { type: 'Tide', arch: 'blob', names: ['Foamwright'],
    flavor: 'Makes shapes out of sea foam and refuses to explain them.' },

  // ================================================================= GALE (21)
  { type: 'Gale', type2: 'Frost', arch: 'avian', evo: [14, 30], names: ['Fluffin', 'Skyswoop', 'Tempestrel'],
    flavor: 'Nests in chimney pots and shrieks at the postman.' },
  { type: 'Gale', type2: 'Volt', arch: 'avian', evo: [16, 33], names: ['Chirpet', 'Warblewing', 'Songstorm'],
    flavor: 'Sings a note that the whole flock answers at once.' },
  { type: 'Gale', type2: 'Stone', arch: 'avian', evo: [18, 34], names: ['Pipwing', 'Swoopclaw', 'Galecrest'],
    flavor: 'Hunts by dropping pebbles on things it dislikes.' },
  { type: 'Gale', type2: 'Gloom', arch: 'insect', evo: [24], names: ['Mothlet', 'Veilmoth'],
    flavor: 'Drawn to lantern light, and to whoever is holding the lantern.' },
  { type: 'Gale', type2: 'Tide', arch: 'blob', evo: [23], names: ['Driftling', 'Driftwing'],
    flavor: 'Rides thermals for days without once touching ground.' },
  { type: 'Gale', type2: 'Ember', arch: 'avian', evo: [27], names: ['Swifttail', 'Talonstorm'],
    flavor: 'Its wake is hot enough to curl the leaves behind it.' },
  { type: 'Gale', type2: 'Frost', arch: 'quad', evo: [24], names: ['Cloudpup', 'Cloudhound'],
    flavor: 'A dog-shaped cloud that barks in thunder.' },
  { type: 'Gale', arch: 'blob', names: ['Breezlet'],
    flavor: 'Only ever seen out of the corner of your eye.' },
  { type: 'Gale', arch: 'avian', names: ['Kitewing'],
    flavor: "Tows children's kites home when the wind turns." },
  { type: 'Gale', arch: 'avian', names: ['Stormcrow'],
    flavor: 'Three of them together are considered a warning.' },
  { type: 'Gale', arch: 'avian', names: ['Aetherplume'],
    flavor: 'Feathers so light they fall upwards.' },

  // ================================================================ EMBER (20)
  { type: 'Ember', type2: 'Gloom', arch: 'quad', evo: [14, 30], names: ['Emberling', 'Cinderpup', 'Pyrewolf'],
    flavor: 'A hearth-coal with legs and a serious appetite for kindling.' },
  { type: 'Ember', type2: 'Stone', arch: 'quad', evo: [16, 32], names: ['Coalit', 'Slagmaw', 'Magmafang'],
    flavor: 'Chews slag for the taste of iron.' },
  { type: 'Ember', type2: 'Gale', arch: 'biped', evo: [18, 34], names: ['Wickling', 'Torchling', 'Pyrelord'],
    flavor: 'Burns down to a stub every night and lights itself again.' },
  { type: 'Ember', type2: 'Gloom', arch: 'biped', evo: [25], names: ['Ashling', 'Ashwarden'],
    flavor: 'Collects the names of things that burned.' },
  { type: 'Ember', type2: 'Stone', arch: 'quad', evo: [23], names: ['Sootling', 'Sootclaw'],
    flavor: 'Leaves grey pawprints on everything it loves.' },
  { type: 'Ember', type2: 'Verdant', arch: 'quad', evo: [22], names: ['Kindlet', 'Kindlemaw'],
    flavor: 'Sets dry brush alight by sneezing.' },
  { type: 'Ember', type2: 'Stone', arch: 'quad', evo: [26], names: ['Charco', 'Charhide'],
    flavor: 'Its hide is cracked into a map of old fires.' },
  { type: 'Ember', arch: 'insect', names: ['Hearthbug'],
    flavor: 'Sleeps in ovens. Wakes for bread.' },
  { type: 'Ember', arch: 'blob', names: ['Scoria'],
    flavor: 'A cooled stone heart that still remembers burning.' },
  { type: 'Ember', arch: 'serpent', names: ['Cindertail'],
    flavor: 'Writes with sparks in the air at dusk.' },

  // ================================================================ STONE (19)
  { type: 'Stone', type2: 'Gale', arch: 'quad', evo: [14, 30], names: ['Pebblit', 'Cragjaw', 'Titanslate'],
    flavor: 'Small enough to trip on. Heavy enough to regret.' },
  { type: 'Stone', type2: 'Ember', arch: 'biped', evo: [16, 32], names: ['Gritling', 'Shalefist', 'Bedrockon'],
    flavor: 'Punches the ground until it finds something interesting.' },
  { type: 'Stone', type2: 'Gloom', arch: 'biped', evo: [18, 34], names: ['Cobblet', 'Cobbleknight', 'Monolith'],
    flavor: 'Stands so still that moss mistakes it for a wall.' },
  { type: 'Stone', type2: 'Ember', arch: 'biped', evo: [24], names: ['Flintlet', 'Flintlance'],
    flavor: 'Strikes itself for sparks when it is bored.' },
  { type: 'Stone', type2: 'Tide', arch: 'insect', evo: [23], names: ['Marlbug', 'Marlcarapace'],
    flavor: 'Buries itself in river clay and forgets to come out.' },
  { type: 'Stone', type2: 'Volt', arch: 'quad', evo: [25], names: ['Quarrycub', 'Quarryclaw'],
    flavor: 'Digs through bedrock for the fun of it.' },
  { type: 'Stone', arch: 'serpent', names: ['Gneissel'],
    flavor: 'Banded like old rope, and twice as stubborn.' },
  { type: 'Stone', arch: 'blob', names: ['Basaltine'],
    flavor: 'Warms itself in the sun and refuses to move afterwards.' },
  { type: 'Stone', arch: 'serpent', names: ['Sandwrithe'],
    flavor: 'Moves under dunes without disturbing the surface.' },
  { type: 'Stone', arch: 'quad', names: ['Obsidrake'],
    flavor: 'Its scales cut glass. Its temper cuts faster.' },

  // ================================================================= VOLT (17)
  { type: 'Volt', type2: 'Ember', arch: 'quad', evo: [14, 30], names: ['Zaplet', 'Sparkspur', 'Voltmane'],
    flavor: 'A static puff that shocks anyone who pets it wrong.' },
  { type: 'Volt', type2: 'Gale', arch: 'serpent', evo: [15, 32], names: ['Coilit', 'Coilfang', 'Arcwyrm'],
    flavor: 'Coils around power lines to sleep, humming to itself.' },
  { type: 'Volt', type2: 'Stone', arch: 'quad', evo: [24], names: ['Staticub', 'Staticlaw'],
    flavor: 'Its fur stands up days before a storm.' },
  { type: 'Volt', type2: 'Gloom', arch: 'avian', evo: [23], names: ['Battic', 'Batticlaw'],
    flavor: 'Hangs in relay towers, clicking in something like morse.' },
  { type: 'Volt', type2: 'Stone', arch: 'biped', evo: [26], names: ['Pylonlet', 'Pyloncrest'],
    flavor: 'Grows taller in fields where lightning has struck.' },
  { type: 'Volt', type2: 'Ember', arch: 'quad', evo: [25], names: ['Joulet', 'Joulefang'],
    flavor: 'Bites once, then apologises in sparks.' },
  { type: 'Volt', arch: 'quad', names: ['Capacitoad'],
    flavor: 'Stores a whole summer storm in its cheeks.' },
  { type: 'Volt', arch: 'blob', names: ['Dynamo'],
    flavor: 'Spins for no reason and lights the entire street.' },
  { type: 'Volt', arch: 'avian', names: ['Thundershrike'],
    flavor: 'Screams downward at the sea, and the sea answers.' },

  // ================================================================ FROST (15)
  { type: 'Frost', type2: 'Gale', arch: 'quad', evo: [14, 30], names: ['Snowlet', 'Frostail', 'Glacierine'],
    flavor: 'Leaves a thin sheet of ice wherever it sleeps.' },
  { type: 'Frost', type2: 'Stone', arch: 'biped', evo: [16, 33], names: ['Icikle', 'Iciknight', 'Rimecolossus'],
    flavor: 'A hanging icicle that decided it had legs.' },
  { type: 'Frost', type2: 'Gale', arch: 'blob', evo: [24], names: ['Flurrit', 'Flurrend'],
    flavor: 'Blows snow into the shapes of things it misses.' },
  { type: 'Frost', type2: 'Stone', arch: 'insect', evo: [23], names: ['Chillbug', 'Chillcarapace'],
    flavor: 'Its shell cracks the air around it when it moves.' },
  { type: 'Frost', type2: 'Tide', arch: 'quad', evo: [25], names: ['Frostcub', 'Frostjaw'],
    flavor: 'Fishes through holes it freezes itself.' },
  { type: 'Frost', arch: 'blob', names: ['Glaciern'],
    flavor: 'Older than the valley it sits in.' },
  { type: 'Frost', arch: 'blob', names: ['Snowveil'],
    flavor: 'Falls apart when looked at directly.' },
  { type: 'Frost', arch: 'quad', names: ['Permafrost'],
    flavor: 'Has not been warm since the world was young.' },

  // ================================================================ GLOOM (13)
  { type: 'Gloom', type2: 'Frost', arch: 'blob', evo: [14, 30], names: ['Shadeling', 'Duskwisp', 'Umbrawraith'],
    flavor: 'A shadow that stayed behind after its owner left.' },
  { type: 'Gloom', type2: 'Gale', arch: 'biped', evo: [16, 33], names: ['Hollowling', 'Hollowmaw', 'Nightwarden'],
    flavor: 'Speaks in the voice of whoever you miss most.' },
  { type: 'Gloom', type2: 'Frost', arch: 'quad', evo: [25], names: ['Veilpup', 'Veilhound'],
    flavor: 'Barks only where the fog is thickest.' },
  { type: 'Gloom', type2: 'Gale', arch: 'insect', evo: [24], names: ['Dimmoth', 'Gloomwing'],
    flavor: 'Eats the light from lamps, one dusk at a time.' },
  { type: 'Gloom', arch: 'quad', names: ['Sablet'],
    flavor: 'Wears the dark like a coat two sizes too big.' },
  { type: 'Gloom', arch: 'biped', names: ['Grimlet'],
    flavor: 'Reads the last page of every book first.' },
  { type: 'Gloom', arch: 'serpent', names: ['Nocturne'],
    flavor: 'Hums a note that makes whole rooms yawn.' },
];

const TYPE_BASE: Record<TypeName, [number, number, number, number]> = {
  Verdant: [58, 52, 60, 42],
  Ember: [50, 62, 46, 60],
  Tide: [56, 52, 58, 50],
  Volt: [48, 58, 46, 66],
  Stone: [62, 60, 70, 32],
  Gale: [50, 58, 46, 64],
  Frost: [56, 56, 58, 46],
  Gloom: [52, 60, 50, 58],
};

const ARCH_TWEAK: Record<Arch, [number, number, number, number]> = {
  quad: [4, 4, 2, 0],
  biped: [0, 6, 0, 2],
  serpent: [-2, 4, -2, 6],
  avian: [-4, 2, -6, 10],
  blob: [10, -4, 4, -6],
  insect: [-6, 2, 6, 4],
};

const STAGE_MULT = [1, 1.3, 1.62];

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function jitter(name: string): [number, number, number, number] {
  let h = hash(name);
  const next = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return (h / 0xffffffff) * 10 - 5;
  };
  return [Math.round(next()), Math.round(next()), Math.round(next()), Math.round(next())];
}

function buildLearnset(type: TypeName, type2: TypeName | undefined, isFinal: boolean) {
  const p = MOVE_POOL[type];
  const set = [
    { level: 1, moveId: p.t1 },
    { level: 7, moveId: p.status },
    { level: 12, moveId: p.t2 },
    { level: 18, moveId: p.buff },
    { level: 26, moveId: p.t3 },
    { level: 36, moveId: p.t4 },
  ];
  if (type2 && isFinal) {
    const q = MOVE_POOL[type2];
    set.push(
      { level: 22, moveId: q.t1 },
      { level: 30, moveId: q.t2 },
      { level: 40, moveId: q.t3 },
    );
  }
  return set;
}

export const SPECIES: Species[] = [];
export const SPECIES_BY_NAME: Record<string, Species> = {};

LINES.forEach((line, lineIndex) => {
  const last = line.names.length - 1;
  line.names.forEach((name, stageIdx) => {
    const isFinal = stageIdx === last && line.names.length > 1;
    const types: TypeName[] = isFinal && line.type2 ? [line.type, line.type2] : [line.type];
    const stage = stageIdx + 1;
    const [b0, b1, b2, b3] = line.base ?? TYPE_BASE[line.type];
    const [t0, t1, t2, t3] = ARCH_TWEAK[line.arch];
    const [j0, j1, j2, j3] = jitter(name);
    const mult = STAGE_MULT[stageIdx] ?? 1;
    const baseStats = {
      hp: Math.round((b0 + t0 + j0) * mult),
      atk: Math.round((b1 + t1 + j1) * mult),
      def: Math.round((b2 + t2 + j2) * mult),
      spd: Math.round((b3 + t3 + j3) * mult),
    };
    const catchRate = line.catch ?? (line.names.length === 1 ? 130 : stage === 1 ? 180 : stage === 2 ? 90 : 45);
    const species: Species = {
      id: SPECIES.length + 1,
      name,
      types,
      stage,
      line: lineIndex,
      base: baseStats,
      total: baseStats.hp + baseStats.atk + baseStats.def + baseStats.spd,
      catchRate,
      flavor: line.flavor,
      arch: line.arch,
      learnset: buildLearnset(line.type, line.type2, isFinal),
    };
    SPECIES.push(species);
    SPECIES_BY_NAME[name] = species;
  });
});

// Wire up evolution targets now that every id exists.
LINES.forEach((line, lineIndex) => {
  const members = SPECIES.filter((s) => s.line === lineIndex);
  members.forEach((sp, i) => {
    if (i < members.length - 1) {
      sp.evolvesAt = line.evo?.[i] ?? 20;
      sp.evoInto = members[i + 1].id;
    }
  });
});

export function getSpecies(id: number): Species {
  return SPECIES[id - 1];
}

export function speciesByName(name: string): Species {
  const s = SPECIES_BY_NAME[name];
  if (!s) throw new Error(`Unknown species: ${name}`);
  return s;
}

export function movesFor(species: Species, level: number): { level: number; moveId: string }[] {
  const learned = species.learnset
    .filter((m) => m.level <= level)
    .sort((a, b) => a.level - b.level);
  return learned.slice(-4);
}

export interface StarterOption {
  species: string;
  label: string;
  blurb: string;
  blurb2: string;
}

export const STARTERS: StarterOption[] = [
  {
    species: 'Spriglet',
    label: 'Spriglet',
    blurb: 'Verdant — a stubborn sprout that grows thorns when startled.',
    blurb2: 'Steady and tough. Strong against Tide and Gloom.',
  },
  {
    species: 'Emberling',
    label: 'Emberling',
    blurb: 'Ember — a hearth-coal with legs and a taste for kindling.',
    blurb2: 'Fast and fierce. Strong against Verdant and Gale.',
  },
  {
    species: 'Finlet',
    label: 'Finlet',
    blurb: 'Tide — a river-runner that circles anything that splashes.',
    blurb2: 'Balanced and quick. Strong against Ember and Stone.',
  },
];

/** The one you have to find rather than be offered. */
export const SECRET_STARTER = 'Coilit';

// ------------------------------------------------------------- the keepers
// Outside the 151. These are the three pieces the first Seal was cut from,
// plus what they become when they are put back together.
interface LegendaryDef {
  name: string;
  types: TypeName[];
  base: [number, number, number, number];
  catchRate: number;
  arch: Arch;
  flavor: string;
  moves: string[];
}

const LEGENDARY_DEFS: LegendaryDef[] = [
  {
    name: 'Sunder',
    types: ['Stone'],
    base: [130, 120, 145, 70],
    catchRate: 3,
    arch: 'quad',
    flavor:
      'The anchor of the first Seal. It has been holding still for twenty years and would like to stop.',
    moves: ['fault_line', 'bedrock', 'tremor_grip', 'quarry_crush'],
  },
  {
    name: 'Hush',
    types: ['Gloom'],
    base: [120, 125, 105, 120],
    catchRate: 3,
    arch: 'blob',
    flavor:
      'The sound the valley did not make. It speaks only in the voices of people who are gone.',
    moves: ['hollow_requiem', 'umbral_claw', 'wither', 'umbral_ichor'],
  },
  {
    name: 'Wander',
    types: ['Gale'],
    base: [115, 120, 95, 145],
    catchRate: 3,
    arch: 'avian',
    flavor:
      'The wind that refused to be shut in. It has been circling the same hill for two decades.',
    moves: ['skyfall', 'cyclone_cut', 'updraft', 'lulling_gale'],
  },
  {
    name: 'Wildsign',
    types: ['Stone', 'Gloom', 'Gale'],
    base: [150, 145, 140, 135],
    catchRate: 2,
    arch: 'biped',
    flavor:
      'Sunder, Hush and Wander, put back together. The thing the eight sigils were cut from.',
    moves: ['unsealing', 'fault_line', 'hollow_requiem', 'skyfall'],
  },
];

for (const def of LEGENDARY_DEFS) {
  const species: Species = {
    id: SPECIES.length + 1,
    name: def.name,
    types: def.types,
    stage: 3,
    line: -1,
    base: { hp: def.base[0], atk: def.base[1], def: def.base[2], spd: def.base[3] },
    total: def.base.reduce((sum, n) => sum + n, 0),
    catchRate: def.catchRate,
    flavor: def.flavor,
    arch: def.arch,
    learnset: def.moves.map((moveId, i) => ({ level: i + 1, moveId })),
    legendary: true,
  };
  SPECIES.push(species);
  SPECIES_BY_NAME[species.name] = species;
}

export const DEX_COUNT = SPECIES.length - LEGENDARY_DEFS.length;
export const KEEPER_NAMES = ['Sunder', 'Hush', 'Wander'];
export const WILDSIGN_NAME = 'Wildsign';
export const KEEPERS: Species[] = KEEPER_NAMES.map((n) => SPECIES_BY_NAME[n]);
export const WILDSIGN: Species = SPECIES_BY_NAME[WILDSIGN_NAME];
