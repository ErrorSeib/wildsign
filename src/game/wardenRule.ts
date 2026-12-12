/**
 * The Warden rules (0.76.201).
 *
 * A run has eight Warden fights and, before this file, every one of them was the same fight: four moves, a
 * switch, a bag, and whatever the team happened to be. A Warden now carries one rule, and the rule changes how
 * the fight is played, not how hard it is.
 *
 * Three qualities every rule here must have:
 *
 *   - readable: one short line, shown in the battle intro and marked in the HUD for the whole fight, so it is
 *     never a surprise;
 *   - winnable: no rule stops the player from attacking, switching or running, and none of them can take a
 *     fight the player would otherwise win;
 *   - fixed: the rule comes from the data, not from a roll, so two players meet the same Warden.
 */

export type WardenRuleId = 'stance' | 'sealed-bag' | 'rally' | 'grudge';

export interface WardenRule {
  id: WardenRuleId;
  /** The name the HUD shows. */
  name: string;
  /** One line, read in the intro and in the log when it first lands. */
  line: string;
  /** What the player loses or faces, in one clause, for the HUD chip. */
  hud: string;
}

export const WARDEN_RULES: Record<WardenRuleId, WardenRule> = {
  stance: {
    id: 'stance',
    name: 'Held Stance',
    line: 'It plants itself and raises its guard: its Defence starts one stage up.',
    hud: 'guard up',
  },
  'sealed-bag': {
    id: 'sealed-bag',
    name: 'Sealed Bag',
    line: 'No items this fight. The Warden will not let you reach into the bag.',
    hud: 'no items',
  },
  rally: {
    id: 'rally',
    name: 'Rally Cry',
    line: 'Every third turn it rallies: its Attack rises one stage.',
    hud: 'rallies every 3rd turn',
  },
  grudge: {
    id: 'grudge',
    name: 'Long Grudge',
    line: 'Once, when it is down to a third, it mends a little and keeps standing.',
    hud: 'mends once',
  },
};

export function ruleById(id: string | undefined): WardenRule | undefined {
  if (!id) return undefined;
  return (WARDEN_RULES as Record<string, WardenRule>)[id];
}
