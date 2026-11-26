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
}

export interface TrainerDef {
  id: string;
  name: string;
  title?: string;
  team: { species: string; level: number }[];
  intro: string[];
  defeat: string[];
  win: string[];
  reward: number;
  after?: string[];
}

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

export interface Zone {
  id: string;
  name: string;
  kind: 'town' | 'route' | 'interior';
  palette: ZonePalette;
  tiles: string[];
  warps: WarpDef[];
  objects: Interactable[];
  encounters?: EncounterDef[];
  encounterRate?: number;
  roamers?: RoamerDef[];
}

export const WALKABLE = new Set(['.', ',', 'g', 'F', 'f', 's', '~', 'P', 'v']);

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

export const ZONES: Record<string, Zone> = {
  // ------------------------------------------------------------------ town
  alder_hollow: {
    id: 'alder_hollow',
    name: 'Alder Hollow',
    kind: 'town',
    palette: townPalette,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,HHHHHH,,,HHHHHH,,,,HHHHHH,,T',
      'T,HHHHHH,,,HHHHHH,,,,HHHHHH,,T',
      'T,HHHHDH,,,HHHHDH,,,,HHHHDH,,T',
      'T,,,,,ss,,,,,,ss,,,,,,,ss,,,,T',
      'T,,F,,,,..,,,,F,,,,,,,F,,..,,T',
      'T.......~~...................T',
      'Twwwwwww~~wwwwwwwwwwwwwwwwwwwT',
      'Twwwwwww~~wwwwwwwwwwwwwwwwwwwT',
      'T,,,,,,,,,,,,ff,,,,,,,,ff,,,,T',
      'T,RR,,,,,,,,,,,,RR,,,,RR,,,,,T',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'T,========,c,,,,,,,,c,,,,TTT,T',
      'T,=ffffff,,,vvvvvvvsc,,,,TTT,T',
      'T,=ffffff=,,,,,,,,,,,,,,,,,,,T',
      'T,========,,,,,,,,,,,,,,,TTT,T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      { x: 6, y: 4, to: 'workshop', tx: 6, ty: 6, label: "Rook's Workshop" },
      { x: 28, y: 7, to: 'millrace_path', tx: 1, ty: 7, label: 'Millrace Path' },
    ],
    objects: [
      {
        id: 'rook_bench',
        x: 7,
        y: 5,
        kind: 'sign',
        lines: [
          'ROOK — Mill-Workshop & Device Repair',
          'The window is warm. Someone is hammering something inside.',
        ],
      },
      {
        id: 'mender_ilse',
        x: 15,
        y: 5,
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
    name: "Rook's Workshop",
    kind: 'interior',
    palette: workshopPalette,
    tiles: [
      'HHHHHHHHHHHH',
      'H,,,,,,,,,,H',
      'H.RR....RR.H',
      'H,,,,,,,,,,H',
      'H,,,,RR,,,,H',
      'H,,,,,,,,,,H',
      'H,,,,,,,,,,H',
      'H.....D....H',
      'HHHHHHHHHHHH',
    ],
    warps: [{ x: 6, y: 7, to: 'alder_hollow', tx: 6, ty: 5, label: 'Outside' }],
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

  // ----------------------------------------------------------------- route
  millrace_path: {
    id: 'millrace_path',
    name: 'Millrace Path',
    kind: 'route',
    palette: routePalette,
    encounterRate: 0.16,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T,,,,,,,,,,,,,,,,ww,,,,,,,,,,T',
      'T,,,,,,,,,,,,,,,,ww,,,,sss,,,T',
      'T,..........................,T',
      'T,ff,,,,,,,,=====ww,,,,,,,,,,T',
      'T,,ggg.ggggggggggww,ggggggg,,T',
      'T,,ggg.ggggggggggww,gTTTTgg,,T',
      'T................ww,gT,TTgg,,T',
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
    warps: [{ x: 1, y: 7, to: 'alder_hollow', tx: 18, ty: 7, label: 'Alder Hollow' },
      { x: 24, y: 1, to: 'slagmoor_road', tx: 15, ty: 21, label: 'Slagmoor Road' }],
    roamers: [
      { species: 'Petalpuff', min: 6, max: 7, x: 8, y: 5, radius: 3 },
      { species: 'Boughbeast', min: 7, max: 7, x: 8, y: 12, radius: 4 },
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
    name: 'Slagmoor Road',
    kind: 'route',
    palette: routePalette,
    encounterRate: 0.15,
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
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
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [{ x: 15, y: 22, to: 'millrace_path', tx: 24, ty: 2, label: 'Millrace Path' }],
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
    ],
    objects: [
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
};

export function zoneOf(id: string): Zone {
  const z = ZONES[id];
  if (!z) throw new Error(`Unknown zone: ${id}`);
  return z;
}

export const START_ZONE = 'alder_hollow';
export const START_POS = { x: 8, y: 12 };
