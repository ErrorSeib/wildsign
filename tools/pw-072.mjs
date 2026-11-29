// One-shot: add the release and smoke run ids to the handoff.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'HANDOFF.md';
const anchor = 'The State block below describes v0.71.0 and is kept for history.';
const text = readFileSync(file, 'utf8');
if (text.split(anchor).length !== 2) {
  console.error('handoff anchor is not unique; nothing written.');
  process.exit(1);
}
const added = [
  '- **v0.72.0 is published.** Release id `462244610`, tag `v0.72.0` on',
  '  `e357180`, seven assets, `Publish and verify` green in run `46248934303`.',
  '  Sizes, digests and the SHA256SUMS cross-check:',
  '  `docs/releases/0.72.0-evidence.md`.',
  '- **Browser smoke on that commit:** run `46249968877`, **success** (61 s,',
  '  run #112).',
  '',
  anchor,
].join('\n');
writeFileSync(file, text.replace(anchor, added));
console.log('handoff updated');
