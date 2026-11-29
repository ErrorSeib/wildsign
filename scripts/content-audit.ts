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
 *   - every learnset is ordered, inside the level cap, and names real moves;
 *   - every evolution target resolves to the next member of the same family;
 *   - every species can be spoken to, and its two body-plan acts answer
 *     differently, so Act is never a button that does nothing.
 */
import { SPECIES, DEX_COUNT } from '../src/game/creatures';
import { MOVES } from '../src/game/moves';
import { actOptionsFor, actReaction } from '../src/game/acts';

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
    `every learnset ordered and every act answered uniquely.`,
);
