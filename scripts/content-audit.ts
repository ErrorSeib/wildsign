import { ZONES, START_ZONE, START_POS, WALKABLE, blockedAt } from '../src/game/zones';
import { HUB_DOORS, HUB_INTERIOR_IDS } from '../src/game/interiors';
import type { Zone } from '../src/game/zones';
import { SPECIES, SPECIES_BY_NAME, DEX_COUNT } from '../src/game/creatures';
import { MOVES } from '../src/game/moves';
import { actOptionsFor, actReaction } from '../src/game/acts';
import type { ActDef, EffectId } from '../src/game/act';
import { EFFECTS, MERCY_CALM, actsFor, authoredActSpecies, spareCalm } from '../src/game/act';

/**
 * Families whose stages each have their own note (BL-006).
 *
 * Kept as an explicit list so a batch that gets reverted is caught, and
extended as the work lands family by family. Listing the base species keeps
this independent of ids and of the order families appear in `creatures.ts`.
 */
const AUTHORED_STAGE_FAMILIES = [
  'Spriglet',
  'Emberling',
  'Finlet',
  'Kitewing',
  'Zaplet',
  'Shadeling',
  'Mossip',
  'Fluffin',
  'Pebblit',
  'Coalit',
  'Crabble',
  'Bubblit',
  'Cobblet',
  'Fernick',
  'Acorny',
  'Vinesque',
  'Petalpuff',
  'Stalklet',
  'Rootling',
  'Eelip',
  'Gulpip',
  'Chirpet',
  'Pipwing',
  'Mothlet',
  'Driftling',
  'Swifttail',
  'Cloudpup',
  'Gritling',
  'Flintlet',
  'Rayfin',
  'Coralit',
  'Puddlet',
  'Wickling',
  'Ashling',
  'Marlbug',
  'Quarrycub',
  'Staticub',
  'Sootling',
  'Kindlet',
  'Charco',
  'Gneissel',
  'Coilit',
  'Battic',
  'Pylonlet',
  'Joulet',
  'Snowlet',
  'Icikle',
  'Flurrit',
  'Chillbug',
  'Frostcub',
  'Hollowling',
  'Veilpup',
  'Dimmoth',
];

const failures: string[] = [];
const fail = (message: string) => failures.push(message);

const byId = new Map(SPECIES.map((sp) => [sp.id, sp]));
const keepers = SPECIES.filter((sp) => sp.legendary);

if (DEX_COUNT !== 151) fail(`roster: expected 151 field-guide species, found ${DEX_COUNT}`);
if (keepers.length !== 4) fail(`roster: expected 4 keepers, found ${keepers.length}`);
if (SPECIES.length !== 155) fail(`roster: expected 155 total, found ${SPECIES.length}`);

SPECIES.forEach((sp, index) => {
  if (sp.id !== index + 1) fail(`roster: ${sp.name} has id ${sp.id} at index ${index}`);
});

// ---------------------------------------------------------------- field notes
const noteOwner = new Map<string, { name: string; line: number }>();
for (const sp of SPECIES) {
  const note = sp.flavor.trim();
  if (!note) {
    fail(`field note: ${sp.name} is empty (BL-001)`);
    continue;
  }
  if (note.length < 24) fail(`field note: ${sp.name} is only ${note.length} characters (BL-002)`);
  if (!/[.!?]$/.test(note)) fail(`field note: ${sp.name} does not end in punctuation`);
  const seen = noteOwner.get(note);
  if (!seen) {
    noteOwner.set(note, { name: sp.name, line: sp.line });
  } else if (seen.line !== sp.line) {
    fail(`field note: ${sp.name} reuses ${seen.name}'s line verbatim (BL-002)`);
  }
}

for (const base of AUTHORED_STAGE_FAMILIES) {
  const anchor = SPECIES_BY_NAME[base];
  if (!anchor) {
    fail(`field note: ${base} is not in the roster`);
    continue;
  }
  const family = SPECIES.filter((sp) => sp.line === anchor.line);
  const notes = new Set(family.map((sp) => sp.flavor.trim()));
  if (notes.size !== family.length) {
    const shared = family.filter(
      (sp) => family.filter((other) => other.flavor.trim() === sp.flavor.trim()).length > 1,
    );
    fail(
      `field note: ${base} family still shares a note ` +
        `(${shared.map((sp) => sp.name).join(', ')}) (BL-006)`,
    );
  }
}

// A family note describes the family, so two stages that read as the same
// sentence with only the stage word swapped tell the player nothing (BL-006).
const STAGE_WORDS = new Set(
  ('hatchling fledgling juvenile adult elder young old baby mature final first ' +
    'second third stage form evolved grown newborn larval pupal elderly').split(' '),
);
const contentWords = (line: string): Set<string> =>
  new Set(
    line
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STAGE_WORDS.has(word)),
  );
const sharedContent = (left: Set<string>, right: Set<string>): number => {
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / Math.max(1, Math.min(left.size, right.size));
};

for (const base of AUTHORED_STAGE_FAMILIES) {
  const familyOf = SPECIES_BY_NAME[base];
  if (!familyOf) continue;
  const family = SPECIES.filter((sp) => sp.line === familyOf.line);
  for (let i = 0; i < family.length; i += 1) {
    for (let j = i + 1; j < family.length; j += 1) {
      const left = family[i];
      const right = family[j];
      if (left.flavor.trim() === right.flavor.trim()) {
        fail(`field note: ${base} stages ${left.name}/${right.name} are byte-identical (BL-006)`);
        continue;
      }
      const shared = sharedContent(contentWords(left.flavor), contentWords(right.flavor));
      if (shared >= 0.6) {
        fail(
          `field note: ${base} ${left.name}/${right.name} differ only by stage words ` +
            `(${Math.round(shared * 100)}% shared content) (BL-006)`,
        );
      }
    }
  }
}

/** Families with one authored note per stage. Coverage can grow; not shrink. */
const STAGED_FAMILY_FLOOR = 53;
if (AUTHORED_STAGE_FAMILIES.length < STAGED_FAMILY_FLOOR) {
  fail(
    `field note: ${AUTHORED_STAGE_FAMILIES.length} fully staged, ` +
      `the floor is ${STAGED_FAMILY_FLOOR} (BL-006)`,
  );
}

// Count how many species still lean on their family's note, so the next batch
// has a number to move instead of an impression.
const notesByLine = new Map<number, string[]>();
for (const sp of SPECIES) {
  if (sp.legendary) continue;
  const notes = notesByLine.get(sp.line) ?? [];
  notes.push(sp.flavor.trim());
  notesByLine.set(sp.line, notes);
}
let sharedStageNotes = 0;
for (const notes of notesByLine.values()) {
  const counts = new Map<string, number>();
  for (const note of notes) counts.set(note, (counts.get(note) ?? 0) + 1);
  for (const note of notes) if ((counts.get(note) ?? 0) > 1) sharedStageNotes++;
}

// ---------------------------------------------------------------- learnsets
for (const sp of SPECIES) {
  if (!sp.learnset.length) {
    fail(`learnset: ${sp.name} learns nothing`);
    continue;
  }
  let previous = 0;
  for (const entry of sp.learnset) {
    if (entry.level < 1 || entry.level > 100) {
      fail(`learnset: ${sp.name} has a move at level ${entry.level}`);
    }
    if (entry.level < previous) {
      fail(`learnset: ${sp.name} is not ordered (${entry.level} after ${previous})`);
    }
    previous = entry.level;
    if (!MOVES[entry.moveId]) fail(`learnset: ${sp.name} references unknown move ${entry.moveId}`);
  }
  if (sp.learnset.length < 6) {
    fail(`learnset: ${sp.name} only ever learns ${sp.learnset.length} moves`);
  }
}

// ---------------------------------------------------------------- evolution
for (const sp of SPECIES) {
  if (sp.evolvesAt === undefined) {
    if (sp.evoInto !== undefined) fail(`evolution: ${sp.name} has a target but no level`);
    continue;
  }
  if (sp.evoInto === undefined) {
    fail(`evolution: ${sp.name} evolves at ${sp.evolvesAt} into nothing`);
    continue;
  }
  const next = byId.get(sp.evoInto);
  if (!next) {
    fail(`evolution: ${sp.name} points at missing id ${sp.evoInto}`);
    continue;
  }
  if (next.line !== sp.line) fail(`evolution: ${sp.name} evolves into ${next.name} from another family`);
  if (next.stage !== sp.stage + 1) fail(`evolution: ${sp.name} (stage ${sp.stage}) evolves into stage ${next.stage}`);
  if (sp.evolvesAt < 1 || sp.evolvesAt > 99) fail(`evolution: ${sp.name} evolves at ${sp.evolvesAt}`);
}

// ---------------------------------------------------------------- acts
for (const sp of SPECIES) {
  const options = actOptionsFor(sp);
  if (options.length !== 3) {
    fail(`act: ${sp.name} offers ${options.length} options, expected Check plus two`);
    continue;
  }
  if (options[0].id !== 'check') fail(`act: ${sp.name} does not lead with Check`);
  const ids = new Set(options.map((option) => option.id));
  if (ids.size !== options.length) fail(`act: ${sp.name} repeats an option id`);
  const labels = new Set(options.map((option) => option.label));
  if (labels.size !== options.length) fail(`act: ${sp.name} repeats an option label`);

  const answers = options.slice(1).map((option) => actReaction(sp, option.id));
  for (const option of options.slice(1)) {
    const line = actReaction(sp, option.id);
    if (!line || line.length < 20) fail(`act: ${sp.name} ${option.label} replies with nothing`);
  }
  if (answers[0] === answers[1]) {
    fail(`act: ${sp.name} gives the same reply to ${options[1].label} and ${options[2].label} (BL-014)`);
  }
}

// ------------------------------------------------------------------- act effects
//
// The 0.69.0 pass made acts *say* different things. This pass makes them *do*
// different things, so the gate has to check the doing or the next refactor
// quietly turns every act back into a sentence (BL-010 / BL-011).

/** What an effect does to the fight, as a comparable signature. */
function effectSignature(def: ActDef): string {
  const spec = EFFECTS[def.effect];
  const weaken = spec.weaken ? `${spec.weaken.stat}${spec.weaken.stages}` : '-';
  return [spec.calm, weaken, spec.mend ?? 0, spec.opens ? 'open' : '-', spec.delay ? 'delay' : '-'].join('/');
}

const usedEffects = new Set<EffectId>();
for (const sp of SPECIES) {
  const options = actOptionsFor(sp);
  for (const option of options.slice(1)) {
    if (!option.effect) {
      fail(`act effect: ${sp.name} ${option.label} names no effect (BL-010)`);
      continue;
    }
    if (!EFFECTS[option.effect]) {
      fail(`act effect: ${sp.name} ${option.label} points at unknown effect ${option.effect}`);
      continue;
    }
    usedEffects.add(option.effect);
  }

  const [first, second] = actsFor(sp);
  if (effectSignature(first) === effectSignature(second)) {
    fail(`act effect: ${sp.name}'s ${first.label} and ${second.label} do the same thing (BL-011)`);
  }
  const calmGain = Math.max(EFFECTS[first.effect].calm, EFFECTS[second.effect].calm);
  if (calmGain < 1) {
    fail(`act effect: ${sp.name} cannot build calm, so the mercy route is impossible`);
  }
  if (spareCalm(false) > MERCY_CALM) {
    fail(`act effect: sparing costs more calm than an act can ever reach`);
  }
}

/** How many species carry authored acts. Coverage may grow; it may not shrink (BL-011). */
const AUTHORED_ACT_FLOOR = 137;
if (authoredActSpecies().length < AUTHORED_ACT_FLOOR) {
  fail(
    `act: only ${authoredActSpecies().length} species have authored acts, ` +
      `the floor is ${AUTHORED_ACT_FLOOR} (BL-011)`,
  );
}

for (const id of Object.keys(EFFECTS) as EffectId[]) {
  if (!usedEffects.has(id)) fail(`act effect: ${id} is defined but no act uses it (orphan id)`);
}
for (const name of authoredActSpecies()) {
  if (!SPECIES_BY_NAME[name]) fail(`act: authored acts for ${name}, which is not in the roster`);
}

// ---------------------------------------------------------------- world layout

/**
 * What the player cannot stand on: the map's own idea of a barrier, plus the
 * standing objects the store refuses to walk through. This mirrors
 * `scripts/playthrough.ts`, which had to learn the same lesson the hard way.
 */
function solid(zone: Zone, x: number, y: number): boolean {
  return blockedAt(zone, x, y);
}

const DELTAS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

/** Shortest legal walk between two tiles, in steps, or null when walled off. */
function stepsBetween(
  zone: Zone,
  from: { x: number; y: number },
  to: { x: number; y: number },
): number | null {
  const key = (x: number, y: number) => `${x},${y}`;
  if (from.x === to.x && from.y === to.y) return 0;
  const seen = new Set([key(from.x, from.y)]);
  let frontier: { x: number; y: number; d: number }[] = [{ ...from, d: 0 }];
  while (frontier.length) {
    const next: { x: number; y: number; d: number }[] = [];
    for (const point of frontier) {
      for (const [dx, dy] of DELTAS) {
        const nx = point.x + dx;
        const ny = point.y + dy;
        if (seen.has(key(nx, ny))) continue;
        if (solid(zone, nx, ny)) continue;
        if (nx === to.x && ny === to.y) return point.d + 1;
        seen.add(key(nx, ny));
        next.push({ x: nx, y: ny, d: point.d + 1 });
      }
    }
    frontier = next;
  }
  return null;
}

/** The tile in front of Rook's door, which is the doorway at (6,5). */
const FIRST_OBJECTIVE = { x: 6, y: 6 };
/** Where the millrace bridge steps off into the square. */
const BRIDGEHEAD = { x: 8, y: 6 };
/** Anything longer than this is a detour the player is not told about. */
const DIRECT_WALK = 3;

const town = ZONES[START_ZONE];
if (!town) {
  fail(`layout: start zone ${START_ZONE} is missing`);
} else {
  const fromBridge = stepsBetween(town, BRIDGEHEAD, FIRST_OBJECTIVE);
  if (fromBridge === null) {
    fail('layout: the bridgehead cannot reach the first objective at all (BL-088)');
  } else if (fromBridge > DIRECT_WALK) {
    fail(
      `layout: the first objective is ${fromBridge} steps from the bridgehead, ` +
        `not a direct walk of ${DIRECT_WALK} or fewer (BL-088)`,
    );
  }
  const fromSpawn = stepsBetween(town, START_POS, FIRST_OBJECTIVE);
  if (fromSpawn === null) fail('layout: the spawn point cannot reach the first objective');
}

// Every door needs somewhere legal to stand. A door you can see and not reach
// is the same defect as the bench, one zone at a time.
for (const [zoneId, zone] of Object.entries(ZONES)) {
  for (const warp of zone.warps ?? []) {
    const approach = DELTAS.some(([dx, dy]) => !solid(zone, warp.x + dx, warp.y + dy));
    if (!approach) {
      fail(`layout: ${zoneId} door at ${warp.x},${warp.y} (${warp.to}) has no walkable approach`);
    }
  }
}

// A visible door is a promise. Every door tile must own a warp, the warp must
// land in an existing room on ground the player can stand on, and that room must
// have a way back out. Lines of copy are not doors.
for (const [zoneId, zone] of Object.entries(ZONES)) {
  zone.tiles.forEach((row, y) => {
    [...row].forEach((tile, x) => {
      if (tile !== 'D') return;
      const warp = zone.warps.find((candidate) => candidate.x === x && candidate.y === y);
      if (!warp) {
        fail(`layout: ${zoneId} visible door at ${x},${y} has no working warp`);
        return;
      }
      const target = ZONES[warp.to];
      if (!target) {
        fail(`layout: ${zoneId} door at ${x},${y} warps to missing zone ${warp.to}`);
        return;
      }
      if (!target.warps.length) {
        fail(`layout: ${zoneId} door at ${x},${y} enters ${warp.to}, which has no exit`);
      }
      // Some older interior exits land on the far side's own door tile and
      // step off it; that is a threshold, not a wall. The shared hub rooms land
      // on their doormat and are checked strictly below.
      const ontoDoor = target.warps.some(
        (candidate) => candidate.x === warp.tx && candidate.y === warp.ty,
      );
      if (!ontoDoor && blockedAt(target, warp.tx, warp.ty)) {
        fail(
          `layout: ${zoneId} door at ${x},${y} lands in a barrier at ${warp.to}:${warp.tx},${warp.ty}`,
        );
      }
    });
  });
}

// The shared kit is only a kit if every room built from it carries the three
// things that make it a place: a person with a want, a notice or line that
// changes after a flag set elsewhere, and a reward worth finding.
const anchorFlags = new Set<string>();
for (const zone of Object.values(ZONES)) {
  for (const warp of zone.warps) if (warp.requires) anchorFlags.add(warp.requires.flag);
  for (const object of zone.objects) {
    if (object.trainer?.sigil) anchorFlags.add(object.trainer.sigil.flag);
  }
}
for (const roomId of HUB_INTERIOR_IDS) {
  const room = ZONES[roomId];
  if (!room) {
    fail(`hub room: ${roomId} is not in the assembled map`);
    continue;
  }
  if (room.kind !== 'interior') fail(`hub room: ${roomId} is not an interior`);
  const person = room.objects.find(
    (object) => object.kind === 'npc' && (object.stateLines?.length ?? 0) > 0,
  );
  const notice = room.objects.find(
    (object) => object.kind === 'sign' && (object.stateLines?.length ?? 0) > 0,
  );
  const secret = room.objects.find(
    (object) => object.kind === 'item' && object.hidden === true,
  );
  if (!person) fail(`hub room: ${roomId} has no person with a changed line`);
  if (!notice) fail(`hub room: ${roomId} has no notice that changes after a flag`);
  if (!secret) fail(`hub room: ${roomId} has no hidden reward`);
  if (person && !person.lines?.length) fail(`hub room: ${roomId} person has no concrete want`);
  const flag = person?.stateLines?.[0]?.flag;
  if (!flag) fail(`hub room: ${roomId} has no flag gating its changed line`);
  else if (!anchorFlags.has(flag)) {
    fail(`hub room: ${roomId} waits for ${flag}, which nothing else sets`);
  }
}
for (const link of HUB_DOORS) {
  const town = ZONES[link.town];
  const room = ZONES[link.room];
  if (!town || !room) {
    fail(`hub door: ${link.room} is missing its town or room`);
    continue;
  }
  const warp = town.warps.find((candidate) => candidate.x === link.door.x && candidate.y === link.door.y);
  if (!warp) fail(`hub door: ${link.town} has no warp at ${link.door.x},${link.door.y}`);
  else if (warp.to !== link.room) fail(`hub door: ${link.town}@${link.door.x},${link.door.y} goes to ${warp.to}, not ${link.room}`);
  if (!room.warps.some((candidate) => candidate.to === link.town)) {
    fail(`hub door: ${link.room} has no way back to ${link.town}`);
  }
  if (blockedAt(room, 5, 5)) {
    fail(`hub door: ${link.room} entrance at 5,5 is not standable`);
  }
}

// Every authored object must agree with the walk grid (BL-007). Since
// `blockedAt` is now the one rule, this is a regression guard as much as a
// check: take objects back out of that function and every person, sign and
// cache in the valley becomes a tile the player walks through.
let objectCount = 0;
let wallObjects = 0;
for (const [zoneId, zone] of Object.entries(ZONES)) {
  for (const object of zone.objects) {
    objectCount += 1;
    const row = zone.tiles[object.y];
    if (!row || object.x < 0 || object.x >= row.length) {
      fail(`layout: ${zoneId} object ${object.id} sits outside the map at ${object.x},${object.y}`);
      continue;
    }
    if (!blockedAt(zone, object.x, object.y)) {
      fail(`layout: ${zoneId} object ${object.id} does not block its own tile (BL-007)`);
    }
    if (!WALKABLE.has(row[object.x])) wallObjects += 1;
    const approach = DELTAS.some(([dx, dy]) => !blockedAt(zone, object.x + dx, object.y + dy));
    if (!approach) {
      fail(`layout: ${zoneId} object ${object.id} has no walkable approach from any side`);
    }
  }
}

// ---------------------------------------------------------------- report
const families = new Map<number, number>();
for (const sp of SPECIES) families.set(sp.line, (families.get(sp.line) ?? 0) + 1);

if (failures.length) {
  console.error(`content audit failed: ${failures.length} problem(s)\n`);
  for (const message of failures) console.error(`  - ${message}`);
  console.error('');
  process.exit(1);
}

console.log(
  `content audit passed: ${SPECIES.length} species ` +
    `(${DEX_COUNT} guide + ${keepers.length} keepers), ` +
    `${families.size} families, ${noteOwner.size} distinct field notes, ` +
    `${sharedStageNotes} of ${DEX_COUNT} still share a family note (BL-006), ` +
    `${AUTHORED_STAGE_FAMILIES.length} families fully staged, ` +
    `every learnset ordered, every act answered uniquely and with an effect, ` +
    `${authoredActSpecies().length} species with authored acts, ` +
    `${objectCount} objects (${wallObjects} drawn on wall art) each blocking its own tile ` +
    `and approachable, ` +
    `the first objective a direct walk, every door approachable, ` +
    `and every visible door a warp into an enterable, exitable room.`,
);
