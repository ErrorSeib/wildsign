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
