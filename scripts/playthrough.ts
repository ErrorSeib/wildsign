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
import { ZONES, WALKABLE, tileAt } from '../src/game/zones';
import type { Dir, Interactable } from '../src/game/zones';
import { movesOf, speciesOf, statsOf } from '../src/game/creature';
import type { Creature } from '../src/game/creature';
import type { TypeName } from '../src/game/types';
import { deviceMultiplier } from '../src/game/engine';
import { effectiveness } from '../src/game/types';
import { ITEMS } from '../src/game/items';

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

function objectAt(zoneId: string, x: number, y: number): Interactable | undefined {
  return ZONES[zoneId].objects.find((o) => {
    if (o.x !== x || o.y !== y) return false;
    if (o.kind === 'item' && game.s.flags[`item_${zoneId}_${o.id}`]) return false;
    return true;
  });
}

function blockers(zoneId: string, x: number, y: number): boolean {
  return !!objectAt(zoneId, x, y);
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

function bfs(from: Pos, goal: (p: Pos) => boolean): Step[] | null {
  if (goal(from)) return [];
  type Node = { pos: Pos; step: Step | null; parent: string | null };
  const byKey = new Map<string, Node>();
  const start: Node = { pos: from, step: null, parent: null };
  byKey.set(key(from), start);
  const queue: Node[] = [start];
  while (queue.length) {
    const node = queue.shift()!;
    for (const step of stepsFrom(node.pos)) {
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
}

async function fight(opts: FightOpts = {}): Promise<'win' | 'lose' | 'caught' | 'run'> {
  let guard = 0;
  let result: 'win' | 'lose' | 'caught' | 'run' = 'win';
  if (game.battle) {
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
      log('  →', result, '| party', game.s.party.map((c) => `${speciesOf(c).name} ${c.hp}/${statsOf(c).maxHp}`).join(', '));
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

    // Catch the story creature once it is worn down.
    const wantsThis = opts.capture === 'any' || speciesOf(foe).name === opts.capture;
    if (opts.capture && wantsThis && foeFrac <= (opts.captureAt ?? 0.42)) {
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
  for (let attempt = 0; attempt < 5 && !hasSpecies(species); attempt++) {
    if (!hasSpecies(species) && !healthy()) await healAt(mender.obj, mender.zone);
    if (game.zoneId !== zone) await goToZone(zone, `the ${species} hollow`);
    await talk(objId, { fight: { capture: species, captureAt: 0.55 } });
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
  for (let attempt = 0; attempt < 3 && !game.s.flags.beat_carver; attempt++) {
    await talk('carver', { fight: {} });
    if (!game.s.flags.beat_carver) {
      await healAt('mender_ilse', 'alder_hollow');
      await goToZone('slagmoor_road', 'the road');
    }
  }
  check('beat Carver', !!game.s.flags.beat_carver);

  // 6. Hush, on the summit
  await grindTo(13, { zone: 'slagmoor_road', x: 6, y: 11 });
  await catchKeeper('keeper_hush', 'Hush', 'slagmoor_road', { obj: 'mender_ilse', zone: 'alder_hollow' });
  check('caught Hush', hasSpecies('Hush'));

  // 7. Slagmoor
  await goToZone('slagmoor', 'Slagmoor');
  check('reached Slagmoor', !!game.s.flags.visited_slagmoor);
  await talk('shop_seppa', { zone: 'slagmoor' });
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
  for (let attempt = 0; attempt < 3 && !game.s.flags.beat_serle; attempt++) {
    if (!healthy()) await healAt('brann', 'brann_house');
    await goToZone('ashgate', 'the Ashgate');
    await talk('serle', { fight: {} });
  }
  check('beat Serle', !!game.s.flags.beat_serle);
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

  // 11. the gate and the foundry sigil
  if (game.s.flags.wildsignMade) {
    await goToZone('foundry_yard', 'the Foundry Yard');
    check('the Ashgate opens for the Wildsign', game.zoneId === 'foundry_yard');
    if (!healthy()) await healAt('forge_mender', 'foundry_yard');
    await talk('coyle', { fight: {} });
    check('earned the Foundry sigil', !!game.s.flags.sigilFoundry);
    log('sigils', game.sigilCount());

    // 12. the counting room, and the end of the chapter
    await goToZone('counting_room', 'the counting room');
    check('climbed to the counting room', game.zoneId === 'counting_room');
    await talk('cassiel', { pick: () => 'keep' });
    check('chapter one ends', !!game.s.flags.endingChapterOne);
    await goToZone('foundry_yard', 'the yard');
    check('can walk back out of the counting room', game.zoneId === 'foundry_yard');
  }

  console.log('\n--- end of run ---');
  console.log('  zone        ', game.zoneId, `(${game.player.x},${game.player.y})`);
  console.log('  flags       ', Object.keys(game.s.flags).filter((k) => !k.startsWith('item_')).join(' '));
  console.log('  party       ', game.s.party.map((c) => `${speciesOf(c).name} L${c.level}`).join(', '));
  console.log('  box         ', game.s.box.map((c) => `${speciesOf(c).name} L${c.level}`).join(', ') || '—');
  console.log('  caught      ', game.s.caught.length, 'species');
  console.log('  sigils      ', game.sigilCount(), '/ 8');
  console.log('  money       ', game.s.money);
  console.log('  moves used  ', game.s.playtimeSec);

  if (notes.length) {
    console.log(`\n${notes.length} FAILED\n`);
    for (const n of notes) console.log('  ✗', n);
    process.exit(1);
  }
  console.log('\nplaythrough: complete\n');
}

await main();
