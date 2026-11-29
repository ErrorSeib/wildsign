#!/usr/bin/env node
/**
 * Turn a release's authored notes into a GitHub release body.
 *
 * Usage: node scripts/release-notes.mjs v0.68.0
 *
 * Order of preference:
 *   1. docs/releases/<version>.md  - the canonical notes for that version
 *   2. a '## [<version>]' section in CHANGELOG.md - the historic ledger
 *
 * Failing loudly is deliberate: a release with no notes is more useful as a red
 * workflow than as another generic "download the build" body. New versions get
 * a docs/releases file instead of another append to a 186 kB changelog.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME;
if (!tag) {
  console.error('release-notes: pass a tag such as v0.68.0 (or set GITHUB_REF_NAME).');
  process.exit(1);
}

const version = tag.replace(/^v/, '');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const authored = join(root, 'docs', 'releases', version + '.md');
let notes;

if (existsSync(authored)) {
  notes = readFileSync(authored, 'utf8').trim();
} else {
  const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith('## [' + version + ']'));

  if (start === -1) {
    console.error(
      'release-notes: no docs/releases/' + version + '.md and no "## [' + version + ']" section in CHANGELOG.md.',
    );
    console.error('release-notes: write docs/releases/' + version + '.md before releasing.');
    process.exit(1);
  }

  const next = lines.findIndex((line, index) => index > start && line.startsWith('## ['));
  notes = lines.slice(start, next === -1 ? undefined : next).join('\n').trim();
}

// Asset names are whatever electron-builder.yml produces, verbatim. The Windows
// zip target has no artifactName override, so it keeps the product name (with
// its space); the Linux tarball uses the default ${arch} substitution and is
// therefore -x64. Do not "tidy" these: they are the real filenames.
const footer = [
  '',
  '---',
  '',
  '## Every download',
  '',
  '| File | Platform |',
  '| --- | --- |',
  '| `Poketales-Undermon-' + version + '-Windows-Setup.exe` | Windows installer with Start menu and desktop shortcuts |',
  '| `Poketales-Undermon-' + version + '-Windows-Portable.exe` | Windows, single executable, no install |',
  '| `Poketales Undermon-' + version + '-win.zip` | Windows, unpack and run |',
  '| `Poketales-Undermon-' + version + '-Linux-x86_64.AppImage` | Linux, chmod +x and run |',
  '| `Poketales-Undermon-' + version + '-Linux-x64.tar.gz` | Linux, unpack and run `poketales-undermon` |',
  '| `wildsign-' + tag + '-source.zip` | The exact source tree of this tag |',
  '| `SHA256SUMS.txt` | Checksums for every file above |',
  '',
  '## Verify before you run',
  '',
  '```bash',
  'sha256sum -c SHA256SUMS.txt',
  '```',
  '',
  'This release was built by GitHub Actions from tag `' + tag + '`. The workflow downloaded',
  'every asset back from this release and checked it against `SHA256SUMS.txt` before',
  'the run was allowed to pass, so the files here are byte-identical to what CI',
  'produced.',
  '',
  '## Saves',
  '',
  'Installing a newer build over an older one keeps your progress: saves live in the',
  "desktop app's user-data folder, separate from the browser build. Storage keys are",
  '`wildsign-save-v2:*`. The in-game export writes a `.wsave` file you can move',
  'between machines.',
  '',
].join('\n');

console.log(notes + '\n' + footer);
