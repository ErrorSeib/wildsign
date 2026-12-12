/**
 * Silhouette test, BL-032 (0.76.210): one number per species for how well its outline reads on its own.
 *
 * The outline is the flat white mask of the idle frame at 1x: no colour, no interior detail, alpha only. Every
 * species is compared with every other by overlap (IoU, intersection over union). The number reported is
 * `1 - bestOverlap`: how much of this species' outline is *not* shared with the closest other species. A species
 * whose best match is 0.90 scores 0.10 and reads badly; one with no close match scores near 1.
 *
 * Nothing is fixed here. The number is printed, written to `shots/art/silhouette.json`, and the worst ten are
 * listed, so a later pass can see it move.
 *
 *   npm run art:silhouette
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H } from '../src/game/creatureArt';

const OUT = process.env.ART_OUT ?? 'shots/art';
mkdirSync(OUT, { recursive: true });

type Mask = boolean[];

function maskOf(name: string): Mask {
  const sp = SPECIES.find((s) => s.name === name);
  if (!sp) throw new Error(`no species ${name}`);
  const g = creatureGrid(sp, 0);
  const m: Mask = new Array(CREATURE_W * CREATURE_H).fill(false);
  for (let y = 0; y < Math.min(g.length, CREATURE_H); y++) {
    for (let x = 0; x < Math.min(g[y].length, CREATURE_W); x++) {
      if (g[y][x]) m[y * CREATURE_W + x] = true;
    }
  }
  return m;
}

function overlap(a: Mask, b: Mask): number {
  let inter = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] && b[i]) inter += 1;
    if (a[i] || b[i]) union += 1;
  }
  return union === 0 ? 0 : inter / union;
}

const names = SPECIES.map((s) => s.name);
const masks = new Map<string, Mask>(names.map((n) => [n, maskOf(n)]));

const rows = names.map((name) => {
  const a = masks.get(name)!;
  let best = 0;
  let rival = '';
  let ink = 0;
  for (const v of a) if (v) ink += 1;
  for (const other of names) {
    if (other === name) continue;
    const o = overlap(a, masks.get(other)!);
    if (o > best) {
      best = o;
      rival = other;
    }
  }
  return { name, alone: +(1 - best).toFixed(3), closest: rival, closestOverlap: +best.toFixed(3), inkPx: ink };
});

const empty = rows.filter((r) => r.inkPx === 0);
rows.sort((x, y) => x.alone - y.alone);
const worst = rows.slice(0, 10);
const median = rows[Math.floor(rows.length / 2)].alone;

writeFileSync(
  `${OUT}/silhouette.json`,
  JSON.stringify({ rule: 'alone = 1 - best IoU against any other species, flat mask at 1x', count: rows.length, median, worst: rows.slice(0, 20), all: rows }, null, 2),
);

console.log(`silhouette: ${rows.length} species, flat mask at 1x, alone = 1 - best overlap with any other species`);
console.log(`silhouette: median alone = ${median.toFixed(3)}`);
console.log('silhouette: worst ten');
for (const r of worst) {
  console.log(`  ${r.alone.toFixed(3)}  ${r.name} vs ${r.closest} (overlap ${r.closestOverlap.toFixed(3)}, ${r.inkPx} px)`);
}
if (empty.length) {
  console.error(`silhouette: FAIL, ${empty.length} species have an empty mask: ${empty.map((r) => r.name).join(', ')}`);
  process.exit(1);
}
console.log(`silhouette: every species has ink; worst is ${worst[0].name} at ${worst[0].alone.toFixed(3)}`);
