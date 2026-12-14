/**
 * The rules the story run keeps, in one place so the driver and the smoke check read the same rule.
 * 0.76.259: a lost story fight ends the run at that aim. A run that walks past a fight it lost proves nothing.
 */

/** A fight's place in the run. A loss stops at the aim; a win carries on. */
export function fightOutcome(won, aim, zone, who, said) {
  if (won) return { stop: false, goal: aim ?? null };
  return { stop: true, goal: aim ?? `${zone}/${who}`, where: `${zone}, ${who}`, why: 'lost the fight', said };
}

/**
 * A goal that reads a save flag counts only if the run earned it. A flag already in the save when the run started came from an
 * earlier run, so it is stale and does not count.
 */
export function countsGoal(goal, flags, bornWith) {
  if (!goal.flag) return { ok: true, stale: false, why: 'no flag: read from the run' };
  if (!flags[goal.flag]) return { ok: false, stale: false, why: 'not in the save' };
  if ((bornWith ?? []).includes(goal.flag)) return { ok: false, stale: true, why: 'in the save before this run started' };
  return { ok: true, stale: false, why: 'earned in this run' };
}

/**
 * The score a move gets when the driver is attacking a foe, or holding back on a wild it means to catch. A move with no power
 * is not an attack: it must never score, or a party that holds a status move spends its turns doing nothing to the foe.
 */
export function attackScore(move, eff, { light = false } = {}) {
  const power = move.power ?? 0;
  if (power <= 0) return -Infinity;
  return eff * 1000 + (light ? -power : power);
}

/** A turn that leaves the foe's HP where it was did no damage, so the weaken has stalled and the throws must take over. */
export function weakenStalled(before, after) {
  return !(after < before);
}

/** Every aim still open at the end, by name. The final check reads this, so a partial pass cannot look like a pass. */
export function openAims(goals, done) {
  return goals.filter((goal) => !done(goal)).map((goal) => goal.id);
}

/** The one failure line. It names every open aim and how many there are, or nothing when the run is clean. */
export function runFailure(open) {
  if (!open.length) return null;
  return `story=false: ${open.length} aim${open.length === 1 ? '' : 's'} open: ${open.join(', ')}`;
}
