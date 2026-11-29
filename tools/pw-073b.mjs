// One-shot: make every changelog heading a version heading.
import { readFileSync, writeFileSync } from 'node:fs';

const lines = readFileSync('CHANGELOG.md', 'utf8').split('\n');
const out = [];
for (const line of lines) {
  if (/^## /.test(line) && !/^## \[\d/.test(line)) {
    out.push('### ' + line.slice(3));
    continue;
  }
  out.push(line);
  if (/^## \[0\.73\.0\]/.test(line)) out.push('');
}
writeFileSync('CHANGELOG.md', out.join('\n'));
const versions = out.filter((l) => /^## \[/.test(l));
const strays = out.filter((l) => /^## /.test(l) && !/^## \[/.test(l));
console.log(`headings: ${versions.length} versions, ${strays.length} strays`);
if (strays.length) process.exit(1);
