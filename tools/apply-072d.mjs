/**
 * One-shot applier, part four: playthrough imports, cardinals and dispatch.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const j = (...lines) => lines.join('\n');

const EDITS = [
  {
    file: 'scripts/playthrough.ts',
    old: j(
      "import { ZONES, WALKABLE, blockedAt, tileAt } from '../src/game/zones';",
      "import type { Dir, Interactable } from '../src/game/zones';",
    ),
    new: j(
      "import { ZONES, START_POS, WALKABLE, blockedAt, tileAt } from '../src/game/zones';",
      "import type { Dir } from '../src/game/zones';",
    ),
  },
  {
    file: 'scripts/playthrough.ts',
    old: j(
      "const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };",
    ),
    new: j(
      "const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };",
      'const CARDINALS: [number, number][] = [',
      '  [0, -1],',
      '  [0, 1],',
      '  [-1, 0],',
      '  [1, 0],',
      '];',
      '',
    ),
  },
  {
    file: 'scripts/playthrough.ts',
    old: j(
      'function objectAt(zoneId: string, x: number, y: number): Interactable | undefined {',
      '  return ZONES[zoneId].objects.find((o) => {',
      '    if (o.x !== x || o.y !== y) return false;',
      "    if (o.kind === 'item' && game.s.flags[`item_${zoneId}_${o.id}`]) return false;",
      '    return true;',
      '  });',
      '}',
      '',
      'function blockers(zoneId: string, x: number, y: number): boolean {',
      '  // Props are solid now, so the route planner has to know about them or it walks',
      '  // into a barrel forever (which is exactly how this harness failed first).',
      '  return !!objectAt(zoneId, x, y) || blockedAt(ZONES[zoneId], x, y);',
      '}',
    ),
    new: j(
      "// BL-007: `--collision` runs the world sweep instead of the campaign.",
      "if (process.argv.includes('--collision')) {",
      '  const failures = await collisionSweep();',
      '  Math.random = () => 0;',
      '  process.exit(failures ? 1 : 0);',
      '}',
      '',
      '/**',
      ' * One rule for what stops a step: `blockedAt` knows about tiles, props and',
      ' * everything standing on the map (BL-007). This used to add objects itself,',
      ' * which is how the planner and the store drifted apart the first time.',
      ' */',
      'function blockers(zoneId: string, x: number, y: number): boolean {',
      '  return blockedAt(ZONES[zoneId], x, y);',
      '}',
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
