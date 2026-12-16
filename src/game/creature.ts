import type { Species } from './creatures';
import { getSpecies, movesFor } from './creatures';
import type { Move, StatusName } from './moves';
import { MOVES, getMove } from './moves';

export const MAX_MOVES = 4;

export interface Creature {
  uid: string;
  speciesId: number;
  nickname?: string;
  level: number;
  xp: number;
  hp: number;
  status?: StatusName;
  /** Turns of sleep left, or 0. */
  statusTurns: number;
  pp: Record<string, number>;
  /** The four-slot moveset. Optional so older saves migrate in place. */
  moves?: string[];
  /** Newly learned moves waiting for a player forget/replace decision. */
  pendingMoves?: string[];
}

let uidCounter = 0;
export function uid(): string {
  uidCounter += 1;
  return `c${Date.now().toString(36)}${uidCounter.toString(36)}`;
}

export const MAX_LEVEL = 100;
/** Every starter begins here, one level below the rival's first team. */
export const STARTER_LEVEL = 6;

export function statsOf(c: Creature): { maxHp: number; atk: number; def: number; spd: number } {
  const base = getSpecies(c.speciesId).base;
  const l = c.level;
  return {
    maxHp: Math.floor((base.hp * 2 * l) / 100) + l + 10,
    atk: Math.floor((base.atk * 2 * l) / 100) + 5,
    def: Math.floor((base.def * 2 * l) / 100) + 5,
    spd: Math.floor((base.spd * 2 * l) / 100) + 5,
  };
}

export function makeCreature(speciesId: number, level: number): Creature {
  const species = getSpecies(speciesId);
  const c: Creature = {
    uid: uid(),
    speciesId,
    level,
    xp: 0,
    hp: 0,
    statusTurns: 0,
    pp: {},
  };
  for (const entry of movesFor(species, level)) {
    const mv = getMove(entry.moveId);
    c.pp[mv.id] = mv.pp;
  }
  c.hp = statsOf(c).maxHp;
  normaliseMoves(c);
  return c;
}

/**
 * Bring older saves and hand-edited creatures onto the stored-moveset model.
 * A creature with no `moves` array gets the old derived set once, then keeps
 * whatever the player later chooses. Invalid ids and duplicate pending moves
 * are dropped rather than crashing a battle.
 */
export function normaliseMoves(c: Creature): void {
  const sp = speciesOf(c);
  const fallback = movesFor(sp, c.level).map((m) => m.moveId);
  const stored = Array.isArray(c.moves)
    ? c.moves.filter((id) => typeof id === 'string' && !!MOVES[id]).slice(0, MAX_MOVES)
    : [];
  c.moves = stored.length ? stored : fallback;
  c.pp = c.pp ?? {};
  for (const id of c.moves) {
    if (!(id in c.pp)) c.pp[id] = getMove(id).pp;
  }
  if (Array.isArray(c.pendingMoves)) {
    c.pendingMoves = [
      ...new Set(
        c.pendingMoves.filter(
          (id) => typeof id === 'string' && !!MOVES[id] && !c.moves!.includes(id),
        ),
      ),
    ].slice(0, 8);
    if (!c.pendingMoves.length) delete c.pendingMoves;
  }
}

export function speciesOf(c: Creature): Species {
  return getSpecies(c.speciesId);
}

export function displayName(c: Creature): string {
  return c.nickname ?? speciesOf(c).name;
}

export function movesOf(c: Creature): Move[] {
  const ids = c.moves?.length
    ? c.moves
    : movesFor(speciesOf(c), c.level).map((m) => m.moveId);
  return ids.map((id) => getMove(id));
}

export function ppOf(c: Creature, moveId: string): number {
  return c.pp[moveId] ?? 0;
}

/**
 * 0.76.287: the story road ends around Lv.40. Above that, the long road uses
 * an explicit, testable cost table instead of the story formula. The rule is
 * a multiplier on the same base curve: 1x through Lv.40, then much steeper
 * bands after it so 30 minutes of road gives a few levels, not sixty, and
 * Lv.100 stays a long haul rather than a side effect of the credits.
 */
export const STORY_XP_PEAK_LEVEL = 40;
export const XP_LEVEL_BANDS: readonly { from: number; to: number; multiplier: number }[] = [
  { from: 1, to: STORY_XP_PEAK_LEVEL, multiplier: 1 },
  { from: 41, to: 60, multiplier: 20 },
  { from: 61, to: 80, multiplier: 32 },
  { from: 81, to: 100, multiplier: 48 },
];

export function xpMultiplier(level: number): number {
  const band = XP_LEVEL_BANDS.find((entry) => level >= entry.from && level <= entry.to);
  return band?.multiplier ?? 1;
}

export function xpNeeded(level: number): number {
  const base = Math.floor(18 + level * 44 + level * level * 0.12);
  return Math.floor(base * xpMultiplier(level));
}

export function xpGain(enemy: Creature, trainerBonus: boolean): number {
  const sp = speciesOf(enemy);
  const base = enemy.level * 18 * (sp.total / 250) + 8;
  // The campaign now reaches the high levels, so a late trainer should carry
  // enough XP to keep the story pace without turning early routes into a
  // one-battle-per-level grind. The level term is the main pacing dial.
  const depth = 1 + enemy.level / 22;
  return Math.floor(base * depth * (trainerBonus ? 2.2 : 1.35));
}

export interface LevelUpResult {
  levelsGained: number;
  /** Moves added to a free slot immediately. */
  newMoves: string[];
  /** Moves waiting for a forget/replace choice because all four slots are full. */
  pendingMoves: string[];
  /** Kept for callers that still report silent drops; never populated now. */
  droppedMoves: string[];
}

export function giveXp(c: Creature, amount: number): LevelUpResult {
  normaliseMoves(c);
  const startLevel = c.level;
  const newMoves: string[] = [];
  const pendingMoves: string[] = [];
  let levels = 0;
  if (c.level >= MAX_LEVEL) {
    c.xp = 0;
    return { levelsGained: 0, newMoves, pendingMoves, droppedMoves: [] };
  }
  c.xp += amount;
  while (c.level < MAX_LEVEL && c.xp >= xpNeeded(c.level)) {
    c.xp -= xpNeeded(c.level);
    const prevMax = statsOf(c).maxHp;
    c.level += 1;
    levels += 1;
    const gained = statsOf(c).maxHp - prevMax;
    c.hp = Math.min(statsOf(c).maxHp, c.hp + gained);
  }
  if (c.level >= MAX_LEVEL) c.xp = 0;

  // Only moves whose learn level was crossed in this award are offered. A move
  // the player skipped is not silently re-offered every later level.
  const sp = speciesOf(c);
  for (const entry of sp.learnset) {
    if (entry.level <= startLevel || entry.level > c.level) continue;
    const mv = getMove(entry.moveId);
    if (c.moves!.includes(mv.id) || c.pendingMoves?.includes(mv.id)) continue;
    if (c.moves!.length < MAX_MOVES) {
      c.moves!.push(mv.id);
      if (!(mv.id in c.pp)) c.pp[mv.id] = mv.pp;
      newMoves.push(mv.name);
    } else {
      c.pendingMoves ??= [];
      c.pendingMoves.push(mv.id);
      pendingMoves.push(mv.name);
    }
  }

  return { levelsGained: levels, newMoves, pendingMoves, droppedMoves: [] };
}

/**
 * 0.76.259: level a creature the way a player does. Each level crossed offers its move through `giveXp`, and the offer is
 * taken by replacing the oldest slot - the choice a player makes who wants the new move. The hand-play party uses this same
 * function, so a test party and a played one end with the same set.
 */
export function learnToLevel(c: Creature, level: number): void {
  let guard = 0;
  while (c.level < level && guard < 200) {
    giveXp(c, xpNeeded(c.level));
    guard += 1;
  }
  while (c.pendingMoves?.length) {
    const learningId = c.pendingMoves.shift()!;
    if (!c.moves || !c.moves.length) normaliseMoves(c);
    c.moves![0] = learningId;
    c.pp[learningId] = getMove(learningId).pp;
  }
  if (c.level > level) c.level = level;
  c.hp = statsOf(c).maxHp;
}

export function isFainted(c: Creature): boolean {
  return c.hp <= 0;
}

export function healHp(c: Creature, amount: number): number {
  const max = statsOf(c).maxHp;
  const before = c.hp;
  c.hp = Math.min(max, c.hp + amount);
  return c.hp - before;
}

export function reviveCreature(c: Creature, fraction: number): void {
  c.hp = Math.max(1, Math.floor(statsOf(c).maxHp * fraction));
  c.status = undefined;
  c.statusTurns = 0;
}

export function clearStatus(c: Creature): void {
  c.status = undefined;
  c.statusTurns = 0;
}

export function restCreature(c: Creature): void {
  c.hp = statsOf(c).maxHp;
  clearStatus(c);
  for (const mv of movesOf(c)) c.pp[mv.id] = mv.pp;
}

export interface RefreshMovesResult {
  /** New moves that fit into free slots immediately. */
  learned: string[];
  /** New species moves waiting for a forget/replace choice. */
  pending: string[];
  /** Kept for callers that still report silent drops; never populated now. */
  dropped: string[];
}

/**
 * Handle a species change without erasing the player's build. Old moves stay
 * put; moves the evolved body can now learn are added if there is room, or
 * queued for the same post-battle choice as a level-up. `beforeMoveIds` is
 * accepted for compatibility with older callers and tests.
 */
export function refreshMoves(
  c: Creature,
  beforeMoveIds: string[],
  previousSpeciesId?: number,
): RefreshMovesResult {
  void beforeMoveIds;
  normaliseMoves(c);
  const sp = speciesOf(c);
  // Moves the old body could already learn were offered before evolution; do
  // not nag the player about a skipped move again just because the art changed.
  const previouslyAvailable = previousSpeciesId
    ? new Set(movesFor(getSpecies(previousSpeciesId), c.level).map((m) => m.moveId))
    : null;
  const learned: string[] = [];
  const pending: string[] = [];
  for (const entry of sp.learnset) {
    if (entry.level > c.level) continue;
    const mv = getMove(entry.moveId);
    if (previouslyAvailable?.has(mv.id)) continue;
    if (c.moves!.includes(mv.id) || c.pendingMoves?.includes(mv.id)) continue;
    if (c.moves!.length < MAX_MOVES) {
      c.moves!.push(mv.id);
      if (!(mv.id in c.pp)) c.pp[mv.id] = mv.pp;
      learned.push(mv.name);
    } else {
      c.pendingMoves ??= [];
      c.pendingMoves.push(mv.id);
      pending.push(mv.name);
    }
  }
  return { learned, pending, dropped: [] };
}
