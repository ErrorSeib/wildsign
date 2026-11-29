#!/usr/bin/env node
/**
 * One-shot applier: the changelog backfill (BL-089) and the batch-three pin.
 *
 * `CHANGELOG.md` is 186 KB and this environment can only replace whole files
 * through the contents API, so neither 0.70.0 nor 0.71.0 could be appended by
 * hand. This prepends both entries, byte-for-byte, and asserts that the rest of
 * the file did not move. It also adds the eight batch-three base species to
 * `AUTHORED_STAGE_FAMILIES`, so the field-guide gate keeps pinning them.
 *
 * Run from the repository root: `node tools/apply-changelog-071.mjs`
 */
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = process.env.CODEMOD_ROOT ?? process.cwd();
const read = (p) => readFileSync(`${ROOT}/${p}`, 'utf8');

// ---------------------------------------------------------------- changelog
const CHANGELOG = 'CHANGELOG.md';
const before = read(CHANGELOG);

if (before.includes('## [0.71.0]')) {
  console.log('changelog: 0.71.0 already present, left alone');
} else {
  const ENTRY = `## [0.71.0] — acts that cost something

**ACT moved from flavour to effect.** Every option used to be worth exactly one
point of calm whichever species answered it and whichever of the two buttons was
pressed; \`actReaction()\` picked a sentence by type and the numbers never looked
at which act was chosen. There are now eight effect ids (\`calm\`, \`calm_deep\`,
\`guard_down\`, \`slow\`, \`reveal\`, \`mend\`, \`open\`, \`delay\`), thirty-three species
with their own two options and their own two lines, body-plan defaults for the
rest of the roster, and one \`resolveAct\` in \`src/game/act.ts\` that returns the
narration and the state together. \`open\` is a second route to a spare: an opened
creature leaves at two calm instead of three. Trainers still cannot be calmed,
but guard down and slow still land on their team.

**The resolution path left the store.** \`src/game/act.ts\` owns ACT, the mercy
threshold and \`spareReady\`; \`store.ts\` keeps the turn order and the log and
delegates \`act\`, \`soothe\`, \`canSpare\`, \`canSoothe\` and \`spare\`; \`acts.ts\` is a
thin re-export. The refactor was applied by an anchored codemod
(\`tools/apply-act-refactor.mjs\`) in a workflow that ran the whole gate list on
the result before pushing it, because \`store.ts\` is 84 KB and this environment
cannot rewrite it safely.

**Gates.** \`content-audit\` now fails on an ACT with no effect, an effect no act
uses, two options of one species that do the same thing, a species that cannot
build calm, a spare cost no act can reach, or an authored table naming a species
that is not in the roster. \`npm run act:pass\` joined \`npm test\`: it presses every
authored act in the real store and asserts the state moved, completes the pacify
route for all thirty-three authored species, checks the early spare, the trainer
case and the refused spare. BL-090 is closed by
\`.github/workflows/gates.yml\`, which runs the gate list on every source push
rather than only on a version change; the Chromium text audit stays with
\`browser-smoke.yml\`, its only home with a server and a browser.

**Field guide, batch three.** Eight families and seventeen species got per-stage
notes: Fernick, Acorny, Vinesque, Petalpuff, Stalklet, Rootling, Eelip, Gulpip.
\`AUTHORED_STAGE_FAMILIES\` pins them.

Verified in the release run: typecheck, \`npm test\` (smoke 587 checks, content
audit, act pass 1053 checks), \`battle:pass\`, \`play\`, \`play:trainers\`, build,
and the published assets against their checksums. No save, id or name changed.

## [0.70.0] — the bench is where the door is

**BL-088 fixed in the map.** The bench outside Rook's workshop sat on the
doorstep tile, so the door could not be approached from the lane and the first
objective could be walked *through*. \`LAYOUT_FIXES\` in \`campaign.ts\` moves
\`rook_bench\` from (7,6) to (9,5) and the workshop approach is \`L L U\`.

**Two gates so it cannot regress.** The content audit now BFS-walks the first
objective and every door's approach from its zone's entry, and the browser route
asserts the walked length. Earlier sessions had the map right in the abstract and
wrong in the one place a player starts.

**Field guide, batch two.** Seven families with per-stage field notes, and two
species that had an empty \`flavor\` (\`Kitewing\`, \`Stormcrow\`) rewritten.

Evidence, including per-asset sizes and digests for the published build:
\`docs/releases/0.70.0-evidence.md\`.

`;
  const next = ENTRY + before;
  if (!next.endsWith(before)) throw new Error('changelog: the existing body moved');
  if (next.length - before.length !== ENTRY.length) throw new Error('changelog: size mismatch');
  writeFileSync(`${ROOT}/${CHANGELOG}`, next);
  console.log(`changelog: prepended ${ENTRY.length} bytes, ${before.length} untouched`);
}

// ------------------------------------------------------------- content audit
const AUDIT = 'scripts/content-audit.ts';
let audit = read(AUDIT);
const BASES = ['Fernick', 'Acorny', 'Vinesque', 'Petalpuff', 'Stalklet', 'Rootling', 'Eelip', 'Gulpip'];

if (!audit.includes("'Gulpip',")) {
  const anchor = "  'Cobblet',\n];";
  if (audit.split(anchor).length - 1 !== 1) {
    throw new Error('audit: AUTHORED_STAGE_FAMILIES tail not found exactly once');
  }
  const added = BASES.map((name) => `  '${name}',`).join('\n');
  audit = audit.replace(anchor, `  'Cobblet',\n${added}\n];`);
  writeFileSync(`${ROOT}/${AUDIT}`, audit);
  console.log('audit: eight batch-three families pinned');
} else {
  console.log('audit: batch three already pinned, left alone');
}

// A final self-check: the list is 22 long and every base is in it.
const list = read(AUDIT).match(/const AUTHORED_STAGE_FAMILIES = \[([\s\S]*?)\];/);
if (!list) throw new Error('audit: could not re-read AUTHORED_STAGE_FAMILIES');
const pinned = list[1].match(/'[A-Za-z]+'/g) ?? [];
if (pinned.length !== 22) throw new Error(`audit: ${pinned.length} pinned families, expected 22`);
for (const name of BASES) {
  if (!list[1].includes(`'${name}'`)) throw new Error(`audit: ${name} was not pinned`);
}
console.log('docs release applied');
