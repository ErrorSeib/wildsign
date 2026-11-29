/**
 * The changelog has to be readable top to bottom, and it had stopped being
 * trustworthy: a release section was missing entirely (0.69.0), one heading had
 * drifted out of the bracketed form, and nothing checked the order. This runs
 * inside npm test (BL-089).
 */
import { readFileSync } from 'node:fs';

const file = readFileSync('CHANGELOG.md', 'utf8');
const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
const failures: string[] = [];
const fail = (message: string) => failures.push(message);

const headings = file
  .split('\n')
  .filter((line) => line.startsWith('## '))
  .map((line) => {
    const match = /^## \[(\d+\.\d+\.\d+|0\.1\.x)\] — (.+)$/.exec(line);
    return { line, version: match ? match[1] : null };
  });

if (!headings.length) fail('changelog: no release headings found');
for (const heading of headings) {
  if (!heading.version) fail('changelog: heading is not in the "[x.y.z] — title" form: ' + heading.line);
}
const versioned = headings.filter((h) => h.version) as { line: string; version: string }[];
const seen = new Set<string>();
for (const heading of versioned) {
  if (seen.has(heading.version)) fail('changelog: ' + heading.version + ' appears more than once');
  seen.add(heading.version);
}
const parts = (v: string) => (v === '0.1.x' ? [0, 1, 0] : v.split('.').map(Number));
for (let i = 1; i < versioned.length; i += 1) {
  const older = parts(versioned[i - 1].version);
  const newer = parts(versioned[i].version);
  const order = newer[0] - older[0] || newer[1] - older[1] || newer[2] - older[2];
  if (order > 0) {
    fail('changelog: ' + versioned[i].version + ' is listed after ' + versioned[i - 1].version);
  }
}
if (versioned[0] && versioned[0].version !== pkg.version) {
  fail('changelog: newest entry is ' + versioned[0].version + ', package.json says ' + pkg.version);
}
for (const heading of versioned) {
  const after = file.slice(file.indexOf(heading.line) + heading.line.length);
  const next = after.indexOf('\n## ');
  if ((next === -1 ? after : after.slice(0, next)).trim().length < 40) {
    fail('changelog: ' + heading.version + ' has an empty entry');
  }
}

if (failures.length) {
  console.log('changelog check failed: ' + failures.length + ' problem(s)\n');
  for (const failure of failures) console.log('  - ' + failure);
  process.exit(1);
}
console.log('changelog checked: ' + versioned.length + ' versions, newest ' + versioned[0].version + ', in order.');
