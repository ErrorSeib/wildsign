import { ZONES } from './zones';
import type { Zone } from './zones';

/**
 * The order a player walks the valley. Each open route's wild band is set from
 * that route's own strongest trainer. 0.76.285: the old running maximum carried
 * Cairn Hollow's intended Lv24 over Ashgate and every later route, so lowering
 * Ashgate's trainers alone still left its grass at Lv19-22. A route with its own
 * trainers now sets its own boss; a trainerless or non-wild map keeps the last
 * peak only as a fallback.
 */
const WALK_ORDER = [
  'alder_hollow',
  'millrace_path',
  'slagmoor_road',
  'slagmoor',
  'cairn_hollow',
  'ashgate',
  'foundry_yard',
  'bellwether',
  'saltmarch',
  'coppervale',
  'highfen',
  'thornhollow',
  'vesper_keep',
] as const;

function trainerPeak(zone: Zone): number {
  let peak = 0;
  for (const object of zone.objects) {
    for (const member of object.trainer?.team ?? []) peak = Math.max(peak, member.level);
  }
  return peak;
}

const BOSS_LEVEL = new Map<string, number>();
let carried = 5;
for (const zoneId of WALK_ORDER) {
  const zone = ZONES[zoneId];
  if (!zone) continue;
  const peak = trainerPeak(zone);
  if (zone.encounters?.length) {
    // An open route follows its own boss. Cairn's Lv24 is intended for Cairn and
    // must not hold Ashgate (or any later route) above the party road.
    if (peak > 0) carried = peak;
  } else {
    // Towns, interiors and the Keep have no grass of their own; keep the high-water
    // mark for callers that ask them for a level.
    carried = Math.max(carried, peak);
  }
  BOSS_LEVEL.set(zoneId, carried);
}

/** The strongest trainer in an area, including the boss that locks the road. */
export function localBossLevel(zoneId: string): number {
  const known = BOSS_LEVEL.get(zoneId);
  if (known !== undefined) return known;
  const zone = ZONES[zoneId];
  if (!zone) return 5;
  const peak = trainerPeak(zone);
  if (peak > 0) return peak;
  const wildPeak = Math.max(0, ...(zone.encounters ?? []).map((e) => e.max));
  return wildPeak > 0 ? wildPeak + 2 : 5;
}

/**
 * Wild creatures sit two to five levels under the local boss. The authored
 * min/max still decides which species is the strong one in the area; only the
 * band is moved, so a rare lategame spawn stays at the top of its route.
 *
 * `scripts/smoke.ts` pins this rule ("the wild band is 2-5 levels under the
 * local boss"). Narrowing the bottom of the band to cut the low-end grind was
 * tried in v0.70.0 and reverted the same session: the rule is pinned on purpose
 * and the test is the correct place for it to be argued, not worked around.
 */
export function wildBand(zoneId: string): { low: number; high: number } {
  const boss = localBossLevel(zoneId);
  const high = Math.max(2, boss - 2);
  const low = Math.max(2, boss - 5);
  return { low, high: Math.max(low, high) };
}

/** Map an authored encounter range into the area's boss-relative wild band. */
export function wildLevel(zoneId: string, authoredMin: number, authoredMax: number): number {
  const zone = ZONES[zoneId];
  const band = wildBand(zoneId);
  const encounters = zone?.encounters ?? [];
  const authoredLow = Math.min(authoredMin, ...encounters.map((e) => e.min));
  const authoredHigh = Math.max(authoredMax, ...encounters.map((e) => e.max));
  const midpoint = (authoredMin + authoredMax) / 2;
  const fraction =
    authoredHigh <= authoredLow ? 0.5 : (midpoint - authoredLow) / (authoredHigh - authoredLow);
  const base = band.low + Math.round(fraction * (band.high - band.low));
  const wobble = Math.random() < 0.2 ? -1 : Math.random() > 0.8 ? 1 : 0;
  return Math.max(band.low, Math.min(band.high, base + wobble));
}

/**
 * The party's typical level, used by the long road. The median means one
 * Lv. 100 carry does not drag every encounter to the cap while a newly caught
 * creature is being trained; a solo or fully capped party still anchors at
 * 100. An empty party is treated as level 1.
 */
export function partyAnchorLevel(levels: number[]): number {
  const valid = levels
    .filter((level) => Number.isFinite(level) && level > 0)
    .sort((a, b) => a - b);
  if (!valid.length) return 1;
  const middle = Math.floor(valid.length / 2);
  const median =
    valid.length % 2 === 1
      ? valid[middle]
      : Math.round((valid[middle - 1] + valid[middle]) / 2);
  return Math.max(1, Math.min(100, median));
}

/**
 * Early routes ease below the party anchor; the last route keeps the full cap.
 * The easing only starts once the party is high enough for the long road to
 * matter, so a mixed party training a new catch still stays near its own band.
 */
const FULL_ANCHOR_ZONES = new Set(['thornhollow', 'vesper_keep']);
const POSTGAME_EASE = new Map<string, number>(
  WALK_ORDER.map((zoneId, index) => [
    zoneId,
    FULL_ANCHOR_ZONES.has(zoneId) ? 0 : Math.max(0, 6 - Math.floor(index / 2)),
  ]),
);

function postgameEase(zoneId: string, anchorLevel: number): number {
  const zoneEase = POSTGAME_EASE.get(zoneId) ?? 0;
  const levelEase = Math.max(0, Math.floor((Math.round(anchorLevel) - 20) / 10));
  return Math.min(zoneEase, levelEase);
}

/**
 * After the credits, the valley keeps pace with the player instead of staying
 * at its authored story band. This is the long road to the level cap: a rare
 * species still sits at the top of its local table, but the whole table moves
 * with the party's median level, up to 100. Early routes ease down a few levels
 * so catching there is not a cap fight; the late route keeps Lv. 100 reachable.
 * It is deliberately a wild rule rather than a new battle facility or a second
 * region.
 */
export function postgameWildLevel(
  zoneId: string,
  anchorLevel: number,
  authoredMin: number,
  authoredMax: number,
): number {
  const encounters = ZONES[zoneId]?.encounters ?? [];
  const authoredLow = Math.min(authoredMin, ...encounters.map((e) => e.min));
  const authoredHigh = Math.max(authoredMax, ...encounters.map((e) => e.max));
  const midpoint = (authoredMin + authoredMax) / 2;
  const fraction =
    authoredHigh <= authoredLow ? 0.5 : (midpoint - authoredLow) / (authoredHigh - authoredLow);
  // Preserve the authored rarity spread as a small offset, then let the wild
  // level follow the party. The wobble keeps a route from feeling quantised.
  const rarityOffset = Math.round(fraction * 2) - 1;
  const wobble = Math.random() < 0.2 ? -1 : Math.random() > 0.8 ? 1 : 0;
  const level = Math.round(anchorLevel) - postgameEase(zoneId, anchorLevel) + rarityOffset + wobble;
  return Math.max(2, Math.min(100, level));
}

/**
 * 0.76.287: after the credits, trainers walk the same road as the party.
 * The ordinary band is one to three levels under the highest party member;
 * novice route trainers sit a little lower (three to five under); Sable,
 * Wardens and named rule trainers stand at the party's peak. Authored level
 * is always the floor and the cap is 100, matching the wild rule.
 */
export type PostgameTrainerBand = 'novice' | 'regular' | 'peak';

export const POSTGAME_TRAINER_BANDS: Record<PostgameTrainerBand, { low: number; high: number }> = {
  novice: { low: 3, high: 5 },
  regular: { low: 1, high: 3 },
  peak: { low: 0, high: 0 },
};
export const NOVICE_TRAINER_AUTHORED_PEAK = 12;

/** Which long-road band a trainer belongs to, from the authored team and role. */
export function postgameTrainerBand(def: {
  id: string;
  rule?: unknown;
  sigil?: unknown;
  team: { level: number }[];
}): PostgameTrainerBand {
  if (def.id === 'sable' || def.rule || def.sigil) return 'peak';
  const peak = Math.max(0, ...def.team.map((member) => member.level));
  return peak <= NOVICE_TRAINER_AUTHORED_PEAK ? 'novice' : 'regular';
}

/** One post-credit enemy level, with the authored level as the floor. */
export function postgameTrainerLevel(
  highestPartyLevel: number,
  authoredLevel: number,
  def: { id: string; rule?: unknown; sigil?: unknown; team: { level: number }[] },
  random: () => number = Math.random,
): number {
  const band = POSTGAME_TRAINER_BANDS[postgameTrainerBand(def)];
  const offset = band.low + Math.floor(Math.max(0, Math.min(0.999999, random())) * (band.high - band.low + 1));
  const tracked = Math.max(1, Math.round(highestPartyLevel)) - offset;
  return Math.max(authoredLevel, Math.min(100, tracked));
}
