/**
 * The hand play's starting party (0.76.233).
 *
 * The play driver walks the far moor the way a player does. By the time a player reaches the gate they have caught two
 * creatures and grown the starter a few levels, so the driver needs the same party or it fights a wall the game never
 * meant it to fight. The party is given by a hook that is off unless the page is opened with `?handplay=1` on a dev
 * build: a normal run can never reach it, and `handPlayAllowed` is the only gate on it.
 */
// The starter is Rook's and comes first. These two are the ones a player would have caught by the gate.
// 0.76.246: the party stays at 17. Raising it to 24 was tried and did not help the mold step: a Cinderpup in the yard
// takes a few points from a hit at either level, so the levels were left as they were.
export const HAND_PLAY_PARTY: { species: string; level: number }[] = [
  { species: 'Thistlewick', level: 17 },
  { species: 'Breezlet', level: 17 },
];

export function handPlayAllowed(search: string, dev: boolean): boolean {
  return dev === true && /(^|\?|&)handplay=1(&|$)/.test(search);
}

/** The level the hand play walks at by default: the party a player has by the gate. */
export const HAND_PLAY_LEVEL = 17;

/**
 * 0.76.248: one chain leads into an area that expects a different party. `foundry_yard` is a level-40 area, so its wilds
 * sit in the 35-37 band and a level-17 party cannot bring one into the catch band. The mold chain walks at the bottom of
 * that band; every other chain keeps the flat level. Nothing here touches the field.
 */
export const HAND_PLAY_ZONE_LEVEL: Record<string, number> = {
  foundry_yard: 35,
};

/** The party's level for a zone: the zone's own band where one is set, the flat level everywhere else. */
export function handPlayLevelFor(zoneId: string): number {
  return HAND_PLAY_ZONE_LEVEL[zoneId] ?? HAND_PLAY_LEVEL;
}

/**
 * 0.76.250: the story's own party level, per area. A chain walks one area; the story walks the route, so the party has to
 * be the party a player would have when they arrive. These are the authored peaks of `src/game/campaign.ts`, one step
 * under the area's strongest trainer, so a fight is a fight and not a wall.
 */
export const STORY_ZONE_LEVEL: Record<string, number> = {
  alder_hollow: 10,
  workshop: 10,
  millrace_path: 10,
  slagmoor_road: 16,
  slagmoor: 16,
  cairn_hollow: 24,
  ashgate: 32,
  quarry_office: 32,
  foundry_yard: 40,
  bellwether: 48,
  saltmarch: 56,
  coppervale: 64,
  highfen: 72,
  thornhollow: 80,
  vesper_keep: 100,
};

/** The party's level for a story area: the area's peak, and the flat level when the area is not on the route. */
export function storyLevelFor(zoneId: string): number {
  return STORY_ZONE_LEVEL[zoneId] ?? HAND_PLAY_LEVEL;
}
