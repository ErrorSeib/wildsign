import type { Zone } from './zones';

/**
 * The authored teams were written for a campaign that ended around Lv. 27.
 * The battle system has supported Lv. 100 since v0.32, so the story curve is
 * lifted here instead of leaving the last twenty levels to post-game grinding.
 *
 * Each zone's strongest trainer team is lifted to its target peak. The rest of
 * the zone's teams scale with it, preserving the authored gaps between a route
 * trainer, a Warden and the local keepers; an optional keeper cannot outrank
 * the area boss. Wild levels are not listed here: `levels.ts` already places
 * them two to three levels below the trainer peak.
 *
 * Keep this table ordered by the walk. `levels.ts` also carries a peak forward,
 * so a later zone can never fall below a fight the player has already cleared.
 *
 * This is also the last pass over the assembled map - `BASE_ZONES`,
 * `NORTH_ZONES` and `TOWN_DECOR` are merged before it runs - so the one place a
 * placement authored under an older rule gets corrected belongs here too. See
 * `LAYOUT_FIXES`.
 */
/** The route order and each zone's built peak; the key order is the walk order. */
export const TARGET_PEAK: Record<string, number> = {
  millrace_path: 10,
  slagmoor_road: 16,
  cairn_hollow: 24,
  ashgate: 32,
  foundry_yard: 40,
  bellwether: 48,
  saltmarch: 56,
  coppervale: 64,
  highfen: 72,
  thornhollow: 80,
  vesper_keep: 100,
};

/**
 * Juno is built in the store rather than in a zone table. Her first fight is a
 * tutorial rival: the starter is L6, so her counter is L6 too.
 */
export const RIVAL_LEVEL = 6;

const LEVEL_CAP = 100;

/**
 * 0.76.283: Keeper Sunder is a story catch, met by the party the story produces
 * after Wat (Spriglet L10, Mossip L9, Pebblit L13, one Warden Seal). Cairn's
 * trainer factor lifted his authored L14 to L22, which one-shot that party.
 * L13 matches the party's lead and leaves his moves, AI and hollow reward alone.
 */
const KEEPER_LEVEL_OVERRIDES: Record<string, number> = { keeper_sunder: 13 };

/**
 * Placements that no longer work under a rule added after they were authored.
 *
 * Props became solid in v0.66. `rook_bench` was written onto the doorstep of
 * Rook's workshop before that, and it does not sit there alone: the town
 * signpost at (7,7) seals the other half of the approach. Between them they
 * made the game's first objective reachable only by a twenty-step detour that
 * nothing in the town hints at (BL-088). The bench moves one house over, into
 * the lane at (9,5): still a bench by the workshops, no longer in the doorway.
 *
 * `scripts/content-audit.ts` walks the assembled town and fails if the doorstep
 * stops being a direct walk, so a later map edit cannot quietly undo this.
 */
const LAYOUT_FIXES: { zone: string; id: string; x: number; y: number }[] = [
  { zone: 'alder_hollow', id: 'rook_bench', x: 9, y: 5 },
];

function applyLayoutFixes(zones: Record<string, Zone>): Record<string, Zone> {
  let fixed: Record<string, Zone> | undefined;
  for (const fix of LAYOUT_FIXES) {
    const zone = (fixed ?? zones)[fix.zone];
    if (!zone) continue;
    const target = zone.objects.find((object) => object.id === fix.id);
    if (!target || (target.x === fix.x && target.y === fix.y)) continue;
    if (!fixed) fixed = { ...zones };
    fixed[fix.zone] = {
      ...zone,
      objects: zone.objects.map((object) =>
        object.id === fix.id ? { ...object, x: fix.x, y: fix.y } : object,
      ),
    };
  }
  return fixed ?? zones;
}

function trainerPeakOf(zone: Zone): number {
  let peak = 0;
  for (const object of zone.objects) {
    for (const member of object.trainer?.team ?? []) peak = Math.max(peak, member.level);
  }
  return peak;
}

/**
 * Returns a scaled copy of every zone with a target. The source data stays as
 * the author wrote it, which keeps the route's internal level relationships
 * visible and lets the target table be tuned without editing ninety numbers.
 */
export function scaleCampaignTrainers(zones: Record<string, Zone>): Record<string, Zone> {
  const scaled: Record<string, Zone> = {};
  for (const [id, zone] of Object.entries(zones)) {
    const target = TARGET_PEAK[id];
    const peak = trainerPeakOf(zone);
    if (!target || peak <= 0) {
      scaled[id] = zone;
      continue;
    }
    const factor = target / peak;
    const lift = (level: number) =>
      Math.max(1, Math.min(LEVEL_CAP, target, Math.round(level * factor)));
    scaled[id] = {
      ...zone,
      objects: zone.objects.map((object) => {
        const keeperLevel = KEEPER_LEVEL_OVERRIDES[object.id];
        if (keeperLevel !== undefined) {
          return { ...object, level: keeperLevel };
        }
        if (object.trainer) {
          return {
            ...object,
            trainer: {
              ...object.trainer,
              team: object.trainer.team.map((member) => ({ ...member, level: lift(member.level) })),
            },
          };
        }
        if (typeof object.level === 'number') {
          return { ...object, level: lift(object.level) };
        }
        return object;
      }),
    };
  }
  return applyLayoutFixes(scaled);
}
