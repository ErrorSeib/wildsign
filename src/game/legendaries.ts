import type { Creature } from './creature';
import { makeCreature, speciesOf } from './creature';
import { KEEPER_NAMES, WILDSIGN_NAME, speciesByName } from './creatures';
import { MAX_LEVEL } from './creature';

/**
 * The three keepers can be put back together at the Cairn above Alder Hollow,
 * where the first Seal was cut. The fusion is reversible: the keepers can be
 * split back out, but the Wildsign is the only one that keeps the levels.
 */
export function canFuse(list: Creature[]): boolean {
  return KEEPER_NAMES.every((name) => list.some((c) => speciesOf(c).name === name));
}

export function missingKeepers(list: Creature[]): string[] {
  return KEEPER_NAMES.filter((name) => !list.some((c) => speciesOf(c).name === name));
}

export interface FusionResult {
  wildsign: Creature;
  consumed: string[];
}

export function fuseKeepers(list: Creature[]): FusionResult | null {
  if (!canFuse(list)) return null;
  const keepers = KEEPER_NAMES.map(
    (name) => list.find((c) => speciesOf(c).name === name) as Creature,
  );
  const level = Math.min(MAX_LEVEL, Math.max(...keepers.map((c) => c.level)) + 2);
  return {
    wildsign: makeCreature(speciesByName(WILDSIGN_NAME).id, level),
    consumed: keepers.map((c) => c.uid),
  };
}
