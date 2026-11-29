import { SECRET_STARTER, SPECIES, STARTERS, speciesByName } from './creatures';
import type { Species } from './creatures';
import { ZONES } from './zones';

/**
 * The order a player can meet the guide's creatures.
 *
 * This is walk order, not map coordinates: the Hollow and the millrace come
 * before the moor, the Ashgate opens the foundry, and the northern towns follow
 * their sigil gates. Interiors are last because their trainers can carry a
 * creature long before the wild table does.
 */
const PROGRESSION = [
  'alder_hollow',
  'millrace_path',
  'slagmoor_road',
  'slagmoor',
  'drowned_shift',
  'cairn_hollow',
  'ashgate',
  'foundry_yard',
  'bellwether',
  'saltmarch',
  'coppervale',
  'highfen',
  'thornhollow',
  'vesper_keep',
  'bell_vault',
  'workshop',
  'brann_house',
  'tamsin_house',
  'quarry_office',
  'counting_room',
] as const;

interface FirstSeen {
  zone: number;
  /** Wild encounter weight; trainer/static sightings count as less likely. */
  weight: number;
}

const firstSeen = new Map<number, FirstSeen>();

function note(name: string, zone: number, weight: number): void {
  const sp = speciesByName(name);
  const current = firstSeen.get(sp.line);
  if (
    !current ||
    zone < current.zone ||
    (zone === current.zone && weight > current.weight)
  ) {
    firstSeen.set(sp.line, { zone, weight });
  }
}

PROGRESSION.forEach((zoneId, zoneIndex) => {
  const zone = ZONES[zoneId];
  if (!zone) return;
  for (const encounter of zone.encounters ?? []) {
    note(encounter.species, zoneIndex, encounter.weight);
  }
  // A roamer is visible before it is caught, but it is a single scripted body,
  // so it ranks below a common wild slot in the same zone.
  for (const roamer of zone.roamers ?? []) note(roamer.species, zoneIndex, 0);
  for (const object of zone.objects) {
    if (object.species) note(object.species, zoneIndex, 0);
    for (const member of object.trainer?.team ?? []) note(member.species, zoneIndex, 0);
  }
});

const STARTER_RANK = new Map<number, number>();
STARTERS.forEach((starter, index) => {
  STARTER_RANK.set(speciesByName(starter.species).line, index);
});
// The hidden fourth hatch is still a starter, but it is found rather than
// offered, so it sits after the three on the bench.
STARTER_RANK.set(speciesByName(SECRET_STARTER).line, STARTERS.length);

const lineMembers = new Map<number, Species[]>();
for (const sp of SPECIES) {
  if (sp.legendary) continue;
  const members = lineMembers.get(sp.line) ?? [];
  members.push(sp);
  lineMembers.set(sp.line, members);
}

interface GuideLine {
  members: Species[];
  order: number;
  weight: number;
  baseId: number;
}

const lines: GuideLine[] = [];
for (const [line, members] of lineMembers) {
  const ordered = [...members].sort((a, b) => a.stage - b.stage || a.id - b.id);
  const base = ordered[0];
  const starter = STARTER_RANK.get(line);
  const seen = firstSeen.get(line);
  lines.push({
    members: ordered,
    order: starter !== undefined ? -100 + starter : (seen?.zone ?? PROGRESSION.length + 1),
    weight: seen?.weight ?? 0,
    baseId: base.id,
  });
}

// Families stay whole and in stage order. Between families, earlier walk order
// wins; a more common wild slot comes before a rare one in the same area.
lines.sort(
  (a, b) => a.order - b.order || b.weight - a.weight || a.baseId - b.baseId,
);

/** Evolution families in guide order; the UI keeps each family on one shelf. */
export const GUIDE_LINES: Species[][] = lines.map((line) => line.members);

/** The 151 non-legendary species, numbered in guide order. */
export const GUIDE: Species[] = GUIDE_LINES.flat();

/** Guide number by species id, for the card labels. */
export const GUIDE_NO = new Map(GUIDE.map((sp, index) => [sp.id, index + 1]));
