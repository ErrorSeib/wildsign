import type { Zone, ZonePalette } from './zones';

/**
 * The northern reach: towns three through eight.
 *
 * Each town is one screen of road with a shop, a mender, a handful of people and
 * a Warden who holds a sigil. The road north refuses to open until the Warden of
 * the town before it has been beaten, which is the whole progression loop of the
 * second chapter: arrive, talk, heal, shop, win the sigil, move on.
 *
 * Maps are generated from a base street plus rectangular features, so every row
 * is exactly 30 tiles and the road from the south gate to the north gate is
 * always walkable. Gates are warps on the border tiles, which the movement code
 * fires before walkability, so the gate itself can be a tree.
 */

const W = 30;
const H = 20;

interface Patch {
  x: number;
  y: number;
  w: number;
  h: number;
  tile: string;
}

function townTiles(features: Patch[]): string[] {
  const grid: string[][] = [];
  for (let y = 0; y < H; y++) {
    const row: string[] = [];
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      row.push(edge ? 'T' : ',');
    }
    grid.push(row);
  }
  // The high street: four tiles wide, south gate to north gate.
  for (let y = 1; y < H - 1; y++) {
    for (let x = 13; x <= 16; x++) grid[y][x] = '.';
  }
  for (const f of features) {
    for (let y = f.y; y < Math.min(H - 1, f.y + f.h); y++) {
      for (let x = f.x; x < Math.min(W - 1, f.x + f.w); x++) {
        grid[y][x] = f.tile;
      }
    }
  }
  return grid.map((r) => r.join(''));
}

/** A house with a door on its south face, both as tile patches. */
function houses(
  spots: { x: number; y: number; w?: number; h?: number; door?: boolean }[],
): Patch[] {
  const patches: Patch[] = [];
  for (const s of spots) {
    const w = s.w ?? 6;
    const h = s.h ?? 4;
    patches.push({ x: s.x, y: s.y, w, h, tile: 'H' });
    if (s.door !== false) {
      patches.push({ x: s.x + Math.floor(w / 2), y: s.y + h - 1, w: 1, h: 1, tile: 'D' });
    }
  }
  return patches;
}

const saltPalette: ZonePalette = {
  ground: '#9fb0ad',
  groundAlt: '#aebfba',
  path: '#d8cfb6',
  grass: '#7f9a7a',
  water: '#4f8e9c',
  tree: '#436b63',
  wall: '#c3c8bd',
  sky: '#25343a',
};

const copperPalette: ZonePalette = {
  ground: '#8a6f5a',
  groundAlt: '#96795f',
  path: '#c2a173',
  grass: '#6d7a4a',
  water: '#3f6f7a',
  tree: '#3a4a33',
  wall: '#a76f45',
  sky: '#2b211d',
};

const fenPalette: ZonePalette = {
  ground: '#6f8464',
  groundAlt: '#7b906e',
  path: '#b9a478',
  grass: '#4d6b45',
  water: '#4a7f8a',
  tree: '#2f4a35',
  wall: '#8f8064',
  sky: '#202b26',
};

const keepPalette: ZonePalette = {
  ground: '#5f5a5c',
  groundAlt: '#6a6567',
  path: '#9c9184',
  grass: '#4a5a44',
  water: '#3d5560',
  tree: '#2e3630',
  wall: '#7b6a63',
  sky: '#1b1d24',
};

const vaultPalette: ZonePalette = {
  ground: '#3c3530',
  groundAlt: '#443c35',
  path: '#6b5a49',
  grass: '#3a332c',
  water: '#3b4a52',
  tree: '#2a2622',
  wall: '#5a4a3e',
  sky: '#100e0c',
};

const shiftPalette: ZonePalette = {
  ground: '#343b38',
  groundAlt: '#3c443f',
  path: '#6a6c63',
  grass: '#465247',
  water: '#34545c',
  tree: '#252b29',
  wall: '#4a4a43',
  sky: '#0d1110',
};

const bellwetherTiles = townTiles([
  ...houses([
    { x: 2, y: 3 },
    { x: 22, y: 3 },
    { x: 3, y: 12, w: 5, h: 3 },
  ]),
  // Market stalls either side of the high street.
  { x: 9, y: 7, w: 1, h: 1, tile: '=' },
  { x: 10, y: 7, w: 1, h: 1, tile: '=' },
  { x: 19, y: 7, w: 1, h: 1, tile: '=' },
  { x: 20, y: 7, w: 1, h: 1, tile: '=' },
  { x: 8, y: 10, w: 4, h: 2, tile: 'f' },
  { x: 18, y: 10, w: 4, h: 2, tile: 'f' },
  { x: 2, y: 8, w: 6, h: 2, tile: 'g' },
]);

const saltmarchTiles = townTiles([
  ...houses([
    { x: 2, y: 3, w: 5, h: 3 },
    { x: 23, y: 3, w: 5, h: 3 },
  ]),
  // Channels cut in from both sides, crossed by boardwalk.
  { x: 0, y: 9, w: 12, h: 1, tile: 'w' },
  { x: 0, y: 11, w: 12, h: 1, tile: 'w' },
  { x: 17, y: 9, w: 12, h: 1, tile: 'w' },
  { x: 17, y: 11, w: 12, h: 1, tile: 'w' },
  { x: 4, y: 10, w: 3, h: 1, tile: '~' },
  { x: 22, y: 10, w: 3, h: 1, tile: '~' },
  { x: 2, y: 14, w: 8, h: 2, tile: 'g' },
]);

const coppervaleTiles = townTiles([
  ...houses([
    { x: 2, y: 3, w: 7, h: 4 },
    { x: 21, y: 3, w: 6, h: 3 },
    { x: 22, y: 12, w: 5, h: 3 },
  ]),
  { x: 9, y: 9, w: 2, h: 2, tile: 'c' },
  { x: 18, y: 9, w: 2, h: 2, tile: 'c' },
  { x: 2, y: 9, w: 5, h: 3, tile: 'g' },
  { x: 10, y: 6, w: 3, h: 1, tile: '=' },
]);

const highfenTiles = townTiles([
  ...houses([
    { x: 3, y: 3, w: 5, h: 3 },
    { x: 22, y: 4, w: 5, h: 3 },
  ]),
  { x: 0, y: 7, w: 9, h: 3, tile: 'w' },
  { x: 21, y: 12, w: 9, h: 4, tile: 'w' },
  { x: 6, y: 12, w: 6, h: 3, tile: 'g' },
  { x: 18, y: 7, w: 6, h: 2, tile: 'g' },
  { x: 9, y: 5, w: 3, h: 2, tile: 'f' },
]);

const thornhollowTiles = townTiles([
  ...houses([
    { x: 2, y: 3, w: 5, h: 3 },
    { x: 23, y: 3, w: 4, h: 3 },
    { x: 3, y: 14, w: 5, h: 3 },
  ]),
  // Orchard rows: flowers under the trees, grass between them.
  { x: 8, y: 5, w: 3, h: 9, tile: 'f' },
  { x: 19, y: 5, w: 3, h: 9, tile: 'f' },
  { x: 9, y: 4, w: 1, h: 9, tile: 'T' },
  { x: 20, y: 4, w: 1, h: 9, tile: 'T' },
  { x: 2, y: 8, w: 5, h: 3, tile: 'g' },
  { x: 23, y: 8, w: 5, h: 2, tile: 'g' },
  // (A two-tile rail stood here, in front of the house at (3,14). The roof of
  // that house draws over rows 12-13, so the rail was a barrier the player could
  // see but not judge. Removed: it guarded no boundary — the orchard rows and the
  // town trees already are the town's edges.)
]);

const keepTiles = townTiles([
  // The keep: walls, a courtyard, banners, and a gate that is only painted on.
  // The north wall starts on the third row: a roof on the first rows would be
  // cut flat by the frame whenever the camera clamps at the world's north edge.
  { x: 2, y: 3, w: 26, h: 1, tile: 'H' },
  { x: 2, y: 3, w: 1, h: 3, tile: 'H' },
  { x: 27, y: 3, w: 1, h: 3, tile: 'H' },
  { x: 6, y: 3, w: 6, h: 2, tile: 'H' },
  { x: 18, y: 3, w: 6, h: 2, tile: 'H' },
  // The courtyard's 2x2 rail blocks were removed: they enclosed nothing and
  // read as fences guarding no boundary. What remains is the gate lane.
  { x: 2, y: 12, w: 4, h: 3, tile: 'c' },
  { x: 24, y: 12, w: 4, h: 3, tile: 'c' },
  { x: 11, y: 9, w: 8, h: 2, tile: 'f' },
  // The keep gate behind the Provost: a wall with the road running through it.
  { x: 2, y: 4, w: 11, h: 1, tile: 'H' },
  { x: 17, y: 4, w: 11, h: 1, tile: 'H' },
  { x: 2, y: 3, w: 4, h: 1, tile: 'H' },
  { x: 24, y: 3, w: 3, h: 1, tile: 'H' },
  // Gate rails: two short runs framing the approach to the keep gate, so the
  // fence is a lane rather than two loose panels in the courtyard (D53).
  { x: 11, y: 5, w: 1, h: 2, tile: '=' },
  { x: 18, y: 5, w: 1, h: 2, tile: '=' },
  { x: 8, y: 6, w: 4, h: 1, tile: '=' },
  { x: 19, y: 6, w: 4, h: 1, tile: '=' },
]);

export const NORTH_ZONES: Record<string, Zone> = {
  bellwether: {
    id: 'bellwether',
    name: 'Bellwether',
    kind: 'town',
    palette: townPaletteFallback(),
    mood: { tint: '#e8d9a8', alpha: 0.1, weather: 'motes' },
    world: { x: 60, y: -80 },
    encounterRate: 0.1,
    encounters: [
      { species: 'Mossip', min: 14, max: 16, weight: 4 },
      { species: 'Chirpet', min: 14, max: 16, weight: 4 },
      { species: 'Fernick', min: 15, max: 17, weight: 3 },
      { species: 'Breezlet', min: 15, max: 16, weight: 2 },
    ],
    tiles: bellwetherTiles,
    warps: [
      {
        x: 14,
        y: 0,
        to: 'saltmarch',
        tx: 14,
        ty: 18,
        requires: {
          flag: 'sigilBell',
          lines: [
            'The north road out of Bellwether is closed for the bell-lighting.',
            'Warden Iris stands in the square with her hand on the rope. She will not move it for a stranger.',
          ],
        },
      },
      { x: 14, y: 19, to: 'foundry_yard', tx: 14, ty: 1 },
      { x: 25, y: 6, to: 'bell_vault', tx: 6, ty: 8, label: 'the bell vault' },
    ],
    objects: [
      {
        id: 'bell_sign',
        x: 12,
        y: 17,
        kind: 'sign',
        lines: ['BELLWETHER', 'The bell is rung for weather, weddings and wardens. In that order.'],
      },
      {
        id: 'bell_shop',
        x: 10,
        y: 9,
        kind: 'shop',
        name: 'Osric',
        dir: 'down',
        color: '#7a5f8f',
        hair: '#2b2118',
        lines: [
          'Bellwether sees every cart on the north road, so I see every device worth selling.',
          'Take your time. The bell does not ring for browsers.',
        ],
      },
      {
        id: 'bell_mender',
        x: 19,
        y: 9,
        kind: 'mender',
        name: 'Sister Fen',
        dir: 'down',
        color: '#4f6f8a',
        hair: '#cfc6b0',
        lines: ['Bring them in. I mend what the road breaks.'],
      },
      {
        id: 'bell_ringer',
        x: 9,
        y: 12,
        kind: 'npc',
        name: 'Ringer Adda',
        dir: 'up',
        color: '#8a6a3f',
        hair: '#6b5a3a',
        lines: [
          'The bell is older than the town. It was cut from the same stone as the sigils, or so the story goes.',
          'When it rings flat, rain is coming. When it rings twice, someone has died. When it does not ring at all, run.',
          'Ossa kept the vault under the east house. She says the bell has a second note, and the guild never learned it.',
        ],
      },
      {
        id: 'bell_baker',
        x: 12,
        y: 12,
        kind: 'npc',
        name: 'Pell the baker',
        dir: 'left',
        color: '#b07a3f',
        hair: '#3a2a1e',
        lines: [
          'Two loaves for the road and one for the Warden. She does not eat them. She gives them to the bell-keepers.',
          'You are going north? Then you will want the salt road. It is longer and it is the only way.',
        ],
      },
      {
        id: 'bell_child',
        x: 17,
        y: 12,
        kind: 'npc',
        name: 'A boy with a stick',
        dir: 'left',
        color: '#5f8a4a',
        hair: '#2b2118',
        lines: [
          'I have seen a Wildsign. I have! It was taller than the bell and it had no face.',
          'Mum says it was a cart. It was not a cart.',
        ],
      },
      {
        id: 'bell_warden',
        x: 20,
        y: 13,
        kind: 'trainer',
        name: 'Iris',
        dir: 'left',
        color: '#c9a24a',
        hair: '#2f2418',
        trainer: {
          id: 'iris',
          rule: 'rally',
          name: 'Iris',
          title: 'Bell-warden',
          team: [
            { species: 'Warblewing', level: 15 },
            { species: 'Swoopclaw', level: 16 },
          ],
          intro: [
            'The north road is mine to open, and I open it for people who can hold it.',
            'You have the Hollow sigil. That buys you a fight, not a road.',
          ],
          defeat: [
            'All right. The road is yours, and so is this.',
            'The Bell sigil. Ring it once when you come back, and I will know it is you.',
          ],
          win: ['Come back when the bell rings for you.'],
          reward: 900,
          sigil: { flag: 'sigilBell', name: 'Bell', lines: ['You received the BELL SIGIL.'] },
          after: ['Saltmarch is west of the road, on the flats. Mind the tide and the wardens.'],
        },
      },
      {
        id: 'cobb',
        x: 15,
        y: 12,
        kind: 'trainer',
        name: 'Cobb',
        dir: 'down',
        color: '#5a6b7a',
        hair: '#3a2a1a',
        trainer: {
          id: 'cobb',
          name: 'Cobb',
          title: 'Rope-walker',
          team: [
            { species: 'Chirpet', level: 14 },
            { species: 'Breezlet', level: 15 },
          ],
          intro: ['The bell rope is older than the bell.', 'You hold the rope, you fight for it.'],
          defeat: ['The rope stays up.'],
          win: ['Rope held. The bell rings for you.'],
          reward: 380,
          after: ['Ask Nell. She hangs the ropes.'],
        },
      },
      {
        id: 'nell',
        x: 22,
        y: 13,
        kind: 'trainer',
        name: 'Nell',
        dir: 'down',
        color: '#6a5a7a',
        hair: '#2a2a3a',
        trainer: {
          id: 'nell',
          name: 'Nell',
          title: 'Bell-hanger',
          team: [
            { species: 'Mossip', level: 14 },
            { species: 'Fernick', level: 15 },
          ],
          intro: ['Every bell here was hung by hand.', 'Mine are the loud ones.'],
          defeat: ['They ring without you.'],
          win: ['Loud enough. Go on.'],
          reward: 390,
          after: ['The vault door is above the bell.'],
        },
      },
      {
        id: 'bell_cache',
        x: 4,
        y: 7,
        kind: 'item',
        itemId: 'poultice',
        count: 2,
        hidden: true,
        lines: ['A bundle left at the bell-foot for whoever needs it.'],
      },
      {
        id: 'bell_vault_plate',
        x: 24,
        y: 7,
        kind: 'sign',
        lines: [
          'A brass plate, green with weather: BELL VAULT — below. Rope broken, bell sound.',
          'Someone has scratched under it: "Ask Ossa. She still rings it on the quiet."',
        ],
      },
    ],
  },

  bell_vault: {
    id: 'bell_vault',
    name: 'The Bell Vault',
    kind: 'interior',
    palette: vaultPalette,
    mood: { tint: '#d9a06a', alpha: 0.1 },
    tiles: [
      'HHHHHHHHHHHHHHH',
      'H,,,,,,,,,,,,,H',
      'H,,,,,RRR,,,,,H',
      'H,,,,,RRR,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,D,,,,,,H',
      'HHHHHHHHHHHHHHH',
    ],
    warps: [{ x: 6, y: 8, to: 'bellwether', tx: 25, ty: 7, label: 'Up to the market' }],
    objects: [
      {
        id: 'vault_bell',
        x: 6,
        y: 2,
        kind: 'sign',
        lines: [
          'The bell hangs low enough to touch. Its bronze is veined with grey stone, and the clapper is wrapped in rag.',
          'An inscription around the lip: EIGHT CUT THE STONE. ONE STONE REMAINS.',
          'When you put a hand on it, the hum in your chest answers. The bell does not ring. It waits.',
        ],
      },
      {
        id: 'vault_ossa',
        x: 3,
        y: 4,
        kind: 'npc',
        name: 'Ossa',
        dir: 'right',
        color: '#8a6a4a',
        hair: '#d0c8b8',
        lines: [
          'I have been sitting under this bell so long the dust has learned my shape.',
          'You are the one with the thing in your chest. It is loud down here. The bell has been ringing flat since you came down the stairs.',
          'I rang it for forty years. Weather, weddings, wardens. It is cut from the same stone as the sigils, and it knows when one of them is close.',
          'The guild wanted the rope. I told them the bell decides who rings it. They left me the stairs and took the door.',
        ],
      },
      {
        id: 'vault_ledger',
        x: 11,
        y: 4,
        kind: 'sign',
        lines: [
          'A ringer ledger, water-stained. Every name is a bell that was rung for a birth, a death, or a road opening.',
          'The last entry is in a different hand: "A. Vane — first bell of the eighth. Paid in full."',
          'Under it, a child has written: "Cassiel is not a bell."',
        ],
      },
      {
        id: 'vault_cache',
        x: 12,
        y: 2,
        kind: 'item',
        itemId: 'grand_elixir',
        count: 1,
        hidden: true,
        lines: ['A ringer’s satchel, stiff with age, wedged behind the bell frame.'],
      },
      {
        id: 'vault_batticlaw',
        x: 10,
        y: 2,
        kind: 'script',
        script: 'keeper',
        name: 'Batticlaw',
        species: 'Batticlaw',
        level: 26,
        lines: [
          'Something leathery unfolds from the bell frame and hangs there, wings like a torn black sail.',
          'Its jaw is already clicking. The sound comes back off the bronze a half-beat late.',
          'It has been living on the bell’s note. It does not look willing to share.',
        ],
      },
    ],
  },

  drowned_shift: {
    id: 'drowned_shift',
    name: 'The Drowned Shift',
    kind: 'interior',
    palette: shiftPalette,
    mood: { tint: '#93aaa2', alpha: 0.14 },
    tiles: [
      'HHHHHHHHHHHHHHH',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,www,,,,,H',
      'H,,,,,,,,,,,,,H',
      'H,,,,,,D,,,,,,H',
      'HHHHHHHHHHHHHHH',
    ],
    warps: [{ x: 7, y: 8, to: 'slagmoor', tx: 27, ty: 6, label: 'Up to the pumphouse' }],
    objects: [
      {
        id: 'shift_nell',
        x: 3,
        y: 4,
        kind: 'npc',
        name: 'Nell',
        dir: 'right',
        color: '#5f7a72',
        hair: '#c9c1b0',
        lines: [
          'I kept the shift books for the lower seam. Then the spring came through the roof and the Ashguild took the pumps.',
          'Three sluice wheels still work. I can turn one. These hands cannot do three, and the water knows it.',
          'Open all three and the sump will give up what it swallowed. The bear in the silt has been waiting longer than either of us.',
          'Do not tell the guild I let you down here. They would want to know what the water was hiding.',
        ],
      },
      {
        id: 'shift_valve_a',
        x: 3,
        y: 2,
        kind: 'script',
        script: 'shift_valve',
        name: 'Sluice wheel',
        sprite: 'stone',
        lines: [
          'The first wheel is furred with lime and turns under both hands.',
          'A channel under the floor answers with a throaty gulp.',
        ],
      },
      {
        id: 'shift_valve_b',
        x: 7,
        y: 2,
        kind: 'script',
        script: 'shift_valve',
        name: 'Sluice wheel',
        sprite: 'stone',
        lines: [
          'The second wheel has a handle worn smooth by somebody else.',
          'The water in the sump turns a slow circle and drops an inch.',
        ],
      },
      {
        id: 'shift_valve_c',
        x: 11,
        y: 2,
        kind: 'script',
        script: 'shift_valve',
        name: 'Sluice wheel',
        sprite: 'stone',
        lines: [
          'The third wheel sticks, then lets go all at once.',
          'Somewhere below, a chain runs out through a wall and the channel opens.',
        ],
      },
      {
        id: 'shift_sump',
        x: 7,
        y: 5,
        kind: 'script',
        script: 'shift_sump',
        name: 'The sump',
        sprite: 'stone',
      },
      {
        id: 'shift_frostjaw',
        x: 11,
        y: 4,
        kind: 'script',
        script: 'keeper',
        name: 'Frostjaw',
        species: 'Frostjaw',
        level: 26,
        lines: [
          'A long shape lies in the silt, jaw resting on a frozen paw.',
          'It has been here since the water came. It opens one eye and does not get up.',
        ],
      },
      {
        id: 'shift_book',
        x: 11,
        y: 7,
        kind: 'sign',
        lines: [
          'A shift ledger, swollen with damp. The last page is a list of names and a single line: WATER IN THE LOWER SEAM. NO PUMPS.',
          'Under it, in a different hand: "Nell stayed. Ask her about the wheels."',
        ],
      },
    ],
  },

  saltmarch: {
    id: 'saltmarch',
    name: 'Saltmarch',
    kind: 'town',
    palette: saltPalette,
    mood: { tint: '#9fb6c4', alpha: 0.16, weather: 'rain' },
    world: { x: 60, y: -100 },
    encounterRate: 0.1,
    encounters: [
      { species: 'Gulpip', min: 16, max: 18, weight: 4 },
      { species: 'Puddlet', min: 16, max: 17, weight: 3 },
      { species: 'Rayfin', min: 16, max: 18, weight: 3 },
      { species: 'Coralit', min: 17, max: 18, weight: 2 },
      { species: 'Foamwright', min: 17, max: 19, weight: 1 },
    ],
    tiles: saltmarchTiles,
    warps: [
      {
        x: 14,
        y: 0,
        to: 'coppervale',
        tx: 14,
        ty: 18,
        requires: {
          flag: 'sigilSalt',
          lines: [
            'The road turns inland here, and the toll-gate is down.',
            'Warden Odo is on the boardwalk, counting the tide. He opens the gate for sigils, not for smiles.',
          ],
        },
      },
      { x: 14, y: 19, to: 'bellwether', tx: 14, ty: 1 },
    ],
    objects: [
      {
        id: 'salt_sign',
        x: 12,
        y: 17,
        kind: 'sign',
        lines: ['SALTMARCH', 'The tide keeps the town honest. Do not build below the third line.'],
      },
      {
        id: 'salt_shop',
        x: 10,
        y: 8,
        kind: 'shop',
        name: 'Nessa',
        dir: 'down',
        color: '#4f7f8f',
        hair: '#c9c1b0',
        lines: ['Everything here is waterproof, including the prices.'],
      },
      {
        id: 'salt_mender',
        x: 19,
        y: 8,
        kind: 'mender',
        name: 'Mender Quill',
        dir: 'down',
        color: '#6f6f8a',
        hair: '#3a2a1e',
        lines: ['Salt in the wounds is the whole problem. Sit them down and let me work.'],
      },
      {
        id: 'salt_watcher',
        x: 9,
        y: 13,
        kind: 'npc',
        name: 'Tide-watcher',
        dir: 'right',
        color: '#3f6f8a',
        hair: '#b9b3a2',
        lines: [
          'The salt is not for eating. It is for the wards. Every house here has a line of it under the door.',
          'Since the foundry started burning, the tide comes in twice. Nobody knows where the second one comes from.',
        ],
      },
      {
        id: 'salt_ferry',
        x: 12,
        y: 13,
        kind: 'npc',
        name: 'Ferrywoman Rill',
        dir: 'left',
        color: '#8a6a3f',
        hair: '#2c2018',
        lines: [
          'I used to run the flats at low tide. Now I run them at all tides. The water does not argue with the money.',
          'You want the north road? Odo holds the gate. He is a fair man and a hard one.',
        ],
      },
      {
        id: 'salt_child',
        x: 17,
        y: 13,
        kind: 'npc',
        name: 'Salt-child',
        dir: 'left',
        color: '#b07a3f',
        hair: '#3a2a1e',
        lines: ['I can draw the whole coast. I have never seen the sea.', 'It is not the same thing, everyone says.'],
      },
      {
        id: 'salt_warden',
        x: 20,
        y: 12,
        kind: 'trainer',
        name: 'Odo',
        dir: 'left',
        color: '#4f8e9c',
        hair: '#cfc9bb',
        trainer: {
          id: 'odo',
          rule: 'grudge',
          name: 'Odo',
          title: 'Salt-warden',
          team: [
            { species: 'Coralit', level: 17 },
            { species: 'Krakenet', level: 18 },
            { species: 'Foamwright', level: 18 },
          ],
          intro: [
            'Two sigils. You are collecting them the way the tide collects things.',
            'The gate is mine. Show me the third and I will believe the first two.',
          ],
          defeat: [
            'Hm. The tide is turning, then.',
            'Take the Salt sigil. And take this: the road north climbs, and the climb is all the weather there is.',
          ],
          win: ['The sea keeps what it takes. So do I.'],
          reward: 1100,
          sigil: { flag: 'sigilSalt', name: 'Salt', lines: ['You received the SALT SIGIL.'] },
          after: ['Coppervale is fouling the water. Their warden knows it. Ask her about the smell.'],
        },
      },
      {
        id: 'osprey',
        x: 15,
        y: 12,
        kind: 'trainer',
        name: 'Osprey',
        dir: 'down',
        color: '#4a6a6a',
        hair: '#3a3028',
        trainer: {
          id: 'osprey',
          name: 'Osprey',
          title: 'Salt-runner',
          team: [
            { species: 'Gulpip', level: 16 },
            { species: 'Puddlet', level: 16 },
          ],
          intro: ['The salt pans are flat and the wind is not.', 'Run the pans with me.'],
          defeat: ['The pans keep their salt.'],
          win: ['You run them well.'],
          reward: 420,
          after: ['The ferry leaves at dusk.'],
        },
      },
      {
        id: 'bry',
        x: 22,
        y: 13,
        kind: 'trainer',
        name: 'Bry',
        dir: 'down',
        color: '#3a5a6a',
        hair: '#8a5a2a',
        trainer: {
          id: 'bry',
          name: 'Bry',
          title: 'Brine-hand',
          team: [
            { species: 'Rayfin', level: 16 },
            { species: 'Coralit', level: 17 },
          ],
          intro: ['Brine eats boots and it eats patience.', 'Let us see which of us it keeps.'],
          defeat: ['Back to the brine.'],
          win: ['Kept you, then.'],
          reward: 430,
          after: ['Odo sits above the salt line.'],
        },
      },
      {
        id: 'salt_cache',
        x: 24,
        y: 7,
        kind: 'item',
        itemId: 'grand_elixir',
        count: 1,
        hidden: true,
        lines: ['A bottle wedged under a boardwalk, still corked.'],
      },
    ],
  },

  coppervale: {
    id: 'coppervale',
    name: 'Coppervale',
    kind: 'town',
    palette: copperPalette,
    mood: { tint: '#c49a74', alpha: 0.18, weather: 'ash' },
    world: { x: 60, y: -120 },
    encounterRate: 0.12,
    encounters: [
      { species: 'Pebblit', min: 18, max: 19, weight: 4 },
      { species: 'Gneissel', min: 18, max: 20, weight: 3 },
      { species: 'Crabble', min: 18, max: 20, weight: 3 },
      { species: 'Emberling', min: 19, max: 20, weight: 2 },
      { species: 'Sunbloom', min: 18, max: 19, weight: 2 },
    ],
    tiles: coppervaleTiles,
    warps: [
      {
        x: 14,
        y: 0,
        to: 'highfen',
        tx: 14,
        ty: 18,
        requires: {
          flag: 'sigilCopper',
          lines: [
            'The pass north is stacked with slag and shut with a boom.',
            'Warden Tace leans on the boom and looks at your sigils, one by one.',
          ],
        },
      },
      { x: 14, y: 19, to: 'saltmarch', tx: 14, ty: 1 },
    ],
    objects: [
      {
        id: 'copper_sign',
        x: 12,
        y: 17,
        kind: 'sign',
        lines: ['COPPERVALE', 'Copper for the valley, smoke for ourselves.'],
      },
      {
        id: 'copper_shop',
        x: 10,
        y: 8,
        kind: 'shop',
        name: 'Hask',
        dir: 'down',
        color: '#a76f45',
        hair: '#2b2118',
        lines: ['Devices, salves, and one bucket that has never held anything but water.'],
      },
      {
        id: 'copper_mender',
        x: 19,
        y: 8,
        kind: 'mender',
        name: 'Mender Vess',
        dir: 'down',
        color: '#8a5f4a',
        hair: '#c9c1b0',
        lines: ['Everything in this town is either hot or broken. Hold still.'],
      },
      {
        id: 'copper_smelter',
        x: 9,
        y: 13,
        kind: 'npc',
        name: 'Smelter hand',
        dir: 'right',
        color: '#8a5a3a',
        hair: '#1f1b16',
        lines: [
          'We pour the copper into the same molds the Ashguild used for the sigils. Not the same shape. The same molds.',
          'They do not tell us what the shapes are for. We are paid not to ask.',
        ],
      },
      {
        id: 'copper_assayer',
        x: 12,
        y: 13,
        kind: 'npc',
        name: 'Assayer Marn',
        dir: 'left',
        color: '#6f6f6f',
        hair: '#d0c8b8',
        lines: [
          'Eight sigils, eight metals. That is not a coincidence, whatever the guild says.',
          'The eighth is not copper. The eighth was never in the ground.',
        ],
      },
      {
        id: 'copper_child',
        x: 17,
        y: 13,
        kind: 'npc',
        name: 'A girl with a hammer',
        dir: 'left',
        color: '#b07a3f',
        hair: '#3a2a1e',
        lines: ['I can name all eight sigils. Bell, Salt, Copper, Fen, Thorn, Foundry, Hollow and Keep.', 'The Keep one is a secret. I am not supposed to know it.'],
      },
      {
        id: 'copper_warden',
        x: 20,
        y: 12,
        kind: 'trainer',
        name: 'Tace',
        dir: 'left',
        color: '#a76f45',
        hair: '#2c2018',
        trainer: {
          id: 'tace',
          rule: 'rally',
          name: 'Tace',
          title: 'Forge-warden',
          team: [
            { species: 'Emberling', level: 19 },
            { species: 'Gneissel', level: 20 },
            { species: 'Crabble', level: 20 },
          ],
          intro: [
            'Three sigils. You are either very good or very lucky, and I can tell the difference in a fight.',
            'The pass is shut because the smelter is pouring. It stays shut until I say otherwise.',
          ],
          defeat: [
            'Good. Not lucky.',
            'The Copper sigil. The pass is open. Do not breathe too deep until Highfen.',
          ],
          win: ['The pass stays shut. Come back with better lungs.'],
          reward: 1400,
          sigil: { flag: 'sigilCopper', name: 'Copper', lines: ['You received the COPPER SIGIL.'] },
          after: ['Highfen is up in the wet hills. Their warden has been waiting for someone to come this far.'],
        },
      },
      {
        id: 'ansel',
        x: 15,
        y: 12,
        kind: 'trainer',
        name: 'Ansel',
        dir: 'down',
        color: '#7a4a2a',
        hair: '#2a2a2a',
        trainer: {
          id: 'ansel',
          name: 'Ansel',
          title: 'Smelt-hand',
          team: [
            { species: 'Pebblit', level: 18 },
            { species: 'Gneissel', level: 18 },
          ],
          intro: ['Copper runs when it is hot enough.', 'You look hot enough.'],
          defeat: ['The smelt stays cold for you.'],
          win: ['Runs clean. Move on.'],
          reward: 470,
          after: ['Tace counts the ingots at the top.'],
        },
      },
      {
        id: 'rook',
        x: 22,
        y: 11,
        kind: 'trainer',
        name: 'Rook',
        dir: 'down',
        color: '#5a3a2a',
        hair: '#1a1a1a',
        trainer: {
          id: 'rook',
          name: 'Rook',
          title: 'Assay-runner',
          team: [
            { species: 'Crabble', level: 18 },
            { species: 'Emberling', level: 19 },
          ],
          intro: ['Assay says copper. Assay is never wrong.', 'Let me assay you.'],
          defeat: ['Assay says no.'],
          win: ['Copper, with a bit of grit.'],
          reward: 480,
          after: ['The Warden reads the ledger.'],
        },
      },
      {
        id: 'copper_cache',
        x: 27,
        y: 7,
        kind: 'item',
        itemId: 'revive',
        count: 1,
        hidden: true,
        lines: ['A cold box behind the smelter, marked with a warden’s seal.'],
      },
    ],
  },

  highfen: {
    id: 'highfen',
    name: 'Highfen',
    kind: 'town',
    palette: fenPalette,
    mood: { tint: '#8fa89a', alpha: 0.2, weather: 'rain' },
    world: { x: 60, y: -140 },
    encounterRate: 0.12,
    encounters: [
      { species: 'Vinesque', min: 20, max: 21, weight: 4 },
      { species: 'Sunbloom', min: 20, max: 21, weight: 3 },
      { species: 'Puddlet', min: 20, max: 21, weight: 3 },
      { species: 'Driftling', min: 20, max: 22, weight: 2 },
      { species: 'Krakenet', min: 21, max: 22, weight: 1 },
    ],
    tiles: highfenTiles,
    warps: [
      {
        x: 14,
        y: 0,
        to: 'thornhollow',
        tx: 14,
        ty: 18,
        requires: {
          flag: 'sigilFen',
          lines: [
            'The boardwalk north ends at a reeds-gate, tied shut with wet rope.',
            'Warden Maud is standing in the shallows, not looking at you yet.',
          ],
        },
      },
      { x: 14, y: 19, to: 'coppervale', tx: 14, ty: 1 },
      // 0.76.226: the moor's side road opens off both gates of Highfen.
      { x: 1, y: 17, to: 'moor_side_road', tx: 1, ty: 10, label: 'the moor side road' },
      { x: 28, y: 17, to: 'moor_side_road', tx: 38, ty: 10, label: 'the moor side road' },
    ],
    objects: [
      {
        id: 'fen_sign',
        x: 12,
        y: 17,
        kind: 'sign',
        lines: ['HIGHFEN', 'Last fresh water before the pass. Fill everything you have.'],
      },
      {
        id: 'fen_shop',
        x: 10,
        y: 9,
        kind: 'shop',
        name: 'Bram',
        dir: 'down',
        color: '#5f7f5a',
        hair: '#3a3226',
        lines: ['Reeds, rope, salve, orbs. The fen provides the first two and I provide the rest.'],
      },
      {
        id: 'fen_mender',
        x: 19,
        y: 9,
        kind: 'mender',
        name: 'Mender Osprey',
        dir: 'down',
        color: '#4f6f6a',
        hair: '#cfc6b0',
        lines: ['Fen water is clean. Fen air is not. Breathe through your coat and let me work.'],
      },
      {
        id: 'fen_fisher',
        x: 9,
        y: 13,
        kind: 'npc',
        name: 'Fisher with a net',
        dir: 'right',
        color: '#4f7f6a',
        hair: '#2b2118',
        lines: [
          'There is a thing in the fen that is not an Undermon. It has been there since the sigils were cut.',
          'The wardens do not fish here. That tells you everything.',
        ],
      },
      {
        id: 'fen_herbalist',
        x: 12,
        y: 13,
        kind: 'npc',
        name: 'Herbalist Wen',
        dir: 'left',
        color: '#7f8f4a',
        hair: '#c9c1b0',
        lines: [
          'Frostbite grows on the north bank like a weed. It is not a weed. It remembers being part of something.',
          'Take some. It mends what the pass takes.',
        ],
      },
      {
        id: 'fen_child',
        x: 17,
        y: 13,
        kind: 'npc',
        name: 'Child on the boardwalk',
        dir: 'left',
        color: '#8a6a3f',
        hair: '#3a2a1e',
        lines: ['The water goes down to the sea and the sea goes down to the water. That is the whole fen.'],
      },
      {
        id: 'fen_warden',
        x: 20,
        y: 12,
        kind: 'trainer',
        name: 'Maud',
        dir: 'left',
        color: '#4f8a6a',
        hair: '#b9b3a2',
        trainer: {
          id: 'maud',
          rule: 'grudge',
          name: 'Maud',
          title: 'Fen-warden',
          team: [
            { species: 'Vinesque', level: 20 },
            { species: 'Sunbloom', level: 21 },
            { species: 'Puddlet', level: 21 },
          ],
          intro: [
            'Four sigils. The fen has been waiting a long time for someone with four.',
            'I will not open the reeds for a collector. Show me you are not one.',
          ],
          defeat: [
            'You are not a collector. Good.',
            'Take the Fen sigil. Thornhollow is through the reeds, and they will not like your coat.',
          ],
          win: ['The fen keeps its gate. So do I.'],
          reward: 1700,
          sigil: { flag: 'sigilFen', name: 'Fen', lines: ['You received the FEN SIGIL.'] },
          after: ['Thornhollow grows the apples and the grudges. Their warden is the oldest of us.'],
        },
      },
      {
        id: 'lissen',
        x: 15,
        y: 12,
        kind: 'trainer',
        name: 'Lissen',
        dir: 'down',
        color: '#4a5a2a',
        hair: '#2a1a1a',
        trainer: {
          id: 'lissen',
          name: 'Lissen',
          title: 'Peat-cutter',
          team: [
            { species: 'Vinesque', level: 20 },
            { species: 'Sunbloom', level: 20 },
          ],
          intro: ['Peat is older than the road and softer.', 'Cut it, stack it, then fight me for it.'],
          defeat: ['The fen keeps its peat.'],
          win: ['Stacked. Take the path.'],
          reward: 520,
          after: ['Maud sits where the fen ends.'],
        },
      },
      {
        id: 'mab',
        x: 22,
        y: 10,
        kind: 'trainer',
        name: 'Mab',
        dir: 'down',
        color: '#3a4a3a',
        hair: '#6a4a2a',
        trainer: {
          id: 'mab',
          name: 'Mab',
          title: 'Fen-walker',
          team: [
            { species: 'Puddlet', level: 20 },
            { species: 'Krakenet', level: 21 },
          ],
          intro: ['Fen walkers know where the ground is.', 'Bet you do not.'],
          defeat: ['You sink. I walk.'],
          win: ['You know it now.'],
          reward: 530,
          after: ['Do not cross the fen at night.'],
        },
      },
      {
        id: 'fen_cache',
        x: 27,
        y: 11,
        kind: 'item',
        itemId: 'poultice',
        count: 3,
        hidden: true,
        lines: ['A dry bundle under the boardwalk, tied with fen-grass.'],
      },
    ],
  },

  thornhollow: {
    id: 'thornhollow',
    name: 'Thornhollow',
    kind: 'town',
    palette: townPaletteFallback(),
    mood: { tint: '#d8c9a0', alpha: 0.12, weather: 'motes' },
    world: { x: 60, y: -160 },
    encounterRate: 0.12,
    encounters: [
      { species: 'Vinesque', min: 21, max: 22, weight: 4 },
      { species: 'Thistlevine', min: 21, max: 23, weight: 3 },
      { species: 'Sunbloom', min: 21, max: 22, weight: 2 },
      { species: 'Warblewing', min: 21, max: 23, weight: 3 },
      { species: 'Briarwold', min: 23, max: 24, weight: 1 },
    ],
    tiles: thornhollowTiles,
    warps: [
      {
        x: 14,
        y: 0,
        to: 'vesper_keep',
        tx: 14,
        ty: 18,
        requires: {
          flag: 'sigilThorn',
          lines: [
            'The orchard gate is chained, and the chain is grown through with thorn.',
            'Warden Bram is under the oldest tree, waiting to see if you will ask nicely or not at all.',
          ],
        },
      },
      { x: 14, y: 19, to: 'highfen', tx: 14, ty: 1 },
    ],
    objects: [
      {
        id: 'thorn_sign',
        x: 12,
        y: 17,
        kind: 'sign',
        lines: ['THORNHOLLOW', 'Apples, cider, and the last road before the Keep.'],
      },
      {
        id: 'thorn_shop',
        x: 10,
        y: 9,
        kind: 'shop',
        name: 'Cider-man',
        dir: 'down',
        color: '#8a6a3f',
        hair: '#3a2a1e',
        lines: ['I sell orbs and cider. One of them is good for battle.'],
      },
      {
        id: 'thorn_mender',
        x: 19,
        y: 9,
        kind: 'mender',
        name: 'Mender Thorne',
        dir: 'down',
        color: '#6f8a4f',
        hair: '#cfc6b0',
        lines: ['Every hedge here has a thorn in it. Bring me the ones that are still in your Undermon.'],
      },
      {
        id: 'thorn_grower',
        x: 8,
        y: 12,
        kind: 'npc',
        name: 'Orchardist Wenna',
        dir: 'right',
        color: '#7f9a4a',
        hair: '#6b3a24',
        lines: [
          'The trees were planted the year the sigils were cut. They have never once borne fruit the same year twice.',
          'Bram says that is a lesson. I say it is a bad orchard.',
        ],
      },
      {
        id: 'thorn_child',
        x: 12,
        y: 12,
        kind: 'npc',
        name: 'Child in the rows',
        dir: 'left',
        color: '#b07a3f',
        hair: '#2c2018',
        lines: ['If you get lost in the rows, follow the wasps. They always go back to the hive by the gate.'],
      },
      {
        id: 'thorn_warden',
        x: 20,
        y: 13,
        kind: 'trainer',
        name: 'Bram',
        dir: 'left',
        color: '#6f5a3a',
        hair: '#d0c8b8',
        trainer: {
          id: 'bram',
          rule: 'stance',
          name: 'Bram',
          title: 'Hedge-warden',
          team: [
            { species: 'Thistlevine', level: 22 },
            { species: 'Briarwold', level: 23 },
            { species: 'Warblewing', level: 23 },
          ],
          intro: [
            'Five sigils. I held the fifth for forty years and you took the road to it in a season.',
            'The Keep road is behind my hedge. Show me the six you have earned the right to ask for.',
          ],
          defeat: [
            'Forty years, and the hedge opens for a stranger.',
            'Take the Thorn sigil. The Keep is north. Aurel Vane has been counting on no one coming this far.',
          ],
          win: ['The hedge stays shut. Apples next year, maybe.'],
          reward: 2000,
          sigil: { flag: 'sigilThorn', name: 'Thorn', lines: ['You received the THORN SIGIL.'] },
          after: ['Aurel cut the first sigil himself. He kept the eighth. Ask him what it is made of.'],
        },
      },
      {
        id: 'thane',
        x: 15,
        y: 12,
        kind: 'trainer',
        name: 'Thane',
        dir: 'down',
        color: '#3a4a2a',
        hair: '#2a1a1a',
        trainer: {
          id: 'thane',
          name: 'Thane',
          title: 'Thorn-binder',
          team: [
            { species: 'Thistlevine', level: 22 },
            { species: 'Warblewing', level: 22 },
          ],
          intro: ['Thorns grow where nothing else will.', 'That is not a complaint. It is an invitation.'],
          defeat: ['Thorns close.'],
          win: ['Thorns part for you.'],
          reward: 560,
          after: ['Bram is past the hollow.'],
        },
      },
      {
        id: 'ivy',
        x: 22,
        y: 13,
        kind: 'trainer',
        name: 'Ivy',
        dir: 'down',
        color: '#2a4a3a',
        hair: '#4a2a2a',
        trainer: {
          id: 'ivy',
          name: 'Ivy',
          title: 'Briar-runner',
          team: [
            { species: 'Vinesque', level: 22 },
            { species: 'Briarwold', level: 23 },
          ],
          intro: ['I run the briar and the briar runs back.', 'Keep up.'],
          defeat: ['The briar keeps you.'],
          win: ['Kept up.'],
          reward: 570,
          after: ['The keep road starts at the crest.'],
        },
      },
      {
        id: 'thorn_cache',
        x: 4,
        y: 10,
        kind: 'item',
        itemId: 'grand_elixir',
        count: 2,
        hidden: true,
        lines: ['A cider jar with something better than cider in it.'],
      },
    ],
  },

  vesper_keep: {
    id: 'vesper_keep',
    name: 'Vesper Keep',
    kind: 'town',
    palette: keepPalette,
    mood: { tint: '#8890a8', alpha: 0.2, weather: 'ash' },
    world: { x: 60, y: -180 },
    tiles: keepTiles,
    warps: [{ x: 14, y: 19, to: 'thornhollow', tx: 14, ty: 1 }],
    objects: [
      {
        id: 'keep_sign',
        x: 12,
        y: 17,
        kind: 'sign',
        lines: ['VESPER KEEP', 'Seat of the Ashguild. Sigils are counted at the gate.'],
      },
      {
        id: 'keep_shop',
        x: 10,
        y: 8,
        kind: 'shop',
        name: 'Quartermaster Sul',
        dir: 'down',
        color: '#5f5a6b',
        hair: '#2b2118',
        lines: [
          'The Keep sells to wardens and to anyone who has got this far. You have got this far.',
          'No credit. The Provost counts everything, including favours.',
        ],
      },
      {
        id: 'keep_mender',
        x: 19,
        y: 8,
        kind: 'mender',
        name: 'Mender Vane',
        dir: 'down',
        color: '#4f5a6b',
        hair: '#cfc6b0',
        lines: ['I mended his Undermon before he was Provost. I will mend yours now.'],
      },
      {
        id: 'keep_clerk',
        x: 9,
        y: 13,
        kind: 'npc',
        name: 'Clerk of the gate',
        dir: 'right',
        color: '#6f6a5a',
        hair: '#3a3226',
        lines: [
          'Eight sigils. Seven houses. The eighth was never given to a house.',
          'The Provost holds it. He has held it since before the foundry was built.',
        ],
      },
      {
        id: 'keep_guard',
        x: 17,
        y: 13,
        kind: 'npc',
        name: 'Gate-guard',
        dir: 'left',
        color: '#5f6a7a',
        hair: '#2c2018',
        lines: [
          'He does not sleep. He counts. You can hear it through the door at night, like rain on a roof.',
          'If you are going in, go in. The rest of us have to live here.',
        ],
      },
      {
        id: 'keep_child',
        x: 12,
        y: 13,
        kind: 'npc',
        name: 'Keep-child',
        dir: 'left',
        color: '#8a7a5a',
        hair: '#b9b3a2',
        lines: ['The Wildsign is real. My mother saw it on the road and she does not lie about roads.'],
      },
      {
        id: 'provost',
        x: 14,
        y: 6,
        kind: 'trainer',
        name: 'Aurel Vane',
        dir: 'down',
        color: '#7a6a8a',
        hair: '#d8d0c0',
        trainer: {
          id: 'aurel',
          rule: 'sealed-bag',
          name: 'Aurel Vane',
          title: 'Provost of the Ashguild',
          team: [
            { species: 'Swoopclaw', level: 24 },
            { species: 'Krakenet', level: 24 },
            { species: 'Gneissel', level: 25 },
            { species: 'Emberling', level: 25 },
            { species: 'Thistlevine', level: 26 },
            { species: 'Briarwold', level: 27 },
          ],
          intro: [
            'You brought seven sigils into my counting house. I counted them from the window.',
            'Do you know what the eighth is made of? It is made of the part of the Wildsign that could say no.',
            'I have kept it safe for forty years. You will have to take it.',
          ],
          defeat: [
            'Ah. There it is. The eighth.',
            'It was never a sigil at all. It was a promise that the thing could be put back together, and that someone would have to be strong enough to do it.',
            'The north is open. The valley is yours to keep or cut. I am done counting.',
            'END OF CHAPTER TWO.',
          ],
          win: ['Go home. The road will still be shut tomorrow, and so will I.'],
          reward: 12000,
          sigil: {
            flag: 'sigilKeep',
            name: 'Keep',
            lines: ['You received the KEEP SIGIL.', 'Eight of eight. The road north is open, and nothing is holding it shut.'] ,
          },
          after: [
            'The ledger is closed. The Keep is quiet for the first time in forty years.',
            'Whatever you do with the Wildsign now, do not do it in a counting house.',
          ],
        },
      },
      {
        id: 'sable',
        x: 15,
        y: 12,
        kind: 'trainer',
        name: 'Sable',
        dir: 'down',
        color: '#3a3a4a',
        hair: '#1a1a2a',
        trainer: {
          id: 'sable',
          name: 'Sable',
          title: 'Keep-sentry',
          team: [
            { species: 'Swoopclaw', level: 24 },
            { species: 'Gneissel', level: 24 },
          ],
          intro: ['Nothing comes up the keep road unannounced.', 'Announce yourself to two of mine.'],
          defeat: ['The road is closed.'],
          win: ['Announced. The hall is above.'],
          reward: 640,
          after: ['The Provost is in the hall.'],
        },
      },
      {
        id: 'orin',
        x: 22,
        y: 13,
        kind: 'trainer',
        name: 'Orin',
        dir: 'down',
        color: '#4a3a4a',
        hair: '#8a7a3a',
        trainer: {
          id: 'orin',
          name: 'Orin',
          title: 'Hall-runner',
          team: [
            { species: 'Emberling', level: 24 },
            { species: 'Briarwold', level: 24 },
          ],
          intro: ['I run the hall stairs with the trays.', 'Faster than you, likely.'],
          defeat: ['Trays are heavy. You are not.'],
          win: ['Not faster. Good run.'],
          reward: 650,
          after: ['Aurel Vane waits at the top.'],
        },
      },
      {
        id: 'keep_cache',
        x: 26,
        y: 11,
        kind: 'item',
        itemId: 'revive',
        count: 2,
        hidden: true,
        lines: ['A warden’s kit, left on the wall for whoever comes back down.'],
      },
    ],
  },
};

/** Bellwether and Thornhollow keep the valley green; declared after the palettes. */
function townPaletteFallback(): ZonePalette {
  return {
    ground: '#5f8a4a',
    groundAlt: '#6b9852',
    path: '#c9a878',
    grass: '#3f7036',
    water: '#3d80aa',
    tree: '#2b5531',
    wall: '#8d6b4a',
    sky: '#1b2a22',
  };
}
