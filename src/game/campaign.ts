import type { Zone } from './zones';

/**
 * The authored teams were written for a campaign that ended around Lv. 27.
 * 0.76.285: after Cairn Hollow, each story target follows the authored peak + 3
 * (the same margin Millrace 7->10 and Slagmoor Road 13->16 already used). The
 * old 32, 40, 48 ... 100 table lifted whole zones far above the road party:
 * Ashgate wilds became Lv27-30 and Bell-Warden Iris became Lv45/48 against the
 * Lv15-23 party that reaches Bellwether. Raising those targets also lifted
 * every wild band, because `localBossLevel` reads the built trainer peak.
 *
 * Cairn Hollow stays at 24 (its Lv19-22 wild band is intended). From Ashgate
 * on, the target tracks the authored team: Ashgate 18, Foundry Yard 20,
 * Bellwether 19, Saltmarch 21, Coppervale 23, Highfen 24, Thornhollow 26,
 * Vesper Keep 30. Coyle's targeted override keeps the Foundry's live peak at
 * Lv18. The level cap is still reached after the credits through the long road
 * in `levels.ts`; no creature, move, reward or wild table is changed here.
 *
 * Keep this table ordered by the walk. The smoke test pins the curve so a later
 * zone cannot silently climb away from the authored road again.
 */
/** The route order and each zone's built peak; the key order is the walk order. */
export const TARGET_PEAK: Record<string, number> = {
  millrace_path: 10,
  slagmoor_road: 16,
  cairn_hollow: 24,
  ashgate: 18,
  foundry_yard: 20,
  bellwether: 19,
  saltmarch: 21,
  coppervale: 23,
  highfen: 24,
  thornhollow: 26,
  vesper_keep: 30,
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
// 0.76.285: Keeper Wander is the third story catch. Ashgate's trainer factor lifted Wander's authored Lv16
// to Lv32, far above the party that arrives with the two caught keepers; Lv16 keeps the authored keeper fight.
const KEEPER_LEVEL_OVERRIDES: Record<string, number> = { keeper_sunder: 13, keeper_wander: 16 };

/**
 * 0.76.292: Sunder's Lv13 Fault Line (and Quarry Crush) one-shot both members of the
 * two-member Pass 55 party (Spriglet Lv8 27 HP, Mossip Lv4 19 HP). When exactly two
 * partners stand against a keeper listed here, its damaging moves are softened so
 * no single move can sweep the party. Three or more partners, Hush and Wander are
 * unchanged.
 */
export const SMALL_PARTY_KEEPER_DAMAGE_SCALE: Record<string, number> = { Sunder: 0.2 };

export function smallPartyKeeperScale(speciesName: string, partySize: number): number {
  if (partySize !== 2) return 1;
  return SMALL_PARTY_KEEPER_DAMAGE_SCALE[speciesName] ?? 1;
}

// 0.76.285: Coyle is the story Warden of the Foundry Yard. Its authored Lv15/16/17 team was lifted by the
// yard factor 40/17 to Lv35/38/40, beating the Lv12-19 story party that arrives after the Cairn fusion;
// the authored team keeps the sealed-bag Warden fight and leaves the rest of the yard alone.
const TRAINER_TEAM_OVERRIDES: Record<string, number[]> = { coyle: [15, 16, 17] };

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
          const fixedTeam = TRAINER_TEAM_OVERRIDES[object.id];
          return {
            ...object,
            trainer: {
              ...object.trainer,
              team: object.trainer.team.map((member, i) => ({
                ...member,
                level: fixedTeam?.[i] ?? lift(member.level),
              })),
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
