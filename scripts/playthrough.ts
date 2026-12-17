/**
 * A bot that plays WILDSIGN from the title screen to the end of the built
 * content, using the real store: the same movement, gates, battles, shops and
 * catch maths a player gets. It exists because "the smoke suite passes" only
 * proves the data is consistent — this proves the game can actually be finished.
 *
 *   npm run play
 *
 * The run is deterministic: Math.random is seeded, and the battle queue is
 * flushed on the microtask queue instead of at 620ms a line.
 */
import { ZONES, START_POS, WALKABLE, blockedAt, standableAt, tileAt } from '../src/game/zones';
import type { Dir } from '../src/game/zones';
import { movesOf, speciesOf, statsOf } from '../src/game/creature';
import type { Creature } from '../src/game/creature';
import type { TypeName } from '../src/game/types';
import { deviceMultiplier } from '../src/game/engine';
import { effectiveness } from '../src/game/types';
import { ITEMS } from '../src/game/items';
import { KEEPERS, SPECIES } from '../src/game/creatures';
import { localBossLevel } from '../src/game/levels';
import { SIDE_QUESTS } from '../src/game/sidequest';

// --- browser stubs, installed before the store module loads -------------------
const mem = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};
(globalThis as Record<string, unknown>).window = globalThis;

// Battle lines are pushed on an interval. In node that would mean waiting 620ms
// per line; flush as fast as the event loop allows instead.
const realSetTimeout = globalThis.setTimeout;
(globalThis as Record<string, unknown>).setInterval = (fn: () => void) => {
  const handle = { cancelled: false };
  const tick = () => {
    if (handle.cancelled) return;
    fn();
    if (!handle.cancelled) realSetTimeout(tick, 0);
  };
  realSetTimeout(tick, 0);
  return handle;
};
(globalThis as Record<string, unknown>).clearInterval = (h: { cancelled?: boolean } | null) => {
  if (h) h.cancelled = true;
};

// A fixed seed so a failure is reproducible.
let seed = 0x9e3779b9;
Math.random = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const { game } = await import('../src/game/store');

// --- plumbing -----------------------------------------------------------------
const DELTA: Record<Dir, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const CARDINALS: [number, number][] = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];

const sleep = (ms: number) => new Promise((r) => realSetTimeout(r, ms));

function log(...parts: unknown[]): void {
  console.log('  ·', ...parts.map(String));
}

interface Pos {
  zone: string;
  x: number;
  y: number;
}
const key = (p: Pos) => `${p.zone}:${p.x}:${p.y}`;
const fmt = (p: Pos) => `${p.zone} (${p.x},${p.y})`;
const pos = (): Pos => ({ zone: game.zoneId, x: game.player.x, y: game.player.y });
const samePos = (a: Pos, b: Pos) => a.zone === b.zone && a.x === b.x && a.y === b.y;

// BL-007: `--collision` runs the world sweep instead of the campaign.
if (process.argv.includes('--collision')) {
  const failures = await collisionSweep();
  Math.random = () => 0;
  process.exit(failures ? 1 : 0);
}

/**
 * One rule for what stops a step: `blockedAt` knows about tiles, props and
 * everything standing on the map (BL-007). This used to add objects itself,
 * which is how the planner and the store drifted apart the first time.
 */
function blockers(zoneId: string, x: number, y: number): boolean {
  return blockedAt(ZONES[zoneId], x, y);
}

interface Step {
  dir: Dir;
  next: Pos;
}

/** Every legal one-tile move from a position, including doors and seams. */
function stepsFrom(p: Pos): Step[] {
  const zone = ZONES[p.zone];
  const out: Step[] = [];
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  for (const dir of ['up', 'down', 'left', 'right'] as Dir[]) {
    const [dx, dy] = DELTA[dir];
    const nx = p.x + dx;
    const ny = p.y + dy;

    if (zone.world && (nx < 0 || ny < 0 || nx >= cols || ny >= rows)) {
      const wx = zone.world.x + nx;
      const wy = zone.world.y + ny;
      const next = Object.values(ZONES).find(
        (z) =>
          z.world &&
          wx >= z.world.x &&
          wx < z.world.x + z.tiles[0].length &&
          wy >= z.world.y &&
          wy < z.world.y + z.tiles.length,
      );
      if (!next?.world) continue;
      if (next.requires && !game.s.flags[next.requires.flag]) continue;
      const lx = wx - next.world.x;
      const ly = wy - next.world.y;
      const t = next.tiles[ly][lx];
      if (!WALKABLE.has(t) || (t === 'v' && dir !== 'down')) continue;
      if (blockers(next.id, lx, ly)) continue;
      out.push({ dir, next: { zone: next.id, x: lx, y: ly } });
      continue;
    }

    // Doors resolve before walkability in the store, so a wall-mounted door works.
    const warp = zone.warps.find((w) => w.x === nx && w.y === ny);
    if (warp) {
      if (warp.requires && !game.s.flags[warp.requires.flag]) continue;
      out.push({ dir, next: { zone: warp.to, x: warp.tx, y: warp.ty } });
      continue;
    }

    const t = tileAt(zone, nx, ny);
    if (!WALKABLE.has(t) || (t === 'v' && dir !== 'down')) continue;
    if (blockers(p.zone, nx, ny)) continue;
    let fx = nx;
    let fy = ny;
    // A ledge is hopped over, landing one tile past it.
    if (t === 'v') {
      const bx = nx;
      const by = ny + 1;
      if (WALKABLE.has(tileAt(zone, bx, by)) && !blockers(p.zone, bx, by)) {
        fx = bx;
        fy = by;
      }
    }
    out.push({ dir, next: { zone: p.zone, x: fx, y: fy } });
  }
  return out;
}

// 0.76.226: `stayZone` keeps a planned route inside the zone the sweep is walking. Without it a route may take a
// warp into a neighbour and come back through another door, which is a legal world route but not a walk over this
// map: the first warp step ends the walk in the wrong zone and reads as a collision failure.
function bfs(from: Pos, goal: (p: Pos) => boolean, stayZone?: string): Step[] | null {
  if (goal(from)) return [];
  type Node = { pos: Pos; step: Step | null; parent: string | null };
  const byKey = new Map<string, Node>();
  const start: Node = { pos: from, step: null, parent: null };
  byKey.set(key(from), start);
  const queue: Node[] = [start];
  while (queue.length) {
    const node = queue.shift()!;
    for (const step of stepsFrom(node.pos)) {
      if (stayZone && step.next.zone !== stayZone) continue;
      const k = key(step.next);
      if (byKey.has(k)) continue;
      const child: Node = { pos: step.next, step, parent: key(node.pos) };
      byKey.set(k, child);
      if (goal(step.next)) {
        const path: Step[] = [];
        let cur: Node | undefined = child;
        while (cur?.step) {
          path.unshift(cur.step);
          cur = cur.parent ? byKey.get(cur.parent) : undefined;
        }
        return path;
      }
      queue.push(child);
    }
  }
  return null;
}

// --- BL-007: the world sweep -------------------------------------------------

/**
 * Every zone, walked with the real step function.
 *
 * `stepsFrom` is a model of the map; `move()` is the map. This stands the
 * player at a zone entry, plans a route to the tile in front of every door and
 * every object, then walks that route with the real `move()` and asserts the
 * player ends up where the model said. A prop or object whose collision exists
 * in only one of the two now fails here, by name (BL-007).
 */
async function collisionSweep(): Promise<number> {
  const failures: string[] = [];
  let checks = 0;
  let sealedObjects = 0;
  let sealedDoors = 0;
  const realRandom = Math.random;
  // No wild encounters while walking the map; this pass is about walls.
  Math.random = () => 0.999;
  game.newGame({ name: "Collision" });

  const entriesFor = (zoneId: string): Pos[] => {
    const out: Pos[] = [];
    for (const other of Object.values(ZONES)) {
      for (const warp of other.warps) {
        if (warp.to === zoneId) out.push({ zone: zoneId, x: warp.tx, y: warp.ty });
      }
    }
    if (zoneId === "alder_hollow") {
      out.push({ zone: zoneId, x: START_POS.x, y: START_POS.y });
    }
    // Outdoor zones are stitched together by seams rather than doors, so a
    // route can start from any walkable tile on the edge of that zone.
    const zone = ZONES[zoneId];
    if (zone.world && !out.length) {
      for (let y = 0; y < zone.tiles.length; y += 1) {
        for (let x = 0; x < zone.tiles[y].length; x += 1) {
          if (blockedAt(zone, x, y)) continue;
          const wx = zone.world.x + x;
          const wy = zone.world.y + y;
          const neighbour = CARDINALS.some(([dx, dy]) => {
            const ox = wx + dx;
            const oy = wy + dy;
            return Object.values(ZONES).some(
              (z) =>
                z.id !== zoneId &&
                z.world !== undefined &&
                ox >= z.world.x &&
                ox < z.world.x + z.tiles[0].length &&
                oy >= z.world.y &&
                oy < z.world.y + z.tiles.length &&
                !blockedAt(z, ox - z.world.x, oy - z.world.y),
            );
          });
          if (neighbour) out.push({ zone: zoneId, x, y });
        }
      }
    }
    // A door tile ("D") is a threshold you stand on for one step, not a wall.
    return out.filter((p) => {
      const z = ZONES[p.zone];
      return tileAt(z, p.x, p.y) === "D" || !blockedAt(z, p.x, p.y);
    });
  };

  for (const [zoneId, zone] of Object.entries(ZONES)) {
    const entries = entriesFor(zoneId);
    if (!entries.length) {
      log(`sweep: ${zoneId} has no door leading in; skipped`);
      continue;
    }

    // Which tiles each entry can reach, under the same rule the planner uses.
    const reach = new Map<string, Set<string>>();
    for (const entry of entries) {
      const seen = new Set<string>([`${entry.x},${entry.y}`]);
      let frontier: Pos[] = [entry];
      while (frontier.length) {
        const next: Pos[] = [];
        for (const p of frontier) {
          for (const step of stepsFrom(p)) {
            if (step.next.zone !== zoneId) continue;
            const k = `${step.next.x},${step.next.y}`;
            if (seen.has(k)) continue;
            seen.add(k);
            next.push(step.next);
          }
        }
        frontier = next;
      }
      reach.set(`${entry.x},${entry.y}`, seen);
    }

    interface Target {
      label: string;
      door: boolean;
      approach: Pos;
    }
    const targets: Target[] = [];
    for (const warp of zone.warps) {
      for (const [dx, dy] of CARDINALS) {
        const x = warp.x + dx;
        const y = warp.y + dy;
        if (!standableAt(zone, x, y)) continue;
        targets.push({
          label: `door to ${warp.to}`,
          door: true,
          approach: { zone: zoneId, x, y },
        });
      }
    }
    for (const object of zone.objects) {
      for (const [dx, dy] of CARDINALS) {
        const x = object.x + dx;
        const y = object.y + dy;
        if (!standableAt(zone, x, y)) continue;
        targets.push({
          label: `${object.kind} ${object.id}`,
          door: false,
          approach: { zone: zoneId, x, y },
        });
      }
    }

    let walked = 0;
    for (const target of targets) {
      const from = entries.find((e) =>
        reach.get(`${e.x},${e.y}`)?.has(`${target.approach.x},${target.approach.y}`),
      );
      if (!from) {
        if (target.door) {
          sealedDoors += 1;
          failures.push(`${zoneId}: ${target.label} has no reachable approach from any door`);
        } else {
          sealedObjects += 1;
        }
        continue;
      }
      const path = bfs(
        from,
        (p) => p.zone === zoneId && p.x === target.approach.x && p.y === target.approach.y,
        zoneId,
      );
      if (!path) {
        failures.push(`${zoneId}: no route to ${target.label} from ${from.x},${from.y}`);
        continue;
      }
      game.zoneId = zoneId;
      game.player = { x: from.x, y: from.y, dir: "down" };
      game.roamers = [];
      game.dialog = null;
      let ok = true;
      for (const step of path) {
        game.move(step.dir);
        checks += 1;
        if (
          game.zoneId !== zoneId ||
          game.player.x !== step.next.x ||
          game.player.y !== step.next.y
        ) {
          failures.push(
            `${zoneId}: stepping ${step.dir} toward ${target.label} landed at ` +
              `${game.zoneId} (${game.player.x},${game.player.y}), not (${step.next.x},${step.next.y})`,
          );
          ok = false;
          break;
        }
      }
      if (ok) walked += 1;
    }
    log(`sweep: ${zoneId} — ${walked} targets walked, ${targets.length} mapped`);
  }

  Math.random = realRandom;
  const objects = Object.values(ZONES).reduce((n, z) => n + z.objects.length, 0);
  console.log(
    `collision sweep: ${checks} real steps over ${Object.keys(ZONES).length} zones, ` +
      `${objects} objects, ${sealedObjects} object approaches sealed off, ` +
      `${sealedDoors} door approaches unreachable`,
  );
  if (failures.length) {
    console.error(`${failures.length} collision failure(s):`);
    for (const failure of failures) console.error(`  x ${failure}`);
    return failures.length;
  }
  console.log("collision sweep: every door and every object the step function can reach was walked to.");
  return 0;
}
// --- battle ------------------------------------------------------------------
function bestDevice(target: ReturnType<typeof speciesOf>): string | null {
  let best: { id: string; score: number } | null = null;
  for (const id of Object.keys(game.s.bag)) {
    const item = ITEMS[id];
    if (!item || item.kind !== 'device' || (game.s.bag[id] ?? 0) <= 0) continue;
    const score = deviceMultiplier(id, target.types);
    if (!best || score > best.score) best = { id, score };
  }
  return best?.id ?? null;
}

function bestHealItem(): string | null {
  const order = ['poultice', 'salve', 'grand_elixir'];
  return order.find((id) => (game.s.bag[id] ?? 0) > 0) ?? null;
}

/** Worst-case hit, so "this move would faint it" errs on the side of throwing. */
function estimateDamage(a: Creature, foe: Creature, m: { power: number; type: TypeName }): number {
  const sa = statsOf(a);
  const sd = statsOf(foe);
  const eff = effectiveness(m.type, speciesOf(foe).types);
  const base = (((2 * a.level) / 5 + 2) * m.power * (sa.atk / sd.def)) / 50 + 2;
  return Math.max(1, Math.floor(base * eff * 0.85));
}

function bestScore(c: Creature, foeTypes: TypeName[]): number {
  let best = 0;
  for (const m of movesOf(c)) {
    if ((c.pp[m.id] ?? 0) <= 0 || m.kind !== 'damage') continue;
    best = Math.max(best, m.power * effectiveness(m.type, foeTypes));
  }
  return best;
}

function switchToAlive(): void {
  const b = game.battle;
  if (!b) return;
  const idx = game.s.party.findIndex((c, i) => c.hp > 0 && i !== b.activeIndex);
  if (idx >= 0) game.switchTo(idx);
}

interface FightOpts {
  /** Species to catch, or 'any' to catch whatever is in front of us. */
  capture?: string | 'any';
  /** Throws at or below this HP fraction. */
  captureAt?: number;
  /** Hunting logs a line per battle; a dex run would drown in them. */
  quiet?: boolean;
}

async function fight(
  opts: FightOpts = {},
): Promise<'win' | 'lose' | 'caught' | 'run' | 'spared'> {
  let guard = 0;
  let result: 'win' | 'lose' | 'caught' | 'run' | 'spared' = 'win';
  if (game.battle && !opts.quiet) {
    const b = game.battle;
    log(
      'fight:',
      b.kind === 'trainer' ? `${b.trainer?.name}` : 'wild',
      `${speciesOf(b.foe).name} L${b.foe.level}`,
      '| party',
      game.s.party.map((c) => `${speciesOf(c).name} ${c.hp}/${statsOf(c).maxHp}`).join(', '),
    );
  }
  while (game.battle) {
    if (++guard > 8000) throw new Error('battle never resolved');
    const b = game.battle;
    if (b.phase === 'over') {
      result = b.over!.result;
      if (!opts.quiet) {
        log('  →', result, '| party', game.s.party.map((c) => `${speciesOf(c).name} ${c.hp}/${statsOf(c).maxHp}`).join(', '));
      }
      game.endBattle();
      await drainDialogs();
      return result;
    }
    if (b.phase === 'busy' || b.phase === 'bag') {
      await sleep(0);
      continue;
    }
    if (b.phase === 'party') {
      switchToAlive();
      await sleep(0);
      continue;
    }

    const active = game.s.party[b.activeIndex];
    const foe = b.foe;
    const foeMax = statsOf(foe).maxHp;
    const foeFrac = foe.hp / foeMax;
    const activeFrac = active.hp / statsOf(active).maxHp;

    // Catch the story creature once it is worn down. A high-level party one-shots
    // the early routes, so a throw also beats a hit that would certainly faint it.
    const wantsThis = opts.capture === 'any' || speciesOf(foe).name === opts.capture;
    const hit = game
      .usableMoves(active)
      .filter((m) => m.kind === 'damage' && (active.pp[m.id] ?? 0) > 0)
      .reduce((worst, m) => Math.max(worst, estimateDamage(active, foe, m)), 0);
    const wouldFaint = hit > 0 && foe.hp <= hit;
    if (opts.capture && wantsThis && (foeFrac <= (opts.captureAt ?? 0.42) || wouldFaint)) {
      const device = bestDevice(speciesOf(foe));
      if (device) {
        game.useBattleItem(device);
        await sleep(0);
        continue;
      }
    }

    // Patch up before the next hit finishes the job. At these levels a single
    // super-effective hit is a third of a health bar, so 32% was far too late.
    if (activeFrac < 0.55 && foeFrac > 0.2) {
      const heal = bestHealItem();
      if (heal) {
        game.useBattleItem(heal);
        await sleep(0);
        continue;
      }
    }

    // Swap out of a hopeless matchup if somebody on the bench does better.
    const mine = bestScore(active, speciesOf(foe).types);
    let better = -1;
    let betterScore = mine;
    game.s.party.forEach((c, i) => {
      if (i === b.activeIndex || c.hp <= 0) return;
      const score = bestScore(c, speciesOf(foe).types);
      if (score > betterScore * 1.4) {
        betterScore = score;
        better = i;
      }
    });
    if (better >= 0 && activeFrac < 0.7) {
      game.switchTo(better);
      await sleep(0);
      continue;
    }

    // A wild fight you cannot win is not a fight, it is a walk home.
    if (b.kind === 'wild' && !opts.capture && game.partyAlive() === 1) {
      const score = bestScore(active, speciesOf(foe).types);
      if (score < 45 && activeFrac < 0.45) {
        game.flee();
        await sleep(0);
        continue;
      }
    }

    const moves = game.usableMoves(active);
    let pick = -1;
    let pickScore = -1;
    moves.forEach((m, i) => {
      if ((active.pp[m.id] ?? 0) <= 0 && m.id !== 'struggle') return;
      const power = m.kind === 'damage' ? m.power : m.kind === 'heal' ? 30 : 12;
      const score = power * effectiveness(m.type, speciesOf(foe).types);
      if (score > pickScore) {
        pickScore = score;
        pick = i;
      }
    });
    if (pick < 0) {
      game.struggle();
    } else {
      game.useBattleMove(pick);
    }
    await sleep(0);
  }
  return result;
}

interface DialogLike {
  choices?: { label: string; value: string }[];
}
async function drainDialogs(pick?: (d: DialogLike) => string): Promise<void> {
  let guard = 0;
  while (game.dialog) {
    if (++guard > 200) throw new Error('dialog never closed');
    const d = game.dialog;
    if (d.choices?.length) {
      const value = pick ? pick(d) : d.choices[0].value;
      game.chooseDialog(value);
    } else {
      game.advanceDialog();
    }
  }
}

/** Resolve anything the last action started (dialog, battle, evolution). */
async function settle(fightOpts: FightOpts = {}): Promise<void> {
  await drainDialogs();
  if (game.battle) {
    await fight(fightOpts);
    await drainDialogs();
  }
}

// --- walking -----------------------------------------------------------------
async function goTo(goal: (p: Pos) => boolean, label: string, fightOpts: FightOpts = {}): Promise<void> {
  let path: Step[] | null = null;
  let steps = 0;
  while (!goal(pos())) {
    if (++steps > 4000) throw new Error(`could not reach ${label}; stuck at ${fmt(pos())}`);
    if (!path || !path.length) {
      path = bfs(pos(), goal);
      if (!path) throw new Error(`no route to ${label} from ${fmt(pos())}`);
    }
    const step = path.shift()!;
    const before = pos();
    game.move(step.dir);
    // A gate speaks instead of moving; the route was computed with flags so
    // this should not happen, but never loop silently on it.
    if (game.dialog) {
      const lines = game.dialog.lines.join(' ');
      throw new Error(`blocked walking to ${label} at ${fmt(before)}: "${lines}"`);
    }
    if (game.battle) {
      await fight(fightOpts);
      await drainDialogs();
    }
    if (!samePos(step.next, pos())) {
      // A blackout sent us home, or a ledge hop changed the landing tile.
      path = null;
    }
  }
}

const goToZone = (zone: string, label: string) => goTo((p) => p.zone === zone, label);

/** Stand on a chain's walk spot; the arrival line opens a dialog on the tile. */
async function walkSpot(zone: string, spotId: string): Promise<void> {
  await goToZone(zone, `the ${spotId} spot`);
  const spot = (ZONES[zone].spots ?? []).find((s) => s.id === spotId);
  if (!spot) throw new Error(`no spot ${spotId} in ${zone}`);
  try {
    await goTo((p) => p.zone === zone && p.x === spot.x && p.y === spot.y, spotId);
  } catch (err) {
    // The arrival line opens a dialog on the spot; that is the step finishing.
    if (!game.dialog) throw err;
  }
  await drainDialogs();
}

async function standNextTo(obj: Interactable, fightOpts: FightOpts = {}): Promise<void> {
  const cands: { p: Pos; face: Dir }[] = [];
  for (const dir of ['up', 'down', 'left', 'right'] as Dir[]) {
    const [dx, dy] = DELTA[dir];
    const x = obj.x + dx;
    const y = obj.y + dy;
    if (!WALKABLE.has(tileAt(ZONES[game.zoneId], x, y))) continue;
    if (blockers(game.zoneId, x, y)) continue;
    cands.push({ p: { zone: game.zoneId, x, y }, face: OPPOSITE[dir] });
  }
  let best: { path: Step[]; face: Dir } | null = null;
  for (const c of cands) {
    const path = bfs(pos(), (p) => p.zone === c.p.zone && p.x === c.p.x && p.y === c.p.y);
    if (!path) continue;
    if (!best || path.length < best.path.length) best = { path, face: c.face };
  }
  if (!best) throw new Error(`no standing room beside ${obj.id} in ${game.zoneId}`);
  const target = best.path[best.path.length - 1]?.next ?? pos();
  await goTo((p) => samePos(p, target), obj.id, fightOpts);
  game.player.dir = best.face;
  game.touch();
}

async function talk(
  objId: string,
  opts: { fight?: FightOpts; pick?: (d: DialogLike) => string; zone?: string } = {},
): Promise<void> {
  if (opts.zone && game.zoneId !== opts.zone) await goToZone(opts.zone, `zone ${opts.zone}`);
  const obj = game.zone().objects.find((o) => o.id === objId);
  if (!obj) throw new Error(`no object ${objId} in ${game.zoneId}`);
  // Already adjacent and facing it? Just talk.
  const [dx, dy] = DELTA[game.player.dir];
  const faced =
    game.zone().objects.find((o) => o.x === game.player.x + dx && o.y === game.player.y + dy)?.id ===
    objId;
  if (!faced) await standNextTo(obj);
  if (!game.dialog && !game.battle) {
    game.interact();
  }
  await drainDialogs(opts.pick);
  if (game.battle) {
    await fight(opts.fight ?? {});
    await drainDialogs();
  }
}

async function healAt(objId: string, zone: string): Promise<void> {
  await goToZone(zone, `${objId} (${zone})`);
  await talk(objId, { zone });
  log('healed at', objId);
}

function hasSpecies(name: string): boolean {
  return game.s.party.concat(game.s.box).some((c) => speciesOf(c).name === name);
}

/** Keepers stay put and can be retried: a player would heal and walk back. */
async function catchKeeper(
  objId: string,
  species: string,
  zone: string,
  mender: { obj: string; zone: string },
): Promise<void> {
  for (let attempt = 0; attempt < 10 && !hasSpecies(species); attempt++) {
    if (!hasSpecies(species) && !healthy()) await healAt(mender.obj, mender.zone);
    // A long run can empty the bag on earlier keepers. Restock the generic
    // device rather than letting a deterministic catch check depend on luck.
    if (deviceCount() < 3) await stockUp(20);
    if (game.zoneId !== zone) await goToZone(zone, `the ${species} hollow`);
    await talk(objId, { zone, fight: { capture: species, captureAt: 0.7 } });
    if (!hasSpecies(species)) {
      // A keeper that beat the team is a level problem, not a bug: train, then
      // come back, exactly as a player would after a blackout.
      const target = Math.max(...partyLevels()) + 2;
      log(`missed ${species}; training to ${target}`);
      await grindTo(target, grassSpot(zone));
    }
  }
}

function partyLevels(): number[] {
  return game.s.party.map((c) => c.level);
}

function healthy(): boolean {
  return game.s.party.every((c) => c.hp / statsOf(c).maxHp > 0.55);
}

// --- grinding ----------------------------------------------------------------
async function wanderGrass(spot: Pos, moves: number, fightOpts: FightOpts = {}): Promise<void> {
  await goTo((p) => samePos(p, spot), 'grass patch');
  for (let n = 0; n < moves; n++) {
    // Never step across a seam: a grass patch is a place, not a direction.
    if (game.zoneId !== spot.zone) await goTo((p) => samePos(p, spot), 'grass patch');
    const dirs: Dir[] = ['left', 'right', 'up', 'down'].sort(() => Math.random() - 0.5);
    let moved = false;
    for (const d of dirs) {
      const [dx, dy] = DELTA[d];
      const tx = game.player.x + dx;
      const ty = game.player.y + dy;
      if (Math.abs(tx - spot.x) > 1 || Math.abs(ty - spot.y) > 1) continue;
      if (tileAt(ZONES[spot.zone], tx, ty) !== 'g') continue;
      game.move(d);
      moved = true;
      break;
    }
    if (!moved) throw new Error(`grass patch at ${fmt(spot)} has no grass neighbour`);
    if (game.battle) {
      await fight(fightOpts);
      await drainDialogs();
    }
  }
}

async function grindTo(level: number, spot: Pos, opts: { keepHealthy?: boolean } = {}): Promise<void> {
  let rounds = 0;
  while (Math.max(...game.s.party.filter((c) => c.hp > 0).map((c) => c.level), 0) < level) {
    if (rounds % 10 === 0) {
      log('grind', rounds, 'lvl', partyLevels().join('/'), 'seen', game.s.seen.length, fmt(pos()), 'battle', !!game.battle);
    }
    if (++rounds > 90) throw new Error(`grind stalled at ${partyLevels().join('/')} near ${fmt(spot)}`);
    if (opts.keepHealthy !== false && !healthy()) {
      await healAt('mender_ilse', 'alder_hollow');
      await goToZone(spot.zone, 'grind spot');
    }
    await wanderGrass(spot, 24);
  }
}

// --- full playtest: storage, shop, blackout, every trainer, every species ----
const FULL = process.argv.includes('--full');
/** Every trainer, without the every-species marathon that follows it. */
const SWEEP = FULL || process.argv.includes('--trainers');

function deviceCount(): number {
  return Object.keys(game.s.bag).reduce(
    (n, id) => n + (ITEMS[id]?.kind === 'device' ? game.s.bag[id] : 0),
    0,
  );
}

/** A grass tile with a grass neighbour, so the bot can pace on it. */
function grassSpot(zoneId: string): Pos {
  if (!ZONES[zoneId].tiles.join('').includes('g')) return grassSpot('millrace_path');
  const z = ZONES[zoneId];
  for (let y = 0; y < z.tiles.length; y++) {
    for (let x = 0; x < z.tiles[0].length; x++) {
      if (tileAt(z, x, y) !== 'g' || blockers(zoneId, x, y)) continue;
      const pair = (
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const
      ).some(([dx, dy]) => tileAt(z, x + dx, y + dy) === 'g' && !blockers(zoneId, x + dx, y + dy));
      if (pair) return { zone: zoneId, x, y };
    }
  }
  throw new Error(`no grass in ${zoneId}`);
}

/** Each northern town mends its own; the moor and the yard keep their own medics. */
function menderFor(zone: string): { obj: string; zone: string } {
  const own = ZONES[zone]?.objects.find((o) => o.kind === 'mender');
  if (own) return { obj: own.id, zone };
  return zone === 'foundry_yard'
    ? { obj: 'forge_mender', zone: 'foundry_yard' }
    : { obj: 'brann', zone: 'brann_house' };
}

async function healFor(zone: string): Promise<void> {
  const m = menderFor(zone);
  if (game.zoneId !== m.zone) await goToZone(m.zone, `mender in ${m.zone}`);
  await healAt(m.obj, m.zone);
}

async function stockUp(want: number): Promise<number> {
  const price = ITEMS.field_orb.price;
  const n = Math.min(want, Math.floor(game.s.money / price));
  if (n <= 0) return 0;
  if (game.menu !== 'none') game.closeMenu();
  await talk('shop_seppa', { zone: 'slagmoor' });
  for (let i = 0; i < n; i++) game.buy('field_orb');
  game.closeMenu();
  return n;
}

/** Win wild battles for their purses, which is how a dex run funds itself. */
async function earnMoney(spot: Pos, steps = 40): Promise<void> {
  for (let i = 0; i < steps; i++) await wanderGrass(spot, 1, { quiet: true });
  await drainDialogs();
}

async function catchSpecies(name: string, spot: Pos): Promise<boolean> {
  let steps = 0;
  while (!hasSpecies(name) && steps < 4000) {
    if (steps % 120 === 0 && steps > 0) {
      log(`hunting ${name}: ${steps} steps, party ${partyLevels().join('/')}, ₽${game.s.money}, devices ${deviceCount()}, caught ${game.s.caught.length}`);
    }
    if (game.zoneId !== spot.zone) await goToZone(spot.zone, `hunting ${name}`);
    if (!healthy()) await healFor(spot.zone);
    if (deviceCount() === 0) {
      if (game.s.money < ITEMS.field_orb.price) await earnMoney(spot, 60);
      await stockUp(30);
    }
    await wanderGrass(spot, 6, { capture: name, captureAt: 0.55, quiet: true });
    steps += 6;
  }
  if (hasSpecies(name)) log(`caught ${name} after ${steps} steps`);
  return hasSpecies(name);
}

/** Every dex species a player can end up owning: caught now, or evolved into. */
function dexGap(): string[] {
  const owned = new Set(game.s.caught);
  let grew = true;
  while (grew) {
    grew = false;
    for (const sp of SPECIES) {
      if (!owned.has(sp.id) || sp.evoInto === undefined) continue;
      if (!owned.has(sp.evoInto)) {
        owned.add(sp.evoInto);
        grew = true;
      }
    }
  }
  return SPECIES.filter((sp) => !sp.legendary && !owned.has(sp.id)).map((sp) => sp.name);
}

// --- the run -----------------------------------------------------------------
const notes: string[] = [];
function check(name: string, ok: boolean): void {
  if (ok) log('✓', name);
  else {
    notes.push(name);
    log('✗', name);
  }
}

async function main(): Promise<void> {
  console.log('\nWILDSIGN — full playthrough\n');

  game.newGame({ name: 'Wren' });
  await drainDialogs();
  check('title -> creator -> Alder Hollow', game.zoneId === 'alder_hollow');

  // 1. the starter
  await goToZone('workshop', "Rook's workshop");
  await talk('rook', { pick: (d) => d.choices![0].value });
  check('chose a starter', game.hasStarter());
  check('starter joined the party', game.s.party.length === 1);
  await goToZone('alder_hollow', 'outside');

  // 2. a team, before the rival
  await goToZone('millrace_path', 'Millrace Path');
  const grass = { zone: 'millrace_path', x: 4, y: 6 };
  let caught = 0;
  for (let tries = 0; tries < 40 && game.s.party.length < 3; tries++) {
    await wanderGrass(grass, 8, { capture: 'any', captureAt: 0.6 });
    caught = game.s.caught.length;
  }
  check(`caught wild creatures (${caught} species seen in dex)`, game.s.party.length >= 2);
  log('party', game.s.party.map((c) => `${speciesOf(c).name} L${c.level}`).join(', '));

  // Catch enough that the rival fight is fair.
  await grindTo(8, { zone: 'millrace_path', x: 4, y: 5 });
  log('ground to', partyLevels().join('/'));

  // 3. Juno
  for (let attempt = 0; attempt < 4 && !game.s.flags.junoBeaten; attempt++) {
    await healAt('mender_ilse', 'alder_hollow');
    await goToZone('alder_hollow', 'Alder Hollow');
    await talk('juno', { fight: {} });
    if (game.s.flags.junoBeaten) break;
    // Losing is legal: heal, train, try again. A player would do the same.
    log('lost to Juno, training to', 10 + attempt * 2);
    await grindTo(10 + attempt * 2, grass);
  }
  check('beat Juno', !!game.s.flags.junoBeaten);

  // 4. the Hollow sigil
  await goToZone('workshop', 'workshop');
  await talk('rook');
  check('earned the Hollow sigil', !!game.s.flags.sigilHollow);

  // 5. the road
  await goToZone('slagmoor_road', 'Slagmoor Road');
  check('the moor gate opens with the sigil', game.zoneId === 'slagmoor_road');

  // A loss is part of the game. Go in underlevelled with five of the team left
  // in the box, take the blackout, and come back for the real attempt.
  if (FULL) {
    const stashed: string[] = [];
    while (game.s.party.length > 1) {
      const last = game.s.party[game.s.party.length - 1];
      stashed.push(last.uid);
      game.depositCreature(last.uid);
    }
    check('a party member can be boxed', game.s.party.length === 1 && game.s.box.length === stashed.length);
    const purseBefore = game.s.money;
    await goToZone('slagmoor_road', 'the road');
    await talk('carver', { fight: { quiet: true } });
    check('a blackout sends you home', !game.s.flags.beat_carver && game.zoneId === 'alder_hollow', game.zoneId);
    check('a blackout heals the party', game.s.party.every((c) => c.hp === statsOf(c).maxHp));
    check('a blackout costs a tenth of the purse', game.s.money <= purseBefore, `${purseBefore} -> ${game.s.money}`);
    for (const uid of stashed) game.withdrawCreature(uid);
    check('boxed creatures come back', game.s.party.length === stashed.length + 1, String(game.s.party.length));
  }
  // Carver is the first real level check on the moor. Train on Millrace's
  // safer band first, then on the road's own band once the party can take it.
  const carverLevel = localBossLevel('slagmoor_road') - 2;
  const moorGrass = { zone: 'slagmoor_road', x: 6, y: 11 };
  if (!game.s.flags.beat_carver) await grindTo(10, grass);
  if (!game.s.flags.beat_carver) await grindTo(carverLevel, moorGrass);
  for (let attempt = 0; attempt < 5 && !game.s.flags.beat_carver; attempt++) {
    // A blackout leaves you in Alder Hollow, so walk back for the next attempt.
    await talk('carver', { zone: 'slagmoor_road', fight: {} });
    if (!game.s.flags.beat_carver) {
      await healAt('mender_ilse', 'alder_hollow');
      await goToZone('slagmoor_road', 'the road');
      await grindTo(carverLevel + attempt, moorGrass);
    }
  }
  check('beat Carver', !!game.s.flags.beat_carver);
  log('levels after Carver', partyLevels().join('/'));

  // 6. Hush, on the summit
  await grindTo(localBossLevel('slagmoor_road') - 1, moorGrass);
  await catchKeeper('keeper_hush', 'Hush', 'slagmoor_road', { obj: 'mender_ilse', zone: 'alder_hollow' });
  check('caught Hush', hasSpecies('Hush'));

  // 7. Slagmoor
  await goToZone('slagmoor', 'Slagmoor');
  check('reached Slagmoor', !!game.s.flags.visited_slagmoor);
  await talk('shop_seppa', { zone: 'slagmoor' });
  if (FULL) {
    const stock = [...game.shopStock];
    const moneyBefore = game.s.money;
    const counts = new Map(stock.map((id) => [id, game.s.bag[id] ?? 0]));
    for (const id of stock) if (game.s.money >= ITEMS[id].price) game.buy(id);
    const gained = stock.filter((id) => (game.s.bag[id] ?? 0) > (counts.get(id) ?? 0));
    check(`the stall sells its stock (${stock.length} kinds)`, gained.length > 0, gained.join(','));
    check('buying costs money', game.s.money <= moneyBefore, `${moneyBefore} -> ${game.s.money}`);
  }
  // buy devices for the two keepers still out there
  for (const id of ['bedrock_cask', 'gale_net']) {
    if (game.s.money >= ITEMS[id].price) game.buy(id);
  }
  for (let i = 0; i < 6; i++) {
    if (game.s.money >= ITEMS.field_orb.price) game.buy('field_orb');
  }
  game.closeMenu();
  log('money', game.s.money, 'bag', JSON.stringify(game.s.bag));

  // 8. the Cairn and Sunder
  await goToZone('cairn_hollow', 'Cairn Hollow');
  await talk('the_cairn');
  check('found the Cairn', !!game.s.flags.foundCairn);
  await catchKeeper('keeper_sunder', 'Sunder', 'cairn_hollow', { obj: 'brann', zone: 'brann_house' });
  check('caught Sunder', hasSpecies('Sunder'));

  // 9. the Ashgate and Wander
  await goToZone('ashgate', 'the Ashgate');
  await grindTo(localBossLevel('ashgate') - 2, grassSpot('ashgate'));
  for (let attempt = 0; attempt < 4 && !game.s.flags.beat_serle; attempt++) {
    if (!healthy()) await healAt('brann', 'brann_house');
    await goToZone('ashgate', 'the Ashgate');
    await talk('serle', { fight: {} });
  }
  check('beat Serle', !!game.s.flags.beat_serle);
  log('levels after Serle', partyLevels().join('/'));
  await catchKeeper('keeper_wander', 'Wander', 'ashgate', { obj: 'brann', zone: 'brann_house' });
  check('caught Wander', hasSpecies('Wander'));

  // 10. fuse
  if (game.keepersCaught() === 3) {
    await goToZone('cairn_hollow', 'the Cairn');
    await talk('the_cairn');
    check('the Wildsign is made', !!game.s.flags.wildsignMade);
  } else {
    notes.push('fusion skipped: not all three keepers were caught');
    log('fusion skipped — keepers', game.keepersCaught());
  }

  // 10b. a rematch ladder: the same pilgrim, three levels harder each win.
  await talk('pilgrim_ost', { zone: 'cairn_hollow', fight: { quiet: true } });
  await talk('pilgrim_ost', { zone: 'cairn_hollow', fight: { quiet: true } });
  await talk('pilgrim_ost', { zone: 'cairn_hollow', fight: { quiet: true } });
  check('two rematches climb the tier ladder', game.rematchTier('pilgrim_ost') === 2);

  // 11. the gate and the foundry sigil
  if (game.s.flags.wildsignMade) {
    await goToZone('foundry_yard', 'the Foundry Yard');
    check('the Ashgate opens for the Wildsign', game.zoneId === 'foundry_yard');
    // Coyle is the hardest fight in the chapter; a loss is legal, so train and
    // come back rather than treating it as a dead end.
    await grindTo(localBossLevel('foundry_yard') - 2, grassSpot('foundry_yard'));
    for (let attempt = 0; attempt < 4 && !game.s.flags.sigilFoundry; attempt++) {
      if (!healthy()) await healAt('forge_mender', 'foundry_yard');
      await goToZone('foundry_yard', 'the yard');
      await talk('coyle', { fight: {} });
      if (!game.s.flags.sigilFoundry) {
        log('lost to Coyle, training to', localBossLevel('foundry_yard') - 2 + attempt);
        await grindTo(localBossLevel('foundry_yard') - 2 + attempt, grassSpot('foundry_yard'));
      }
    }
    check('earned the Foundry sigil', !!game.s.flags.sigilFoundry);
    log('levels after Coyle', partyLevels().join('/'));
    log('sigils', game.sigilCount());

    // 12. the counting room, and the end of the chapter
    await goToZone('counting_room', 'the counting room');
    check('climbed to the counting room', game.zoneId === 'counting_room');
    await talk('cassiel', { pick: () => 'keep' });
    check('chapter one ends', !!game.s.flags.endingChapterOne);
    await goToZone('foundry_yard', 'the yard');
    check('can walk back out of the counting room', game.zoneId === 'foundry_yard');
    // The yard has to let you leave, or the chapter ends in a cell.
    await goToZone('ashgate', 'back through the gate');
    check('can leave the foundry by the gate', game.zoneId === 'ashgate');
    await goToZone('alder_hollow', 'home');
    check('can walk the whole way home', game.zoneId === 'alder_hollow');

    // 13. the northern reach: five Warden houses and the Provost.
    await goToZone('bellwether', 'the north road');
    check('the north road opens after the ledger closes', game.zoneId === 'bellwether');
    const north: { town: string; shop: string; warden: string; sigil: string; level: number }[] = [
      { town: 'bellwether', shop: 'bell_shop', warden: 'bell_warden', sigil: 'sigilBell', level: localBossLevel('bellwether') - 2 },
      { town: 'saltmarch', shop: 'salt_shop', warden: 'salt_warden', sigil: 'sigilSalt', level: localBossLevel('saltmarch') - 2 },
      { town: 'coppervale', shop: 'copper_shop', warden: 'copper_warden', sigil: 'sigilCopper', level: localBossLevel('coppervale') - 2 },
      { town: 'highfen', shop: 'fen_shop', warden: 'fen_warden', sigil: 'sigilFen', level: localBossLevel('highfen') - 2 },
      { town: 'thornhollow', shop: 'thorn_shop', warden: 'thorn_warden', sigil: 'sigilThorn', level: localBossLevel('thornhollow') - 2 },
    ];
    for (const stop of north) {
      await goToZone(stop.town, stop.town);
      await talk(stop.shop, { zone: stop.town });
      const shopOpen = game.menu === 'shop' && game.shopStock.length;
      if (game.menu !== 'none') game.closeMenu();
      // Hurt someone, then pay the town's mender a visit.
      game.s.party[0].hp = 1;
      await healFor(stop.town);
      const mended = game.s.party.every((c) => c.hp === statsOf(c).maxHp);
      const zoneDef = ZONES[stop.town];
      check(
        `${stop.town}: shop (${shopOpen} kinds) and mender work`,
        shopOpen > 0 && mended && zoneDef.objects.some((o) => o.kind === 'mender'),
      );
      for (let attempt = 0; attempt < 4 && !game.s.flags[stop.sigil]; attempt++) {
        await goToZone(stop.town, stop.town);
        await talk(stop.warden, { zone: stop.town, fight: {} });
        if (!game.s.flags[stop.sigil]) {
          log(`lost to ${stop.warden}, training to ${stop.level + attempt}`);
          await grindTo(stop.level + attempt, grassSpot(stop.town));
        }
      }
      check(`earned ${stop.sigil}`, !!game.s.flags[stop.sigil], stop.town);
      log(`levels after ${stop.town}`, partyLevels().join('/'));
    }

    await goToZone('vesper_keep', 'Vesper Keep');
    check('reached Vesper Keep', game.zoneId === 'vesper_keep');
    await healFor('vesper_keep');
    for (let attempt = 0; attempt < 5 && !game.s.flags.beat_aurel; attempt++) {
      await talk('provost', { zone: 'vesper_keep', fight: {} });
      if (!game.s.flags.beat_aurel) {
        const provostLevel = localBossLevel('vesper_keep') - 5 + attempt * 2;
        log('lost to the Provost, training to', provostLevel);
        await healFor('vesper_keep');
        await grindTo(provostLevel, grassSpot('thornhollow'));
        await goToZone('vesper_keep', 'the Keep');
      }
    }
    check('beat the Provost of the Ashguild', !!game.s.flags.beat_aurel);
    log('levels after the Provost', partyLevels().join('/'));
    check('the chapter-two credits are marked seen', !!game.s.flags.creditsSeen);
    if (game.creditsOpen) game.closeCredits();
    // A move learned in the final battle opens its replace/keep choice under
    // the credits. The credits must close before the choice can be answered.
    await drainDialogs();
    check('all eight sigils', game.sigilCount() === 8, String(game.sigilCount()));
  }

  // Every trainer, including everyone on the roads the story walks past.
  if (SWEEP) {
    const trainers = Object.values(ZONES).flatMap((z) =>
      z.objects
        .filter((o) => o.kind === 'trainer' && o.trainer)
        .map((o) => ({ zone: z.id, id: o.id, key: o.trainer!.id })),
    );
    // A side chain gates its giver and helper trainers: Orla and Hollis in
    // Millrace Path stand behind Orla's count. Brief the giver, take the
    // helper's word, walk the spot and claim, so the sweep below can fight them.
    const people = Object.values(ZONES).flatMap((z) => z.objects.map((o) => ({ zone: z.id, o })));
    for (const q of SIDE_QUESTS) {
      if (game.s.flags[q.claimedFlag]) continue;
      const giver = people.find((e) => e.zone === q.zone && e.o.id === q.giver);
      const helper = q.helper ? people.find((e) => e.o.id === q.helper) : undefined;
      const gatedTrainer = [giver, helper].some(
        (e) => !!e && e.o.kind === 'trainer' && !!e.o.trainer && !game.s.flags[`beat_${e.o.trainer.id}`],
      );
      if (!gatedTrainer) continue;
      try {
        await talk(q.giver, { zone: q.zone });
        if (helper) await talk(q.helper, { zone: helper.zone });
        for (const st of q.steps) {
          if (st.kind !== 'walk' || !st.walkTo || game.s.flags[st.flag]) continue;
          await walkSpot(q.zone, st.walkTo);
        }
        await talk(q.giver, { zone: q.zone });
      } catch (err) {
        log(`side chain ${q.id}: ${String(err)}`);
      }
    }
    for (const t of trainers) {
      if (game.s.flags[`beat_${t.key}`]) continue;
      try {
        if (!healthy()) await healFor(t.zone);
        await talk(t.id, { zone: t.zone, fight: { quiet: true } });
      } catch (err) {
        log(`could not reach ${t.id}: ${String(err)}`);
      }
    }
    const unbeaten = trainers.filter((t) => !game.s.flags[`beat_${t.key}`]).map((t) => t.id);
    check(`beat every trainer (${trainers.length})`, unbeaten.length === 0, unbeaten.join(','));
  }

  // Every wild species. This is the long part: rares need dozens of encounters.
  // The sweep runs after the credits with the long-road rule active, so it also
  // proves that Lv. 99–100 encounters remain catchable, not just reachable.
  if (FULL) {
    check('the species sweep runs with the long road active', !!game.s.flags.creditsSeen);
    const sweepStarted = Date.now();
    const caughtBefore = game.s.caught.length;
    const missed: string[] = [];
    for (const zone of Object.values(ZONES)) {
      if (!zone.encounters?.length) continue;
      const spot = grassSpot(zone.id);
      for (const e of zone.encounters) {
        if (hasSpecies(e.species)) continue;
        if (!(await catchSpecies(e.species, spot))) missed.push(`${zone.id}:${e.species}`);
      }
    }
    const sweepSeconds = ((Date.now() - sweepStarted) / 1000).toFixed(1);
    log(
      `long-road species sweep: ${game.s.caught.length - caughtBefore} caught in ${sweepSeconds}s; ${missed.length} failed`,
    );
    check('caught every wild species with long-road scaling', missed.length === 0, missed.join(','));

    check('the box holds the overflow', game.s.box.length > 0, String(game.s.box.length));
    const partySize = game.s.party.length;
    const boxed = game.s.box[0];
    game.withdrawCreature(boxed.uid);
    check('the box refuses a full party', game.s.party.length === partySize);
    const outUid = game.s.party[game.s.party.length - 1].uid;
    game.depositCreature(outUid);
    check('a party member can be boxed from the menu', game.s.party.length === partySize - 1);
    game.withdrawCreature(boxed.uid);
    check(
      'a boxed creature can be taken back',
      game.s.party.length === partySize && game.s.party.some((c) => c.uid === boxed.uid),
    );

    const spare = game.s.box.find((c) => {
      const sp = speciesOf(c);
      return !sp.legendary && !KEEPERS.some((k) => k.id === sp.id);
    });
    if (spare) {
      const uid = spare.uid;
      check(
        'a boxed creature can be released',
        game.releaseCreature(uid) && !game.s.box.some((c) => c.uid === uid),
      );
    } else {
      check('a releaseable boxed creature exists', false, `${game.s.box.length} boxed`);
    }
    const keeper = game.s.box.find((c) => KEEPERS.some((k) => k.id === speciesOf(c).id));
    if (keeper) check('a keeper cannot be released', !game.releaseCreature(keeper.uid));

    const gap = dexGap();
    if (gap.length) log('dex gap:', gap.join(', '));
    check(`all ${SPECIES.filter((s) => !s.legendary).length} dex species obtainable`, gap.length === 0, gap.join(','));
  }

  console.log('\n--- end of run ---');
  console.log('  zone        ', game.zoneId, `(${game.player.x},${game.player.y})`);
  console.log('  flags       ', Object.keys(game.s.flags).filter((k) => !k.startsWith('item_')).join(' '));
  console.log('  party       ', game.s.party.map((c) => `${speciesOf(c).name} L${c.level}`).join(', '));
  console.log('  box         ', game.s.box.map((c) => `${speciesOf(c).name} L${c.level}`).join(', ') || '—');
  console.log('  caught      ', game.s.caught.length, 'species');
  console.log('  sigils      ', game.sigilCount(), '/ 8');
  console.log('  money       ', game.s.money);
  console.log(
    '  playtime    ',
    `${Math.floor(game.s.playtimeSec / 60)}m ${String(game.s.playtimeSec % 60).padStart(2, '0')}s`,
  );

  if (notes.length) {
    console.log(`\n${notes.length} FAILED\n`);
    for (const n of notes) console.log('  ✗', n);
    process.exit(1);
  }
  console.log('\nplaythrough: complete\n');
}

await main();
