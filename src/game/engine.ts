import type { Creature } from './creature';
import { movesOf, speciesOf, statsOf } from './creature';
import { getItem } from './items';
import type { Move, StatusName } from './moves';
import { STRUGGLE } from './moves';
import type { TypeName } from './types';
import { effectiveness, typeMult } from './types';
import type { Weather } from './weather';
import { weatherMultiplier } from './weather';

export interface Stages {
  atk: number;
  def: number;
  spd: number;
}

export function newStages(): Stages {
  return { atk: 0, def: 0, spd: 0 };
}

export function stageMult(stage: number): number {
  const table: Record<number, number> = {
    [-3]: 0.4,
    [-2]: 0.5,
    [-1]: 0.66,
    [0]: 1,
    [1]: 1.5,
    [2]: 2,
    [3]: 2.5,
  };
  return table[Math.max(-3, Math.min(3, stage))] ?? 1;
}

/** Burn and frostbite sap the attack stat, as in the old games. */
export function statusAttackModifier(status?: StatusName): number {
  return status === 'burn' || status === 'frostbite' ? 0.75 : 1;
}

export interface DamageResult {
  damage: number;
  eff: number;
  crit: boolean;
  /** The zone's weather favoured this move's type. */
  boosted: boolean;
}

export function calcDamage(
  attacker: Creature,
  defender: Creature,
  move: Move,
  attackerStages: Stages,
  defenderStages: Stages,
  weather?: Weather,
): DamageResult {
  const a = statsOf(attacker);
  const d = statsOf(defender);
  const atk = Math.max(
    1,
    Math.floor(a.atk * stageMult(attackerStages.atk) * statusAttackModifier(attacker.status)),
  );
  const def = Math.max(1, Math.floor(d.def * stageMult(defenderStages.def)));
  const eff = effectiveness(move.type, speciesOf(defender).types);
  const crit = Math.random() < 0.0625;
  const roll = 0.85 + Math.random() * 0.15;
  const boost = weatherMultiplier(weather, move.type);
  let dmg = ((2 * attacker.level) / 5 + 2) * move.power * (atk / def) / 50 + 2;
  dmg *= eff * (crit ? 1.5 : 1) * roll * boost;
  return { damage: Math.max(1, Math.floor(dmg)), eff, crit, boosted: boost > 1 };
}

export function deviceMultiplier(deviceId: string, targetTypes: TypeName[]): number {
  const item = getItem(deviceId);
  const power = item.devicePower ?? 1;
  if (!item.type) return power;
  let mult = 1;
  if (targetTypes.includes(item.type)) {
    mult = 3;
  } else {
    const best = Math.max(...targetTypes.map((t) => typeMult(item.type!, t)));
    if (best > 1) mult = 1.6;
    else if (best < 1) mult = 0.7;
  }
  return mult * power;
}

export function statusCatchBonus(status?: StatusName): number {
  if (!status) return 1;
  if (status === 'sleep' || status === 'frostbite') return 2;
  return 1.5;
}

export function catchChance(target: Creature, deviceId: string): number {
  if (getItem(deviceId).guaranteed) return 1;
  const max = statsOf(target).maxHp;
  const hpFactor = (3 * max - 2 * Math.max(0, target.hp)) / (3 * max);
  const sp = speciesOf(target);
  const a =
    hpFactor *
    (sp.catchRate / 255) *
    deviceMultiplier(deviceId, sp.types) *
    statusCatchBonus(target.status);
  return Math.max(0.02, Math.min(0.96, a));
}

export function chooseFoeMove(foe: Creature, target: Creature): Move {
  const usable = movesOf(foe).filter((m) => (foe.pp[m.id] ?? 0) > 0);
  if (!usable.length) return STRUGGLE;
  const scored = usable.map((m) => {
    let score = 10;
    if (m.kind === 'damage') {
      score = m.power * effectiveness(m.type, speciesOf(target).types);
    } else if (m.kind === 'status') {
      score = target.status ? 2 : 65;
    } else if (m.kind === 'heal') {
      score = foe.hp < statsOf(foe).maxHp * 0.4 ? 55 : 2;
    } else if (m.kind === 'buff') {
      score = 28;
    } else if (m.kind === 'debuff') {
      score = 24;
    }
    return { move: m, score: score * (0.75 + Math.random() * 0.5) };
  });
  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 1 && Math.random() < 0.22) return scored[1].move;
  return scored[0].move;
}

/** Order of action: speed stage matters, paralysis cripples. */
export function speedOf(c: Creature, stages: Stages): number {
  const base = statsOf(c).spd * stageMult(stages.spd);
  return c.status === 'paralysis' ? base * 0.5 : base;
}
