import type { DecorDef, Interactable, WarpDef, Zone, ZoneMood, ZonePalette } from './zones';

/**
 * The shared interior kit.
 *
 * Every facade door in the northern hubs opens through this builder. The kit is
 * deliberately still one system: one shell grammar, one warp rule, one
 * person/notice/reward script. What changes from room to room are the authored
 * axes that make a place legible: the floor plan, the floor and wall treatment,
 * the furniture, the light pools, the ambient signature, the shape of the want,
 * and the reward identity.
 *
 * That distinction matters. A shared shell is a production tool. A shared
 * identity is a cloned room. The content audit rejects the second.
 */
export type RoomWantKind =
  | 'labour'
  | 'rhythm'
  | 'repair'
  | 'water'
  | 'proof'
  | 'pigment'
  | 'permission'
  | 'specimen'
  | 'knot'
  | 'memory'
  | 'succession'
  | 'relief'
  | 'name';

export interface RoomProp {
  kind: DecorDef['kind'];
  x: number;
  y: number;
  /** Wall-mounted dressing stays walkable; freestanding furniture does not. */
  solid?: boolean;
}

export interface RoomSpec {
  id: string;
  name: string;
  /** The town whose facade owns this room. */
  town: string;
  /** The visible door tile on the town map. */
  door: { x: number; y: number };
  /** The walkable tile in front of that door. */
  approach: { x: number; y: number };
  doorLabel: string;
  /** A floor plan authored for this trade, not the common 11x8 box. */
  layout: string[];
  palette: ZonePalette;
  mood: ZoneMood;
  ambientTrack: string;
  props: RoomProp[];
  /** The kind of thing the person needs, not just the words they use. */
  wantKind: RoomWantKind;
  /** The story flag that changes this room's people and notices. */
  flag: string;
  person: {
    name: string;
    x: number;
    y: number;
    color: string;
    hair: string;
    dir: 'up' | 'down' | 'left' | 'right';
    want: string[];
    after: string[];
  };
  notice: {
    x: number;
    y: number;
    lines: string[];
    after: string[];
  };
  secret: {
    x: number;
    y: number;
    itemId: string;
    count: number;
    line: string;
  };
}

const bellPalette: ZonePalette = {
  ground: '#6b4c35',
  groundAlt: '#76563d',
  path: '#9a7448',
  grass: '#563d2d',
  water: '#3b4a52',
  tree: '#382820',
  wall: '#4a3426',
  sky: '#140f0b',
};

const saltPalette: ZonePalette = {
  ground: '#53605d',
  groundAlt: '#5d6b67',
  path: '#7f8a80',
  grass: '#465650',
  water: '#3f5960',
  tree: '#354741',
  wall: '#3c4a49',
  sky: '#0f171a',
};

const copperPalette: ZonePalette = {
  ground: '#5f4435',
  groundAlt: '#6a4d3c',
  path: '#956846',
  grass: '#52422f',
  water: '#3f4a4f',
  tree: '#392d24',
  wall: '#452f25',
  sky: '#120d0b',
};

const fenPalette: ZonePalette = {
  ground: '#4d5a42',
  groundAlt: '#57654b',
  path: '#7f7757',
  grass: '#41523a',
  water: '#3d5558',
  tree: '#30412f',
  wall: '#394233',
  sky: '#0f140f',
};

const thornPalette: ZonePalette = {
  ground: '#5b4430',
  groundAlt: '#664d37',
  path: '#92754c',
  grass: '#4b4c2f',
  water: '#3f4d4a',
  tree: '#3a3323',
  wall: '#443023',
  sky: '#120f0b',
};

const vaultPalette: ZonePalette = {
  ground: '#3c3530',
  groundAlt: '#453d36',
  path: '#6b5a49',
  grass: '#3a332c',
  water: '#3b4a52',
  tree: '#2a2622',
  wall: '#51443a',
  sky: '#0c0a09',
};

function doorWarp(spec: RoomSpec): WarpDef {
  return {
    x: 5,
    y: 6,
    to: spec.town,
    tx: spec.approach.x,
    ty: spec.approach.y,
    label: 'Outside',
  };
}

function buildRoom(spec: RoomSpec): Zone {
  const objects: Interactable[] = [
    {
      id: `${spec.id}_person`,
      x: spec.person.x,
      y: spec.person.y,
      kind: 'npc',
      name: spec.person.name,
      dir: spec.person.dir,
      color: spec.person.color,
      hair: spec.person.hair,
      lines: spec.person.want,
      stateLines: [{ flag: spec.flag, lines: spec.person.after }],
    },
    {
      id: `${spec.id}_notice`,
      x: spec.notice.x,
      y: spec.notice.y,
      kind: 'sign',
      lines: spec.notice.lines,
      stateLines: [{ flag: spec.flag, lines: spec.notice.after }],
    },
    {
      id: `${spec.id}_secret`,
      x: spec.secret.x,
      y: spec.secret.y,
      kind: 'item',
      itemId: spec.secret.itemId,
      count: spec.secret.count,
      hidden: true,
      lines: [spec.secret.line],
    },
  ];

  return {
    id: spec.id,
    name: spec.name,
    kind: 'interior',
    palette: spec.palette,
    mood: spec.mood,
    ambientTrack: spec.ambientTrack,
    tiles: spec.layout,
    warps: [doorWarp(spec)],
    objects,
    decor: spec.props.map((prop, index) => ({
      id: `${spec.id}_prop_${index}`,
      x: prop.x,
      y: prop.y,
      kind: prop.kind,
      solid: prop.solid,
    })),
  };
}

const ROOM_SPECS: RoomSpec[] = [
  // ------------------------------------------------------------- Bellwether
  {
    id: 'bell_lamp_room',
    name: 'The Lamp Room',
    town: 'bellwether',
    door: { x: 5, y: 6 },
    approach: { x: 5, y: 7 },
    doorLabel: 'the lamp room',
    layout: [
      'HHHHHHHHHHHHH',
      'H2222222H222H',
      'H2222222H222H',
      'H2222222H222H',
      'H22222222222H',
      'H2222M222222H',
      'H2222D222222H',
      'H22222222222H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...bellPalette,
      ground: '#6e4c33',
      groundAlt: '#7a563b',
      path: '#a67b4b',
      grass: '#5b4030',
      wall: '#4b3324',
    },
    mood: {
      tint: '#e0bd76',
      alpha: 0.1,
      lights: [{ x: 2, y: 1, color: '#ffd98a', radius: 3.2, strength: 0.3 }],
    },
    ambientTrack: 'lamp',
    props: [
      { kind: 'wick_rack', x: 1, y: 1, solid: true },
      { kind: 'lamp', x: 10, y: 2 },
      { kind: 'crate', x: 1, y: 7, solid: true },
    ],
    wantKind: 'labour',
    flag: 'sigilBell',
    person: {
      name: 'Orin',
      x: 2,
      y: 3,
      color: '#8a6a3f',
      hair: '#3d2c1f',
      dir: 'right',
      want: [
        'Orin has both arms up a ladder and nobody to steady it.',
        'Hold this ladder and pass me the dry wicks. I do not need an audience; I need a second pair of hands.',
        'The rain takes the west row every year. The bell gets a song. The lamps get a shrug.',
      ],
      after: [
        'The bell rang clear tonight. I lit the whole west row without a match going out.',
        'Whatever you did, it reached the glass. That is not a thing lamps usually do.',
      ],
    },
    notice: {
      x: 9,
      y: 2,
      lines: [
        'LAMP ORDER: west row, seven lamps. Wick issue unresolved. Bell-lighting at dusk.',
        'Someone has drawn a little bell beside the word DUSK and given it a frowning face.',
      ],
      after: [
        'LAMP ORDER: west row, seven lamps. All lit. One wick left over.',
        'The frowning bell has been crossed out and replaced with a very small, very tired smile.',
      ],
    },
    secret: {
      x: 11,
      y: 7,
      itemId: 'lamp_chit',
      count: 1,
      line: 'A brass lamp chit is wedged behind the oil drum, still warm from the west row.',
    },
  },
  {
    id: 'bell_wool_loft',
    name: 'The Wool Loft',
    town: 'bellwether',
    door: { x: 5, y: 14 },
    approach: { x: 5, y: 15 },
    doorLabel: 'the wool loft',
    layout: [
      'HHHHHHHHHHHHH',
      'H22222222222H',
      'H2222222kk22H',
      'H2222222kk22H',
      'H27722222222H',
      'H2222M222222H',
      'H2222D222222H',
      'H22222222222H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...bellPalette,
      ground: '#78533a',
      groundAlt: '#845d42',
      path: '#b08a5a',
      grass: '#654837',
      wall: '#503629',
    },
    mood: {
      tint: '#e7cda0',
      alpha: 0.16,
      lights: [
        { x: 2, y: 2, color: '#ffe0aa', radius: 2.8, strength: 0.26 },
        { x: 10, y: 1, color: '#d9c1e6', radius: 2.2, strength: 0.16 },
      ],
    },
    ambientTrack: 'wool',
    props: [
      { kind: 'loom', x: 1, y: 2, solid: true },
      { kind: 'laundry', x: 10, y: 1 },
      { kind: 'barrel', x: 1, y: 8, solid: true },
    ],
    wantKind: 'rhythm',
    flag: 'sigilBell',
    person: {
      name: 'Sena',
      x: 3,
      y: 4,
      color: '#8f6a5a',
      hair: '#5a3a24',
      dir: 'left',
      want: [
        'Sena is carding a fleece in time with a wheel that keeps losing the beat.',
        'Turn the wheel at this pace and do not talk. The wool sets to the rhythm, not the hand.',
        'The bell-keepers take the good fleece. The rest of us make do with what the weather leaves.',
      ],
      after: [
        'A clean note came down through the floorboards when the bell rang. The whole fleece stood up.',
        'I have a dry bobbin. I do not have anyone to turn the wheel. Sit down. You will do.',
      ],
    },
    notice: {
      x: 10,
      y: 3,
      lines: [
        'A tally of fleeces: seven for the bell-keepers, two for the loft, one for the Warden.',
        'The last line is written smaller: “Enough for a coat if nobody grows.”',
      ],
      after: [
        'A tally of fleeces: seven for the bell-keepers, two for the loft, one for the Warden. The Warden’s share is crossed out.',
        'A new line has been added in Sena’s blunt hand: “Enough for a coat and a half. Nobody grew.”',
      ],
    },
    secret: {
      x: 11,
      y: 7,
      itemId: 'warp_thread',
      count: 1,
      line: 'A warp thread is tucked beneath the loose board by the wool basket.',
    },
  },

  // -------------------------------------------------------------- Saltmarch
  {
    id: 'salt_net_loft',
    name: 'The Net Loft',
    town: 'saltmarch',
    door: { x: 4, y: 5 },
    approach: { x: 4, y: 6 },
    doorLabel: 'the net loft',
    layout: [
      'HHHHHHHHHHHHHHH',
      'H2222222222222H',
      'H2222H2222H222H',
      'H2222H2222H222H',
      'H2222222222222H',
      'H2222M22222222H',
      'H2222D22222222H',
      'H2222222222222H',
      'HHHHHHHHHHHHHHH',
    ],
    palette: {
      ...saltPalette,
      ground: '#4f605e',
      groundAlt: '#5b6c68',
      path: '#89958a',
      grass: '#45564f',
      water: '#35555c',
      wall: '#3d4d4b',
    },
    mood: {
      tint: '#9fc6d2',
      alpha: 0.11,
      lights: [{ x: 13, y: 2, color: '#b8dce6', radius: 3.6, strength: 0.22 }],
    },
    ambientTrack: 'net',
    props: [
      { kind: 'net_rack', x: 1, y: 2, solid: true },
      { kind: 'laundry', x: 13, y: 1 },
      { kind: 'crate', x: 1, y: 7, solid: true },
    ],
    wantKind: 'repair',
    flag: 'sigilSalt',
    person: {
      name: 'Gale',
      x: 3,
      y: 3,
      color: '#4f7f8a',
      hair: '#b9b3a2',
      dir: 'right',
      want: [
        'Gale has three nets open on the floor and one knot that will not hold.',
        'Sit. Put your fingers here and here. The tide took the dry twine; it does not get to take the knot as well.',
        'Odo can hold a gate. He cannot hold a net. That is the difference between wardens and fishers.',
      ],
      after: [
        'Odo opened the gate. I can hear the north road from here. It sounds like a different sea.',
        'The twine dried overnight. The knots held. I am calling that a good week and not asking for another.',
      ],
    },
    notice: {
      x: 11,
      y: 3,
      lines: [
        'NETS: three sound, two patched, one for the wall if the weather turns.',
        'Below it, in a child’s hand: “The sea is not a wall. It only looks like one from here.”',
      ],
      after: [
        'NETS: three sound, three patched, none for the wall.',
        'A new line: “The gate is open. The sea is still the sea. We are still here.”',
      ],
    },
    secret: {
      x: 13,
      y: 7,
      itemId: 'net_float',
      count: 1,
      line: 'A glass net float is knotted under the net bench, one side chipped by the gate.',
    },
  },
  {
    id: 'salt_brine_house',
    name: 'The Brine House',
    town: 'saltmarch',
    door: { x: 25, y: 5 },
    approach: { x: 25, y: 6 },
    doorLabel: 'the brine house',
    layout: [
      'HHHHHHHHHHHHHHH',
      'H2222222222222H',
      'H2222HHHHHH222H',
      'H2222H2222H222H',
      'H2222H2222H222H',
      'H2222M2222H222H',
      'H2222D2222H222H',
      'H2222222222222H',
      'H2222222222222H',
      'HHHHHHHHHHHHHHH',
    ],
    palette: {
      ...saltPalette,
      ground: '#5b6660',
      groundAlt: '#67736b',
      path: '#a8a88f',
      grass: '#4f5c52',
      water: '#3d666c',
      wall: '#46524e',
    },
    mood: {
      tint: '#a8c0bc',
      alpha: 0.18,
      lights: [
        { x: 7, y: 4, color: '#d8c08a', radius: 2.6, strength: 0.24 },
        { x: 13, y: 7, color: '#8ab0a6', radius: 3, strength: 0.18 },
      ],
    },
    ambientTrack: 'brine',
    props: [
      { kind: 'brine_kettle', x: 6, y: 3, solid: true },
      { kind: 'well', x: 13, y: 6, solid: true },
      { kind: 'barrel', x: 1, y: 7, solid: true },
    ],
    wantKind: 'water',
    flag: 'sigilSalt',
    person: {
      name: 'Briny',
      x: 7,
      y: 4,
      color: '#6f7f74',
      hair: '#d0c8b8',
      dir: 'left',
      want: [
        'Briny is boiling the same cup of water for the fourth time. The kettle has gone white at the seam.',
        'Bring me clean water. Not a blessing, not a story. Water that has never been in the sea.',
        'The first tide makes salt. The second makes no sense. Nobody in this town will say that out loud.',
      ],
      after: [
        'The second tide did not come in today. The kettle tastes like rain.',
        'I have boiled the same water three times and it is still water. Do you know how rare that is here?',
      ],
    },
    notice: {
      x: 12,
      y: 3,
      lines: [
        'TIDE TABLE: first tide 4:12, second tide —, third tide —. The last two columns are smudged out.',
        'A note in the margin: “Do not trust the second line. It is not the moon.”',
      ],
      after: [
        'TIDE TABLE: first tide 4:12. The second line has been ruled through in fresh ink.',
        'A note in the margin: “Whatever was pulling it has let go.”',
      ],
    },
    secret: {
      x: 8,
      y: 5,
      itemId: 'brine_cup',
      count: 1,
      line: 'A clean cup is hidden under the kettle stand, labelled in a hand that is not Briny’s.',
    },
  },

  // -------------------------------------------------------------- Coppervale
  {
    id: 'copper_assay_office',
    name: 'The Assay Office',
    town: 'coppervale',
    door: { x: 24, y: 5 },
    approach: { x: 24, y: 6 },
    doorLabel: 'the assay office',
    layout: [
      'HHHHHHHHHHHHH',
      'H44444444444H',
      'H4444HHHH444H',
      'H4444H444444H',
      'H4444H444444H',
      'H4444M444444H',
      'H4444D444444H',
      'H44444444444H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...copperPalette,
      ground: '#5a4032',
      groundAlt: '#654a39',
      path: '#9b6d49',
      grass: '#50402d',
      wall: '#432d23',
    },
    mood: {
      tint: '#d6a06e',
      alpha: 0.12,
      lights: [
        { x: 8, y: 2, color: '#ffd59a', radius: 3, strength: 0.28 },
        { x: 2, y: 6, color: '#d97d52', radius: 2, strength: 0.12 },
      ],
    },
    ambientTrack: 'assay',
    props: [
      { kind: 'assay_scale', x: 1, y: 3, solid: true },
      { kind: 'stall', x: 11, y: 2, solid: true },
      { kind: 'crate', x: 1, y: 7, solid: true },
    ],
    wantKind: 'proof',
    flag: 'sigilCopper',
    person: {
      name: 'Lode',
      x: 8,
      y: 3,
      color: '#8a6a4a',
      hair: '#2b2118',
      dir: 'right',
      want: [
        'Lode has eight dishes on the bench and one clean empty one.',
        'Bring me a sample that is not one of the seven. I will sign the eighth line myself and take the guild’s noise.',
        'The guild brings the same seven shapes every season. They think an assayer cannot count.',
      ],
      after: [
        'Tace opened the pass. The smoke is thinning. Bring me that sample and I will believe the rest.',
        'The empty dish is still empty. But it is a different kind of empty now. It is waiting.',
      ],
    },
    notice: {
      x: 10,
      y: 2,
      lines: [
        'ASSAY LEDGER: seven metals entered, seven shapes entered, one dish left clean.',
        'The clean dish is labelled in a careful hand: “EIGHTH — not in the ground.”',
      ],
      after: [
        'ASSAY LEDGER: seven metals entered. The eighth line has been written in fresh ink: “STILL NOT IN THE GROUND.”',
        'Under it, smaller: “Tace says the road is open. The road is not a metal.”',
      ],
    },
    secret: {
      x: 11,
      y: 6,
      itemId: 'eighth_slip',
      count: 1,
      line: 'A folded assay slip is hidden in the cold box, signed for a metal that is not in the ground.',
    },
  },
  {
    id: 'copper_dye_works',
    name: 'The Dye Works',
    town: 'coppervale',
    door: { x: 5, y: 6 },
    approach: { x: 5, y: 7 },
    doorLabel: 'the dye works',
    layout: [
      'HHHHHHHHHHHHHHH',
      'H4444444444444H',
      'H4kk4444kk4444H',
      'H4kk4444kk4444H',
      'H4444444444444H',
      'H4444M44444444H',
      'H4444D44444444H',
      'H4444444444444H',
      'H4444444444444H',
      'HHHHHHHHHHHHHHH',
    ],
    palette: {
      ...copperPalette,
      ground: '#67473a',
      groundAlt: '#734f40',
      path: '#a06e4e',
      grass: '#5a4532',
      wall: '#4b3126',
    },
    mood: {
      tint: '#c88f6a',
      alpha: 0.17,
      lights: [
        { x: 7, y: 2, color: '#e3a0c8', radius: 3.2, strength: 0.26 },
        { x: 2, y: 8, color: '#8fd0c8', radius: 2.4, strength: 0.15 },
      ],
    },
    ambientTrack: 'dye',
    props: [
      { kind: 'dye_vat', x: 6, y: 3, solid: true },
      { kind: 'laundry', x: 13, y: 1 },
      { kind: 'barrel', x: 1, y: 8, solid: true },
    ],
    wantKind: 'pigment',
    flag: 'sigilCopper',
    person: {
      name: 'Pigment',
      x: 2,
      y: 4,
      color: '#8f5f7a',
      hair: '#2c2018',
      dir: 'left',
      want: [
        'Pigment is stirring a vat the colour of a bruise. The room smells of iron and wet wool.',
        'Catch me rain before it touches the roof. A jar, held high, no ash in it. That is the whole recipe.',
        'The smelter says the ash is good for the cloth. The smelter does not have to wear the cloth.',
      ],
      after: [
        'The water ran clear this morning. First time since the smelter lit.',
        'I have dyed a whole bolt bell-blue. It is the colour I have been trying to make for six years.',
      ],
    },
    notice: {
      x: 12,
      y: 2,
      lines: [
        'DYE ORDERS: bell-blue, fen-green, salt-white. All back-ordered pending clean water.',
        'Someone has pinned a scrap of grey cloth under the word PENDING. It looks like a small, tired flag.',
      ],
      after: [
        'DYE ORDERS: bell-blue, fen-green, salt-white. Bell-blue is marked DONE in a large, slightly smug hand.',
        'The grey cloth is gone. A bell-blue strip is pinned in its place.',
      ],
    },
    secret: {
      x: 13,
      y: 7,
      itemId: 'rain_swatch',
      count: 1,
      line: 'A square of bell-blue cloth is folded between the dye jars, still smelling of rain.',
    },
  },
  {
    id: 'copper_mold_loft',
    name: 'The Mold Loft',
    town: 'coppervale',
    door: { x: 24, y: 14 },
    approach: { x: 24, y: 15 },
    doorLabel: 'the mold loft',
    layout: [
      'HHHHHHHHHHHHH',
      'H5555555H555H',
      'H5555555H555H',
      'H55775555555H',
      'H55555555555H',
      'H5555M555555H',
      'H5555D555555H',
      'H55555555555H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...copperPalette,
      ground: '#4f3c33',
      groundAlt: '#5a463b',
      path: '#8b664e',
      grass: '#493b2c',
      wall: '#3e2b24',
    },
    mood: {
      tint: '#c1855c',
      alpha: 0.09,
      lights: [{ x: 2, y: 2, color: '#ffbb72', radius: 2.8, strength: 0.24 }],
    },
    ambientTrack: 'mold',
    props: [
      { kind: 'mold_shelf', x: 1, y: 2, solid: true },
      { kind: 'crate', x: 6, y: 7, solid: true },
      { kind: 'stall', x: 11, y: 1, solid: true },
    ],
    wantKind: 'permission',
    flag: 'sigilCopper',
    person: {
      name: 'Cinder',
      x: 2,
      y: 4,
      color: '#7a5a4a',
      hair: '#1f1b16',
      dir: 'right',
      want: [
        'Cinder has a wall of molds: seven sigil shapes and seven empty pegs.',
        'Tell the guild I am allowed to pour something that is not a sigil. I will do the rest with my hands.',
        'Every shape on this wall is a thing the valley is supposed to remember. I would like to make something nobody has to remember.',
      ],
      after: [
        'Tace says the pass is open. I have been pouring the same eight shapes for years.',
        'Today I poured a cup. It holds water. It is not a sigil. It is the best thing I have made in a decade.',
      ],
    },
    notice: {
      x: 10,
      y: 3,
      lines: [
        'MOLD REGISTER: eight shapes. Seven are drawn; the eighth is a smudged circle.',
        'A note beneath: “Do not ask what the eighth is for. Ask who it is for.”',
      ],
      after: [
        'MOLD REGISTER: eight shapes. The smudged circle has been redrawn as a cup.',
        'A note beneath, in Cinder’s hand: “It is for whoever is thirsty.”',
      ],
    },
    secret: {
      x: 11,
      y: 6,
      itemId: 'cup_mold',
      count: 1,
      line: 'A cooled two-part mold hides a cup shape, not a sigil.',
    },
  },

  // ------------------------------------------------------------------ Highfen
  {
    id: 'fen_apothecary',
    name: 'The Fen Apothecary',
    town: 'highfen',
    door: { x: 5, y: 5 },
    approach: { x: 5, y: 6 },
    doorLabel: 'the fen apothecary',
    layout: [
      'HHHHHHHHHHHHH',
      'H33333333333H',
      'H33HH3333333H',
      'H33H33333333H',
      'H33H33333333H',
      'H3333M333333H',
      'H3333D333333H',
      'H33333333333H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...fenPalette,
      ground: '#4b5a41',
      groundAlt: '#56654a',
      path: '#80785a',
      grass: '#3f5039',
      wall: '#384132',
    },
    mood: {
      tint: '#a9c0a2',
      alpha: 0.14,
      lights: [{ x: 6, y: 2, color: '#c8e6a0', radius: 3.4, strength: 0.25 }],
    },
    ambientTrack: 'apothecary',
    props: [
      { kind: 'herb_drier', x: 6, y: 2, solid: true },
      { kind: 'planter', x: 11, y: 7, solid: true },
      { kind: 'barrel', x: 1, y: 7, solid: true },
    ],
    wantKind: 'specimen',
    flag: 'sigilFen',
    person: {
      name: 'Mallow',
      x: 7,
      y: 3,
      color: '#6f8a5a',
      hair: '#c9c1b0',
      dir: 'right',
      want: [
        'Mallow is sorting leaves into three piles and arguing with all of them.',
        'Find a frostbite leaf that has not been spoken to. Do not ask it anything. Bring it back quiet.',
        'Everything here remembers being part of something else. The leaves. The water. The Warden. Me, some mornings.',
      ],
      after: [
        'The reeds are open. The water tastes like rain again, not iron.',
        'Take the dry jar. It is the first medicine I have made this season that does not argue back.',
      ],
    },
    notice: {
      x: 10,
      y: 2,
      lines: [
        'REMEDIES: frostbite, reed-fever, second-tide gut. All marked “WAIT FOR CLEAN WATER.”',
        'A pressed leaf is stuck to the bottom of the board. It has been labelled “DO NOT SPEAK TO.”',
      ],
      after: [
        'REMEDIES: frostbite, reed-fever, second-tide gut. All three have been struck through.',
        'A new line says: “CLEAN WATER. TRY EVERYTHING AGAIN.”',
      ],
    },
    secret: {
      x: 1,
      y: 3,
      itemId: 'quiet_leaf',
      count: 1,
      line: 'A frostbite leaf is pressed under the loose flagstone, silent and dry.',
    },
  },
  {
    id: 'fen_reed_loft',
    name: 'The Reed Loft',
    town: 'highfen',
    door: { x: 24, y: 6 },
    approach: { x: 24, y: 7 },
    doorLabel: 'the reed loft',
    layout: [
      'HHHHHHHHHHHHHHH',
      'H2222222222222H',
      'H22H222222H222H',
      'H2222H2222H222H',
      'H222222H222222H',
      'H2222M22222222H',
      'H2222D22222222H',
      'H2222222222222H',
      'HHHHHHHHHHHHHHH',
    ],
    palette: {
      ...fenPalette,
      ground: '#55624a',
      groundAlt: '#606e53',
      path: '#908762',
      grass: '#48603f',
      wall: '#3f4a38',
    },
    mood: {
      tint: '#9caf98',
      alpha: 0.2,
      lights: [{ x: 12, y: 2, color: '#d0d99a', radius: 3.8, strength: 0.2 }],
    },
    ambientTrack: 'reed',
    props: [
      { kind: 'reed_bundle', x: 7, y: 2, solid: true },
      { kind: 'laundry', x: 13, y: 1 },
      { kind: 'crate', x: 1, y: 7, solid: true },
    ],
    wantKind: 'knot',
    flag: 'sigilFen',
    person: {
      name: 'Weir',
      x: 2,
      y: 4,
      color: '#5f7f6a',
      hair: '#3a3226',
      dir: 'left',
      want: [
        'Weir is tying reeds into bundles that will not stay tied.',
        'Show me a knot that holds dry and lets go wet. Then I will believe the fen can be taught.',
        'Maud opens the reeds for wardens. The rest of us wait for the water to decide.',
      ],
      after: [
        'Maud opened the reeds. I can cut the north bank this year without asking the water first.',
        'The knots are still wet. But they are knots. I will take the win.',
      ],
    },
    notice: {
      x: 12,
      y: 3,
      lines: [
        'REED CUT: north bank — waiting on the reeds-gate. South bank — waiting on the weather.',
        'A child has drawn a bear in the margin. It is wearing a very serious hat.',
      ],
      after: [
        'REED CUT: north bank — OPEN. South bank — still waiting on the weather.',
        'The bear has been given a second, even more serious hat.',
      ],
    },
    secret: {
      x: 13,
      y: 6,
      itemId: 'child_knot',
      count: 1,
      line: 'A dry knot is looped around the reed binder, tied so loosely a child could undo it.',
    },
  },

  // --------------------------------------------------------------- Thornhollow
  {
    id: 'thorn_cider_cellar',
    name: 'The Cider Cellar',
    town: 'thornhollow',
    door: { x: 4, y: 5 },
    approach: { x: 4, y: 6 },
    doorLabel: 'the cider cellar',
    layout: [
      'HHHHHHHHHHHHHHH',
      'H1111111111111H',
      'H1111111111111H',
      'H1881111111111H',
      'H1111111111111H',
      'H1111M11111111H',
      'H1111D11111111H',
      'H1111111111111H',
      'H1111111111111H',
      'HHHHHHHHHHHHHHH',
    ],
    palette: {
      ...thornPalette,
      ground: '#5a422d',
      groundAlt: '#654b34',
      path: '#95764f',
      grass: '#4a4b2e',
      wall: '#432e22',
    },
    mood: {
      tint: '#d6b47e',
      alpha: 0.08,
      lights: [
        { x: 12, y: 2, color: '#ffd18a', radius: 2.6, strength: 0.2 },
        { x: 2, y: 7, color: '#9a5a3a', radius: 3, strength: 0.14 },
      ],
    },
    ambientTrack: 'cider',
    props: [
      { kind: 'cider_casks', x: 12, y: 2, solid: true },
      { kind: 'barrel', x: 1, y: 8, solid: true },
      { kind: 'bench', x: 13, y: 8, solid: true },
    ],
    wantKind: 'memory',
    flag: 'sigilThorn',
    person: {
      name: 'Pip',
      x: 2,
      y: 5,
      color: '#8a6a3f',
      hair: '#3a2a1e',
      dir: 'right',
      want: [
        'Pip is tapping a barrel and listening like it owes him money.',
        'Drink this and tell me what year it is. If you can name a year, I will know the barrels are clean.',
        'Bram says the orchard is a lesson. I would like one year that is not a lesson.',
      ],
      after: [
        'The hedge opened. The apples came down sweet this morning, all at once.',
        'I do not know what to do with a good year. I have opened a cask and I am sitting here, terrified of wasting it.',
      ],
    },
    notice: {
      x: 11,
      y: 3,
      lines: [
        'CASK LOG: 47 good, 12 doubtful, 1 “for the Warden, if he asks.”',
        'The doubtful column is longer than the good column. Someone has drawn an arrow between them.',
      ],
      after: [
        'CASK LOG: 60 good, 0 doubtful, 0 for the Warden.',
        'A new line: “He did not ask. We drank it.”',
      ],
    },
    secret: {
      x: 13,
      y: 7,
      itemId: 'good_year',
      count: 1,
      line: 'A cork from the first sweet cask is hidden under the tasting bench.',
    },
  },
  {
    id: 'thorn_grafting_shed',
    name: 'The Grafting Shed',
    town: 'thornhollow',
    door: { x: 25, y: 5 },
    approach: { x: 25, y: 6 },
    doorLabel: 'the grafting shed',
    layout: [
      'HHHHHHHHHHHHH',
      'H33333333333H',
      'H33kkkkk3333H',
      'H33kkkkk3333H',
      'H33333333333H',
      'H3333M333333H',
      'H3333D333333H',
      'H33333333333H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...thornPalette,
      ground: '#5f4831',
      groundAlt: '#6b5238',
      path: '#9b7c52',
      grass: '#4f5331',
      wall: '#473124',
    },
    mood: {
      tint: '#c9a878',
      alpha: 0.13,
      lights: [{ x: 2, y: 3, color: '#ffd59a', radius: 3, strength: 0.24 }],
    },
    ambientTrack: 'graft',
    props: [
      { kind: 'graft_table', x: 1, y: 4, solid: true },
      { kind: 'planter', x: 11, y: 7, solid: true },
      { kind: 'crate', x: 1, y: 8, solid: true },
    ],
    wantKind: 'succession',
    flag: 'sigilThorn',
    person: {
      name: 'Briar',
      x: 2,
      y: 5,
      color: '#6f5a3a',
      hair: '#6b3a24',
      dir: 'left',
      want: [
        'Briar is binding a cutting to an old root with hands that have done it ten thousand times.',
        'Take this knife. Cut the oldest tree and bring me a bud that does not apologize.',
        'It has been not ready for forty years. I would like to see it be ready once.',
      ],
      after: [
        'Bram opened the road. The old tree is flowering out of season.',
        'I took a cutting. It is in the root stock now. Do not tell him until it takes.',
      ],
    },
    notice: {
      x: 10,
      y: 2,
      lines: [
        'GRAFT RECORD: 31 takes, 9 failures, 1 “pending the oldest tree.”',
        'The pending line is older than the rest of the board. The ink has gone brown.',
      ],
      after: [
        'GRAFT RECORD: 32 takes, 9 failures, 1 “no longer pending.”',
        'Someone has drawn a very small apple beside the new line.',
      ],
    },
    secret: {
      x: 11,
      y: 6,
      itemId: 'oldest_cutting',
      count: 1,
      line: 'A cutting from the oldest tree is wrapped in oilcloth behind the root stock.',
    },
  },
  {
    id: 'thorn_press_room',
    name: 'The Press Room',
    town: 'thornhollow',
    door: { x: 5, y: 16 },
    approach: { x: 5, y: 17 },
    doorLabel: 'the press room',
    layout: [
      'HHHHHHHHHHHHHHH',
      'H2222222222222H',
      'H22222kkk22222H',
      'H22222kkk22222H',
      'H2222222222222H',
      'H2222M22222222H',
      'H2222D22222222H',
      'H2222222222222H',
      'HHHHHHHHHHHHHHH',
    ],
    palette: {
      ...thornPalette,
      ground: '#533e2b',
      groundAlt: '#5e4832',
      path: '#8f704a',
      grass: '#45472c',
      wall: '#3f2c20',
    },
    mood: {
      tint: '#bf9a68',
      alpha: 0.19,
      lights: [
        { x: 7, y: 4, color: '#f0b46a', radius: 3.4, strength: 0.26 },
        { x: 13, y: 7, color: '#8a6a4a', radius: 2, strength: 0.12 },
      ],
    },
    ambientTrack: 'press',
    props: [
      { kind: 'press_screw', x: 7, y: 4, solid: true },
      { kind: 'stall', x: 12, y: 1, solid: true },
      { kind: 'crate', x: 1, y: 8, solid: true },
    ],
    wantKind: 'relief',
    flag: 'sigilThorn',
    person: {
      name: 'Stem',
      x: 2,
      y: 4,
      color: '#7f6a3f',
      hair: '#2c2018',
      dir: 'right',
      want: [
        'Stem is leaning on a press-board that has swollen into a shallow bowl.',
        'Lever this board free. If it comes up without splintering, I will know the season has turned.',
        'The Keep road is north. I have never been. I have pressed every apple between here and there, though.',
      ],
      after: [
        'The last road is open. I can smell the Keep from the press. It smells like cold iron and paper.',
        'I am not going. Somebody has to press what grows here. But I like knowing the road is there.',
      ],
    },
    notice: {
      x: 12,
      y: 3,
      lines: [
        'PRESS SCHEDULE: south rows, north rows, the Warden’s barrels. The last line is smeared.',
        'A note: “If the hedge opens, do not follow it with a full barrow.”',
      ],
      after: [
        'PRESS SCHEDULE: south rows, north rows, the Warden’s barrels. All done.',
        'The note has been amended: “The hedge is open. The barrow is still heavy. Take the road slowly.”',
      ],
    },
    secret: {
      x: 13,
      y: 6,
      itemId: 'dry_board',
      count: 1,
      line: 'A dry press-board is hidden under the spare slats, light as a promise.',
    },
  },

  // ---------------------------------------------------------------- Bell Vault
  {
    id: 'bell_vault_ossuary',
    name: 'The Bell Ossuary',
    town: 'bell_vault',
    door: { x: 7, y: 8 },
    approach: { x: 7, y: 7 },
    doorLabel: 'the ossuary',
    layout: [
      'HHHHHHHHHHHHH',
      'HNN111111NNNH',
      'HNN111111NNNH',
      'H11111111111H',
      'H11111111111H',
      'H1111M111111H',
      'H1111D111111H',
      'H11111111111H',
      'HHHHHHHHHHHHH',
    ],
    palette: {
      ...vaultPalette,
      ground: '#3b3530',
      groundAlt: '#443d36',
      path: '#6e5c49',
      wall: '#54463a',
      sky: '#0b0908',
    },
    mood: {
      tint: '#d9a06a',
      alpha: 0.07,
      lights: [
        { x: 4, y: 3, color: '#e6b46a', radius: 2.4, strength: 0.18 },
        { x: 11, y: 7, color: '#c99a6a', radius: 2.8, strength: 0.14 },
      ],
    },
    ambientTrack: 'ossuary',
    props: [
      { kind: 'ossuary_niche', x: 2, y: 1 },
      { kind: 'well', x: 8, y: 2, solid: true },
      { kind: 'lamp', x: 3, y: 3 },
    ],
    wantKind: 'name',
    flag: 'sigilBell',
    person: {
      name: 'Toll',
      x: 4,
      y: 4,
      color: '#8a7a5a',
      hair: '#d0c8b8',
      dir: 'left',
      want: [
        'Toll is oiling a row of small bells, none of which have clappers.',
        'Give the eighth bell a name that is not mine. I have been calling it Toll for forty years.',
        'Ossa rings the big bell. I keep the ones that never got hung. Somebody has to remember what they were for.',
      ],
      after: [
        'The bell rang for you. I heard it through the floor. It has a second note now, and it is not a bell.',
        'I have written your name on the eighth tag. Do not argue. The tag has been empty for forty years.',
      ],
    },
    notice: {
      x: 7,
      y: 5,
      lines: [
        'OSSARY TAGS: weather, wedding, warden, birth, death, road, flood, and one blank tag.',
        'The last tag is blank. A loop of red thread waits beside it, tied and untied many times.',
      ],
      after: [
        'OSSARY TAGS: weather, wedding, warden, birth, death, road, flood, WILDSIGN.',
        'The red thread has been tied. It is not a very good knot, but it is holding.',
      ],
    },
    secret: {
      x: 11,
      y: 7,
      itemId: 'eighth_tag',
      count: 1,
      line: 'A blank brass tag is wrapped in a ringer’s white cloth behind the smallest bell.',
    },
  },
];

export const HUB_ROOMS: Zone[] = ROOM_SPECS.map(buildRoom);

export const HUB_ROOM_SPECS: RoomSpec[] = ROOM_SPECS;

export const HUB_INTERIORS: Record<string, Zone> = Object.fromEntries(
  HUB_ROOMS.map((room) => [room.id, room]),
);

export const HUB_INTERIOR_IDS = new Set(HUB_ROOMS.map((room) => room.id));

export interface HubDoorLink {
  room: string;
  town: string;
  door: { x: number; y: number };
  approach: { x: number; y: number };
  /** The direction the player faces to step from the approach into the door. */
  face: 'up' | 'down' | 'left' | 'right';
  label: string;
}

function facingFrom(door: { x: number; y: number }, approach: { x: number; y: number }): HubDoorLink['face'] {
  if (door.y > approach.y) return 'down';
  if (door.y < approach.y) return 'up';
  return door.x > approach.x ? 'right' : 'left';
}

export const HUB_DOORS: HubDoorLink[] = ROOM_SPECS.map((spec) => ({
  room: spec.id,
  town: spec.town,
  door: spec.door,
  approach: spec.approach,
  face: facingFrom(spec.door, spec.approach),
  label: spec.doorLabel,
}));
