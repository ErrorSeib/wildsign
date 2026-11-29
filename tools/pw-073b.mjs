// One-shot: reorder CHANGELOG.md and restore the missing 0.69.0 section.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const src = readFileSync('CHANGELOG.md', 'utf8');
const top = readFileSync('docs/releases/0.73.0.md', 'utf8')
  .replace(/^# .*\n+/, '')
  .replace(/^## /gm, '### ')
  .replace(/\n+$/, '');
const restored = readFileSync('docs/releases/0.69.0.md', 'utf8')
  .replace(/^# .*\n+/, '')
  .replace(/\n+$/, '');

const head = [];
const sections = [];
let current = null;
for (const line of src.split('\n')) {
  if (/^##\s/.test(line)) {
    const m = /^##\s+\[?(\d+\.\d+\.\d+|0\.1\.x)\]?\s+[—-]\s+(.*)$/.exec(line);
    current = { heading: m ? `## [${m[1]}] — ${m[2]}` : line, version: m ? m[1] : null, body: [] };
    sections.push(current);
  } else if (current) current.body.push(line);
  else head.push(line);
}
if (!sections.some((s) => s.version === '0.69.0') && existsSync('docs/releases/0.69.0.md')) {
  sections.push({
    heading: '## [0.69.0] — the roster stops repeating itself',
    version: '0.69.0',
    body: restored.split('\n'),
  });
}
const key = (v) => (v === '0.1.x' ? [0, 1, 0] : v.split('.').map(Number));
const ordered = sections
  .map((section, index) => ({ section, index }))
  .sort((a, b) => {
    const A = key(a.section.version);
    const B = key(b.section.version);
    return B[0] - A[0] || B[1] - A[1] || B[2] - A[2] || a.index - b.index;
  })
  .map((entry) => entry.section);

const heading = '## [0.73.0] — thirty families, and a changelog you can trust';
const out = [...head, heading, ...top.split('\n'), ...ordered.flatMap((s) => [s.heading, ...s.body])].join('\n');
writeFileSync('CHANGELOG.md', out);
console.log(`changelog: ${sections.length} sections in, ${ordered.length + 1} out, ${out.length} bytes`);
