/**
 * Content audit: the roster's honesty gate.
 *
 * The 151+4 roster was filled to a count, and the seams showed: two species with
 * an empty field note, seven single-stage species reusing another family's note
 * word for word. Nothing in the build objected, because nothing was looking.
 * This gate looks, on every `npm test`, and fails loudly.
 *
 * What it enforces:
 *   - the roster is 151 field-guide species plus 4 keepers, ids dense and in order;
 *   - every species has a substantive field note, and no two unrelated families
 *     share one (stages of the same family deliberately share until BL-006);
 *   - the seven families whose stage notes are authored have one note per stage;
 *   - every learnset is ordered, inside the level cap, and names real moves;
 *   - every evolution target resolves to the next member of the same family;
 *   - every species can be spoken to, and its two body-plan acts answer
 *     differently, so Act is never a button that does nothing;
 *   - the game's first objective is a direct walk from where the bridge lands,
 *     and no door anywhere is walled in (BL-088).
 */
import { SPECIES, SPECIES_BY_NAME, DEX_COUNT } from '../src/game/creatures';
import { MOVES } from '../src/game/moves';
import { actOptionsFor, actReaction } from '../src/game/acts';
import { ZONES, START_ZONE, START_POS, WALKABLE, blockedAt } from '../src/game/zones';
import type { Zone } from '../src/game/zones';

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

/**
 * Families whose stages each have their own note. Kept as an explicit list so a
 * batch that gets reverted is caught, and extended as BL-006 lands family by
 * family. Listing the base species keeps this independent of ids and of the
 * order families appear in `creatures.ts`.
 */
const AUTHORED_STAGE_FAMILIES = [
  'Spriglet',
  'Emberling',
  'Finlet',
  'Kitewing',
  'Monolith',
  'Zaplet',
  'Shadeling',
];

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

// ---------------------------------------------------------------- world layout

/**
 * What the player cannot stand on: the map's own idea of a barrier, plus the
 * standing objects the store refuses to walk through. This mirrors
 * `scripts/playthrough.ts`, which had to learn the same lesson the hard way.
 */
function solid(zone: Zone, x: number, y: number): boolean {
  const tile = zone.tiles[y]?.[x];
  if (!tile || !WALKABLE.has(tile)) return true;
  if (blockedAt(zone, x, y)) return true;
  return zone.objects.some((object) => object.x === x && object.y === y);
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
    `every learnset ordered, every act answered uniquely, ` +
    `the first objective a direct walk and every door approachable.`,
);
