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
 * them two to five levels below the trainer peak.
 *
 * Keep this table ordered by the walk. `levels.ts` also carries a peak forward,
 * so a later zone can never fall below a fight the player has already cleared.
 */
const TARGET_PEAK: Record<string, number> = {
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

/** Juno is built in the store rather than in a zone table. */
export const RIVAL_LEVEL = 10;

const LEVEL_CAP = 100;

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
  return scaled;
}
