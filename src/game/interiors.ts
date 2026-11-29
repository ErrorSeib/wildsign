import type { DecorDef, Interactable, WarpDef, Zone, ZonePalette } from './zones';

/**
 * The shared interior kit.
 *
 * Every facade door in the northern hubs used to end at a line of copy. This
 * file gives those doors the same room grammar instead: a walled shell, built-in
 * furniture, a lit landmark, a doormat, a working exit, and three authored
 * pieces of business (a person with a want, a notice that changes after a story
 * flag, and one hidden reward).
 *
 * The furniture is deliberately a tile in the shell rather than a prop: it is
 * solid, it never overlaps a door or a person, and the collision sweep can see
 * exactly what a player sees. Decor is still used for the warm, non-blocking
 * things — lamps, a plant, a net rack — so a room reads as lived in without
 * turning its floor into a maze.
 */
export type RoomFurniture = 'bunk' | 'shelf' | 'counter';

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
  palette: ZonePalette;
  mood: { tint: string; alpha: number };
  furniture: RoomFurniture;
  landmark: DecorDef['kind'];
  /** The story flag that changes this room's people and notices. */
  flag: string;
  person: {
    name: string;
    color: string;
    hair: string;
    dir: 'up' | 'down' | 'left' | 'right';
    want: string[];
    after: string[];
  };
  notice: {
    lines: string[];
    after: string[];
  };
  secret: {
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

/**
 * One shell for all thirteen rooms. The built-in furniture changes with the
 * trade, but the walks, the mat and the exit are the same, which is what makes
 * the rooms read as places in one world rather than thirteen puzzles.
 */
function roomTiles(furniture: RoomFurniture): string[] {
  const builtIn = furniture === 'bunk' ? 'H,bb,,,bb,H' : 'H,kk,,,kk,H';
  return [
    'HHHHHHHHHHH',
    'H,,,,,,,,,H',
    builtIn,
    'H,,,,,,,,,H',
    'H,,,,,,,,,H',
    'H,,,,M,,,,H',
    'H,,,,D,,,,H',
    'HHHHHHHHHHH',
  ];
}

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
  const rest = (): DecorDef[] => [
    { id: `${spec.id}_lamp`, x: 1, y: 1, kind: 'lamp' },
    { id: `${spec.id}_landmark`, x: 5, y: 1, kind: spec.landmark },
    { id: `${spec.id}_barrel`, x: 1, y: 4, kind: 'barrel' },
    { id: `${spec.id}_bench`, x: 6, y: 4, kind: 'bench' },
    { id: `${spec.id}_pot`, x: 8, y: 1, kind: 'planter' },
  ];

  const objects: Interactable[] = [
    {
      id: `${spec.id}_person`,
      x: 2,
      y: 3,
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
      x: 7,
      y: 3,
      kind: 'sign',
      lines: spec.notice.lines,
      stateLines: [{ flag: spec.flag, lines: spec.notice.after }],
    },
    {
      id: `${spec.id}_secret`,
      x: 9,
      y: 5,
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
    tiles: roomTiles(spec.furniture),
    warps: [doorWarp(spec)],
    objects,
    decor: rest(),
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
    palette: bellPalette,
    mood: { tint: '#e0bd76', alpha: 0.14 },
    furniture: 'shelf',
    landmark: 'stall',
    flag: 'sigilBell',
    person: {
      name: 'Orin',
      color: '#8a6a3f',
      hair: '#3d2c1f',
      dir: 'right',
      want: [
        'Orin is halfway up a ladder, holding a lamp he cannot reach the wick of.',
        'I need a dry wick and a second pair of hands. The rain has got into every lamp on the west row.',
        'Iris rings the bell for the whole town. Nobody rings anything for the people who keep the lamps lit.',
      ],
      after: [
        'The bell rang clear tonight. I lit the whole west row without a match going out.',
        'Whatever you did, it reached the glass. That is not a thing lamps usually do.',
      ],
    },
    notice: {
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
      itemId: 'poultice',
      count: 2,
      line: 'A tin of dry wicks and a poultice are wedged behind the oil drum.',
    },
  },
  {
    id: 'bell_wool_loft',
    name: 'The Wool Loft',
    town: 'bellwether',
    door: { x: 5, y: 14 },
    approach: { x: 5, y: 15 },
    doorLabel: 'the wool loft',
    palette: bellPalette,
    mood: { tint: '#e7cda0', alpha: 0.15 },
    furniture: 'bunk',
    landmark: 'laundry',
    flag: 'sigilBell',
    person: {
      name: 'Sena',
      color: '#8f6a5a',
      hair: '#5a3a24',
      dir: 'left',
      want: [
        'Sena is carding a fleece that has gone stiff with damp. The wheel complains every turn.',
        'I need a dry bobbin and someone to turn the wheel without talking. The rain has got into the wool.',
        'The bell-keepers take the good fleece. The rest of us make do with what the weather leaves.',
      ],
      after: [
        'A clean note came down through the floorboards when the bell rang. The whole fleece stood up.',
        'I have a dry bobbin. I do not have anyone to turn the wheel. Sit down. You will do.',
      ],
    },
    notice: {
      lines: [
        'A tally of fleeces: seven for the bell-keepers, two for the loft, one for the Warden.',
        'The last line is written smaller: “Enough for a coat if nobody grows.”',
      ],
      after: [
        'A tally of fleeces: seven for the bell-keepers, two for the loft, one for the Warden.',
        'A new line has been added in Sena’s blunt hand: “Enough for a coat and a half. Nobody grew.”',
      ],
    },
    secret: {
      itemId: 'salve',
      count: 2,
      line: 'A jar of salve is tucked beneath the loose board by the wool basket.',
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
    palette: saltPalette,
    mood: { tint: '#9fc6d2', alpha: 0.14 },
    furniture: 'shelf',
    landmark: 'laundry',
    flag: 'sigilSalt',
    person: {
      name: 'Gale',
      color: '#4f7f8a',
      hair: '#b9b3a2',
      dir: 'right',
      want: [
        'Gale mends nets with the door open so the rain can heckle.',
        'I need a coil of dry twine and a hand with these knots. The tide took the last coil and most of my patience.',
        'Odo can hold a gate. He cannot hold a net. That is the difference between wardens and fishers.',
      ],
      after: [
        'Odo opened the gate. I can hear the north road from here. It sounds like a different sea.',
        'The twine dried overnight. The knots held. I am calling that a good week and not asking for another.',
      ],
    },
    notice: {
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
      itemId: 'poultice',
      count: 2,
      line: 'A waterproof packet is knotted under the net bench, still dry.',
    },
  },
  {
    id: 'salt_brine_house',
    name: 'The Brine House',
    town: 'saltmarch',
    door: { x: 25, y: 5 },
    approach: { x: 25, y: 6 },
    doorLabel: 'the brine house',
    palette: saltPalette,
    mood: { tint: '#a8c0bc', alpha: 0.16 },
    furniture: 'counter',
    landmark: 'well',
    flag: 'sigilSalt',
    person: {
      name: 'Briny',
      color: '#6f7f74',
      hair: '#d0c8b8',
      dir: 'left',
      want: [
        'Briny keeps the salt-boiling kettle at a rolling whisper. The lid is furred white.',
        'I need a cup of fresh water. The second tide has salted the kettle, and the kettle is all I have.',
        'The first tide makes salt. The second one makes no sense. Nobody in this town will say that out loud.',
      ],
      after: [
        'The second tide did not come in today. The kettle tastes like rain.',
        'I have boiled the same water three times and it is still water. Do you know how rare that is here?',
      ],
    },
    notice: {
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
      itemId: 'grand_elixir',
      count: 1,
      line: 'A bottle of clean spring water, labelled in a hand that is not Briny’s.',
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
    palette: copperPalette,
    mood: { tint: '#d6a06e', alpha: 0.16 },
    furniture: 'shelf',
    landmark: 'stall',
    flag: 'sigilCopper',
    person: {
      name: 'Lode',
      color: '#8a6a4a',
      hair: '#2b2118',
      dir: 'right',
      want: [
        'Lode has eight dishes on the bench and one empty one.',
        'I need a clean sample of the eighth metal. Something that is not copper, not slag, and not another sigil.',
        'The guild brings me the same seven shapes every season. They think an assayer cannot count.',
      ],
      after: [
        'Tace opened the pass. The smoke is thinning. Bring me that sample and I will believe the rest.',
        'The empty dish is still empty. But it is a different kind of empty now. It is waiting.',
      ],
    },
    notice: {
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
      itemId: 'revive',
      count: 1,
      line: 'A cold box under the bench holds a revive and a folded assay slip.',
    },
  },
  {
    id: 'copper_dye_works',
    name: 'The Dye Works',
    town: 'coppervale',
    door: { x: 5, y: 6 },
    approach: { x: 5, y: 7 },
    doorLabel: 'the dye works',
    palette: copperPalette,
    mood: { tint: '#c88f6a', alpha: 0.14 },
    furniture: 'counter',
    landmark: 'stall',
    flag: 'sigilCopper',
    person: {
      name: 'Pigment',
      color: '#8f5f7a',
      hair: '#2c2018',
      dir: 'left',
      want: [
        'Pigment is stirring a vat the colour of a bruise. The room smells of iron and wet wool.',
        'I need a jar of rain, not ash. Every vat I open has a grey skin on it by morning.',
        'The smelter says the ash is good for the cloth. The smelter does not have to wear the cloth.',
      ],
      after: [
        'The water ran clear this morning. First time since the smelter lit.',
        'I have dyed a whole bolt bell-blue. It is the colour I have been trying to make for six years.',
      ],
    },
    notice: {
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
      itemId: 'poultice',
      count: 2,
      line: 'A dry packet of poultice is tucked between the dye jars.',
    },
  },
  {
    id: 'copper_mold_loft',
    name: 'The Mold Loft',
    town: 'coppervale',
    door: { x: 24, y: 14 },
    approach: { x: 24, y: 15 },
    doorLabel: 'the mold loft',
    palette: copperPalette,
    mood: { tint: '#c1855c', alpha: 0.15 },
    furniture: 'shelf',
    landmark: 'crate',
    flag: 'sigilCopper',
    person: {
      name: 'Cinder',
      color: '#7a5a4a',
      hair: '#1f1b16',
      dir: 'right',
      want: [
        'Cinder has a wall of molds: seven sigil shapes, seven empty pegs.',
        'I need a blank mold that has not been used for a sigil. The guild took the last one and poured a road sign in it.',
        'Every shape on this wall is a thing the valley is supposed to remember. I would like to make something nobody has to remember.',
      ],
      after: [
        'Tace says the pass is open. I have been pouring the same eight shapes for years.',
        'Today I poured a cup. It holds water. It is not a sigil. It is the best thing I have made in a decade.',
      ],
    },
    notice: {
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
      itemId: 'grand_elixir',
      count: 1,
      line: 'A cooled mold holds a stoppered bottle, hidden from the guild’s count.',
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
    palette: fenPalette,
    mood: { tint: '#a9c0a2', alpha: 0.16 },
    furniture: 'shelf',
    landmark: 'planter',
    flag: 'sigilFen',
    person: {
      name: 'Mallow',
      color: '#6f8a5a',
      hair: '#c9c1b0',
      dir: 'right',
      want: [
        'Mallow is sorting leaves into three piles and arguing with all of them.',
        'I need a frostbite leaf that has not been spoken to. The fen keeps answering the ones I bring back.',
        'Everything here remembers being part of something else. The leaves. The water. The Warden. Me, some mornings.',
      ],
      after: [
        'The reeds are open. The water tastes like rain again, not iron.',
        'Take the dry jar. It is the first medicine I have made this season that does not argue back.',
      ],
    },
    notice: {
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
      itemId: 'poultice',
      count: 3,
      line: 'A jar of poultice is buried in the dry leaf bin.',
    },
  },
  {
    id: 'fen_reed_loft',
    name: 'The Reed Loft',
    town: 'highfen',
    door: { x: 24, y: 6 },
    approach: { x: 24, y: 7 },
    doorLabel: 'the reed loft',
    palette: fenPalette,
    mood: { tint: '#9caf98', alpha: 0.15 },
    furniture: 'bunk',
    landmark: 'laundry',
    flag: 'sigilFen',
    person: {
      name: 'Weir',
      color: '#5f7f6a',
      hair: '#3a3226',
      dir: 'left',
      want: [
        'Weir is tying reeds into bundles that will not stay tied.',
        'I need a dry knot a child could untie. The fen rope swells and locks by noon.',
        'Maud opens the reeds for wardens. The rest of us wait for the water to decide.',
      ],
      after: [
        'Maud opened the reeds. I can cut the north bank this year without asking the water first.',
        'The knots are still wet. But they are knots. I will take the win.',
      ],
    },
    notice: {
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
      itemId: 'salve',
      count: 2,
      line: 'A dry salve tin is wedged between the reed bundles.',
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
    palette: thornPalette,
    mood: { tint: '#d6b47e', alpha: 0.14 },
    furniture: 'shelf',
    landmark: 'barrel',
    flag: 'sigilThorn',
    person: {
      name: 'Pip',
      color: '#8a6a3f',
      hair: '#3a2a1e',
      dir: 'right',
      want: [
        'Pip is tapping a barrel and listening like it owes him money.',
        'I need a barrel that does not remember last year. Every cask in this cellar tastes of the same bad harvest.',
        'Bram says the orchard is a lesson. I would like one year that is not a lesson.',
      ],
      after: [
        'The hedge opened. The apples came down sweet this morning, all at once.',
        'I do not know what to do with a good year. I have opened a cask and I am sitting here, terrified of wasting it.',
      ],
    },
    notice: {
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
      itemId: 'grand_elixir',
      count: 1,
      line: 'A cider jar with a wax seal hides something stronger than cider.',
    },
  },
  {
    id: 'thorn_grafting_shed',
    name: 'The Grafting Shed',
    town: 'thornhollow',
    door: { x: 25, y: 5 },
    approach: { x: 25, y: 6 },
    doorLabel: 'the grafting shed',
    palette: thornPalette,
    mood: { tint: '#c9a878', alpha: 0.15 },
    furniture: 'shelf',
    landmark: 'planter',
    flag: 'sigilThorn',
    person: {
      name: 'Briar',
      color: '#6f5a3a',
      hair: '#6b3a24',
      dir: 'left',
      want: [
        'Briar is binding a cutting to an old root with hands that have done it ten thousand times.',
        'I need a cutting from the oldest tree. The one Bram will not name. He says it is not ready.',
        'It has been not ready for forty years. I would like to see it be ready once.',
      ],
      after: [
        'Bram opened the road. The old tree is flowering out of season.',
        'I took a cutting. It is in the root stock now. Do not tell him until it takes.',
      ],
    },
    notice: {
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
      itemId: 'revive',
      count: 1,
      line: 'A revive is tucked into the root stock, wrapped in oilcloth.',
    },
  },
  {
    id: 'thorn_press_room',
    name: 'The Press Room',
    town: 'thornhollow',
    door: { x: 5, y: 16 },
    approach: { x: 5, y: 17 },
    doorLabel: 'the press room',
    palette: thornPalette,
    mood: { tint: '#bf9a68', alpha: 0.14 },
    furniture: 'counter',
    landmark: 'crate',
    flag: 'sigilThorn',
    person: {
      name: 'Stem',
      color: '#7f6a3f',
      hair: '#2c2018',
      dir: 'right',
      want: [
        'Stem is leaning on a press-board that has swollen into a shallow bowl.',
        'I need a press-board that has not swollen. The whole room smells of last year’s apples and this year’s rain.',
        'The Keep road is north. I have never been. I have pressed every apple between here and there, though.',
      ],
      after: [
        'The last road is open. I can smell the Keep from the press. It smells like cold iron and paper.',
        'I am not going. Somebody has to press what grows here. But I like knowing the road is there.',
      ],
    },
    notice: {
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
      itemId: 'poultice',
      count: 3,
      line: 'A dry packet is pressed flat under the spare boards.',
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
    palette: vaultPalette,
    mood: { tint: '#d9a06a', alpha: 0.12 },
    furniture: 'shelf',
    landmark: 'well',
    flag: 'sigilBell',
    person: {
      name: 'Toll',
      color: '#8a7a5a',
      hair: '#d0c8b8',
      dir: 'left',
      want: [
        'Toll is oiling a row of small bells, none of which have clappers.',
        'I need a name for the eighth bell. Every other bell has one. The eighth has only a shape.',
        'Ossa rings the big bell. I keep the ones that never got hung. Somebody has to remember what they were for.',
      ],
      after: [
        'The bell rang for you. I heard it through the floor. It has a second note now, and it is not a bell.',
        'I have written your name on the eighth tag. Do not argue. The tag has been empty for forty years.',
      ],
    },
    notice: {
      lines: [
        'OSSARY TAGS: weather, wedding, warden, birth, death, road, flood, —',
        'The last tag is blank. A loop of red thread waits beside it, tied and untied many times.',
      ],
      after: [
        'OSSARY TAGS: weather, wedding, warden, birth, death, road, flood, WILDSIGN.',
        'The red thread has been tied. It is not a very good knot, but it is holding.',
      ],
    },
    secret: {
      itemId: 'grand_elixir',
      count: 1,
      line: 'Behind the smallest bell, a bottle is wrapped in a ringer’s white cloth.',
    },
  },
];

export const HUB_ROOMS: Zone[] = ROOM_SPECS.map(buildRoom);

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
