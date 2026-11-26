import type { Species } from './creatures';
import { getSpecies, movesFor } from './creatures';
import type { Move, StatusName } from './moves';
import { getMove } from './moves';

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
}

let uidCounter = 0;
export function uid(): string {
  uidCounter += 1;
  return `c${Date.now().toString(36)}${uidCounter.toString(36)}`;
}

export const MAX_LEVEL = 60;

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
  return c;
}

export function speciesOf(c: Creature): Species {
  return getSpecies(c.speciesId);
}

export function displayName(c: Creature): string {
  return c.nickname ?? speciesOf(c).name;
}

export function movesOf(c: Creature): Move[] {
  return movesFor(speciesOf(c), c.level).map((m) => getMove(m.moveId));
}

export function ppOf(c: Creature, moveId: string): number {
  return c.pp[moveId] ?? 0;
}

export function xpNeeded(level: number): number {
  return Math.floor(30 + level * level * 2.2) + level * 4;
}

export function xpGain(enemy: Creature, trainerBonus: boolean): number {
  const sp = speciesOf(enemy);
  const base = enemy.level * 14 * (sp.total / 250) + 8;
  return Math.floor(base * (trainerBonus ? 1.5 : 1));
}

export interface LevelUpResult {
  levelsGained: number;
  newMoves: string[];
  /** Moves that fell out of the four-slot set when a new one arrived. */
  droppedMoves: string[];
}

export function giveXp(c: Creature, amount: number): LevelUpResult {
  const before = new Set(movesOf(c).map((m) => m.id));
  let levels = 0;
  if (c.level >= MAX_LEVEL) {
    c.xp = 0;
    return { levelsGained: 0, newMoves: [], droppedMoves: [] };
  }
  c.xp += amount;
  while (c.level < MAX_LEVEL && c.xp >= xpNeeded(c.level)) {
    c.xp -= xpNeeded(c.level);
    const prevMax = statsOf(c).maxHp;
    c.level += 1;
    levels += 1;
    const gained = statsOf(c).maxHp - prevMax;
    c.hp = Math.min(statsOf(c).maxHp, c.hp + gained);
    const sp = speciesOf(c);
    for (const entry of movesFor(sp, c.level)) {
      const mv = getMove(entry.moveId);
      if (!(mv.id in c.pp)) c.pp[mv.id] = mv.pp;
    }
  }
  if (c.level >= MAX_LEVEL) c.xp = 0;
  const after = movesOf(c).map((m) => m.id);
  const droppedMoves = [...before]
    .filter((id) => !after.includes(id))
    .map((id) => getMove(id).name);
  return {
    levelsGained: levels,
    newMoves: after.filter((id) => !before.has(id)).map((id) => getMove(id).name),
    droppedMoves,
  };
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
  learned: string[];
  /** Moves the new body no longer knows. Never replaced silently. */
  dropped: string[];
}

/**
 * Re-derive the moveset after a species change (evolution). The caller passes
 * the moves the creature knew before the change, because its species has
 * already been swapped by the time this runs.
 */
export function refreshMoves(c: Creature, beforeMoveIds: string[]): RefreshMovesResult {
  const sp = speciesOf(c);
  const wanted = movesFor(sp, c.level).map((m) => m.moveId);
  const before = new Set(beforeMoveIds);
  const learned: string[] = [];
  const next: Record<string, number> = {};
  for (const id of wanted) {
    const mv = getMove(id);
    next[id] = c.pp[id] ?? mv.pp;
    if (!before.has(id)) learned.push(mv.name);
  }
  const dropped = beforeMoveIds.filter((id) => !(id in next)).map((id) => getMove(id).name);
  c.pp = next;
  return { learned, dropped };
}
