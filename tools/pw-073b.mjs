// One-shot: bump to 0.73.0 and gate the changelog.
import { readFileSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
pkg.version = '0.73.0';
pkg.scripts['changelog:check'] =
  'esbuild scripts/changelog-check.ts --bundle --platform=node --format=esm ' +
  '--outfile=node_modules/.cache/changelog-check.mjs --log-level=error && ' +
  'node node_modules/.cache/changelog-check.mjs';
if (!pkg.scripts.test.includes('changelog:check')) {
  pkg.scripts.test = pkg.scripts.test + ' && npm run changelog:check';
}
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
console.log('version', pkg.version);
