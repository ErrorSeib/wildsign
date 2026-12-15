import type { WardenRuleId } from './wardenRule';
import { NORTH_ZONES } from './north';
import { HUB_DOORS, HUB_INTERIORS } from './interiors';
import { scaleCampaignTrainers } from './campaign';
import type { Weather } from './weather';

export type { Weather };

export type Dir = 'up' | 'down' | 'left' | 'right';

export interface ZonePalette {
  ground: string;
  groundAlt: string;
  path: string;
  grass: string;
  water: string;
  tree: string;
  wall: string;
  sky: string;
}

export interface WarpDef {
  x: number;
  y: number;
  to: string;
  tx: number;
  ty: number;
  label?: string;
  /** A door that argues with you until the story says otherwise. */
  requires?: { flag: string; lines: string[] };
}

export interface TrainerDef {
  id: string;
  /**
   * 0.76.201: the Warden's rule. Only a Warden carries one, and the content audit fails if a Warden has none.
   * The id resolves in `wardenRule.ts`, so an unknown rule is a failure too.
   */
  rule?: WardenRuleId;
  name: string;
  title?: string;
  team: { species: string; level: number }[];
  intro: string[];
  defeat: string[];
  win: string[];
  reward: number;
  /** A sigil this warden hands over the first time you beat them. */
  sigil?: { flag: string; name: string; lines: string[] };
  after?: string[];
}

export type TrainerClass = 'warden' | 'pilgrim' | 'ace';

/**
 * The data has always carried titles; this turns them into the three battle
 * framings the game talks about without adding a second hand-maintained field
 * to every trainer. Sigils and the Provost are Warden business.
 */
/**
 * 0.76.204: the four route aces that carry a rule. This is an explicit list, not a class: `trainerClassOf`
 * A rule set must never be derived from `trainerClassOf`: that helper answers a drawing question, not a
 * design one.
 * calls 30 trainers `ace`, and a rule on every casual fight would change the whole map. One from each of the
 * four southern regions, each the strongest named trainer of that stretch.
 */
export const ACE_RULE_IDS = ['hollis', 'corrigan', 'cinder', 'marla'] as const;

/**
 * 0.76.205: the creatures a trainer in these zones may use. Two outdoor zones ship without a wild spawn list
 * (the moor and the keep road), so their pools are named here instead of inventing spawns. The content audit
 * fails when a route trainer uses a creature outside the pool of the zone it stands in.
 */
/**
 * 0.76.205: the fourteen route trainers added to the seven empty outdoor zones. The pool rule is checked on
 * this list, not on the `ace` class: four older aces (Tilda, Corrigan, Nessa, Merrit) already carry creatures
 * from outside their zone's spawn list, and that is a content decision for a later pass, not a fact this
 * release can change without rewriting those fights.
 */
export const NEW_ROUTE_IDS = [
  'dredge', 'hetty',
  'cobb', 'nell',
  'osprey', 'bry',
  'ansel', 'rook',
  'lissen', 'mab',
  'thane', 'ivy',
  'sable', 'orin',
] as const;

export const ZONE_POOL_OVERRIDE: Record<string, string[]> = {
  slagmoor: ['Gritling', 'Cobblet', 'Coalit', 'Scoria', 'Sootling', 'Marlbug', 'Quarrycub', 'Gneissel'],
  ashgate: ['Emberling'],
  vesper_keep: ['Swoopclaw', 'Krakenet', 'Gneissel', 'Emberling', 'Thistlevine', 'Briarwold'],
};

export function trainerClassOf(def: TrainerDef): TrainerClass {
  const words = `${def.title ?? ''} ${def.name}`.toLowerCase();
  if (def.sigil || words.includes('warden') || words.includes('provost')) return 'warden';
  if (words.includes('pilgrim')) return 'pilgrim';
  return 'ace';
}

export const TRAINER_CLASS_FRAME: Record<TrainerClass, string> = {
  warden: 'A hush settles. A Warden fights for the sigil, not for sport.',
  pilgrim: 'A pilgrim sets their staff aside. The road is asking a question.',
  ace: 'A route ace steps onto the field, already reading your lead.',
};

export interface Interactable {
  id: string;
  x: number;
  y: number;
  kind: 'npc' | 'trainer' | 'mender' | 'shop' | 'sign' | 'script' | 'item';
  name?: string;
  dir?: Dir;
  color?: string;
  hair?: string;
  lines?: string[];
  script?: string;
  trainer?: TrainerDef;
  itemId?: string;
  count?: number;
  hidden?: boolean;
  /** Static encounters: which creature stands here, and at what level. */
  species?: string;
  level?: number;
  /** Objects that are scenery rather than people. */
  /** 0.76.227: `lean_stone` is the sideways stone on the moor road; `stone` is the cairn's stacked stones. */
  sprite?: 'stone' | 'lean_stone';
  /**
   * Lines that replace `lines` once a story flag is set somewhere else. The
   * shared hub interiors use this for a person who stops asking for something
   * and a notice that is rewritten after the local sigil is earned.
   */
  stateLines?: { flag: string; lines: string[] }[];
}

export type DecorKind =
  | 'barrel'
  | 'crate'
  | 'bench'
  | 'planter'
  | 'lamp'
  | 'laundry'
  | 'well'
  | 'stall'
  // The thirteen room signatures. Each one is drawn for a trade, not a
  // generic chair-with-a-crate arrangement.
  | 'wick_rack'
  | 'loom'
  // 0.76.228: a low stone row along the moor road's bay, in the moor's own rock greys.
  | 'stone_row'
  // 0.76.230: the far moor's gate: two posts, a crossbar and a lantern hook.
  | 'gate_post'
  | 'gate_bar'
  | 'net_rack'
  | 'brine_kettle'
  | 'assay_scale'
  | 'dye_vat'
  | 'mold_shelf'
  | 'herb_drier'
  | 'reed_bundle'
  | 'cider_casks'
  | 'graft_table'
  | 'press_screw'
  | 'ossuary_niche'
  // Dreamcore dressing, stage 2 of the world art pass (0.76.143): props drawn too big for their tile, or with
  // no reason to be there. Kinds only - no map places them yet, and they change no footprint or rule.
  | 'odd_armchair'
  | 'odd_door'
  | 'odd_chair';

export interface DecorDef {
  id: string;
  x: number;
  y: number;
  kind: DecorKind;
  /** Authored furniture blocks its tile; hanging or wall-mounted dressing does not. */
  solid?: boolean;
}

export interface EncounterDef {
  species: string;
  min: number;
  max: number;
  weight: number;
}

export interface RoamerDef {
  species: string;
  min: number;
  max: number;
  x: number;
  y: number;
  radius: number;
}



export interface ZoneLight {
  x: number;
  y: number;
  color: string;
  /** Radius in tiles. */
  radius: number;
  /** 0–1; layered under the vignette. */
  strength?: number;
}

export interface ZoneMood {
  /** Colour wash laid over the map. */
  tint: string;
  /** 0–1; keep it subtle, the tiles are already coloured. */
  alpha: number;
  weather?: Weather;
  /** Per-room light pools. These are deliberate, not a second global tint. */
  lights?: ZoneLight[];
}

export interface Zone {
  id: string;
  name: string;
  kind: 'town' | 'route' | 'interior';
  /**
   * 0.76.230: this marks a short road as owing no trainer quota. It does not mean the road has no trainer: a quiet
   * zone may hold one, and `far_moor_gate` does. Every other route in the game carries four trainers; a side road that
   * holds two people and one walker says so here, and only the content and smoke checks read it.
   */
  quiet?: boolean;
  /**
   * 0.76.229: a zone's own rim fog. Anything left out keeps `RIM_FOG`'s default, so a zone that says nothing gets
   * the ring the whole game has.
   */
  fog?: { alpha?: number; clear?: number };
  /** Outdoor zones are laid out in one shared tile grid; interiors have none. */
  world?: { x: number; y: number };
  /** A seam that refuses passage until a story flag is set. */
  requires?: { flag: string; lines: string[] };
  palette: ZonePalette;
  /** Atmosphere: a tint over the whole view and an optional particle layer. */
  mood?: ZoneMood;
  /** A looping signature bed, loaded only for this room. */
  ambientTrack?: string;
  tiles: string[];
  warps: WarpDef[];
  objects: Interactable[];
  /**
   * 0.76.216: floor marks that a chain step can check. Kept out of `objects` so standing on one is
   * possible, and out of `decor` so a step is never a matter of pixels.
   */
  spots?: { id: string; x: number; y: number; lines?: string[] }[];
  /** Non-blocking scenery. Kept out of `objects` so it cannot block a path. */
  decor?: DecorDef[];
  encounters?: EncounterDef[];
  encounterRate?: number;
  roamers?: RoamerDef[];
}

export const WALKABLE = new Set([
  '.', ',', 'g', 'F', 'f', 's', '~', 'P', 'v', 'M',
  // Interior floor grammar: flagstone, plank, earth, glazed tile, catwalk,
  // plank stair and stone stair. N is a niche wall and deliberately blocked.
  '1', '2', '3', '4', '5', '7', '8',
]);

export function tileAt(zone: Zone, x: number, y: number): string {
  if (y < 0 || y >= zone.tiles.length) return ' ';
  const row = zone.tiles[y];
  if (x < 0 || x >= row.length) return ' ';
  return row[x];
}

const townPalette: ZonePalette = {
  ground: '#5f8a4a',
  groundAlt: '#6b9852',
  path: '#c9a878',
  grass: '#3f7036',
  water: '#3d80aa',
  tree: '#2b5531',
  wall: '#8d6b4a',
  sky: '#1b2a22',
};

const workshopPalette: ZonePalette = {
  ground: '#7a5a3e',
  groundAlt: '#83624a',
  path: '#8a6a4a',
  grass: '#6d4f36',
  water: '#5c4028',
  tree: '#4a3322',
  wall: '#4e3524',
  sky: '#141010',
};

const routePalette: ZonePalette = {
  ground: '#4f7c42',
  groundAlt: '#587f47',
  path: '#b59a72',
  grass: '#37622f',
  water: '#2f6f96',
  tree: '#234a29',
  wall: '#6d5a44',
  sky: '#141d16',
};

const foundryPalette: ZonePalette = {
  ground: '#4a4038',
  groundAlt: '#423a33',
  path: '#6d5c49',
  grass: '#6b5a42',
  water: '#4a5a63',
  tree: '#33302b',
  wall: '#2f2a25',
  sky: '#8a7f74',
};

const moorPalette: ZonePalette = {
  ground: '#5b6a52',
  groundAlt: '#63735a',
  path: '#a4967c',
  grass: '#42543c',
  water: '#3a5f6e',
  tree: '#26382c',
  wall: '#7a6a58',
  sky: '#131a16',
};

/** The valley as it was built in chapter one; the north is merged in below. */
const BASE_ZONES: Record<string, Zone> = {
  // ------------------------------------------------------------------ town
  alder_hollow: {
    id: 'alder_hollow',
    mood: { tint: '#ffd9a0', alpha: 0.1, weather: 'motes' },
    world: { x: 0, y: 0 },
    name: 'Alder Hollow',
    kind: 'town',
    palette: townPalette,
    // 0.76.279: a real patch of tall grass in the south-east meadow beside the trees, off the road and the
    // square, so the stage-one first-catch aim can be done in Alder Hollow. Wild levels use the town's own band.
    encounterRate: 0.14,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,HHHHHH,,,HHHHHH,,,,HHHHHH,,T',
      'T,HHHHHH,,,HHHHHH,,,,HHHHHH,,T',
      'T,HHHHDH,,,HHHHDH,,,,HHHHDH,,T',
      'T,,,,,ss,,,,,,ss,,,,,,,ss,,,,T',
      'T.......~~....................',
      'Twwwwwww~~wwwwwwwwwwwwwwwwwwwT',
      'Twwwwwww~~wwwwwwwwwwwwwwwwwwwT',
      'T,,,,,,,,,,,,ff,,,,,,,,ff,,,,T',
      'T,RR,,,,,,,,,,,,RR,,,,RR,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,========,c,,,,,,,,c,,,,TTT,T',
      'T,=ffffff,,,vvvvvvvscggggTTT,T',
      'T,=ffffff=,,,,,,,,,,,gggg,,,,T',
      'T,========,,,,,,,,,,,ggggTTT,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      { x: 6, y: 5, to: 'workshop', tx: 6, ty: 6, label: "Rook's Workshop" },
      { x: 15, y: 5, to: 'alder_bridge_office', tx: 5, ty: 5, label: 'Bridge office' },
      { x: 25, y: 5, to: 'alder_cooperage', tx: 5, ty: 5, label: 'Cooperage' },
    ],
    // The first wild table a player meets: the gentle creatures of the town's own meadow, below the Millrace list.
    encounters: [
      { species: 'Spriglet', min: 2, max: 4, weight: 20 },
      { species: 'Mossip', min: 2, max: 3, weight: 14 },
      { species: 'Fluffin', min: 2, max: 4, weight: 14 },
      { species: 'Creepcap', min: 2, max: 3, weight: 10 },
      { species: 'Chirpet', min: 2, max: 3, weight: 10 },
      { species: 'Pebblit', min: 3, max: 4, weight: 8 },
    ],
    objects: [
      {
        id: 'rook_bench',
        x: 7,
        y: 6,
        kind: 'sign',
        lines: [
          'ROOK — Mill-Workshop & Device Repair',
          'The window is warm. Someone is hammering something inside.',
        ],
      },
      {
        id: 'mender_ilse',
        x: 16,
        y: 6,
        kind: 'mender',
        name: 'Mender Ilse',
        dir: 'down',
        color: '#e8e2d2',
        hair: '#b9b3a2',
        lines: ['Come in, come in. Let me look at them.'],
      },
      {
        id: 'harlow',
        x: 4,
        y: 11,
        kind: 'shop',
        name: 'Harlow',
        dir: 'down',
        color: '#c98b3f',
        hair: '#4a3524',
        lines: ['Devices, salves, poultices. Everything a Warden pretends not to need.'],
      },
      {
        id: 'juno',
        x: 10,
        y: 10,
        kind: 'script',
        script: 'juno',
        name: 'Juno',
        dir: 'left',
        color: '#d9692f',
        hair: '#2f2033',
      },
      {
        id: 'merrit',
        x: 4,
        y: 6,
        kind: 'npc',
        name: 'Old Merrit',
        dir: 'right',
        color: '#6f7f8c',
        hair: '#d8d2c4',
        lines: [
          'Rook was a Warden before the Wardens got ideas, you know.',
          'Him and that Cassiel. Thick as two planks, once.',
          'Now one of them mends kettles and the other one wants to put the whole valley in a box.',
        ],
      },
      {
        id: 'pip',
        x: 16,
        y: 10,
        kind: 'npc',
        name: 'Pip',
        dir: 'left',
        color: '#4f7fbf',
        hair: '#8a5a2b',
        lines: [
          'If you stand by the millrace at the west end you can hear something buzzing.',
          "Da says it's the wheel. Da says a lot of things.",
        ],
      },
      {
        id: 'town_sign',
        x: 7,
        y: 7,
        kind: 'sign',
        lines: ['ALDER HOLLOW — pop. 214', 'Mind the millrace. It is deeper than it looks.'],
      },
      {
        id: 'hatch',
        x: 2,
        y: 7,
        kind: 'script',
        script: 'hatch',
        name: 'Humming hatch',
        lines: [],
      },
      {
        id: 'town_cache',
        x: 17,
        y: 12,
        kind: 'item',
        itemId: 'poultice',
        count: 1,
        hidden: true,
        lines: ['Something is half-buried in the grass.'],
      },
    ],
  },

  // ------------------------------------------------------------- workshop
  workshop: {
    id: 'workshop',
    mood: { tint: '#ffb75e', alpha: 0.13 },
    name: "Rook's Workshop",
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHH',
      'H,,,,,,,,,,H',
      'H.RR....RR.H',
      'H,,,,,,,,,,H',
      'H,,,,R,,,,,H',
      'H,,,,,,,,,,H',
      'H,,,,,,,,,,H',
      'H..D..D....H',
      'HHHHHHHHHHHH',
    ],
    warps: [
      { x: 6, y: 7, to: 'alder_hollow', tx: 6, ty: 5, label: 'Outside' },
      { x: 3, y: 7, to: 'rook_cellar', tx: 7, ty: 6, label: 'Cellar stairs' },
    ],
    // 0.76.194: the middle of the floor was bare. Two working props fill the band, both off the walk from
    // either door and off Rook's tile.
    decor: [
      { id: 'ws_bench', x: 3, y: 5, kind: 'bench' },
      { id: 'ws_table', x: 9, y: 6, kind: 'graft_table' },
    ],
    objects: [
      {
        id: 'rook',
        x: 6,
        y: 3,
        kind: 'script',
        script: 'rook',
        name: 'Rook',
        dir: 'down',
        color: '#4a5b6b',
        hair: '#cfc9bb',
      },
      {
        id: 'cellar_hatch_note',
        x: 2,
        y: 6,
        kind: 'sign',
        lines: [
          'A hatch in the floorboards, chalked over twice: MIND THE HUM.',
          'The chalk is fresh. Rook has been down there again.',
        ],
      },
      {
        id: 'bench',
        x: 5,
        y: 4,
        kind: 'sign',
        lines: [
          'A workbench covered in opened devices. Each one has been mended so many times it is mostly solder.',
        ],
      },
    ],
  },

  // ------------------------------------------------------- bridge office
  alder_bridge_office: {
    id: 'alder_bridge_office',
    mood: { tint: '#d8b77a', alpha: 0.1 },
    name: 'Bridge Office',
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHH',
      'H,,,,,,,,,H',
      'H,RR,,,RR,H',
      'H,,,,,,,,,H',
      'H,,,,,,,,,H',
      'H,,,,,,,,,H',
      'H,,,,D,,,,H',
      'HHHHHHHHHHH',
    ],
    warps: [{ x: 5, y: 6, to: 'alder_hollow', tx: 15, ty: 6, label: 'Outside' }],
    objects: [
      {
        id: 'bridge_mara',
        x: 3,
        y: 3,
        kind: 'script',
        script: 'bridge_mara',
        name: 'Mara',
        dir: 'down',
        color: '#6b7a5a',
        hair: '#3a2e24',
      },
      {
        id: 'bridge_log',
        x: 7,
        y: 2,
        kind: 'sign',
        lines: [
          'BRIDGE LOG. Every crossing signed. No partner, no line.',
          "The last entry is Rook's, from before the Wardens. It has not been crossed out.",
        ],
      },
      {
        id: 'bridge_tin',
        x: 9,
        y: 5,
        kind: 'item',
        itemId: 'salve',
        count: 2,
        hidden: true,
        lines: ['A tin is wedged behind the desk leg.'],
      },
    ],
  },

  // ---------------------------------------------------------- cooperage
  alder_cooperage: {
    id: 'alder_cooperage',
    mood: { tint: '#c99a6a', alpha: 0.1 },
    name: 'The Cooperage',
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHH',
      'H,,,,,,,,,H',
      'H,RR,,,RR,H',
      'H,,,,,,,,,H',
      'H,,,,,,,,,H',
      'H,,,,,,,,,H',
      'H,,,,D,,,,H',
      'HHHHHHHHHHH',
    ],
    warps: [{ x: 5, y: 6, to: 'alder_hollow', tx: 25, ty: 6, label: 'Outside' }],
    objects: [
      {
        id: 'cooper_tace',
        x: 3,
        y: 3,
        kind: 'npc',
        name: 'Tace',
        dir: 'right',
        color: '#8a5a3a',
        hair: '#2f2320',
        lines: [
          'Mind the hoops. They are drying.',
          'The cooper left for the coast before the road closed. I inherited the barrels and the quiet.',
          'If you are going over the bridge, take a partner. Mara will not say it twice.',
        ],
      },
      {
        id: 'cooper_mark',
        x: 7,
        y: 2,
        kind: 'sign',
        lines: ['ALDER COOPERAGE — barrels, buckets, and one very old smell.'],
      },
      {
        id: 'cooper_cache',
        x: 9,
        y: 5,
        kind: 'item',
        itemId: 'poultice',
        count: 1,
        hidden: true,
        lines: ['A poultice tucked behind the hoops.'],
      },
    ],
  },

  // ------------------------------------------------------------- cellar
  rook_cellar: {
    id: 'rook_cellar',
    mood: { tint: '#c99a6a', alpha: 0.12 },
    name: 'The Hum Cellar',
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHHHH',
      'H,,,,,,,,,,,,H',
      'H,,RR,,,,RR,,H',
      'H,,RR,,,,RR,,H',
      'H,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,H',
      'H,,,,,,D,,,,,H',
      'HHHHHHHHHHHHHH',
    ],
    warps: [{ x: 7, y: 7, to: 'workshop', tx: 3, ty: 6, label: 'Up to the workshop' }],
    objects: [
      {
        id: 'cellar_ondine',
        x: 4,
        y: 4,
        kind: 'npc',
        name: 'Ondine',
        dir: 'right',
        color: '#8a6f4e',
        hair: '#5a4a36',
        lines: [
          'Rook lets me sleep down here. The rent is one honest answer a week.',
          'Put your hand on that wall. The hum is the old millrace, still running under the town after everyone forgot it.',
          'He used to sit here after Warden business. Never said what business. Just listened until he could breathe again.',
          'There is a tin behind the third rack. Take it. He would only pretend not to notice.',
        ],
      },
      {
        // Behind the third rack, on the floor rather than on the rack itself:
        // a buried cache has to sit on ground the player can stand on.
        id: 'cellar_tin',
        x: 8,
        y: 1,
        kind: 'item',
        itemId: 'salve',
        count: 3,
        hidden: true,
        lines: ['A biscuit tin of salve, stamped with a Warden seal somebody tried to scratch out.'],
      },
      {
        id: 'cellar_marks',
        x: 11,
        y: 5,
        kind: 'sign',
        lines: [
          'Scratched into the brick: tallies, hundreds of them, and under the last one a single word - CASSIEL.',
          'The marks are old enough that the dust has filled them level.',
        ],
      },
    ],
    // 0.76.191: the one wingback chair in the game. It faces the blank north wall of the cellar, with
    // nothing on that wall to look at. One of each odd prop exists, and only this one.
    decor: [{ id: 'odd_armchair_wall', x: 11, y: 1, kind: 'odd_armchair' }],
  },

  // ----------------------------------------------------------------- route
  millrace_path: {
    id: 'millrace_path',
    mood: { tint: '#a8d4e0', alpha: 0.08, weather: 'motes' },
    world: { x: 30, y: 0 },
    name: 'Millrace Path',
    // 0.76.224: the bags the seventh chain asks the player to walk, on the lower path.
    spots: [{ id: 'mill_rows', x: 8, y: 15 }],
    kind: 'route',
    palette: routePalette,
    encounterRate: 0.16,
    tiles: [
      'TTTTTTTTTTTTTTT.TTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,ww,,,,,,,,,,T',
      'T,,,,,,,,,,,,,sssww,,,,,,,,,,T',
      'T,..........................,T',
      'T,ff,,,,,,,,=====ww,,,,,,,,,,T',
      'T,,ggg.ggggggggggww,ggggggg,,T',
      'T,,ggg.ggggggggggww,gTTTTgg,,T',
      '.................ww,gTTTTgg,.,',
      'T,,ggg.ggggggggggww,gTTTTgg,,T',
      'T,,ggg.ggggggggggww,gg,gggg,,T',
      'T,,,,,,c,vvvvvv,cww,,,,,,,,,,T',
      'T,,,,,,,,......,,ww,ggggggg,,T',
      'T,,,,,,,,......,,,w,,,TTTT,,,T',
      'T,..............,ww,,,T,,T,,,T',
      'T,,,,,,,,,,,,,,,,ww,,,T,TT,,,T',
      'T,,,,,,,,,,,,,,,,ww,,,T,TT,,,T',
      'T,,,,,,,,,,,,,f,s~~s,f,,,,,,,T',
      'T,,,,,,,,,,,,,,,,ww,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,ww,,,,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      // 0.76.229: the gap in the east wall, out to the far moor.
      { x: 29, y: 7, to: 'far_moor_gate', tx: 1, ty: 10, label: 'the far moor gate' },
    ],
    roamers: [
      { species: 'Petalpuff', min: 6, max: 7, x: 8, y: 5, radius: 3 },
      { species: 'Boughbeast', min: 7, max: 7, x: 8, y: 12, radius: 4 },
      // The coil line lives on the millrace: a Colit suns itself on the warm stone by the wheel,
      // which is also the only place a coiled body can be seen walking in the field.
      { species: 'Coilit', min: 6, max: 7, x: 14, y: 8, radius: 3 },
    ],
    encounters: [
      { species: 'Spriglet', min: 3, max: 6, weight: 20 },
      { species: 'Mossip', min: 3, max: 5, weight: 12 },
      { species: 'Creepcap', min: 3, max: 5, weight: 10 },
      { species: 'Fluffin', min: 3, max: 6, weight: 14 },
      { species: 'Chirpet', min: 3, max: 5, weight: 10 },
      { species: 'Pebblit', min: 4, max: 6, weight: 10 },
      { species: 'Zaplet', min: 4, max: 6, weight: 8 },
      { species: 'Finlet', min: 4, max: 6, weight: 6 },
      { species: 'Bubblit', min: 5, max: 6, weight: 5 },
      { species: 'Thistlewick', min: 5, max: 6, weight: 3 },
      { species: 'Petalpuff', min: 5, max: 6, weight: 2 },
      // The rest of the valley's greens and shallows: every line has a home.
      { species: 'Fernick', min: 3, max: 5, weight: 5 },
      { species: 'Acorny', min: 3, max: 5, weight: 5 },
      { species: 'Rootling', min: 3, max: 5, weight: 4 },
      { species: 'Stalklet', min: 4, max: 6, weight: 4 },
      { species: 'Vinesque', min: 4, max: 6, weight: 3 },
      { species: 'Sunbloom', min: 5, max: 6, weight: 2 },
      { species: 'Crabble', min: 4, max: 6, weight: 5 },
      { species: 'Eelip', min: 4, max: 6, weight: 4 },
      { species: 'Gulpip', min: 4, max: 6, weight: 4 },
      { species: 'Rayfin', min: 4, max: 6, weight: 4 },
      { species: 'Coralit', min: 5, max: 6, weight: 3 },
      { species: 'Puddlet', min: 3, max: 5, weight: 4 },
      { species: 'Depthlamp', min: 5, max: 6, weight: 2 },
      { species: 'Krakenet', min: 5, max: 6, weight: 2 },
      { species: 'Foamwright', min: 5, max: 6, weight: 2 },
      { species: 'Pipwing', min: 4, max: 6, weight: 4 },
      { species: 'Driftling', min: 4, max: 6, weight: 3 },
      { species: 'Breezlet', min: 5, max: 6, weight: 2 },
    ],
    objects: [
      {
        id: 'route_sign',
        x: 2,
        y: 6,
        kind: 'sign',
        lines: ['MILLRACE PATH', 'North: Slagmoor. Mind the grass after dark.'],
      },
      {
        id: 'mira',
        x: 5,
        y: 4,
        kind: 'trainer',
        name: 'Mira',
        dir: 'down',
        color: '#b4533f',
        hair: '#3a2a1e',
        trainer: {
          id: 'mira',
          name: 'Mira',
          title: 'Mill-hand',
          team: [
            { species: 'Chirpet', level: 5 },
            { species: 'Mossip', level: 5 },
          ],
          intro: [
            'You are Rook\'s, aren\'t you? He said you would come past.',
            'Let me see what he gave you. Two of mine against whatever you have.',
          ],
          defeat: ['Ha! All right. He picked a good one.', 'Take this and do not tell him I went easy.'],
          win: ['Rook always did overfeed his kettles.'],
          reward: 300,
          after: ['The grass up north is thicker. Bigger things live in it.'],
        },
      },
      {
        id: 'wat',
        x: 12,
        y: 3,
        kind: 'trainer',
        name: 'Wat',
        dir: 'down',
        color: '#4f7a8a',
        hair: '#2b2a26',
        trainer: {
          id: 'wat',
          name: 'Wat',
          title: 'Line-fisher',
          team: [
            { species: 'Gulpip', level: 5 },
            { species: 'Puddlet', level: 6 },
          ],
          intro: [
            'Rook\'s apprentice. He said you would be along before the water dropped.',
            'Two on the line and nothing else to do. Sit with me a minute.',
          ],
          defeat: [
            'Mm. He taught you the feet, at least.',
            'North path is shorter than it looks and wetter than it should be. Go on.',
          ],
          win: ['Water always wins. Do not take it personally.'],
          reward: 280,
          after: ['The stream is low enough to walk the old stones. Something silver went under the bridge.'],
        },
      },
      {
        id: 'tam',
        x: 16,
        y: 9,
        kind: 'trainer',
        name: 'Tam',
        dir: 'left',
        color: '#7a6b8f',
        hair: '#c9c1b0',
        trainer: {
          id: 'tam',
          name: 'Tam',
          title: 'Bank-watcher',
          team: [{ species: 'Pebblit', level: 6 }],
          intro: ['Sit. No — stand. Stand and fight, that is the custom.'],
          defeat: ['Stone loses to patience. Every time.'],
          win: ['Told you. Stone loses to nothing.'],
          reward: 250,
          after: ['That hatch down by the mill? Been humming since before you were born.'],
        },
      },
      {
        id: 'pell',
        x: 10,
        y: 13,
        kind: 'trainer',
        name: 'Pell',
        dir: 'right',
        color: '#b07a3f',
        hair: '#6b3a24',
        trainer: {
          id: 'pell',
          name: 'Pell',
          title: 'Mill-runner',
          team: [
            { species: 'Chirpet', level: 6 },
            { species: 'Breezlet', level: 6 },
          ],
          intro: [
            'You are the one who went up the hatch. Everyone has heard by now.',
            'I run messages between the mills. I can run a battle too. Try me.',
          ],
          defeat: [
            'Fast enough. Rook is going to be unbearable about this.',
            'If you see Tam up the road, tell him I am still ahead of him on deliveries.',
          ],
          win: ['Messages, then. Come back when your feet are quicker.'],
          reward: 320,
          after: ['The farther north you go, the less the mills matter. People up there count things instead.'],
        },
      },
      {
        id: 'sedge',
        x: 5,
        y: 14,
        kind: 'trainer',
        name: 'Sedge',
        dir: 'up',
        color: '#4a6b5a',
        hair: '#2a1f18',
        trainer: {
          id: 'sedge',
          name: 'Sedge',
          title: 'Bank-runner',
          team: [
            { species: 'Gulpip', level: 5 },
            { species: 'Chirpet', level: 5 },
          ],
          intro: [
            'You are the one with Rook\'s kettle. I have minded this bank since before you could walk it.',
            'Two of mine. No devices, no running. Just feet.',
          ],
          defeat: [
            'Fast. Rook always did pick the quick ones.',
            'Tell Pell I held the bank. He will pretend not to care.',
          ],
          win: ['The bank holds. It always holds.'],
          reward: 260,
          after: ['The water is low. You can see the old stones under the bridge from here.'],
        },
      },
      {
        id: 'orla',
        x: 7,
        y: 15,
        kind: 'trainer',
        name: 'Orla',
        dir: 'up',
        color: '#7a6b3f',
        hair: '#5a3a24',
        trainer: {
          id: 'orla',
          name: 'Orla',
          title: 'Reed-cutter',
          team: [
            { species: 'Puddlet', level: 5 },
            { species: 'Mossip', level: 5 },
          ],
          intro: [
            'Careful where you step. The reeds are cut sharp this year.',
            'You look like you can take a wet lesson.',
          ],
          defeat: [
            'Wet lesson delivered. You are still standing, so it took.',
            'Go on up. The moor is drier and meaner.',
          ],
          win: ['Reeds always win. Ask the bank.'],
          reward: 270,
          after: ['Mira is up the path with her two. She has been waiting for someone worth waiting for.'],
        },
      },
      {
        id: 'hollis',
        x: 3,
        y: 13,
        kind: 'trainer',
        name: 'Hollis',
        dir: 'right',
        color: '#5a6b4a',
        hair: '#3a3028',
        trainer: {
          id: 'hollis',
          name: 'Hollis',
          title: 'Lock-keeper',
          rule: 'stance',
          team: [
            { species: 'Chirpet', level: 6 },
            { species: 'Breezlet', level: 7 },
          ],
          intro: ['Lock is shut for the morning. You can wait, or earn the wait.', 'Two of mine. Quickly.'],
          defeat: ['Quickly enough. The lock opens at noon either way.'],
          win: ['The lock stays shut.'],
          reward: 340,
          after: ['Pell bets on the races. He is wrong about most of them.'],
        },
      },
      {
        id: 'rill',
        x: 12,
        y: 14,
        kind: 'trainer',
        name: 'Rill',
        dir: 'up',
        color: '#4a5a6b',
        hair: '#8a5a2a',
        trainer: {
          id: 'rill',
          name: 'Rill',
          title: 'Boat-hand',
          team: [
            { species: 'Gulpip', level: 6 },
            { species: 'Puddlet', level: 7 },
          ],
          intro: ['I pull things out of this water for a living.', 'Let us see if you float.'],
          defeat: ['You float. Barely.'],
          win: ['Down you go.'],
          reward: 330,
          after: ['Bo has been talking about a silver shape under the bridge all week.'],
        },
      },
      {
        id: 'bo',
        x: 3,
        y: 12,
        kind: 'npc',
        name: 'Ferryman Bo',
        dir: 'right',
        color: '#8a6a3f',
        hair: '#4a3a2a',
        lines: [
          'Water is low this year. You can see the old stones under the bridge.',
          'Something big moved down there last week. Big and silver.',
        ],
      },
      {
        id: 'warden_post',
        x: 26,
        y: 4,
        kind: 'npc',
        name: 'Road Warden',
        dir: 'down',
        color: '#4a5b6b',
        hair: '#2f2a26',
        lines: [
          'North road is shut. Ashguild has the foundry and the foundry has the road.',
          'Come back when the story catches up with you.',
        ],
      },
      {
        id: 'route_cache',
        x: 17,
        y: 12,
        kind: 'item',
        itemId: 'salve',
        count: 2,
        hidden: true,
        lines: ['A bundle tied to a root, forgotten by someone in a hurry.'],
      },
    ],
  },
  slagmoor_road: {
    id: 'slagmoor_road',
    mood: { tint: '#8f96b0', alpha: 0.14, weather: 'rain' },
    world: { x: 30, y: -24 },
    name: 'Slagmoor Road',
    kind: 'route',
    // 0.76.219: the cairn ring. Holloway's chain is checked by standing on it.
    spots: [{ id: 'cairn_ring', x: 25, y: 6, lines: ['The cairn ring. Loose stones, set back in place.'] }],
    requires: {
      flag: 'sigilHollow',
      lines: [
        'The road climbs into a barricade of Ashguild timber, painted grey and watched.',
        'A warden behind it looks at your coat, sees no sigil on it, and does not move.',
        '"No sigil, no moor. Road is shut until a house vouches for you."',
      ],
    },
    palette: routePalette,
    encounterRate: 0.15,
    tiles: [
      'TTTTTTTTTTTTTTT.TTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,F,TTTT,,T',
      'T,,,,,,,,,,,,,,,,,,........,,T',
      'T,,,,,,,,,,,,,,,,,,........,,T',
      'T,,,,RR,,,,,,,,,,,F..ggggggg,T',
      'T,,,,,,,,,,,,,,,,,,..ggggggg,T',
      'T,,,,,,,,,,,,,,,,,,..ggggggg,T',
      'T,,,,,,,.............,,,,,,,,T',
      'T,,,,,F,.............,~~,,,,,T',
      'T,,ggggg..,vvvv,,,,,,gwwgggg,T',
      'T,,ggggg..ggggggggg,,gwwgggg,T',
      'T,,ggggg..ggggggggg,,gwwgggg,T',
      'T,,,,,,,..,,,,,,,,,,,,ww,,,,,T',
      'T,,,,,,,........,,,,,,ww,,,,,T',
      'T,,,,,,,........,,,,,,ww,,,,,T',
      'T,,,gggggggggg..,,,,,,ww,RR,,T',
      'T,,,ggggggggFg..,,,,,,ww,,,,,T',
      'T,,,gggggggggg..,,,,,,ww,,,,,T',
      'T,,,,,,,,,,ggg..,,,,,,ww,,,R,T',
      'T,,R,,,,,,,,,,...,,,,,ww,,,,,T',
      'T,,,,,,,,,,,,,...,,,,,ww,,,,,T',
      'T,,,,,,,,,,,R,...,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTTT.TTTTTTTTTTTTTT',
    ],
    warps: [],
    roamers: [
      { species: 'Boughbeast', min: 9, max: 10, x: 11, y: 17, radius: 3 },
      { species: 'Pebblit', min: 8, max: 10, x: 24, y: 8, radius: 3 },
    ],
    encounters: [
      { species: 'Pebblit', min: 7, max: 10, weight: 18 },
      { species: 'Creepcap', min: 7, max: 9, weight: 14 },
      { species: 'Spriglet', min: 7, max: 9, weight: 12 },
      { species: 'Mossip', min: 8, max: 10, weight: 10 },
      { species: 'Chirpet', min: 8, max: 10, weight: 10 },
      { species: 'Zaplet', min: 8, max: 10, weight: 8 },
      { species: 'Thistlewick', min: 9, max: 11, weight: 6 },
      { species: 'Boughbeast', min: 9, max: 11, weight: 4 },
      // Broken ground and old workings, where the moor's stone lives.
      { species: 'Gritling', min: 7, max: 9, weight: 7 },
      { species: 'Cobblet', min: 7, max: 9, weight: 6 },
      { species: 'Flintlet', min: 8, max: 10, weight: 5 },
      { species: 'Marlbug', min: 8, max: 10, weight: 4 },
      { species: 'Quarrycub', min: 8, max: 10, weight: 4 },
      { species: 'Gneissel', min: 9, max: 10, weight: 3 },
      { species: 'Basaltine', min: 9, max: 10, weight: 2 },
      { species: 'Coalit', min: 7, max: 9, weight: 5 },
      { species: 'Sootling', min: 8, max: 10, weight: 3 },
      { species: 'Scoria', min: 9, max: 10, weight: 2 },
      { species: 'Coilit', min: 8, max: 10, weight: 4 },
      { species: 'Battic', min: 8, max: 10, weight: 3 },
    ],
    objects: [
      {
        id: 'keeper_hush',
        x: 21,
        y: 3,
        kind: 'script',
        script: 'keeper',
        name: 'Hush',
        species: 'Hush',
        level: 13,
        lines: [
          'The summit is quieter than it should be. No wind, no birds, not even the grass.',
          'Hush is standing in the middle of it, and the quiet is coming off it in rings.',
          'It looks at you the way a librarian looks at a cough.',
        ],
      },
      {
        id: 'road_sign',
        x: 16,
        y: 21,
        kind: 'sign',
        lines: [
          'SLAGMOOR ROAD',
          'Switchbacks all the way up. Do not cut the corners.',
        ],
      },
      {
        id: 'carver',
        x: 9,
        y: 9,
        kind: 'trainer',
        name: 'Carver',
        dir: 'down',
        color: '#8a6a4a',
        hair: '#2c2018',
        trainer: {
          id: 'carver',
          name: 'Carver',
          title: 'Stone-cutter',
          team: [
            { species: 'Pebblit', level: 10 },
            { species: 'Gneissel', level: 11 },
          ],
          intro: [
            'Road is shut past the summit. Rockfall.',
            'Nothing personal. Nobody gets by without proving they can take a hit.',
          ],
          defeat: ['Huh. Rook still teaching that stance?', 'Go on up. Mind the loose shale.'],
          win: ['Come back when your feet are harder.'],
          reward: 480,
          after: ['The moor up there is older than the mill by a long way.'],
        },
      },
      {
        id: 'hedge',
        x: 14,
        y: 9,
        kind: 'trainer',
        name: 'Hedge',
        dir: 'left',
        color: '#6b6b4a',
        hair: '#3a3226',
        trainer: {
          id: 'hedge',
          name: 'Hedge',
          title: 'Bank-keeper',
          team: [
            { species: 'Gneissel', level: 11 },
            { species: 'Basaltine', level: 12 },
          ],
          intro: [
            'This is the switchback. Every stone on it has a name.',
            'You walk it with that look on your face, so you can walk it against me first.',
          ],
          defeat: [
            'All right. The names are yours now, whether you wanted them or not.',
            'Summit is up the zigzag. Do not cut the corners, the shale will take your ankle.',
          ],
          win: ['The road keeps its own. Come back with harder feet.'],
          reward: 520,
          after: ['Rain comes off the moor sideways. My stones have been wet for forty years and none the worse.'],
        },
      },
      {
        id: 'sarn',
        x: 14,
        y: 21,
        kind: 'trainer',
        name: 'Sarn',
        dir: 'up',
        color: '#8a5f8f',
        hair: '#2c2018',
        trainer: {
          id: 'sarn',
          name: 'Sarn',
          title: 'Switchback walker',
          team: [
            { species: 'Cobblet', level: 11 },
            { species: 'Flintlet', level: 12 },
          ],
          intro: [
            'Bottom of the road. Everybody comes down faster than they went up.',
            'I walk it twice a day. Let us see if you can keep my pace.',
          ],
          defeat: [
            'Twice a day, and you still caught me flat. Fine.',
            'The zigzag is longer going down. Everything is.',
          ],
          win: ['Told you. Down is faster.'],
          reward: 540,
          after: ['Moor changed this year. Rain tastes like the foundry, and the birds have gone quiet.'],
        },
      },
      {
        id: 'brannoc',
        x: 7,
        y: 4,
        kind: 'trainer',
        name: 'Brannoc',
        dir: 'right',
        color: '#6b4a3a',
        hair: '#3a2a1e',
        trainer: {
          id: 'brannoc',
          name: 'Brannoc',
          title: 'Haulier',
          team: [
            { species: 'Gneissel', level: 10 },
            { species: 'Quarrycub', level: 10 },
          ],
          intro: [
            'Cart broke on the switchback. Again.',
            'You are going up? Then you can pay the toll in the old way.',
          ],
          defeat: [
            'Toll paid. The cart can wait, I cannot.',
            'Carver is at the bend. He does not move for anybody.',
          ],
          win: ['Toll is due either way. Come back with a harder crew.'],
          reward: 560,
          after: ['Rain comes sideways up here. My stones have been wet since before the foundry.'],
        },
      },
      {
        id: 'tilda',
        x: 11,
        y: 6,
        kind: 'trainer',
        name: 'Tilda',
        dir: 'down',
        color: '#3f6b6b',
        hair: '#c9b48a',
        trainer: {
          id: 'tilda',
          name: 'Tilda',
          title: 'Switchback runner',
          team: [
            { species: 'Chirpet', level: 10 },
            { species: 'Battic', level: 11 },
          ],
          intro: [
            'You walk like someone with a sigil in their pocket. Show me the rest of it.',
            'I run the switchbacks for the wardens. Fast is all I have.',
          ],
          defeat: [
            'Fast enough for the wardens, then.',
            'Hedge up the road will want a turn. He collects names, not coins.',
          ],
          win: ['Still the fastest thing on this road.'],
          reward: 600,
          after: ['Moor birds have gone quiet. That is not weather.'],
        },
      },
      {
        id: 'corrigan',
        x: 17,
        y: 2,
        kind: 'trainer',
        name: 'Corrigan',
        dir: 'down',
        color: '#7a5a3a',
        hair: '#4a3a2a',
        trainer: {
          id: 'corrigan',
          name: 'Corrigan',
          title: 'Cartwright',
          rule: 'rally',
          team: [
            { species: 'Gneissel', level: 12 },
            { species: 'Basaltine', level: 13 },
          ],
          intro: ['Wheel came off at the bend. Again.', 'You are not the reason, but you are here.'],
          defeat: ['Good. The road is yours, the wheel is mine.'],
          win: ['Not today.'],
          reward: 720,
          after: ['Hedge names every stone. I fix the things the stones break.'],
        },
      },
      {
        id: 'nessa',
        x: 19,
        y: 7,
        kind: 'trainer',
        name: 'Nessa',
        dir: 'left',
        color: '#6b4a6b',
        hair: '#2a2018',
        trainer: {
          id: 'nessa',
          name: 'Nessa',
          title: 'Switchback scout',
          team: [
            { species: 'Mossip', level: 12 },
            { species: 'Sootling', level: 13 },
          ],
          intro: ['I walk ahead of the hauliers. Nothing gets up this road without me seeing it.', 'You I did not see.'],
          defeat: ['Fast, then. I will see you next time.'],
          win: ['Seen.'],
          reward: 740,
          after: ['Ashgate is shut. It has been shut since before the foundry went quiet.'],
        },
      },
      {
        id: 'holloway',
        x: 25,
        y: 4,
        kind: 'npc',
        name: 'Holloway',
        dir: 'left',
        color: '#4a5b6b',
        hair: '#cfc9bb',
        lines: [
          'Summit cairn. Folks used to leave things here for the Keepers.',
          'Three hollows in the top stone. Three, mind. Not two.',
        ],
      },
      {
        id: 'shale_cache',
        x: 26,
        y: 3,
        kind: 'item',
        itemId: 'bedrock_cask',
        count: 2,
        lines: ['Wedged under the summit stone, wrapped in oilcloth.'],
      },
    ],
  },
  slagmoor: {
    id: 'slagmoor',
    mood: { tint: '#a49a94', alpha: 0.18, weather: 'ash' },
    world: { x: 30, y: -42 },
    name: 'Slagmoor',
    kind: 'town',
    // 0.76.216: the stack tiles. Odda's count is checked by standing here.
    spots: [{ id: 'stack_tiles', x: 20, y: 8, lines: ['Stack tiles. Numbers, painted long ago.'] }],
    palette: moorPalette,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,HHHHH,,,,HHHHH,,,,HHHHH,HHHT',
      'T,HHHHH,,,,HHHHH,,,,HHHHH,HHHT',
      'T,HHDHH,,,,HHDHH,,,,HHDHH,HDHT',
      'T,,ss,,,,,,,ss,,,,,,,ss,,,,,,T',
      '.............................T',
      'T,========,,,,,,,,,,,,,,,,,,,T',
      'T,=cccccc=,,,,,cc,,,,,,,,,,,,T',
      'T,=,,,,,,,,,,,,,,,,,,,,,ff,,,T',
      'T,=cccccc=,,,,,,,,,,,,,,,,,,,T',
      'T,========,,,,,,,,,,,,,,,,,,,.',
      'T,,,,,,,,cvvvvvvvvvsc,,,,,,,,T',
      'T,,,,,,,,,,,,,,.,,,,,,,,,,,,,T',
      'T,,c,,ff,,,,,,,.,,,,,,,,,,c,,T',
      'T,,,c,,,,,,,,,,.,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,...,,,,,,,,,,,,T',
    ],
    warps: [
      { x: 4, y: 5, to: 'brann_house', tx: 6, ty: 6, label: "Brann's House" },
      { x: 13, y: 5, to: 'quarry_office', tx: 6, ty: 6, label: 'Quarry Office' },
      { x: 22, y: 5, to: 'tamsin_house', tx: 6, ty: 6, label: "Tamsin's House" },
      { x: 27, y: 5, to: 'drowned_shift', tx: 7, ty: 8, label: 'the drowned shift' },
    ],
    objects: [
      {
        id: 'brann_sign',
        x: 5,
        y: 6,
        kind: 'sign',
        lines: ['MENDER BRANN', 'Open all hours. Bring the Undermon, not the story.'],
      },
      {
        id: 'shop_seppa',
        x: 12,
        y: 6,
        kind: 'shop',
        name: 'Seppa',
        dir: 'down',
        color: '#c98b3f',
        hair: '#2f2418',
        lines: ['Slag keeps the orbs cheap and the salves dear. Take it up with the mountain.'],
      },
      {
        id: 'foreman_odda',
        x: 20,
        y: 6,
        kind: 'npc',
        name: 'Foreman Odda',
        dir: 'down',
        color: '#7a6b5a',
        hair: '#cfc9bb',
        lines: [
          'Yard is shut. Half the stacks came down in the spring and nobody has counted the rest.',
          'You want through to the Ashgate, you go round the scree. Mind the ledge, it drops a full course.',
        ],
      },

      {
        id: 'greta',
        x: 12,
        y: 15,
        kind: 'npc',
        name: 'Greta',
        dir: 'right',
        color: '#4f7fbf',
        hair: '#8a5a2b',
        lines: [
          'The old stone on the hill has three holes in it. Three!',
          'Da says they used to put things in them for luck. Da says a lot of things.',
        ],
      },
      {
        id: 'warden_holt',
        x: 24,
        y: 15,
        kind: 'npc',
        name: 'Warden Holt',
        dir: 'left',
        color: '#3f5a6b',
        hair: '#9a9486',
        lines: [
          'I wore the grey for nineteen years. Then Cassiel took the foundry and the grey stopped meaning anything.',
          'Serle still stands at the gate. He believes. I stopped believing and stayed useful instead.',
        ],
      },
      {
        id: 'moor_sign',
        x: 14,
        y: 17,
        kind: 'sign',
        lines: ['SLAGMOOR — pop. 91', 'Yard closed. Cairn west. Ashgate east, if Serle lets you.'],
      },
      {
        id: 'shift_plate',
        x: 26,
        y: 6,
        kind: 'sign',
        lines: [
          'THE DROWNED SHIFT — lower seam',
          'Pumps removed by order of the Ashguild. Three wheels feed the sump. Mind the step.',
        ],
      },
      {
        id: 'dredge',
        x: 16,
        y: 13,
        kind: 'trainer',
        name: 'Dredge',
        dir: 'down',
        color: '#4a5a3a',
        hair: '#2f2a24',
        trainer: {
          id: 'dredge',
          name: 'Dredge',
          title: 'Moor-dredger',
          team: [
            { species: 'Coalit', level: 11 },
            { species: 'Scoria', level: 12 },
          ],
          intro: ['The moor keeps what it takes.', 'I take it back, one bucket at a time.'],
          defeat: ['The moor keeps you, then.'],
          win: ['Two of mine. Mind the sludge.'],
          reward: 260,
          after: ['Nothing dredged today.'],
        },
      },
      {
        id: 'hetty',
        x: 22,
        y: 13,
        kind: 'trainer',
        name: 'Hetty',
        dir: 'down',
        color: '#5a4a3a',
        hair: '#6a4a2a',
        trainer: {
          id: 'hetty',
          name: 'Hetty',
          title: 'Sluice-watch',
          team: [
            { species: 'Gritling', level: 11 },
            { species: 'Marlbug', level: 12 },
          ],
          intro: ['The sluice is open. The sluice is watched.', 'Nobody walks the channel without paying the watch.'],
          defeat: ['The watch stays. The channel stays shut.'],
          win: ['Short fight. Wet boots.'],
          reward: 250,
          after: ['Come back when the water drops.'],
        },
      },
      {
        id: 'moor_cache',
        x: 27,
        y: 16,
        kind: 'item',
        itemId: 'bedrock_cask',
        count: 2,
        hidden: true,
        lines: ['Behind the last stack, wrapped in a quarryman\'s coat.'],
      },
    ],
  },
  // 0.76.226: the moor's side road. A narrow lane at both ends, one wide spot in the middle, one thing to look at,
  // and two people. Empty on purpose: the fog does the work, and the middle stays quiet.
  moor_side_road: {
    id: 'moor_side_road',
    // 0.76.227: stronger than the moor's 0.14 so the wash shows in the 1x shot, at the smoke test's cap of 0.2.
    mood: { tint: '#9aa8b8', alpha: 0.2 },
    world: { x: 90, y: -140 }, // east of Highfen, so the art meets the town and no zone overlaps it
    name: 'Moor Road',
    kind: 'route',
    quiet: true,
    palette: moorPalette,
    encounterRate: 0.1,
    // 0.76.227: the lane is two tiles with grass shoulders, and the wide spot is an oval with a bay, so the
    // middle does not read as one broad road.
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,g.........g,,,,,,,,,,,,,T',
      'Tgggggggggggg.f.............gggggggggggT',
      'T...........c..........................T',
      '............................c...........',
      'Tgggggggggggg.............f.gggggggggggT',
      'T,,,,,,,,,,,,,,...........,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,c...c,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    spots: [{ id: 'lean_stone', x: 20, y: 8 }],
    // 0.76.228: a low stone row along the bay's south edge, so the wide spot reads as a place, not an oval.
    decor: [
      { id: 'bay_row_w', x: 18, y: 13, kind: 'stone_row' },
      { id: 'bay_row_c', x: 20, y: 13, kind: 'stone_row' },
      { id: 'bay_row_e', x: 22, y: 13, kind: 'stone_row' },
    ],
    warps: [
      // Both ends come back to Highfen, so the way home is never a guess.
      { x: 0, y: 10, to: 'highfen', tx: 1, ty: 17, label: 'Highfen, the west gate' },
      { x: 39, y: 10, to: 'highfen', tx: 28, ty: 17, label: 'Highfen, the east gate' },
    ],
    encounters: [
      { species: 'Mothlet', min: 12, max: 14, weight: 10 },
      { species: 'Driftwing', min: 12, max: 14, weight: 8 },
      { species: 'Thistlevine', min: 12, max: 15, weight: 6 },
      { species: 'Ashling', min: 12, max: 14, weight: 4 },
    ],
    objects: [
      {
        id: 'moor_sign',
        x: 3,
        y: 8,
        kind: 'sign',
        lines: ['SIDE ROAD. Highfen both ways. No carts past the stone.', 'Someone has scratched under it: "the peat is warm."'],
      },
      {
        // The one thing to look at, halfway: a leaning stone with a name worn off.
        id: 'moor_stone',
        x: 20,
        y: 7,
        kind: 'sign',
        sprite: 'lean_stone',
        lines: [
          'A leaning stone, taller than it needs to be. The name is worn to two letters, and one is wrong.',
          'The base is warm. Nothing on this road should be warm.',
        ],
      },
      {
        id: 'tam',
        x: 17,
        y: 10,
        kind: 'npc',
        name: 'Tam',
        dir: 'down',
        color: '#6d7a62',
        hair: '#cfc9bb',
        lines: [
          'The peat here used to be cut and stacked.',
          'Now it comes up warm. Nobody cuts warm peat.',
          'Ask Siskin. She counts the carts at the far end.',
        ],
      },
      {
        id: 'siskin',
        x: 34,
        y: 9,
        kind: 'npc',
        name: 'Siskin',
        dir: 'left',
        color: '#8a5f3a',
        hair: '#2b1d16',
        lines: [
          'Nine carts came up this road last week.',
          'Eight went back down. I keep the tally.',
          'The peat is warm. I would not dig here.',
        ],
      },
    ],
  },
  // 0.76.229: the first zone of the far moor. East of the millrace, two screens of road, one keeper at the gate and
  // one walker who wants a fight. The fog is heavier here than anywhere else, and the road fades out at the gate.
  far_moor_gate: {
    id: 'far_moor_gate',
    mood: { tint: '#8f9aa8', alpha: 0.18 },
    world: { x: 60, y: 0 },
    name: 'Far Moor Gate',
    kind: 'route',
    // A gate road with one walker on it: the four-trainer quota is for long routes, not for this.
    quiet: true,
    // 0.76.229: the far moor's own ring: darker, and it starts a little closer in than the default.
    fog: { alpha: 0.5, clear: 0.6 },
    palette: moorPalette,
    encounterRate: 0.14,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,.g....f,,,,,,,,,T',
      'Tgggggggggggg.......ggggggg,gT',
      'T............................T',
      '.............................T',
      'Tgggggggggggg.......ggggggg,gT',
      'T,,,,,,,,,,,,..f....,,,,,,,,,T',
      'T,,,,,,,,,,,,.....g.,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    // 0.76.230: the gate is a post pair at the end of the road, and the tile in front of it is the chain's walk spot.
    // 0.76.231: the gate spans both lanes of the road, a post over the bar, and the spot sits one tile back from it.
    spots: [{ id: 'far_gate', x: 26, y: 10 }],
    decor: [
      { id: 'far_gate_post', x: 28, y: 9, kind: 'gate_post' },
      { id: 'far_gate_bar', x: 28, y: 10, kind: 'gate_bar' },
    ],
    warps: [
      // The way back is the same gap in the wall, and the sign at the gate names it.
      { x: 0, y: 10, to: 'millrace_path', tx: 28, ty: 7, label: 'the millrace path' },
      // 0.76.231: the ridge road runs east past the gate, along the wall's south end.
      { x: 28, y: 12, to: 'far_moor_ridge', tx: 1, ty: 10, label: 'the ridge road' },
    ],
    encounters: [
      { species: 'Thistlewick', min: 7, max: 9, weight: 10 },
      { species: 'Boughbeast', min: 7, max: 9, weight: 8 },
      { species: 'Coilit', min: 7, max: 8, weight: 6 },
      { species: 'Ashling', min: 8, max: 9, weight: 4 },
    ],
    objects: [
      {
        id: 'far_moor_sign',
        x: 2,
        y: 8,
        kind: 'sign',
        lines: ['FAR MOOR GATE', 'Back: the millrace. Past the gate: no road, and no lamps.'],
      },
      {
        id: 'moor_keeper',
        x: 16,
        y: 8,
        kind: 'npc',
        name: 'Moor Keeper',
        dir: 'down',
        color: '#5c6a63',
        hair: '#cfc9bb',
        lines: [
          'Past this gate the moor is not safe after dark.',
          'Something walks the far side. It does not keep to the road.',
          'Go on if you must. Be back before the light goes.',
        ],
      },
      {
        id: 'far_moor_walker',
        x: 24,
        y: 9,
        kind: 'trainer',
        name: 'Hesk',
        dir: 'down',
        color: '#7a5f4a',
        hair: '#2b2118',
        trainer: {
          id: 'far_moor_walker',
          name: 'Hesk',
          title: 'Far-moor walker',
          team: [
            { species: 'Thistlewick', level: 8 },
            { species: 'Coilit', level: 8 },
            { species: 'Boughbeast', level: 9 },
          ],
          intro: [
            'You came out this far? Then you have a team worth testing.',
            'Three of mine. The moor does not go easy, so neither do I.',
          ],
          defeat: ['Good. The far side will not surprise you.', 'Take this, and keep your lamp lit.'],
          win: ['Go back while the light holds.'],
          reward: 420,
          after: ['The gate stays open. The moor does not care either way.'],
        },
      },
    ],
  },  far_moor_ridge: {
    id: 'far_moor_ridge',
    mood: { tint: '#8a95a2', alpha: 0.2 },
    world: { x: 90, y: 0 },
    name: 'Ridge Road',
    kind: 'route',
    // One salter and one watcher: this road owes no trainer quota.
    quiet: true,
    // 0.76.231: the ridge sits higher, so its ring comes in closer and heavier than the gate's.
    fog: { alpha: 0.58, clear: 0.54 },
    palette: moorPalette,
    encounterRate: 0.16,
    // 0.76.231: the ridge's own pool, and every creature Ivy carries comes from it.
    encounters: [
      { species: 'Thistlewick', min: 8, max: 10, weight: 18 },
      { species: 'Breezlet', min: 8, max: 10, weight: 16 },
      { species: 'Charhide', min: 9, max: 11, weight: 10 },
    ],
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,ggg,,,,,,,,,ggg,,,,,,,,T',
      'T,,,,ggggg,,,,,,,ggggg,,,,,,,T',
      'T,,,,,ggg,,,,,,,,,ggg,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      '.............................T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      // The way back is the same road, one screen west, and the sign at the gate names it.
      { x: 0, y: 10, to: 'far_moor_gate', tx: 27, ty: 12, label: 'the gate road' },
    ],
    objects: [
      {
        id: 'ridge_sign',
        x: 2,
        y: 8,
        kind: 'sign',
        lines: ['FAR MOOR RIDGE', 'The gate road runs west. Mind the drop on the north side.'],
      },
      {
        id: 'ridge_salter',
        x: 10,
        y: 8,
        kind: 'npc',
        name: 'Ridge Salter',
        dir: 'down',
        color: '#6f6a58',
        hair: '#a8a094',
        lines: [
          'Salt blows up here and settles on everything.',
          'It gets into the hides. That is why I want one that walked the far side.',
        ],
      },
      {
        id: 'ridge_sheller',
        x: 12,
        y: 13,
        kind: 'npc',
        name: 'Ridge Sheller',
        dir: 'down',
        color: '#5c5343',
        hair: '#8f8677',
        lines: ['Nothing comes up the road past Brack but bad news.', 'Clear it and I will believe the salt.'],
      },
      {
        id: 'ridge_watcher',
        x: 20,
        y: 9,
        kind: 'trainer',
        name: 'Ivy',
        dir: 'down',
        color: '#4f5a63',
        hair: '#3a2c22',
        trainer: {
          id: 'ridge_watcher',
          name: 'Ivy',
          title: 'Ridge watcher',
          team: [
            { species: 'Breezlet', level: 10 },
            { species: 'Thistlewick', level: 10 },
            { species: 'Charhide', level: 10 },
          ],
          intro: ['You walked up from the gate. Then you can walk back down the hard way.'],
          defeat: ['Right. Now listen, because I only say this once.'],
          win: ['Down the road, before the salt gets in your eyes.'],
          reward: 460,
          after: ['The ridge keeps its own hours. So do I.'],
        },
      },
      {
        id: 'ridge_sentry',
        x: 16,
        y: 16,
        kind: 'trainer',
        name: 'Brack',
        dir: 'up',
        color: '#5b4f42',
        hair: '#2e2419',
        trainer: {
          id: 'ridge_sentry',
          name: 'Brack',
          title: 'Ridge sentry',
          team: [
            { species: 'Charhide', level: 10 },
            { species: 'Thistlewick', level: 10 },
          ],
          intro: ['The ridge road is mine until the salter says otherwise.'],
          defeat: ['Go on, then. The shelf is north of here.'],
          win: ['Back down the road with you.'],
          reward: 380,
          after: ['The road is quiet again. Suits me.'],
        },
      },
      {
        id: 'ridge_warden',
        x: 18,
        y: 13,
        kind: 'trainer',
        name: 'Cass',
        dir: 'down',
        color: '#4a5560',
        hair: '#6b5a44',
        trainer: {
          id: 'ridge_warden',
          name: 'Cass',
          title: 'Road keeper',
          team: [
            { species: 'Charhide', level: 10 },
            { species: 'Breezlet', level: 10 },
          ],
          intro: ['The road is shut, and I am the lock.'],
          defeat: ['Then it is open. Walk it careful.'],
          win: ['Back down while the salt is behind you.'],
          reward: 400,
          after: ['A quiet road is a warden with nothing to do.'],
        },
      },
    ],
  },

  cairn_hollow: {
    id: 'cairn_hollow',
    mood: { tint: '#bcc9dd', alpha: 0.12 },
    world: { x: 0, y: -47 },
    name: 'Cairn Hollow',
    kind: 'route',
    palette: moorPalette,
    encounterRate: 0.12,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,c,,,,,,,,,,,,T',
      'T,,,,,,,,,,,.........,,,,,,,,T',
      'T,,,,,,,,,,f.........,f,,,,,,T',
      'T,,,,,,,,,f,c.......c,,f,,,,,T',
      'T,,,,,,,,,,,.........,,,,,,,,T',
      'T,,,c,c,,,,====sss====,,,,,,,T',
      'T,ggggggggggg,,,,.,,,,,,,,,,,T',
      'T,ggggggggggg,,,,.,,gggggggg,T',
      'T,ggggggggggg,,,,.,,gggggggg,T',
      'T,ggggggggggg,,,,.,,gggggggg,T',
      'T,ggggggggggg,,,,.,,gggggggg,T',
      'T,,,,,,,......................',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,c,,,,,,,,,,,,,,,,,,c,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [],
    roamers: [{ species: 'Mothlet', min: 10, max: 12, x: 8, y: 9, radius: 3 }],
    encounters: [
      { species: 'Mothlet', min: 9, max: 12, weight: 16 },
      { species: 'Driftwing', min: 9, max: 12, weight: 14 },
      { species: 'Ashling', min: 10, max: 13, weight: 12 },
      { species: 'Thistlevine', min: 11, max: 13, weight: 10 },
      { species: 'Kitewing', min: 10, max: 13, weight: 8 },
      { species: 'Sootclaw', min: 11, max: 14, weight: 6 },
      // The hollow is cold stone and long shadows.
      { species: 'Snowlet', min: 9, max: 11, weight: 5 },
      { species: 'Icikle', min: 9, max: 11, weight: 4 },
      { species: 'Flurrit', min: 10, max: 12, weight: 4 },
      { species: 'Chillbug', min: 10, max: 12, weight: 3 },
      { species: 'Frostcub', min: 11, max: 12, weight: 3 },
      { species: 'Shadeling', min: 9, max: 11, weight: 4 },
      { species: 'Hollowling', min: 10, max: 12, weight: 4 },
      { species: 'Veilpup', min: 10, max: 12, weight: 3 },
      { species: 'Dimmoth', min: 11, max: 12, weight: 2 },
      { species: 'Swifttail', min: 10, max: 12, weight: 3 },
      { species: 'Cloudpup', min: 10, max: 12, weight: 3 },
    ],
    objects: [
      {
        id: 'the_cairn',
        x: 16,
        y: 3,
        kind: 'script',
        script: 'cairn',
        sprite: 'stone',
        name: 'The Cairn',
        dir: 'down',
        color: '#6b6a66',
        hair: '#cfc9bb',
      },
      {
        id: 'pilgrim_mab',
        x: 21,
        y: 4,
        kind: 'npc',
        name: 'Pilgrim Mab',
        dir: 'left',
        color: '#8a7a5f',
        hair: '#e8e2d2',
        lines: [
          'I walked up here to leave something for the Keepers. Everyone leaves something.',
          'Sunder for the seal. Hush for the quiet after it. Wander for the road you take when the seal breaks anyway.',
          'If you ever have all three in your hands, put them in the hollows. The stone still knows what to do.',
        ],
      },
      {
        id: 'keeper_sunder',
        x: 13,
        y: 2,
        kind: 'script',
        script: 'keeper',
        name: 'Sunder',
        species: 'Sunder',
        level: 14,
        lines: [
          'Something is folded into the west hollow of the stone, and it is not an Undermon shape at all.',
          'It unfolds. Slate plates, a jaw like a door, and the whole plateau goes quiet.',
          'Sunder does not roar. It sets itself down, and waits to see what you do.',
        ],
      },
      {
        id: 'pilgrim_ost',
        x: 20,
        y: 12,
        kind: 'trainer',
        name: 'Pilgrim Ost',
        dir: 'up',
        color: '#5a5a6b',
        hair: '#b9b3a2',
        trainer: {
          id: 'pilgrim_ost',
          name: 'Ost',
          title: 'Pilgrim',
          team: [
            { species: 'Pebblit', level: 12 },
            { species: 'Gneissel', level: 13 },
          ],
          intro: [
            'The Cairn does not take offerings any more. It takes proofs.',
            'Stand where the stone can see you and show it what you are.',
          ],
          defeat: [
            'The stone saw. Whether it was impressed is not mine to say.',
            'Mab keeps the hollow. She has been here longer than the steps.',
          ],
          win: ['Not yet. The stone is patient.'],
          reward: 640,
          after: ['Three hollows in the top stone. Three keepers. The stories are clear, even if the wardens are not.'],
        },
      },
      {
        id: 'pilgrim_vey',
        x: 24,
        y: 12,
        kind: 'trainer',
        name: 'Pilgrim Vey',
        dir: 'up',
        color: '#4a4a5a',
        hair: '#d8cba8',
        trainer: {
          id: 'pilgrim_vey',
          name: 'Vey',
          title: 'Pilgrim',
          team: [
            { species: 'Sablet', level: 12 },
            { species: 'Grimlet', level: 13 },
          ],
          intro: [
            'You came up the moor with the rain on you. That is a kind of proof.',
            'One more before the Cairn, then.',
          ],
          defeat: [
            'Enough. The hollow is yours to ask.',
            'Do not take anything from the stone. It does not give, it only remembers.',
          ],
          win: ['Go back down. The stone will still be here.'],
          reward: 660,
          after: ['Sunder stands in the north hollow. It has been waiting for a while now.'],
        },
      },
      {
        id: 'pilgrim_ash',
        x: 12,
        y: 15,
        kind: 'trainer',
        name: 'Pilgrim Ash',
        dir: 'up',
        color: '#5a5a5a',
        hair: '#cfc9bb',
        trainer: {
          id: 'pilgrim_ash',
          name: 'Ash',
          title: 'Pilgrim',
          team: [
            { species: 'Pebblit', level: 14 },
            { species: 'Gneissel', level: 15 },
          ],
          intro: ['The stone is patient. I am not.', 'One proof, then the hollow is yours.'],
          defeat: ['Enough. Sit with the stone a while.'],
          win: ['The stone is still waiting.'],
          reward: 780,
          after: ['Three hollows. Three keepers. Do not make me say it twice.'],
        },
      },
      {
        id: 'pilgrim_morn',
        x: 17,
        y: 15,
        kind: 'trainer',
        name: 'Pilgrim Morn',
        dir: 'up',
        color: '#4a4a5a',
        hair: '#b9b3a2',
        trainer: {
          id: 'pilgrim_morn',
          name: 'Morn',
          title: 'Pilgrim',
          team: [
            { species: 'Sablet', level: 14 },
            { species: 'Nocturne', level: 15 },
          ],
          intro: ['You smell of the road and the wild. That is the whole pilgrimage, really.', 'Show me the road did not soften you.'],
          defeat: ['It did not. Good.'],
          win: ['Softer than you look.'],
          reward: 800,
          after: ['Mab was here before the steps. She will be here after us.'],
        },
      },
      {
        id: 'cairn_sign',
        x: 27,
        y: 11,
        kind: 'sign',
        lines: ['CAIRN HOLLOW', 'The first Seal was cut here. Please do not cut another.'],
      },
      {
        id: 'cairn_cache',
        x: 25,
        y: 14,
        kind: 'item',
        itemId: 'gale_net',
        count: 1,
        lines: ['A net still folded, left at the foot of the path.'],
      },
    ],
  },
  foundry_yard: {
    id: 'foundry_yard',
    mood: { tint: '#e08a52', alpha: 0.16, weather: 'ash' },
    world: { x: 60, y: -60 },
    name: 'The Foundry Yard',
    kind: 'route',
    palette: foundryPalette,
    encounterRate: 0.16,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,HHHHHHHHHHHH,,,,,,,,,,,,T',
      'T,,,,HHHHHHHHHHHH,,,,,,,,c,,,T',
      'T,,,,HHHHHHHHDHHH,,,=========T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,========,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,gggggg,,,c,,,,,,gggggg,,,T',
      'T,,,gggggg,,,,,,,,,,gggggg,,,T',
      'T,,,gggggg,,,,,,,,,,gggggg,,cT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTT,TTTTTTTTTTTTTTT',
    ],
    warps: [
      {
        x: 14,
        y: 0,
        to: 'bellwether',
        tx: 14,
        ty: 18,
        requires: {
          flag: 'endingChapterOne',
          lines: [
            'The north gate is shut with a guild chain. Beyond it the road keeps going, pale and straight.',
            'A notice is nailed to the gate: BY ORDER OF THE PROVOST, NO ROAD NORTH UNTIL THE LEDGER IS CLOSED.',
          ],
        },
      },
      { x: 13, y: 4, to: 'counting_room', tx: 6, ty: 7, label: 'the counting room' },
      // The way back out through the gate. Without this the yard is a trap:
      // every other edge tile is a tree.
      { x: 14, y: 15, to: 'ashgate', tx: 26, ty: 8, label: 'the gate' },
    ],
    encounters: [
      { species: 'Slagmaw', min: 14, max: 17, weight: 16 },
      { species: 'Charhide', min: 14, max: 17, weight: 14 },
      { species: 'Cindertail', min: 15, max: 17, weight: 10 },
      { species: 'Ashwarden', min: 15, max: 18, weight: 8 },
      { species: 'Loamling', min: 14, max: 16, weight: 8 },
      { species: 'Cinderpup', min: 15, max: 17, weight: 4 },
      // The Ember starter's own line lives in the heat too: a save that did not
      // pick it still has to be able to finish the guide.
      { species: 'Emberling', min: 14, max: 16, weight: 3 },
      // Furnace heat and slag heaps: the rarest things in the valley live in
      // the yard, and they are all at the top of their lines' levels.
      { species: 'Wickling', min: 14, max: 16, weight: 5 },
      { species: 'Kindlet', min: 14, max: 16, weight: 3 },
      { species: 'Charco', min: 15, max: 17, weight: 3 },
      { species: 'Hearthbug', min: 15, max: 17, weight: 2 },
      { species: 'Obsidrake', min: 16, max: 17, weight: 2 },
      { species: 'Monolith', min: 16, max: 17, weight: 2 },
      { species: 'Capacitoad', min: 14, max: 16, weight: 2 },
      { species: 'Dynamo', min: 15, max: 17, weight: 2 },
      { species: 'Thundershrike', min: 16, max: 17, weight: 2 },
      { species: 'Voltmane', min: 16, max: 17, weight: 2 },
      { species: 'Arcwyrm', min: 16, max: 17, weight: 2 },
      { species: 'Glacierine', min: 16, max: 17, weight: 2 },
      { species: 'Rimecolossus', min: 16, max: 17, weight: 2 },
      { species: 'Umbrawraith', min: 16, max: 17, weight: 2 },
      { species: 'Nightwarden', min: 16, max: 17, weight: 2 },
    ],
    objects: [
      {
        id: 'coyle',
        x: 14,
        y: 9,
        kind: 'trainer',
        name: 'Coyle',
        dir: 'down',
        color: '#5b3a2e',
        hair: '#8a8378',
        trainer: {
          id: 'coyle',
          rule: 'sealed-bag',
          name: 'Coyle',
          title: 'Foundry-warden',
          team: [
            { species: 'Slagmaw', level: 15 },
            { species: 'Charhide', level: 16 },
            { species: 'Ashwarden', level: 17 },
          ],
          intro: [
            'You came through the gate with the Wildsign on you. Nobody has done that in nine years.',
            'Cassiel will want to know. Before he does, I want to know what it can take.',
          ],
          defeat: [
            'Ha. It takes a beating and keeps standing. That is the whole test.',
            'Take the Foundry Sigil. Two of eight. The other six are not going to come this easy.',
            'Cassiel keeps the counting-room upstairs. He is not a warden, he is a landlord, and landlords do not fight fair.',
          ],
          win: ['Come back when the thing in your ribs is not still growing.'],
          reward: 900,
          sigil: {
            flag: 'sigilFoundry',
            name: 'Foundry Sigil',
            lines: [
              'Coyle presses a warm iron token into your palm. It is still hot.',
              'You received the Foundry Sigil.',
            ],
          },
          after: [
            'The counting room is up past the furnace. Cassiel does not come down for anyone, so you will have to go up.',
          ],
        },
      },
      {
        id: 'forge_mender',
        x: 23,
        y: 12,
        kind: 'mender',
        name: 'Mender Ash',
        dir: 'left',
        color: '#6b4a35',
        hair: '#d9cbb4',
        lines: [
          'Sit. The yard eats boots and it will eat your Undermon too if you let it.',
          "There. Not a scratch. Rook's work is neat and his salves are better than anything Cassiel sells.",
        ],
      },
      {
        id: 'grit',
        x: 8,
        y: 11,
        kind: 'trainer',
        name: 'Grit',
        dir: 'right',
        color: '#7a4a2a',
        hair: '#2a1f18',
        trainer: {
          id: 'grit',
          name: 'Grit',
          title: 'Furnace-hand',
          team: [
            { species: 'Emberling', level: 13 },
            { species: 'Charco', level: 14 },
          ],
          intro: [
            'Watch the sparks. They bite.',
            'Coyle says anybody past the gate gets tested. I am the test before the test.',
          ],
          defeat: [
            'Hot enough. Coyle is at the furnace; he will want the whole measure of you.',
            'Mind the stairs. They are hotter than they look.',
          ],
          win: ['Back to the yard with you. The furnace does not care who you are.'],
          reward: 720,
          after: ['The counting room is up the stairs. Cassiel has not come down since the ledger started disagreeing with him.'],
        },
      },
      {
        id: 'anvil',
        x: 19,
        y: 14,
        kind: 'trainer',
        name: 'Anvil',
        dir: 'left',
        color: '#5a5a4a',
        hair: '#1f1b16',
        trainer: {
          id: 'anvil',
          name: 'Anvil',
          title: 'Forge-prentice',
          team: [
            { species: 'Capacitoad', level: 13 },
            { species: 'Monolith', level: 14 },
          ],
          intro: [
            'I hold the yard while Coyle holds the furnace.',
            'You want the stairs? You get through the yard first.',
          ],
          defeat: [
            'Yard is yours. The stairs are the easy part, and they are not easy.',
            'Tell Coyle I said so.',
          ],
          win: ['The yard holds. Tell Coyle I said so.'],
          reward: 700,
          after: ['The ledger in the counting room has eight thousand and six entries. Cassiel knows the last one by heart.'],
        },
      },
      {
        id: 'cinder',
        x: 4,
        y: 7,
        kind: 'trainer',
        name: 'Cinder',
        dir: 'right',
        color: '#8a4a2a',
        hair: '#2a1f18',
        trainer: {
          id: 'cinder',
          name: 'Cinder',
          title: 'Slag-clearer',
          rule: 'grudge',
          team: [
            { species: 'Emberling', level: 15 },
            { species: 'Charhide', level: 15 },
            { species: 'Wickling', level: 15 },
          ],
          intro: ['Mind the slag. It is hotter than it looks and it does not care who you are.', 'Neither do I, particularly.'],
          defeat: ['Hot enough. Go on up.'],
          win: ['The slag wins again.'],
          reward: 900,
          after: ['Coyle has not left the furnace since the ledger started disagreeing.'],
        },
      },
      {
        id: 'bolt',
        x: 26,
        y: 6,
        kind: 'trainer',
        name: 'Bolt',
        dir: 'left',
        color: '#8a7a2a',
        hair: '#3a3028',
        trainer: {
          id: 'bolt',
          name: 'Bolt',
          title: 'Wire-runner',
          team: [
            { species: 'Capacitoad', level: 14 },
            { species: 'Voltmane', level: 15 },
            { species: 'Thundershrike', level: 15 },
          ],
          intro: ['These wires used to light the yard. Now they just hum.', 'You can hum too, or you can fight.'],
          defeat: ['Loud enough. The stairs are that way.'],
          win: ['The wires hum louder.'],
          reward: 920,
          after: ['Cassiel counts devices. He has never counted a person.'],
        },
      },
      {
        id: 'prentice',
        x: 21,
        y: 6,
        kind: 'npc',
        name: 'Foundry prentice',
        dir: 'down',
        color: '#4a4a55',
        hair: '#3a3028',
        lines: [
          'I sweep the yard. Twelve hours, then I sweep the yard again.',
          'The machines used to make the devices everyone carries. Then Cassiel counted them, and now nobody makes anything at all.',
          'You have the Wildsign. That means the Keepers are gone, which means the machines have nothing left to guard.',
        ],
      },
      {
        id: 'yard_sign',
        x: 16,
        y: 13,
        kind: 'sign',
        lines: [
          'FOUNDRY YARD. No carts past the marker. No exceptions, no arguments, no Ashguild business.',
          'Someone has scratched underneath: "the gate only opens for the animal".',
        ],
      },
      {
        id: 'yard_cache',
        x: 5,
        y: 12,
        kind: 'item',
        itemId: 'cinder_capsule',
        count: 2,
        hidden: true,
      },
      {
        id: 'yard_salve',
        x: 26,
        y: 9,
        kind: 'item',
        itemId: 'salve',
        count: 1,
        hidden: true,
      },
    ],
  },
  ashgate: {
    id: 'ashgate',
    mood: { tint: '#d29a72', alpha: 0.15, weather: 'ash' },
    world: { x: 60, y: -38 },
    name: 'The Ashgate',
    kind: 'route',
    palette: moorPalette,
    encounterRate: 0.14,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,ff,,,,,,,,,,,,T',
      'T,,gggggggggg,,,ggggggggg,,,,T',
      'T,,gggggggggg,,,gggggggggc,,,T',
      'T,cgggggggggg,c,ggggggggg,,=,T',
      'T,,gggggggggg,,,ggggggggg,,=,T',
      '...........................=.T',
      'T,,gggggggggg,,,ggggggggg,,=,T',
      'T,cgggggggggg,c,ggggggggg,,=,T',
      'T,,gggggggggg,,,ggggggggg,,,,T',
      'T,,gggggggggg,,,gggggggggc,,,T',
      'T,,,,,,,,,,,,c,,,,,,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      {
        x: 27,
        y: 8,
        to: 'foundry_yard',
        tx: 14,
        ty: 14,
        label: 'the gate',
        requires: {
          flag: 'wildsignMade',
          lines: [
            'The bar is iron, the lock is Ashguild, and neither of them cares who you are.',
            'Somewhere behind your ribs the Wildsign shifts, and the bar lifts out of its cradle on its own.',
            'The Warden at the gate has stopped talking. He is looking at your hands.',
          ],
        },
      },
    ],
    roamers: [{ species: 'Ashwarden', min: 13, max: 15, x: 18, y: 5, radius: 3 }],
    encounters: [
      { species: 'Warblewing', min: 11, max: 14, weight: 16 },
      { species: 'Swoopclaw', min: 11, max: 14, weight: 12 },
      { species: 'Slagmaw', min: 12, max: 15, weight: 12 },
      { species: 'Thistlevine', min: 12, max: 14, weight: 10 },
      { species: 'Loamling', min: 12, max: 14, weight: 10 },
      { species: 'Ashwarden', min: 13, max: 15, weight: 6 },
      { species: 'Charhide', min: 13, max: 15, weight: 5 },
          // 0.76.258: the Tide partner the Ashgate road was missing. Crabble is Tide/Stone, so it lands x4 on the Ember/Stone
          // Foundry pair. A small weight: the road keeps its own character and the creature is a choice, not a handout.
          { species: 'Crabble', min: 12, max: 14, weight: 8 },
          // 0.76.259: the Gale answer. Bellwether's warden is Gale at the party's level, and Volt lands x2 on Gale, while
          // the story party's Verdant and Gale moves land x0.5. Zaplet is Volt at the same road level as the Crabble.
          { species: 'Zaplet', min: 12, max: 14, weight: 8 },
      // The frontier side of the bar: wind off the high country, and things
      // that only come out past the last lit window.
      { species: 'Staticub', min: 11, max: 13, weight: 4 },
      { species: 'Pylonlet', min: 12, max: 14, weight: 3 },
      { species: 'Joulet', min: 12, max: 14, weight: 2 },
      { species: 'Rimecliff', min: 12, max: 14, weight: 3 },
      { species: 'Glacierine', min: 12, max: 14, weight: 3 },
      { species: 'Snowveil', min: 12, max: 14, weight: 2 },
      { species: 'Permafrost', min: 13, max: 14, weight: 2 },
      { species: 'Sablet', min: 12, max: 14, weight: 3 },
      { species: 'Grimlet', min: 13, max: 14, weight: 2 },
      { species: 'Nocturne', min: 13, max: 14, weight: 2 },
      { species: 'Aetherplume', min: 13, max: 14, weight: 2 },
    ],
    objects: [
      {
        id: 'serle',
        x: 20,
        y: 7,
        kind: 'trainer',
        name: 'Serle',
        dir: 'down',
        color: '#3f5a6b',
        hair: '#b9b3a2',
        trainer: {
          id: 'serle',
          rule: 'stance',
          name: 'Serle',
          title: 'Gate-warden',
          team: [
            { species: 'Warblewing', level: 13 },
            { species: 'Swoopclaw', level: 14 },
          ],
          intro: [
            'The bridge is shut. Orders are orders and the orders are Cassiel\'s.',
            'But nobody said I could not test who is asking. Come on then.',
          ],
          defeat: [
            'Huh. Rook taught you the stance and not the fear.',
            'Bridge stays shut. That is not mine to open. Go up to the Cairn and learn what the sigils were for.',
          ],
          win: ['Go home. The gate will still be here tomorrow.'],
          reward: 700,
          after: ['Cassiel holds the foundry. Anything past this fence is his, and he has started counting devices.'],
        },
      },
      {
        id: 'merrit',
        x: 12,
        y: 8,
        kind: 'trainer',
        name: 'Merrit',
        dir: 'down',
        color: '#a05a3a',
        hair: '#1f1b16',
        trainer: {
          id: 'merrit',
          name: 'Merrit',
          title: 'Gate-runner',
          team: [
            { species: 'Charhide', level: 13 },
            { species: 'Swoopclaw', level: 13 },
          ],
          intro: [
            'You are the one who has been collecting the wardens\' sigils.',
            'Serle holds the gate. I hold the road up to it. Nobody gets past me quietly.',
          ],
          defeat: [
            'Quietly, then. Go on up. Serle is in a mood.',
            'Do not tell him I let you past without a stamp.',
          ],
          win: ['Back to the grass with you. The gate is not a shortcut.'],
          reward: 650,
          after: ['The gate opens for a sigil and a fight. Cassiel prefers the sigil.'],
        },
      },
      {
        id: 'fen',
        x: 16,
        y: 13,
        kind: 'trainer',
        name: 'Fen',
        dir: 'up',
        color: '#3f5a4a',
        hair: '#2a2a1e',
        trainer: {
          id: 'fen',
          name: 'Fen',
          title: 'Fence-runner',
          team: [
            { species: 'Sablet', level: 13 },
            { species: 'Grimlet', level: 13 },
          ],
          intro: [
            'Gate is shut, but the fence has gaps and I know all of them.',
            'Nothing gets past the gate without a stamp. Nothing.',
          ],
          defeat: ['Go on, then. Serle is at the top and he is in a mood.'],
          win: ['Back down the road. The gate is not a shortcut.'],
          reward: 620,
          after: ['Ash falls all the way from the foundry. It gets in the food and nobody says so.'],
        },
      },
      {
        id: 'corvin',
        x: 26,
        y: 13,
        kind: 'trainer',
        name: 'Corvin',
        dir: 'up',
        color: '#4a3a5a',
        hair: '#c9c1b0',
        trainer: {
          id: 'corvin',
          name: 'Corvin',
          title: 'Gate-watch',
          team: [
            { species: 'Nocturne', level: 13 },
            { species: 'Aetherplume', level: 14 },
          ],
          intro: [
            'You are the one who walks with the Wildsign. I can hear it, a little.',
            'One fight, then. For the gate.',
          ],
          defeat: [
            'The gate is Cassiel\'s. But the road is yours now, whatever he writes.',
            'Mind the Wander in the grass. It does not know what a gate is.',
          ],
          win: ['The watch holds. Come back when the thing in your coat is quieter.'],
          reward: 680,
          after: ['Serle has been standing that gate for nine years. He does not sleep, he waits.'],
        },
      },
      {
        id: 'hesk',
        x: 6,
        y: 2,
        kind: 'trainer',
        name: 'Hesk',
        dir: 'down',
        color: '#5a4a3a',
        hair: '#c9b48a',
        trainer: {
          id: 'hesk',
          name: 'Hesk',
          title: 'Fence-walker',
          team: [
            { species: 'Sablet', level: 14 },
            { species: 'Grimlet', level: 15 },
          ],
          intro: ['Fence goes all the way round. I walk it twice a day.', 'You are the first thing on it worth stopping for.'],
          defeat: ['Worth it. Go on.'],
          win: ['Back down the road.'],
          reward: 800,
          after: ['Serle stands the gate. I walk the fence. Somebody has to.'],
        },
      },
      {
        id: 'marla',
        x: 25,
        y: 2,
        kind: 'trainer',
        name: 'Marla',
        dir: 'down',
        color: '#4a3a3a',
        hair: '#2a2018',
        trainer: {
          id: 'marla',
          name: 'Marla',
          title: 'Gate-watch',
          rule: 'sealed-bag',
          team: [
            { species: 'Nocturne', level: 14 },
            { species: 'Aetherplume', level: 15 },
          ],
          intro: ['The Ashgate does not open for weather or for want.', 'It might open for a fight. It has before.'],
          defeat: ['It opened. Do not tell Serle.'],
          win: ['Shut. As it should be.'],
          reward: 820,
          after: ['The Wander in the grass does not know what a gate is. I envy it.'],
        },
      },
      {
        id: 'keeper_wander',
        x: 23,
        y: 11,
        kind: 'script',
        script: 'keeper',
        name: 'Wander',
        species: 'Wander',
        level: 16,
        lines: [
          'Every road out of the Ashgate has something walking it, and this one is walking the grass.',
          'Wander has been going back and forth along the fence since before the gate was barred.',
          'It stops when it sees you, which is apparently the first time it has stopped in years.',
        ],
      },
      {
        id: 'gate_warden',
        x: 25,
        y: 10,
        kind: 'npc',
        name: 'Warden at the gate',
        dir: 'left',
        color: '#3f5a6b',
        hair: '#6b6154',
        lines: [
          'Barred from this side. Barred from the other side too, if you were wondering.',
          'Ashguild foundry is past that fence. Cassiel has been buying every device in the valley for a year.',
        ],
      },
      {
        id: 'gate_sign',
        x: 2,
        y: 9,
        kind: 'sign',
        lines: ['ASHGATE', 'East: Ashguild Foundry — CLOSED BY ORDER', 'West: Slagmoor'],
      },
    ],
  },
  brann_house: {
    id: 'brann_house',
    mood: { tint: '#ffb75e', alpha: 0.12 },
    name: "Brann's House",
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHH',
      'H,,,,,,,,,,H',
      'H,bb,,,kk,,H',
      'H,,,,,,,,,,H',
      'H,,,,,,,,,,H',
      'H,,kk,,,,,,H',
      'H,,,,,,,,,,H',
      'H.....D....H',
      'HHHHHHHHHHHH',
    ],
    warps: [{ x: 6, y: 7, to: 'slagmoor', tx: 4, ty: 5, label: 'Outside' }],
    objects: [
      {
        id: 'brann',
        x: 5,
        y: 2,
        kind: 'mender',
        name: 'Mender Brann',
        dir: 'down',
        color: '#d8cfc0',
        hair: '#6b5a44',
        lines: [
          'Sit. You look like a quarry face.',
          'Second healing in the region, and the only one with a roof over it.',
        ],
      },
      {
        id: 'brann_bench',
        x: 8,
        y: 4,
        kind: 'sign',
        lines: [
          'A bench of poultices in various stages of being made.',
          'Every jar is labelled in the same hand, and the hand is shaking.',
        ],
      },
    ],
    // 0.76.191: the chair turned into the north-east corner, facing the join of two walls.
    // One of each odd prop exists, and only this one.
    decor: [{ id: 'odd_chair_corner', x: 10, y: 1, kind: 'odd_chair' }],
  },
  tamsin_house: {
    id: 'tamsin_house',
    mood: { tint: '#ffc98a', alpha: 0.1 },
    name: "Tamsin's House",
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHH',
      'H,,,,,,,,,,H',
      'H,kk,,,bb,,H',
      'H,,,,,,,,,,H',
      'H,,,,,,,,,,H',
      'H,,bb,,,,,,H',
      'H,,,,,,,,,,H',
      'H.....D....H',
      'HHHHHHHHHHHH',
    ],
    warps: [{ x: 6, y: 7, to: 'slagmoor', tx: 22, ty: 6, label: 'Outside' }],
    objects: [
      {
        id: 'tamsin',
        x: 5,
        y: 3,
        kind: 'npc',
        name: 'Tamsin',
        dir: 'down',
        color: '#8a5a3a',
        hair: '#d8d2c4',
        lines: [
          'Third house on the row, third door. Everyone counts the first two and forgets the third.',
          'My husband cut stone until the yard shut. Now he counts the rain, and I make soup for the ones who still come down.',
          'If you are going up to the Cairn, take a jar from the shelf. The wind does not care whether you ate.',
        ],
      },
      {
        id: 'tamsin_hearth',
        x: 8,
        y: 2,
        kind: 'sign',
        lines: [
          'A pot sits off the heat with a lid made from a slate shard.',
          'The whole room smells of root and smoke and something trying very hard to be a meal.',
        ],
      },
      {
        id: 'tamsin_cache',
        x: 9,
        y: 5,
        kind: 'item',
        itemId: 'poultice',
        count: 2,
        lines: ['A jar at the back of the shelf, labelled in careful capitals.'],
      },
    ],
  },
  quarry_office: {
    id: 'quarry_office',
    mood: { tint: '#ffc98a', alpha: 0.1 },
    name: 'Quarry Office',
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHH',
      'H,,,,,,,,,,H',
      'H,kkkkk,,,kH',
      'H,,,,,,,,,,H',
      'H,,,,,,,,,,H',
      'H,,,,kk,,,,H',
      'H,,,,,,,,,,H',
      'H.....D....H',
      'HHHHHHHHHHHH',
    ],
    warps: [{ x: 6, y: 7, to: 'slagmoor', tx: 13, ty: 5, label: 'Outside' }],
    objects: [
      {
        id: 'clerk_vell',
        x: 5,
        y: 4,
        kind: 'npc',
        name: 'Clerk Vell',
        dir: 'down',
        color: '#8a8f7a',
        hair: '#3a2f24',
        lines: [
          'Nine hundred tonnes last season. Four hundred this one.',
          'The Ashguild buys stone at a price nobody here can refuse and nobody here can live on.',
          'If you are going up to the Cairn, sign the book. Everyone who goes up signs the book.',
        ],
      },
      {
        id: 'office_ledger',
        x: 7,
        y: 2,
        kind: 'sign',
        lines: [
          'A ledger of every load cut since the foundry opened.',
          'The last page is half-finished, and the pen has been left in the gutter of the book.',
        ],
      },
      {
        id: 'office_cache',
        x: 9,
        y: 5,
        kind: 'item',
        itemId: 'poultice',
        count: 2,
        hidden: true,
        lines: ['A drawer that has been shut for a while.'],
      },
    ],
  },

  counting_room: {
    id: 'counting_room',
    mood: { tint: '#d9a06a', alpha: 0.15 },
    name: 'The Counting Room',
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHH',
      'H,,,,,,,,,,H',
      'H,kkkk,,,,,H',
      'H,,,,,,,,,,H',
      'H,,,,,RR,,,H',
      'H,,,,,,,,,,H',
      'H,,,,,,,,,,H',
      'H.....D....H',
      'HHHHHHHHHHHH',
    ],
    warps: [{ x: 6, y: 7, to: 'foundry_yard', tx: 13, ty: 5, label: 'the yard' }],
    objects: [
      {
        id: 'cassiel',
        // Side-on, not directly above the counter: two tall sprites stacked on
        // the same column read as one person with two heads.
        x: 7,
        y: 3,
        kind: 'script',
        script: 'cassiel',
        name: 'Cassiel',
        dir: 'left',
        color: '#3b3b46',
        hair: '#c9c1b0',
      },
      {
        id: 'counting_ledger',
        x: 3,
        y: 2,
        kind: 'sign',
        lines: [
          'A ledger the size of a door, and every page is a column of numbers.',
          'Devices in. Devices out. Devices owed. The last page is blank except for one line: \u201cWildsign \u2014 1.\u201d',
          'Under the desk, a strongbox with three locks and no keyhole. The count is scratched into the lid: eight thousand and six.',
        ],
      },
      {
        id: 'counting_cache',
        x: 9,
        y: 2,
        kind: 'item',
        itemId: 'grand_elixir',
        count: 1,
        hidden: true,
        lines: ['Tucked behind the ledger, a bottle with a season written on the cork.'],
      },
    ],
    // 0.76.191: a door standing free in the middle of the room, four tiles from any wall, opening onto
    // nothing. One of each odd prop exists, and only this one.
    decor: [{ id: 'odd_door_free', x: 9, y: 4, kind: 'odd_door' }],
  },
};

/**
 * 0.76.207: the zones as authored, before any campaign scaling. `ZONES` is this table lifted by
 * `scaleCampaignTrainers` (src/game/campaign.ts:89), so a trainer's authored level lives here and the
 * level a fight shows lives in `ZONES`. The content audit reads both: bands from here, cards from there.
 *
 * 0.76.208: every future content rule that needs an authored number reads `AUTHORED_ZONES`. Never read a
 * built level from `ZONES` for a rule: a built level is authored × the zone factor, so it tests the lift.
 */
export const AUTHORED_ZONES: Record<string, Zone> = { ...BASE_ZONES, ...NORTH_ZONES, ...HUB_INTERIORS };

const assembled = scaleCampaignTrainers(AUTHORED_ZONES);

// The shared interiors are built with their return warps; this is the other
// half of each promise. Every remaining facade door gets a real warp into the
// room its kit built, so the tile the player can see is the tile that opens.
for (const link of HUB_DOORS) {
  const town = assembled[link.town];
  if (!town) throw new Error(`hub door ${link.room}: missing town ${link.town}`);
  town.warps.push({
    x: link.door.x,
    y: link.door.y,
    to: link.room,
    tx: 5,
    ty: 5,
    label: link.label,
  });
}

export const ZONES: Record<string, Zone> = assembled;

/**
 * Street dressing lives separately from interactables: props are visual only, so
 * they can sit beside a route without making it unwalkable or blocking a door.
 */
const TOWN_DECOR: Record<string, DecorDef[]> = {
  alder_hollow: [
    { id: 'barrel_harlow', x: 2, y: 12, kind: 'barrel' },
    // Against the workshop's west end. It stands on a wall tile, so it is inert:
    // its base is drawn on the stone and it can never block the yard.
    { id: 'crate_workshop', x: 2, y: 5, kind: 'crate' },
    { id: 'bench_green', x: 12, y: 12, kind: 'bench' },
    { id: 'planter_ilse', x: 14, y: 6, kind: 'planter' },
    { id: 'lamp_crossing', x: 12, y: 7, kind: 'lamp' },
    { id: 'laundry_east', x: 27, y: 6, kind: 'laundry' },
    { id: 'well_west', x: 25, y: 12, kind: 'well' },
  ],
  slagmoor: [
    { id: 'barrel_shop', x: 17, y: 6, kind: 'barrel' },
    { id: 'crate_quarry', x: 2, y: 6, kind: 'crate' },
    { id: 'bench_moor', x: 20, y: 12, kind: 'bench' },
    // Out of the crop pen: a solid planter in the pen's only gap walled four
    // walkable tiles off from the rest of the town.
    { id: 'planter_brann', x: 5, y: 13, kind: 'planter' },
    { id: 'lamp_office', x: 14, y: 7, kind: 'lamp' },
    { id: 'laundry_slag', x: 27, y: 10, kind: 'laundry' },
  ],
  bellwether: [
    { id: 'barrel_market', x: 8, y: 7, kind: 'barrel' },
    { id: 'crate_market', x: 21, y: 7, kind: 'crate' },
    { id: 'bench_bell', x: 12, y: 15, kind: 'bench' },
    { id: 'planter_inn', x: 18, y: 13, kind: 'planter' },
    { id: 'lamp_highstreet', x: 13, y: 8, kind: 'lamp' },
    { id: 'stall_bell', x: 8, y: 8, kind: 'stall' },
  ],
  saltmarch: [
    { id: 'barrel_dock', x: 6, y: 7, kind: 'barrel' },
    { id: 'crate_dock', x: 22, y: 7, kind: 'crate' },
    { id: 'lamp_channel', x: 13, y: 8, kind: 'lamp' },
    { id: 'planter_tide', x: 6, y: 13, kind: 'planter' },
    { id: 'laundry_salt', x: 22, y: 14, kind: 'laundry' },
    { id: 'stall_salt', x: 8, y: 8, kind: 'stall' },
  ],
  coppervale: [
    { id: 'barrel_smelt', x: 7, y: 8, kind: 'barrel' },
    { id: 'crate_yard', x: 21, y: 8, kind: 'crate' },
    { id: 'lamp_road', x: 13, y: 8, kind: 'lamp' },
    { id: 'planter_copper', x: 6, y: 12, kind: 'planter' },
    { id: 'bench_copper', x: 12, y: 11, kind: 'bench' },
    { id: 'stall_copper', x: 8, y: 8, kind: 'stall' },
  ],
  highfen: [
    { id: 'barrel_fen', x: 8, y: 10, kind: 'barrel' },
    { id: 'crate_fen', x: 20, y: 10, kind: 'crate' },
    { id: 'bench_fen', x: 12, y: 11, kind: 'bench' },
    { id: 'planter_fen', x: 7, y: 10, kind: 'planter' },
    { id: 'lamp_fen', x: 13, y: 8, kind: 'lamp' },
  ],
  thornhollow: [
    { id: 'barrel_orchard', x: 7, y: 12, kind: 'barrel' },
    { id: 'crate_orchard', x: 18, y: 12, kind: 'crate' },
    { id: 'planter_thorn', x: 10, y: 13, kind: 'planter' },
    { id: 'lamp_thorn', x: 13, y: 12, kind: 'lamp' },
    { id: 'bench_thorn', x: 7, y: 17, kind: 'bench' },
  ],
  vesper_keep: [
    { id: 'lamp_keep', x: 12, y: 12, kind: 'lamp' },
    { id: 'planter_keep', x: 6, y: 12, kind: 'planter' },
    { id: 'crate_keep', x: 22, y: 12, kind: 'crate' },
    { id: 'bench_keep', x: 7, y: 16, kind: 'bench' },
  ],
};

/**
 * Street props stand on walkable ground, so they have to block it: walking
 * through a barrel is a bug the eye catches in the first minute. Fences, rails
 * and flower rows are drawn flat on the grass and stay decorative.
 */
const SOLID_DECOR = new Set<string>([
  'barrel',
  'crate',
  'bench',
  'planter',
  'well',
  'stone_row',
  'gate_post',
  'gate_bar',
  'stall',
  'laundry',
  'wick_rack',
  'loom',
  'net_rack',
  'brine_kettle',
  'assay_scale',
  'dye_vat',
  'mold_shelf',
  'herb_drier',
  'reed_bundle',
  'cider_casks',
  'graft_table',
  'press_screw',
]);

// Lamps are deliberately not in the list. Every town hangs its lamp on a
// one-tile lane, and a solid post there walls the street in half: the
// playthrough could not reach Millrace Path from Alder Hollow. A thin post you
// walk past is a smaller lie than a road that ends at a lantern.

/** True when a standing prop occupies this tile. */
export function propAt(zone: Zone, x: number, y: number): boolean {
  return !!zone.decor?.some(
    (d) => (d.solid ?? SOLID_DECOR.has(d.kind)) && d.x === x && d.y === y,
  );
}

/**
 * A standing thing that owns a tile: a person, a trainer, a sign, a shop
 * counter, a mender, a script trigger, a cache buried in the grass.
 *
 * `taken` lists the item objects already picked up, so the tile a cleared cache
 * was buried in stops blocking. Nothing else is state-dependent, which is why
 * this can live next to `blockedAt` instead of inside the store (BL-007).
 */
export function objectAt(
  zone: Zone,
  x: number,
  y: number,
  taken?: ReadonlySet<string>,
): Interactable | undefined {
  return zone.objects.find((o) => {
    if (o.x !== x || o.y !== y) return false;
    if (o.kind === 'item' && taken?.has(o.id)) return false;
    return true;
  });
}

/**
 * The single source of truth for "the player cannot stand here".
 *
 * A tile is a barrier when it is not walkable by its own artwork — walls, water,
 * hedges, and every fence post and rail run ('=') — or when a standing prop
 * or an object shares it. The step, the world-seam step, roamer wandering,
 * reachability model and the playthrough route planner all call this one
 * function, so the runtime and the tests can never drift into disagreeing about
 * what a wall is (they did, for props, and the harness walked into a barrel).
 *
 * A buried cache is the one exception. It is under the grass, not standing on
 * it, so it leaves the tile walkable: blocking it made thirty patches of empty
 * ground refuse a step, which reads as an invisible object. The step onto it is
 * what reveals it (see `hintHidden` in the store); it is still `objectAt`, so it
 * can be picked up from where the player stands.
 */
export function blockedAt(
  zone: Zone,
  x: number,
  y: number,
  taken?: ReadonlySet<string>,
): boolean {
  const object = objectAt(zone, x, y, taken);
  const buried = object?.kind === 'item' && object.hidden === true;
  return (
    !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y) || (!!object && !buried)
  );
}

/**
 * "A player can be *standing* here", which is not the same as "not blocked".
 *
 * A ledge ('v') is hopped over, never stood on: the store refuses the upward
 * step onto it and lands you below. So a tile in front of a door or an object is
 * only a real approach when it is standable, not merely unblocked — asking that
 * question with `blockedAt` alone counted a one-way hop as an unreachable
 * approach and reported a sealed object that a player walks up to from the
 * north. The sweep asks this instead.
 */
export function standableAt(
  zone: Zone,
  x: number,
  y: number,
  taken?: ReadonlySet<string>,
): boolean {
  return !blockedAt(zone, x, y, taken) && tileAt(zone, x, y) !== 'v';
}

/**
 * Every tile that is *drawn* as something you cannot walk through: fence posts
 * and rail runs ('='), border trees and hedges ('T'), boulders ('c'), water
 * ('w'), buildings ('H', 'D'), interior bunks and benches ('b', 'k').
 *
 * This exists so a test can pin the promise the art makes: if a tile looks like
 * a barrier, `blockedAt` must agree.
 */
export const BARRIER_ART = new Set(['=', 'T', 'c', 'w', 'H', 'D', 'b', 'k', 'N']);

for (const [id, decor] of Object.entries(TOWN_DECOR)) {
  const zone = ZONES[id];
  if (zone) zone.decor = decor;
}

export function zoneOf(id: string): Zone {
  const z = ZONES[id];
  if (!z) throw new Error(`Unknown zone: ${id}`);
  return z;
}

export const START_ZONE = 'alder_hollow';
export const START_POS = { x: 8, y: 12 };
