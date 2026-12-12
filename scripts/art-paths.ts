/**
 * Which art path draws each species (0.76.212).
 *
 * Two paths exist: a pre-drawn picture in `src/game/art/generated/<name>.png` (used unless the name is in
 * `SKIP_GENERATED`), and a code plan in `creatureArt.ts`. This prints the truth per species by comparing the
 * rendered alpha mask with the pre-drawn one, so it cannot be fooled by a plan that never runs.
 *
 *   npm run art:paths
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H } from '../src/game/creatureArt';
import { generatedGrid } from '../src/game/generatedArt';

const OUT = process.env.ART_OUT ?? 'shots/art';
mkdirSync(OUT, { recursive: true });

const src = readFileSync('src/game/creatureArt.ts', 'utf8');
const planned = new Map<string, string>();
for (const m of src.matchAll(/species\.name === '([A-Za-z0-9]+)'\) \{\r?\n\s+([a-zA-Z0-9_]+)\(ctx\);/g)) {
  planned.set(m[1], m[2]);
}

const mask = (g: (string | null)[][]): string => {
  const out: string[] = [];
  for (let y = 0; y < CREATURE_H; y++) {
    let row = '';
    for (let x = 0; x < CREATURE_W; x++) row += g[y]?.[x] ? '#' : '.';
    out.push(row);
  }
  return out.join('\n');
};

const rows = SPECIES.map((sp) => {
  const gen = generatedGrid(sp.name, 0, 'idle');
  const grid = creatureGrid(sp, 0);
  const preDrawn = Boolean(gen) && mask(gen!) === mask(grid);
  return {
    name: sp.name,
    path: preDrawn ? 'pre-drawn' : 'plan',
    source: preDrawn ? `src/game/art/generated/${sp.name.toLowerCase()}.png` : `creatureArt.ts ${planned.get(sp.name) ?? 'shared plan'}`,
    planFn: planned.get(sp.name) ?? null,
    hiddenPlan: preDrawn && planned.has(sp.name),
  };
});

const pre = rows.filter((r) => r.path === 'pre-drawn');
const plan = rows.filter((r) => r.path === 'plan');
const hidden = rows.filter((r) => r.hiddenPlan);

const md = [
  '# Which path draws each sprite — 0.76.212',
  '',
  `- **${pre.length} species** are drawn by a pre-drawn picture in \`src/game/art/generated/\`.`,
  `- **${plan.length} species** are drawn by a code plan in \`creatureArt.ts\`.`,
  `- **${hidden.length} species** have a code plan that never runs, because the pre-drawn picture wins.`,
  '',
  '| Species | Path | Source | Plan hidden? |',
  '| --- | --- | --- | --- |',
  ...rows.map((r) => `| ${r.name} | ${r.path} | \`${r.source}\` | ${r.hiddenPlan ? 'yes' : '-'} |`),
  '',
  '## Plans hidden by a picture',
  '',
  ...(hidden.length ? hidden.map((r) => `- ${r.name}: \`${r.planFn}\` never runs`) : ['- none']),
].join('\n');

writeFileSync(`${OUT}/path-table.md`, md + '\n');
console.log(`paths: ${pre.length} pre-drawn, ${plan.length} plan, ${hidden.length} hidden plans`);
console.log(`hidden: ${hidden.map((r) => r.name).join(', ') || 'none'}`);
for (const n of ['Glacierine', 'Dynamo', 'Snowveil', 'Fluffin', 'Breezlet']) {
  const r = rows.find((x) => x.name === n);
  console.log(`  ${n}: ${r?.path} (${r?.source})`);
}
