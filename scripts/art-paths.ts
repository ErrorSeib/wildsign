/**
 * Which art path draws each species (0.76.212; checked target 0.76.279).
 *
 * Two paths exist: a pre-drawn picture in `src/game/art/generated/<name>.png` (used unless the name is in
 * `SKIP_GENERATED`), and a code plan in `creatureArt.ts`. `creatureGrid` takes the picture first and then
 * applies its outline nudges and light pass, so comparing alpha masks alone mislabels every nudged picture as
 * a plan. This classifies by the renderer's own dispatch, checks the table against the files and the code,
 * writes `shots/art/path-table.md`, and fails on any missing picture, unknown plan or count mismatch.
 *
 *   npm run art:paths
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { SKIP_GENERATED } from '../src/game/creatureArt';
import { generatedGrid, generatedKeys, hasGenerated } from '../src/game/generatedArt';

const OUT = process.env.ART_OUT ?? 'shots/art';
mkdirSync(OUT, { recursive: true });
const version = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;

const issues: string[] = [];
const names = new Set<string>();
for (const sp of SPECIES) {
  if (names.has(sp.name)) issues.push(`duplicate species ${sp.name}`);
  names.add(sp.name);
}
if (SPECIES.length !== 155) issues.push(`expected 155 species, found ${SPECIES.length}`);

// The generated module and the generated folder must describe the same set of pictures.
const files = readdirSync('src/game/art/generated')
  .filter((f) => f.endsWith('.png'))
  .map((f) => f.slice(0, -4))
  .sort();
const keys = generatedKeys().slice().sort();
if (keys.length !== files.length || keys.some((k, i) => k !== files[i])) {
  const onlyFiles = files.filter((f) => !keys.includes(f));
  const onlyKeys = keys.filter((k) => !files.includes(k));
  issues.push(
    `generated index/files differ: index ${keys.length}, png ${files.length}` +
      `${onlyFiles.length ? `; png not indexed: ${onlyFiles.join(', ')}` : ''}` +
      `${onlyKeys.length ? `; indexed without png: ${onlyKeys.join(', ')}` : ''}`,
  );
}
for (const name of SKIP_GENERATED) {
  if (!names.has(name)) issues.push(`SKIP_GENERATED names unknown species ${name}`);
}

// Each code plan branch is the same shape the content audit reads: a name test followed by a line that ends in a
// draw call `(ctx);`. A branch can be a two-way mode if/else, so read the calls in its opening lines and keep
// the last one as the current plan's function. A species can carry more than one mode's branch.
const src = readFileSync('src/game/creatureArt.ts', 'utf8');
const artLines = src.split(/\r?\n/).map((line) => line.trim());
const planned = new Map<string, string>();
for (let i = 0; i < artLines.length - 1; i += 1) {
  const m = artLines[i].match(/species\.name === '([A-Za-z0-9]+)'\) \{$/);
  if (!m || !artLines[i + 1].endsWith('(ctx);')) continue;
  let fn: string | null = null;
  for (let j = i + 1; j < Math.min(i + 4, artLines.length); j += 1) {
    const line = artLines[j];
    if (j > i + 1 && (line.startsWith('}') || line.includes('species.name ==='))) break;
    const call = line.match(/([a-zA-Z0-9_]+)\(ctx\);/);
    if (call) fn = call[1];
    if (line.endsWith('}')) break;
  }
  planned.set(m[1], fn ?? 'plan');
  if (!names.has(m[1])) issues.push(`code plan branch names unknown species ${m[1]}`);
}

const rows = SPECIES.map((sp) => {
  const picture = hasGenerated(sp.name);
  const skipped = SKIP_GENERATED.has(sp.name);
  const preDrawn = picture && !skipped;
  const planFn = planned.get(sp.name) ?? null;
  if (preDrawn) {
    if (!existsSync(`src/game/art/generated/${sp.name.toLowerCase()}.png`)) {
      issues.push(`${sp.name}: generated index says picture but png file is missing`);
    }
    if (!generatedGrid(sp.name, 0, 'idle')) issues.push(`${sp.name}: generated picture does not render`);
  }
  return {
    name: sp.name,
    path: preDrawn ? 'pre-drawn' : 'plan',
    source: preDrawn
      ? `src/game/art/generated/${sp.name.toLowerCase()}.png`
      : `creatureArt.ts ${planFn ?? 'shared plan'}`,
    planFn,
    hiddenPlan: preDrawn && !!planFn,
  };
});

const pre = rows.filter((r) => r.path === 'pre-drawn');
const plan = rows.filter((r) => r.path === 'plan');
const hidden = rows.filter((r) => r.hiddenPlan);
if (pre.length + plan.length !== SPECIES.length) {
  issues.push(`paths add up to ${pre.length + plan.length}, not ${SPECIES.length}`);
}
if (new Set(rows.map((r) => r.name)).size !== rows.length) issues.push('path table has a duplicate species row');
if (hidden.some((r) => !r.planFn)) issues.push('a hidden plan has no plan function');
if (plan.some((r) => r.source.endsWith(' '))) issues.push('a plan row has no source');
// Every plan row with a generated picture must be deliberately skipped; otherwise the picture would win.
for (const r of plan) {
  if (hasGenerated(r.name) && !SKIP_GENERATED.has(r.name)) {
    issues.push(`${r.name}: classified as plan but a generated picture would draw first`);
  }
}

// 0.76.296: a route row can shadow a plan just as a picture can. `creatureGrid` reads
// `handSpec = ROUTE_HAND[name]` before the name branches and the line sets, so a species that still
// holds a ROUTE_HAND row is drawn by the generic route row (`routeOne`) and its own plan never runs.
// Charhide, Cinderpup and Nightwarden were drawn that way: the generic row's default green instead of
// `charhideShell`, `wolfCinder` and `nightwardenHood`. Fail on any row that still shadows a plan.
const artText = src.split(/\r?\n/);
{
  const routeAt = artText.findIndex((l) => l.startsWith('const ROUTE_HAND: Record<string, RouteHandSpec> = {'));
  const routeKeys = new Set<string>();
  if (routeAt < 0) issues.push('ROUTE_HAND declaration not found');
  else {
    for (let i = routeAt + 1; i < artText.length && artText[i] !== '};'; i += 1) {
      const m = artText[i].match(/^ {2}([A-Za-z0-9]+): \{/);
      if (m) routeKeys.add(m[1]);
    }
  }
  const setMembers = (setName: string): string[] => {
    const m = src.match(new RegExp(`const ${setName} = new Set\\(\\[([\\s\\S]*?)\\]\\)`));
    return m ? [...m[1].matchAll(/'([A-Za-z0-9]+)'/g)].map((x) => x[1]) : [];
  };
  const gridAt = artText.findIndex((l) => l.startsWith('export function creatureGrid'));
  const handAt = artText.findIndex((l, i) => i > gridAt && l.trim().startsWith('const handSpec ='));
  const faceAt = artText.findIndex((l, i) => i > gridAt && l.startsWith('const FACE_PASS'));
  const gridText = artText.slice(gridAt, faceAt > gridAt ? faceAt : gridAt + 600).join('\n');
  const forced = new Set([...gridText.matchAll(/species\.name === '([A-Za-z0-9]+)' && activeMode\(\) !== 'old'/g)].map((m) => m[1]));
  const handText = artText.slice(handAt, handAt + 4).join('\n');
  const handSets = new Set<string>();
  for (const m of handText.matchAll(/([A-Z_]+)\.has\(species\.name\)/g)) {
    for (const n of setMembers(m[1])) handSets.add(n);
  }
  const familySets = new Map<string, string[]>();
  for (const m of gridText.matchAll(/([A-Z_]+_LINE)\.has\(species\.name\)/g)) {
    if (!familySets.has(m[1])) familySets.set(m[1], setMembers(m[1]));
  }
  for (const name of routeKeys) {
    if (!names.has(name)) continue;
    if ((hasGenerated(name) && !SKIP_GENERATED.has(name)) || forced.has(name) || handSets.has(name)) continue;
    const planFn = planned.get(name);
    if (planFn) {
      issues.push(`ROUTE_HAND: ${name} has route row so the generic route row draws first; its plan ${planFn} never runs`);
      continue;
    }
    for (const [setName, members] of familySets) {
      if (members.includes(name)) {
        issues.push(`ROUTE_HAND: ${name} has route row so the generic route row draws first; its line plan ${setName} never runs`);
      }
    }
  }
}

const md = [
  `# Which path draws each sprite — ${version}`,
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
console.log(`paths: ${pre.length} pre-drawn, ${plan.length} plan, ${hidden.length} hidden plans (${SPECIES.length} species checked)`);
console.log(`hidden: ${hidden.map((r) => r.name).join(', ') || 'none'}`);
for (const n of ['Glacierine', 'Dynamo', 'Snowveil', 'Fluffin', 'Breezlet']) {
  const r = rows.find((x) => x.name === n);
  console.log(`  ${n}: ${r?.path} (${r?.source})`);
}
if (issues.length) {
  for (const s of issues) console.log(`  FAIL ${s}`);
  process.exit(1);
}
console.log(`path table: ${OUT}/path-table.md`);
