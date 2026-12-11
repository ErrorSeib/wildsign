import type { Move } from './moves';

/**
 * How a damaging move is thrown, chosen from the move it already is.
 *
 * Nothing is stored: the kind is read from the move's id and power, so an old
 * save and a new species both answer the same question. The four kinds sit at
 * four powers, which means the cheapest four moves a creature learns cover all
 * of them - a player meets plain, charge, risk and timing before leaving the
 * first route, not after the credits.
 *
 *   plain  - the light move. Resolves on the press; no meter, no waiting.
 *   charge - hold to build, let go. Pays 1.65 in a narrow band, less either side.
 *   risk   - one coin at printed odds. 1.9 or the floor, never the middle.
 *   timing - the strike bar the game already had, for the heavy moves.
 */
export type StrikeKind = 'plain' | 'timing' | 'charge' | 'risk';

export const KIND_LABEL: Record<StrikeKind, string> = {
  plain: 'Plain',
  timing: 'Timing',
  charge: 'Charge',
  risk: 'Risk',
};

/** The sentence under the kind chip on the move row. */
export function kindHint(kind: StrikeKind, power: number): string {
  if (kind === 'plain') return 'lands on the press';
  if (kind === 'charge') return 'hold to build';
  if (kind === 'risk') return `${Math.round(riskChanceOf(power) * 100)}% ×${RISK_WIN}`;
  return 'stop the light';
}

export function strikeKindOf(move: Pick<Move, 'id' | 'kind' | 'power'>): StrikeKind | null {
  if (move.kind !== 'damage' || move.power <= 0) return null;
  // Story moves keep the bar: they are not picks, and a coin on the last hit of
  // the campaign would be a joke at the player's expense.
  if (move.id === 'unsealing') return 'timing';
  // Struggle is what you press when there is nothing left to choose.
  if (move.id === 'struggle') return 'plain';
  if (move.power <= 45) return 'plain';
  if (move.power <= 60) return 'charge';
  if (move.power <= 75) return 'risk';
  return 'timing';
}

export const RISK_WIN = 1.9;
export const RISK_LOSS = 0.7;

/**
 * The coin's odds, from the move's own power: a heavier risk move is a worse
 * bet, and the card prints the number it will actually roll. Floored to a whole
 * 5 % so the printed odds are the rolled odds, and held between 20 % and 60 %
 * so no picked move is ever a mistake to press.
 */
export function riskChanceOf(power: number): number {
  const raw = Math.min(0.6, Math.max(0.2, 0.8 - power / 220));
  return Math.round(raw * 20) / 20;
}

/** A charge is built over this long, in ms, for a full bar. */
export const CHARGE_BUILD_MS = 900;

export interface ChargeBand {
  mult: number;
  label: string;
}

/**
 * Three bands, all of them useful. A tap still hits; holding just past the gold
 * is the clean hit; holding until the bar overflows is a wasted swing. The band
 * is drawn from this one function so the gold on the track and the number the
 * store receives cannot disagree.
 */
export function chargeBand(frac: number): ChargeBand {
  if (frac < 0.55) return { mult: 0.9, label: 'Short' };
  if (frac <= 0.85) return { mult: 1.65, label: 'Clean' };
  return { mult: 0.7, label: 'Over' };
}
