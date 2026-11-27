import { ZONES } from './zones';
import type { Zone } from './zones';

/**
 * The order a player walks the valley. The wild level band is set from the
 * strongest local trainer, carried forward so a later area never drops back
 * below a fight the player has already cleared.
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
  carried = Math.max(carried, trainerPeak(zone));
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
 * After the credits, the valley keeps pace with the player instead of staying
 * at its authored story band. This is the long road to the level cap: a rare
 * species still sits at the top of its local table, but the whole table moves
 * with the player's strongest partner, up to 100. It is deliberately a wild
 * rule rather than a new battle facility or a second region.
 */
export function postgameWildLevel(
  zoneId: string,
  strongestLevel: number,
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
  const level = Math.round(strongestLevel) + rarityOffset + wobble;
  return Math.max(2, Math.min(100, level));
}
