/**
 * One-shot applier, part three: content audit and act table.
 *
 * The release.yml rewrite that used to live here is a workflow-file edit, and
 * the Actions token is not allowed to push one. The parity check covers that
 * file instead.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const j = (...lines) => lines.join('\n');

const EDITS = [
  {
    file: 'scripts/content-audit.ts',
    old: j(
      'function solid(zone: Zone, x: number, y: number): boolean {',
      '  const tile = zone.tiles[y]?.[x];',
      '  if (!tile || !WALKABLE.has(tile)) return true;',
      '  if (blockedAt(zone, x, y)) return true;',
      '  return zone.objects.some((object) => object.x === x && object.y === y);',
      '}',
    ),
    new: j(
      'function solid(zone: Zone, x: number, y: number): boolean {',
      '  return blockedAt(zone, x, y);',
      '}',
    ),
  },
  {
    file: 'scripts/content-audit.ts',
    old: 'for (const id of Object.keys(EFFECTS) as EffectId[]) {',
    new: j(
      '/** How many species carry authored acts. Coverage may grow; it may not shrink (BL-011). */',
      'const AUTHORED_ACT_FLOOR = 137;',
      'if (authoredActSpecies().length < AUTHORED_ACT_FLOOR) {',
      '  fail(',
      '    `act: only ${authoredActSpecies().length} species have authored acts, ` +',
      '      `the floor is ${AUTHORED_ACT_FLOOR} (BL-011)`,',
      '  );',
      '}',
      '',
      'for (const id of Object.keys(EFFECTS) as EffectId[]) {',
    ),
  },
  {
    file: 'scripts/content-audit.ts',
    old: '// ---------------------------------------------------------------- report',
    new: j(
      '// Every authored object must agree with the walk grid (BL-007). Since',
      '// `blockedAt` is now the one rule, this is a regression guard as much as a',
      '// check: take objects back out of that function and every person, sign and',
      '// cache in the valley becomes a tile the player walks through.',
      'let objectCount = 0;',
      'let wallObjects = 0;',
      'for (const [zoneId, zone] of Object.entries(ZONES)) {',
      '  for (const object of zone.objects) {',
      '    objectCount += 1;',
      '    const row = zone.tiles[object.y];',
      '    if (!row || object.x < 0 || object.x >= row.length) {',
      '      fail(`layout: ${zoneId} object ${object.id} sits outside the map at ${object.x},${object.y}`);',
      '      continue;',
      '    }',
      '    if (!blockedAt(zone, object.x, object.y)) {',
      '      fail(`layout: ${zoneId} object ${object.id} does not block its own tile (BL-007)`);',
      '    }',
      '    if (!WALKABLE.has(row[object.x])) wallObjects += 1;',
      '    const approach = DELTAS.some(([dx, dy]) => !blockedAt(zone, object.x + dx, object.y + dy));',
      '    if (!approach) {',
      '      fail(`layout: ${zoneId} object ${object.id} has no walkable approach from any side`);',
      '    }',
      '  }',
      '}',
      '',
      '// ---------------------------------------------------------------- report',
    ),
  },
  {
    file: 'scripts/content-audit.ts',
    old: '    `${authoredActSpecies().length} species with authored acts, ` +',
    new: j(
      '    `${authoredActSpecies().length} species with authored acts, ` +',
      '    `${objectCount} objects (${wallObjects} drawn on wall art) each blocking its own tile ` +',
      '    `and approachable, ` +',
    ),
  },
  {
    file: 'src/game/act.ts',
    old: "import type { TypeName } from './types';",
    new: j(
      "import type { TypeName } from './types';",
      "import { VERDANT_ACTS } from './acts/verdant';",
      "import { TIDE_ACTS } from './acts/tide';",
      "import { EMBER_ACTS } from './acts/ember';",
      "import { VOLT_ACTS } from './acts/volt';",
      "import { STONE_ACTS } from './acts/stone';",
      "import { GALE_ACTS } from './acts/gale';",
      "import { GLOOM_ACTS } from './acts/gloom';",
      "import { FROST_ACTS } from './acts/frost';",
    ),
  },
  {
    file: 'src/game/act.ts',
    old: 'const SPECIES_ACTS: Record<string, [ActDef, ActDef]> = {',
    new: j(
      'const SPECIES_ACTS: Record<string, [ActDef, ActDef]> = {',
      '  // The roster, one type file at a time (BL-011). A species appears in exactly',
      '  // one table; the audit pins how many are authored so coverage can only grow.',
      '  ...VERDANT_ACTS,',
      '  ...TIDE_ACTS,',
      '  ...EMBER_ACTS,',
      '  ...VOLT_ACTS,',
      '  ...STONE_ACTS,',
      '  ...GALE_ACTS,',
      '  ...GLOOM_ACTS,',
      '  ...FROST_ACTS,',
    ),
  },
];

for (const edit of EDITS) {
  const hits = readFileSync(edit.file, 'utf8').split(edit.old).length - 1;
  if (hits !== 1) {
    console.error(`anchor in ${edit.file} matched ${hits} times; nothing written.`);
    process.exit(1);
  }
}
for (const edit of EDITS) {
  writeFileSync(edit.file, readFileSync(edit.file, 'utf8').replace(edit.old, edit.new));
  console.log(`applied ${edit.file}`);
}
