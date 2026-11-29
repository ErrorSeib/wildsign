/**
 * One-shot applier, part four: playthrough imports, cardinals, dispatch.
 *
 * The object helper and the old blockers() are spliced out by line address
 * rather than by anchor: one of their lines is a template string around a save
 * flag, and quoting it inside this file was not worth the risk.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'scripts/playthrough.ts';
let text = readFileSync(file, 'utf8');

const swap = (oldText, newText) => {
  const hits = text.split(oldText).length - 1;
  if (hits !== 1) {
    console.error(`anchor matched ${hits} times; nothing written.`);
    process.exit(1);
  }
  text = text.replace(oldText, newText);
};

swap(
  "import { ZONES, WALKABLE, blockedAt, tileAt } from '../src/game/zones';\nimport type { Dir, Interactable } from '../src/game/zones';\n",
  "import { ZONES, START_POS, WALKABLE, blockedAt, tileAt } from '../src/game/zones';\nimport type { Dir } from '../src/game/zones';\n",
);

swap(
  "const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };\n",
  "const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };\nconst CARDINALS: [number, number][] = [\n  [0, -1],\n  [0, 1],\n  [-1, 0],\n  [1, 0],\n];\n\n",
);

const lines = text.split('\n');
const start = lines.findIndex((line) => line.includes('function objectAt(zoneId: string'));
const end = lines.findIndex((line) => line.includes('return !!objectAt(zoneId, x, y) || blockedAt'));
if (start < 0 || end < 0 || end < start) {
  console.error('could not find the object helper block; nothing written.');
  process.exit(1);
}
if (lines[end + 1] !== '}') {
  console.error(`expected a closing brace after the old blockers, found: ${lines[end + 1]}`);
  process.exit(1);
}

const replacement = [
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
];
lines.splice(start, end + 2 - start, ...replacement);
text = lines.join('\n');

writeFileSync(file, text);
console.log(`applied ${file}`);
