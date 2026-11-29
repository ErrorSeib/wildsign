/**
 * One-shot applier, part one (BL-007).
 *
 * Each edit is an exact anchor and its replacement, as arrays of lines so the
 * prose stays readable. Every anchor must match exactly once; the whole set is
 * verified before anything is written.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const j = (...lines) => lines.join('\n');

const EDITS = [
  {
    file: 'src/game/zones.ts',
    old: j(
      '/**',
      ' * The single source of truth for "the player cannot stand here".',
    ),
    new: j(
      '/**',
      ' * A standing thing that owns a tile: a person, a trainer, a sign, a shop',
      ' * counter, a mender, a script trigger, a cache buried in the grass.',
      ' *',
      ' * `taken` lists the item objects already picked up, so the tile a cleared cache',
      ' * was buried in stops blocking. Nothing else is state-dependent, which is why',
      ' * this can live next to `blockedAt` instead of inside the store (BL-007).',
      ' */',
      'export function objectAt(',
      '  zone: Zone,',
      '  x: number,',
      '  y: number,',
      '  taken?: ReadonlySet<string>,',
      '): Interactable | undefined {',
      '  return zone.objects.find((o) => {',
      '    if (o.x !== x || o.y !== y) return false;',
      "    if (o.kind === 'item' && taken?.has(o.id)) return false;",
      '    return true;',
      '  });',
      '}',
      '',
      '/**',
      ' * The single source of truth for "the player cannot stand here".',
    ),
  },
  {
    file: 'src/game/zones.ts',
    old: ' * shares it. The step, the world-seam step, roamer wandering, the smoke',
    new: ' * or an object shares it. The step, the world-seam step, roamer wandering,',
  },
  {
    file: 'src/game/zones.ts',
    old: j(
      'export function blockedAt(zone: Zone, x: number, y: number): boolean {',
      '  return !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y);',
      '}',
    ),
    new: j(
      'export function blockedAt(',
      '  zone: Zone,',
      '  x: number,',
      '  y: number,',
      '  taken?: ReadonlySet<string>,',
      '): boolean {',
      '  return (',
      '    !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y) || !!objectAt(zone, x, y, taken)',
      '  );',
      '}',
    ),
  },
  {
    file: 'package.json',
    old: '    "test": "npm run test:smoke && npm run test:content && npm run act:pass",',
    new: '    "test": "npm run test:smoke && npm run test:content && npm run act:pass && npm run collision:pass",',
  },
  {
    file: 'package.json',
    old: j(
      '    "art:pose": "esbuild scripts/pose-sheet.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/pose.mjs --log-level=error && node node_modules/.cache/pose.mjs quad 6"',
      '  },',
    ),
    new: j(
      '    "art:pose": "esbuild scripts/pose-sheet.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/pose.mjs --log-level=error && node node_modules/.cache/pose.mjs quad 6",',
      '    "collision:pass": "esbuild scripts/playthrough.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/collision.mjs --log-level=error && node node_modules/.cache/collision.mjs --collision"',
      '  },',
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
