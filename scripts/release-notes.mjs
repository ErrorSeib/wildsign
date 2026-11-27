#!/usr/bin/env node
/**
 * Turn the changelog section for a release tag into a GitHub release body.
 *
 * Usage: node scripts/release-notes.mjs v0.42.0
 *
 * The section starts at `## [x.y.z]` and ends at the next version heading.
 * Failing loudly is deliberate: a release with a missing changelog entry is
 * more useful as a red workflow than as another generic "download the build"
 * body.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME;
if (!tag) {
  console.error('release-notes: pass a tag such as v0.42.0 (or set GITHUB_REF_NAME).');
  process.exit(1);
}

const version = tag.replace(/^v/, '');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const lines = changelog.split(/\r?\n/);
const start = lines.findIndex((line) => line.startsWith(`## [${version}]`));

if (start === -1) {
  console.error(`release-notes: no "## [${version}]" section in CHANGELOG.md.`);
  process.exit(1);
}

const next = lines.findIndex((line, index) => index > start && line.startsWith('## ['));
const notes = lines.slice(start, next === -1 ? undefined : next).join('\n').trim();

console.log(`${notes}

---

## Downloads

**Windows**
- \`*-Windows-Setup.exe\` — installer with Start menu and desktop shortcuts.
- \`*-Windows-Portable.exe\` — single executable, no install.
- \`*-win.zip\` — unpack and run; the itch.io-friendly Windows upload.

**Linux**
- \`*.AppImage\` — make executable and run.
- \`*.tar.gz\` — unpack and run \`poketales-undermon\`.

The source archive is included for reference. Save data lives in the desktop app's user-data
folder, separate from the browser build.
`);
