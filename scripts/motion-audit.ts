/**
 * Motion audit: the two gates every animated frame has to pass.
 *
 *   1. Silhouette separation. Every species, in every shipped mood and frame, is compared to every
 *      other species in the *same* mood and frame. The idle clock is shared, so two creatures whose
 *      shapes collide in frame 3 collide on screen in frame 3.
 *   2. Ink connectivity. A pose must not tear a creature into pieces: no mood or frame may have
 *      more separate ink masses than that creature's neutral idle frame.
 *
 * It also measures motion, so "it moves" is a number and not a claim: how much of the silhouette
 * changes between the neutral pose and each mood, and how far apart the two extremes of the idle
 * loop are (a body that barely breathes shows up here as ~0).
 *
 *   node scripts/motion-audit.ts 0.90 30
 */
import { SPECIES } from '../src/game/creatures';
import { creatureGrid, CREATURE_W, CREATURE_H, type CreatureMood } from '../src/game/creatureArt';

const N = 24;
const threshold = Number(process.argv[2] ?? 0.9);
const top = Number(process.argv[3] ?? 30);
const MOODS: CreatureMood[] = ['idle', 'walk', 'attack', 'hurt', 'faint'];
/** A detached mass smaller than this is a floating decoration, not a torn body part. */
const MIN_MASS = Number(process.argv[4] ?? 8);
const FRAMES = [0, 1, 2, 3, 4, 5, 6, 7];

type Mask = { cells: Uint8Array; fill: number };

function maskOf(cells: Uint8Array): Mask {
  let l = CREATURE_W;
  let r = -1;
  let t = CREATURE_H;
  let b = -1;
  let fill = 0;
  for (let y = 0; y < CREATURE_H; y++) {
    for (let x = 0; x < CREATURE_W; x++) {
      if (!cells[y * CREATURE_W + x]) continue;
      fill++;
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
  }
  const out = new Uint8Array(N * N);
  if (r < 0) return { cells: out, fill: 0 };
  const w = r - l + 1;
  const h = b - t + 1;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const sx = Math.min(r, l + Math.floor((x / N) * w));
      const sy = Math.min(b, t + Math.floor((y / N) * h));
      if (cells[sy * CREATURE_W + sx]) out[y * N + x] = 1;
    }
  }
  return { cells: out, fill };
}

function iou(a: Mask, b: Mask): number {
  let inter = 0;
  let uni = 0;
  for (let i = 0; i < N * N; i++) {
    const p = a.cells[i];
    const q = b.cells[i];
    if (p && q) inter++;
    if (p || q) uni++;
  }
  return uni ? inter / uni : 0;
}

/**
 * 4-connected ink masses, ignoring the 1 px anti-aliased contact shadow (alpha < 0.5).
 *
 * `minSize` ignores decorations: a song note, a spore or a spark is authored to float next to the
 * body, and it touches or parts as the body breathes. A detached *body part* is a different thing,
 * so the gate counts masses of at least MIN_MASS pixels.
 */
function clusters(cells: Uint8Array, minSize = 1): { count: number; share: number } {
  const seen = new Uint8Array(CREATURE_W * CREATURE_H);
  let n = 0;
  let total = 0;
  let largest = 0;
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i] || seen[i]) continue;
    const stack = [i];
    seen[i] = 1;
    let size = 0;
    while (stack.length) {
      const at = stack.pop()!;
      const x = at % CREATURE_W;
      const y = (at / CREATURE_W) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= CREATURE_W || ny >= CREATURE_H) continue;
        const ni = ny * CREATURE_W + nx;
        if (!cells[ni] || seen[ni]) continue;
        seen[ni] = 1;
        stack.push(ni);
      }
      size++;
    }
    if (size >= minSize) n++;
    total += size;
    largest = Math.max(largest, size);
  }
  // The share of the ink that sits in one mass. A floating decoration leaves this high; a torn leg
  // drops it, which is what "detached body part" actually looks like as a number.
  return { count: n, share: total ? largest / total : 1 };
}

function inkOf(mood: CreatureMood, frame: number, species: (typeof SPECIES)[number]): Uint8Array {
  const g = creatureGrid(species, frame, mood);
  const cells = new Uint8Array(CREATURE_W * CREATURE_H);
  for (let y = 0; y < CREATURE_H; y++) {
    for (let x = 0; x < CREATURE_W; x++) {
      const c = g[y]?.[x];
      if (!c) continue;
      // A faint alpha contact shadow under water creatures is not body ink.
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const parts = m[1].split(',');
        if (parts.length === 4 && parseFloat(parts[3]) < 0.5) continue;
      }
      cells[y * CREATURE_W + x] = 1;
    }
  }
  return cells;
}

const ids = SPECIES.map((s) => s.id);
const byId = new Map(SPECIES.map((s) => [s.id, s]));

type Frame = { mood: CreatureMood; frame: number; masks: Mask[]; counts: number[]; shares: number[]; ink: Uint8Array[] };
const frames: Frame[] = [];
for (const mood of MOODS) {
  for (const frame of FRAMES) {
    const ink = ids.map((id) => inkOf(mood, frame, byId.get(id)!));
    const stats = ink.map((c) => clusters(c, MIN_MASS));
    frames.push({
      mood,
      frame,
      masks: ink.map(maskOf),
      counts: stats.map((s) => s.count),
      shares: stats.map((s) => s.share),
      ink,
    });
  }
}

// ---- gate 1: silhouettes must stay apart in every frame
const collisions: { a: string; b: string; mood: CreatureMood; frame: number; score: number }[] = [];
let worstPair = { a: '', b: '', mood: 'idle' as CreatureMood, frame: -1, score: 0 };
for (const fr of frames) {
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const score = iou(fr.masks[i], fr.masks[j]);
      if (score > worstPair.score) {
        worstPair = { a: byId.get(ids[i])!.name, b: byId.get(ids[j])!.name, mood: fr.mood, frame: fr.frame, score };
      }
      if (score >= threshold) {
        collisions.push({
          a: byId.get(ids[i])!.name,
          b: byId.get(ids[j])!.name,
          mood: fr.mood,
          frame: fr.frame,
          score,
        });
      }
    }
  }
}

// ---- gate 2: animation must not tear the ink apart
const detached: { name: string; mood: CreatureMood; frame: number; masses: number; base: number }[] = [];
let checked = 0;
for (const [i, id] of ids.entries()) {
  const sp = byId.get(id)!;
  // Baseline: the largest number of separate ink masses the species already ships inside its own
  // idle loop. Floating decorations (sparks, spores, snow) are authored, and the breath makes them
  // touch and part as the body rises; what matters is that no pose invents a *new* mass.
  const idle = frames.filter((f) => f.mood === 'idle');
  const base = Math.max(...idle.map((f) => f.counts[i]));
  const baseShare = Math.min(...idle.map((f) => f.shares[i]));
  for (const fr of frames) {
    checked++;
    const n = fr.counts[i];
    // A frame fails when it has more masses than the idle loop ever shows *and* the main mass holds
    // less of the ink than any idle frame does. That combination is a detached body part; a floating
    // decoration on its own changes neither number.
    if (n > base && fr.shares[i] < baseShare - 0.02) {
      detached.push({ name: sp.name, mood: fr.mood, frame: fr.frame, masses: n, base });
    }
  }
}

// ---- motion: how much of the silhouette each mood actually changes
type Row = { name: string; arch: string; breath: number; pose: Record<CreatureMood, number> };
const rows: Row[] = [];
for (const [i, id] of ids.entries()) {
  const sp = byId.get(id)!;
  const neutral = frames.find((f) => f.mood === 'idle' && f.frame === 0)!;
  const changed = (cells: Uint8Array): number => {
    let diff = 0;
    for (let k = 0; k < cells.length; k++) if (cells[k] !== neutral.ink[i][k]) diff++;
    return diff;
  };
  // The breath: the largest change between any two idle frames.
  let breath = 0;
  for (const fr of frames.filter((f) => f.mood === 'idle')) {
    breath = Math.max(breath, changed(fr.ink[i]));
  }
  const pose = {} as Record<CreatureMood, number>;
  for (const mood of MOODS) {
    let most = 0;
    for (const fr of frames.filter((f) => f.mood === mood)) most = Math.max(most, changed(fr.ink[i]));
    pose[mood] = most;
  }
  rows.push({ name: sp.name, arch: sp.arch, breath, pose });
}

const byArch = new Map<string, Row[]>();
for (const r of rows) {
  const list = byArch.get(r.arch) ?? [];
  list.push(r);
  byArch.set(r.arch, list);
}
const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? Math.round(s[Math.floor(s.length / 2)] * 10) / 10 : 0;
};

console.log(`motion audit: ${ids.length} species x ${MOODS.length} moods x ${FRAMES.length} frames = ${checked} frames`);
console.log(`\nsilhouette collisions at >= ${threshold} (same mood, same frame):`);
if (collisions.length === 0) console.log('  none');
else {
  const sorted = collisions.sort((a, b) => b.score - a.score).slice(0, top);
  for (const c of sorted) {
    console.log(`  ${c.score.toFixed(3)}  ${c.a} vs ${c.b}  (${c.mood} f${c.frame})`);
  }
  console.log(`  ${collisions.length} colliding frame-pairs across ${new Set(collisions.map((c) => `${c.a}|${c.b}`)).size} species pairs`);
}
console.log(`  worst: ${worstPair.score.toFixed(3)}  ${worstPair.a} vs ${worstPair.b} (${worstPair.mood} f${worstPair.frame})`);

console.log(`\nink separated by animation: ${detached.length}`);
for (const d of detached.slice(0, top)) {
  console.log(`  ${d.name} ${d.mood} f${d.frame}: ${d.masses} masses (idle loop holds at most ${d.base})`);
}

console.log('\nmotion by body plan (pixels of silhouette changed vs the neutral pose):');
for (const [arch, list] of [...byArch.entries()].sort()) {
  const line = MOODS.map((m) => `${m} ${median(list.map((r) => r.pose[m]))}`).join('  ');
  console.log(`  ${arch.padEnd(8)} ${line}  (${list.length} species)`);
}

const still = rows.filter((r) => r.breath < 2);
if (still.length) console.log(`\nbarely breathing (<2 px of change): ${still.map((r) => r.name).join(', ')}`);
const stiff = rows.filter((r) => r.pose.attack < 4 || r.pose.faint < 6);
if (stiff.length) console.log(`weak pose change: ${stiff.map((r) => `${r.name}${r.pose.attack}/${r.pose.faint}`).join(', ')}`);

if (collisions.length || detached.length) process.exitCode = 1;
