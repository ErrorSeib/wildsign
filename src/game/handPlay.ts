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
