/**
 * Duplicate audit: which two creatures are the same animal?
 *
 * Compares every species' silhouette to every other, normalised for size: each mask is
 * cropped to its own bounding box and resampled to 24x24, so a 30 px imp and a 90 px
 * giant can score as similar as their shapes actually are. Raw pixel overlap and
 * un-normalised IoU both just rank big creatures against each other, which is why this
 * normalises first.
 *
 *   node scripts/dup-audit.ts            # top 30 pairs
 *   node scripts/dup-audit.ts 0.6 40     # threshold, count
 *
 * The score is a prompt to look, not a verdict: two creatures can score high and still
 * read as different animals (a tail in a different place), and two can score low and
 * still be the same animal drawn smaller. Every pair above the threshold needs an eye on
 * it, and the reason it is distinct belongs in KNOWN_ISSUES.
 */
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H } from '../src/game/creatureArt';

const N = 24;
const threshold = Number(process.argv[2] ?? 0.62);
const count = Number(process.argv[3] ?? 30);

type Mask = { name: string; arch: string; stage: number; cells: Uint8Array; fill: number };

function maskOf(name: string): Mask | null {
  const sp = SPECIES.find((s) => s.name === name);
  if (!sp) return null;
  const g = creatureGrid(sp, 0);
  let l = CREATURE_W;
  let r = -1;
  let t = CREATURE_H;
  let b = -1;
  let fill = 0;
  for (let y = 0; y < CREATURE_H; y++) {
    for (let x = 0; x < CREATURE_W; x++) {
      if (!g[y]?.[x]) continue;
      fill++;
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
  }
  if (r < 0) return null;
  const cells = new Uint8Array(N * N);
  const w = r - l + 1;
  const h = b - t + 1;
  const hits = new Float32Array(N * N);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!g[t + y]?.[l + x]) continue;
      const gy = Math.min(N - 1, Math.floor((y / h) * N));
      const gx = Math.min(N - 1, Math.floor((x / w) * N));
      hits[gy * N + gx] += 1;
    }
  }
  const cellArea = (w / N) * (h / N);
  for (let i = 0; i < N * N; i++) cells[i] = hits[i] / cellArea > 0.35 ? 1 : 0;
  return { name: sp.name, arch: sp.arch, stage: sp.stage, cells, fill };
}

const masks = SPECIES.map((s) => maskOf(s.name)).filter((m): m is Mask => m !== null);
const pairs: { a: string; b: string; arch: string; iou: number; stage: number }[] = [];
for (let i = 0; i < masks.length; i++) {
  for (let j = i + 1; j < masks.length; j++) {
    const A = masks[i];
    const B = masks[j];
    let inter = 0;
    let union = 0;
    for (let k = 0; k < N * N; k++) {
      const a = A.cells[k];
      const b = B.cells[k];
      if (a && b) inter++;
      if (a || b) union++;
    }
    const iou = union === 0 ? 0 : inter / union;
    if (iou >= threshold) {
      pairs.push({
        a: A.name,
        b: B.name,
        arch: A.arch === B.arch ? A.arch : `${A.arch}/${B.arch}`,
        iou,
        stage: Math.abs(A.stage - B.stage),
      });
    }
  }
}
pairs.sort((x, y) => y.iou - x.iou);
console.log(`${masks.length} species, ${pairs.length} pairs at or above ${threshold}`);
for (const p of pairs.slice(0, count)) {
  console.log(`${p.iou.toFixed(3)}  ${p.arch.padEnd(14)} stageΔ${p.stage}  ${p.a} / ${p.b}`);
}
const same = pairs.filter((p) => !p.arch.includes('/') && p.stage === 0);
console.log(`\nsame archetype and same stage: ${same.length}`);
for (const p of same.slice(0, count)) console.log(`  ${p.iou.toFixed(3)}  ${p.a} / ${p.b}`);
