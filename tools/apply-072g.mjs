/**
 * One-shot applier, part seven: the 0.72.0 paperwork. Second trigger.
 *
 * The changelog is 190 KB and can only be edited in place; these are insertions
 * anchored on the newest entry, never replacements of the file.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const EDITS = [
  {
    file: 'package.json',
    old: '  "version": "0.71.0",',
    new: '  "version": "0.72.0",',
  },
  {
    file: 'CHANGELOG.md',
    old: '## [0.71.0] — acts that cost something',
    new: [
      '## [0.72.0] — the map and the rule agree',
      '',
      '**Movement and the walk grid share one rule (BL-007).** `blockedAt()` in',
      '`zones.ts` ignored zone objects, so people, signs, counters and buried',
      'caches were blocked by the store alone while every model of the map said the',
      'tile was open. It now takes an optional set of picked-up items and owns the',
      'whole rule; `objectAt()` moved beside it; the store, the playthrough planner',
      'and the content audit all stop keeping their own copy. Bumping a hidden',
      'cache says so, once.',
      '',
      '**`npm run collision:pass`** walks the world with the real `move()`: every',
      'zone, a route to the tile in front of every door and every object, 5,670',
      'real steps over 18 zones and 127 objects, 0 door approaches unreachable. It',
      'runs inside `npm test`, and the content audit checks every object blocks its',
      'own tile and has a walkable side.',
      '',
      '**ACT covers 137 of 155 species** (33 before), authored one type file at a',
      'time in `src/game/acts/`. Every option names a real effect; one always builds',
      'calm, the other always costs the fight something. `AUTHORED_ACT_FLOOR = 137`',
      'is pinned in the audit; `scripts/act-pass.ts` still passes 1,342/1,342',
      'checks over every authored species.',
      '',
      '**The two gate lists cannot drift.** `release.yml` cannot be rewritten into a',
      '`uses:` caller from CI (GitHub refuses workflow edits from the Actions',
      'token), so `npm run gate:parity` compares the commands in both workflows and',
      'fails `npm test` if they disagree. It runs on every source push.',
      '',
      'Not verified: human playtest, audio mix, frame budget.',
      '',
      '## [0.71.0] — acts that cost something',
    ].join('\n'),
  },
  {
    file: 'docs/DEVELOPMENT_LOG.md',
    old: '## 2026-11-29 (3) — acts that cost something (M2, v0.71.0)',
    new: [
      '## 2026-11-29 (4) — one collision rule, and a majority ACT roster (v0.72.0)',
      '',
      '**BL-007, root cause.** `blockedAt()` was the documented single source of',
      'truth for standing somewhere, and it never looked at `zone.objects`. The',
      'store blocked objects itself. Two rules, so the planner, the audit and the',
      'runtime could each believe a different map — the same defect class as',
      'BL-088, one layer down.',
      '',
      '**Fix.** `objectAt(zone, x, y, taken?)` lives in `zones.ts` now, and',
      '`blockedAt` folds it in. `taken` is the set of item objects whose flags are',
      'set, so a picked-up cache stops blocking; nothing else about an object is',
      'state-dependent. The store builds that set once per move and passes it',
      'through the ledge hop, the world seam and roamer wandering. Its duplicate',
      'checks are deleted. A hidden cache bumped for the first time now prints its',
      'own line, once, keyed on a flag.',
      '',
      '**Proof.** `--collision` in `scripts/playthrough.ts`: for every zone, find',
      'the door and seam entries, plan a route to the tile in front of every door',
      'and object with the same `stepsFrom` the campaign planner uses, then walk it',
      'with the real `move()` and compare. 5,670 steps, 18 zones, 127 objects, 1',
      'object approach sealed (legal), 0 door approaches unreachable. Wired into',
      '`npm test` as `collision:pass`. The audit also checks objects directly: in',
      'bounds, blocking their own tile, one walkable side.',
      '',
      '**ACT.** 104 new species authored across eight type files (verdant, tide,',
      'ember, volt, stone, gale, gloom, frost), 33 inline ones left in place. Type',
      'files import `ActDef` as a type only, so there is no runtime cycle with',
      '`act.ts`. Floor pinned at 137. `act:pass` 1,342/1,342.',
      '',
      '**Gates.** Tried the clean fix first: `release.yml` calling `gates.yml` with',
      '`uses:`. The applier run in CI applied it, passed every gate, and then could',
      'not push — `refusing to allow a GitHub App to create or update workflow',
      'release.yml without workflows permission`. That limit is real for the',
      'Actions token. Split the change: the workflow file stays, and',
      '`scripts/gate-parity.ts` compares the `run:` commands in both gate jobs and',
      'fails `npm test` on any difference. Green on the push that landed BL-007.',
      '',
      '**Not verified.** Human playtest, audio mix, frame budget. Binaries cannot be',
      'executed on this machine; the Windows and Linux builds are compiled and',
      'packaged by CI only.',
      '',
      '## 2026-11-29 (3) — acts that cost something (M2, v0.71.0)',
    ].join('\n'),
  },
  {
    file: 'HANDOFF.md',
    old: 'Updated 2026-11-29 (v0.71.0). Read `AGENTS.md` first.',
    new: [
      'Updated 2026-11-29 (v0.72.0). Read `AGENTS.md` first.',
      '',
      '## This release (v0.72.0) — read this before the State section below',
      '',
      '- **BL-007 is closed.** `blockedAt()` owns collisions: tiles, props and zone',
      '  objects, with an optional `taken` set so cleared caches stop blocking. The',
      '  store, planner and audit no longer keep their own copies.',
      '- **`npm test` now runs `collision:pass`** — 5,670 real steps over 18 zones,',
      '  every door and object approached with the real `move()`. It fails by name',
      '  when the map model and the step function disagree.',
      '- **137 of 155 species have authored ACT options**, floor pinned at 137 in',
      '  `scripts/content-audit.ts`. The roster lives in `src/game/acts/*.ts`.',
      '- **`gate:parity`** compares the commands in `gates.yml` and `release.yml`',
      '  and fails `npm test` if they differ. The `uses:` refactor is blocked by',
      '  GitHub: the Actions token may not edit workflow files.',
      '- Open: BL-006 staging (22 of 84 families staged; the eight families named',
      '  in the backlog still share a family note), BL-089 changelog ordering below',
      '  0.68.0, one sealed object approach (reported, not a failure), and the',
      '  standing gaps: human playtest, audio mix, frame budget.',
      '',
      'The State block below describes v0.71.0 and is kept for history.',
    ].join('\n'),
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
