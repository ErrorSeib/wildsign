#!/usr/bin/env node
/**
 * One-shot codemod: route ACT through `src/game/act.ts`.
 *
 * `src/game/store.ts` is 84 KB and this environment can only write whole files,
 * so the change is applied here by anchored string replacement instead of by a
 * hand-typed rewrite. Every anchor must appear exactly once; the first miss
 * aborts the run with nothing written, and CI only commits when the full gate
 * list passes afterwards.
 *
 * Run from the repository root: `node tools/apply-act-refactor.mjs`
 */
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = process.env.CODEMOD_ROOT ?? process.cwd();
const read = (p) => readFileSync(`${ROOT}/${p}`, 'utf8');
const write = (p, s) => writeFileSync(`${ROOT}/${p}`, s);

function swap(text, old, next, label) {
  const n = text.split(old).length - 1;
  if (n !== 1) throw new Error(`${label}: anchor found ${n} times, expected 1`);
  return text.replace(old, next);
}

function splice(text, start, end, next, label) {
  const n = text.split(start).length - 1;
  if (n !== 1) throw new Error(`${label}: start anchor found ${n} times`);
  const i = text.indexOf(start);
  const j = text.indexOf(end, i);
  if (j < i) throw new Error(`${label}: end anchor is before the start anchor`);
  return text.slice(0, i) + next + text.slice(j + end.length);
}

// ------------------------------------------------------------------ acts.ts
let acts = read('src/game/acts.ts');

acts = splice(
  acts,
  'export interface ActOption {',
  'const TYPE_REACTIONS',
  `export type { ActOption } from './act';
export { actOptionsFor } from './act';

/**
 * The last-resort reply when an act has no authored line, chosen by type. Every
 * act a species can actually be given has its own line in \`act.ts\`; this exists
 * so a newly added act can never answer with an empty box.
 */
const TYPE_REACTIONS`,
  'acts: drop the duplicated option tables',
);
acts = swap(
  acts,
  "import type { Arch, Species } from './creatures';",
  "import type { Species } from './creatures';\nimport { actLine } from './act';",
  'acts: imports',
);
acts = splice(
  acts,
  'export function actOptionsFor(sp: Species): ActOption[] {',
  '}',
  '',
  'acts: drop the local actOptionsFor',
);
acts = swap(
  acts,
  '  return ACT_LINES[actionId] ?? TYPE_REACTIONS[sp.types[0]];',
  '  return actLine(sp, actionId) || TYPE_REACTIONS[sp.types[0]];',
  'acts: actReaction reads the species table',
);
write('src/game/acts.ts', acts);

// ----------------------------------------------------------------- store.ts
let store = read('src/game/store.ts');

store = swap(
  store,
  "import { effWord, type TypeName } from './types';",
  "import { effWord } from './types';",
  'store: TypeName is only used by the moved table',
);
store = swap(
  store,
  "import type { ActOption } from './acts';\nimport { actOptionsFor, actReaction, battleBanter, checkText } from './acts';",
  "import type { ActOption } from './act';\nimport { actOptionsFor, resolveAct, spareReady } from './act';\nimport { battleBanter, checkText } from './acts';",
  'store: imports',
);
store = swap(
  store,
  '/** Three calm turns are enough for a wild Undermon to accept being spared. */\nexport const MERCY_CALM = 3;',
  "export { MERCY_CALM } from './act';",
  'store: MERCY_CALM moves to act.ts',
);
store = splice(
  store,
  '/** Each type gets a different way of being calmed; the words are the mechanic. */',
  'export interface BattleState {',
  'export interface BattleState {',
  'store: SOOTHE_LINES moves to act.ts',
);
store = swap(
  store,
  '  /** How many calm turns a wild foe has accepted; trainers never build calm. */\n  calm: number;',
  `  /** How many calm turns a wild foe has accepted; trainers never build calm. */
  calm: number;
  /**
   * Set by an act that makes a creature ready to leave one calm step early
   * (BL-011). Cleared with the battle; never saved.
   */
  open?: boolean;`,
  'store: battle state gains open',
);
store = splice(
  store,
  '    const lines = [`You try to ${option.label.toLowerCase()}.`, actReaction(foeSpecies, option.id)];',
  "      const foeActs = b.kind === 'trainer' || b.calm < MERCY_CALM;",
  `    // The act's worth is decided in act.ts: calm, the foe's stages, your own
    // HP and whether the foe still gets a turn all come back together, so the
    // log and the numbers cannot disagree.
    const outcome = resolveAct(foeSpecies, option.id, {
      kind: b.kind,
      calm: b.calm,
      open: b.open,
      foeStages: b.stages.foe,
      activeHp: active.hp,
      activeMaxHp: statsOf(active).maxHp,
      trainerName: b.trainer?.name,
    });
    b.calm = outcome.calm;
    b.open = outcome.open || b.open;
    b.stages.foe = outcome.foeStages;
    active.hp = outcome.activeHp;
    const lines = outcome.lines;

    if (b.foe.hp > 0 && active.hp > 0) {
      const foeActs = outcome.foeActs;`,
  'store: act() resolves through act.ts',
);
store = splice(
  store,
  '    b.calm = Math.min(MERCY_CALM, b.calm + 1);\n    const foeSpecies = speciesOf(b.foe);\n    const foeName = foeSpecies.name;',
  '    if (b.calm < MERCY_CALM && b.foe.hp > 0 && active.hp > 0) {',
  `    const foeSpecies = speciesOf(b.foe);
    const active = this.s.party[b.activeIndex];
    const outcome = resolveAct(foeSpecies, 'soothe', {
      kind: b.kind,
      calm: b.calm,
      open: b.open,
      foeStages: b.stages.foe,
      activeHp: active.hp,
      activeMaxHp: statsOf(active).maxHp,
    });
    b.calm = outcome.calm;
    b.open = outcome.open || b.open;
    b.stages.foe = outcome.foeStages;
    active.hp = outcome.activeHp;
    const lines = outcome.lines;
    if (outcome.foeActs && b.foe.hp > 0 && active.hp > 0) {`,
  'store: soothe() resolves through act.ts',
);
store = swap(
  store,
  "    return !!b && b.phase === 'choose' && b.kind === 'wild' && b.calm >= MERCY_CALM;",
  "    return !!b && b.phase === 'choose' && b.kind === 'wild' && spareReady(b.calm, b.open);",
  'store: canSpare honours open',
);
store = swap(
  store,
  "    return !!b && b.phase === 'choose' && b.kind === 'wild' && b.calm < MERCY_CALM;",
  "    return !!b && b.phase === 'choose' && b.kind === 'wild' && !spareReady(b.calm, b.open);",
  'store: canSoothe honours open',
);
store = swap(
  store,
  '    if (b.calm < MERCY_CALM) {\n      const active = this.s.party[b.activeIndex];',
  '    if (!spareReady(b.calm, b.open)) {\n      const active = this.s.party[b.activeIndex];',
  'store: spare() uses the shared threshold',
);
write('src/game/store.ts', store);

// ---------------------------------------------------------- content-audit.ts
let audit = read('scripts/content-audit.ts');

audit = swap(
  audit,
  "import { actOptionsFor, actReaction } from '../src/game/acts';",
  `import { actOptionsFor, actReaction } from '../src/game/acts';
import type { ActDef, EffectId } from '../src/game/act';
import { EFFECTS, MERCY_CALM, actsFor, authoredActSpecies, spareCalm } from '../src/game/act';`,
  'audit: import the effect model',
);
audit = swap(
  audit,
  `  if (answers[0] === answers[1]) {
    fail(\`act: \${sp.name} gives the same reply to \${options[1].label} and \${options[2].label} (BL-014)\`);
  }
}
`,
  `  if (answers[0] === answers[1]) {
    fail(\`act: \${sp.name} gives the same reply to \${options[1].label} and \${options[2].label} (BL-014)\`);
  }
}

// ------------------------------------------------------------------- act effects
//
// The 0.69.0 pass made acts *say* different things. This pass makes them *do*
// different things, so the gate has to check the doing or the next refactor
// quietly turns every act back into a sentence (BL-010 / BL-011).

/** What an effect does to the fight, as a comparable signature. */
function effectSignature(def: ActDef): string {
  const spec = EFFECTS[def.effect];
  const weaken = spec.weaken ? \`\${spec.weaken.stat}\${spec.weaken.stages}\` : '-';
  return [spec.calm, weaken, spec.mend ?? 0, spec.opens ? 'open' : '-', spec.delay ? 'delay' : '-'].join('/');
}

const usedEffects = new Set<EffectId>();
for (const sp of SPECIES) {
  const options = actOptionsFor(sp);
  for (const option of options.slice(1)) {
    if (!option.effect) {
      fail(\`act effect: \${sp.name} \${option.label} names no effect (BL-010)\`);
      continue;
    }
    if (!EFFECTS[option.effect]) {
      fail(\`act effect: \${sp.name} \${option.label} points at unknown effect \${option.effect}\`);
      continue;
    }
    usedEffects.add(option.effect);
  }

  const [first, second] = actsFor(sp);
  if (effectSignature(first) === effectSignature(second)) {
    fail(\`act effect: \${sp.name}'s \${first.label} and \${second.label} do the same thing (BL-011)\`);
  }
  const calmGain = Math.max(EFFECTS[first.effect].calm, EFFECTS[second.effect].calm);
  if (calmGain < 1) {
    fail(\`act effect: \${sp.name} cannot build calm, so the mercy route is impossible\`);
  }
  if (spareCalm(false) > MERCY_CALM) {
    fail(\`act effect: sparing costs more calm than an act can ever reach\`);
  }
}

for (const id of Object.keys(EFFECTS) as EffectId[]) {
  if (!usedEffects.has(id)) fail(\`act effect: \${id} is defined but no act uses it (orphan id)\`);
}
for (const name of authoredActSpecies()) {
  if (!SPECIES_BY_NAME[name]) fail(\`act: authored acts for \${name}, which is not in the roster\`);
}
`,
  'audit: effect invariants',
);
audit = swap(
  audit,
  '    `every learnset ordered, every act answered uniquely, ` +',
  '    `every learnset ordered, every act answered uniquely and with an effect, ` +\n    `${authoredActSpecies().length} species with authored acts, ` +',
  'audit: report line',
);
write('scripts/content-audit.ts', audit);

// -------------------------------------------------------------- package.json
let pkg = read('package.json');
pkg = swap(
  pkg,
  '"test": "npm run test:smoke && npm run test:content",',
  '"test": "npm run test:smoke && npm run test:content && npm run act:pass",',
  'package: test chain',
);
pkg = swap(
  pkg,
  '    "test:browser": "playwright test",',
  '    "act:pass": "esbuild scripts/act-pass.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/act-pass.mjs --log-level=error && node node_modules/.cache/act-pass.mjs",\n    "test:browser": "playwright test",',
  'package: act:pass script',
);
write('package.json', pkg);
JSON.parse(read('package.json'));

// -------------------------------------------------------------------- checks
for (const [path, needles] of [
  ['src/game/acts.ts', ['actReaction(foeSpecies', 'SOOTHE_LINES', 'ARCH_ACTS', 'ACT_LINES']],
  ['src/game/store.ts', ['actReaction', 'SOOTHE_LINES', 'ARCH_ACTS']],
]) {
  const text = read(path);
  for (const needle of needles) {
    if (text.includes(needle)) throw new Error(`${path} still mentions ${needle}`);
  }
}
console.log('act refactor applied');
