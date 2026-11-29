/**
 * One-shot applier, part six: wire the parity check into npm test.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const j = (...lines) => lines.join('\n');

const EDITS = [
  {
    file: 'package.json',
    old: '&& npm run act:pass && npm run collision:pass",',
    new: '&& npm run act:pass && npm run collision:pass && npm run gate:parity",',
  },
  {
    file: 'package.json',
    old: j(
      '    "collision:pass": "esbuild scripts/playthrough.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/collision.mjs --log-level=error && node node_modules/.cache/collision.mjs --collision"',
      '  },',
    ),
    new: j(
      '    "collision:pass": "esbuild scripts/playthrough.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/collision.mjs --log-level=error && node node_modules/.cache/collision.mjs --collision",',
      '    "gate:parity": "esbuild scripts/gate-parity.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/gate-parity.mjs --log-level=error && node node_modules/.cache/gate-parity.mjs"',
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
