/**
 * The branch build and the release build must run the same gates (BL-090).
 *
 * `gates.yml` is the canonical list. `release.yml` has to keep its own copy of
 * the steps because GitHub will not let the Actions token rewrite a workflow
 * file at all, so the copy is checked instead of removed: this reads both
 * workflows, pulls out every `run:` command in the gate job, and fails if the
 * lists differ. Add a gate to one and forget the other and the build goes red
 * on the same push.
 */
import { readFileSync } from 'node:fs';

const GATES = '.github/workflows/gates.yml';
const RELEASE = '.github/workflows/release.yml';

const failures: string[] = [];

/** Every `run:` command in a job, block scalars flattened to their lines. */
function runCommands(path: string, job: string, stopAt?: string): string[] {
  const lines = readFileSync(path, 'utf8').split('\n');
  const start = lines.findIndex((line) => line.trimEnd() === `  ${job}:`);
  if (start < 0) {
    failures.push(`${path}: no \`${job}\` job`);
    return [];
  }
  const out: string[] = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (stopAt && line.trimEnd() === `  ${stopAt}:`) break;
    if (line.trim() && !line.startsWith(' ')) break;
    const inline = /^ {6,8}run: ?(.*)$/.exec(line);
    if (!inline) continue;
    if (inline[1] !== '|' && inline[1] !== '' && inline[1] !== '>-') {
      out.push(inline[1].trim());
      continue;
    }
    const block: string[] = [];
    let j = i + 1;
    for (; j < lines.length; j += 1) {
      const body = lines[j];
      if (body.trim() === '') {
        block.push('');
        continue;
      }
      if (!/^ {10,}/.test(body)) break;
      block.push(body.trim());
    }
    out.push(block.join('\n').trim());
    i = j - 1;
  }
  return out;
}

const branch = runCommands(GATES, 'gates');
const release = runCommands(RELEASE, 'gate', 'package');

if (branch.length === 0) failures.push(`${GATES}: no run steps found in the gates job`);
if (release.length === 0) failures.push(`${RELEASE}: no run steps found in the gate job`);

if (branch.length && release.length && branch.join('\u0000') !== release.join('\u0000')) {
  const onlyBranch = branch.filter((c) => !release.includes(c));
  const onlyRelease = release.filter((c) => !branch.includes(c));
  failures.push(
    `gate parity: the branch and the release build disagree about which gates run ` +
      `(${branch.length} commands on the branch, ${release.length} at release)`,
  );
  for (const command of onlyBranch) failures.push(`  only on the branch: ${command.split('\n')[0]}`);
  for (const command of onlyRelease) failures.push(`  only at release: ${command.split('\n')[0]}`);
}

if (failures.length) {
  for (const failure of failures) console.error(`x ${failure}`);
  process.exit(1);
}

console.log(
  `gate parity passed: both workflows run the same ${branch.length} commands ` +
    `(typecheck, unit/content/act/collision, battle, two playthroughs, text QA, build).`,
);
