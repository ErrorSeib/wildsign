/**
 * Exhaustive battle pass.
 *
 * The campaign bot proves the story can be finished; this pass proves the move
 * data can actually be executed. It:
 *
 *   • builds every species at Lv. 100 and checks its four-slot late moveset;
 *   • executes all 172 moves, including status, buff, debuff, heal, drain and
 *     finisher moves, through the real store;
 *   • checks PP spending, the zero-PP gate, Struggle, and AI PP depletion;
 *   • checks the text/label data the battle UI renders for every move.
 *
 *   npm run battle:pass
 */
import type { Creature } from '../src/game/creature';
import { MAX_LEVEL, makeCreature, movesOf, statsOf } from '../src/game/creature';
import type { Move } from '../src/game/moves';
import { MOVES, STATUS_INFO, STRUGGLE } from '../src/game/moves';
import { SPECIES, speciesByName } from '../src/game/creatures';
import type { Stages } from '../src/game/engine';
import { chooseFoeMove, newStages } from '../src/game/engine';
import type { Game as StoreGame } from '../src/game/store';

// --- browser stubs, installed before the store module loads -------------------
const mem = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};
(globalThis as Record<string, unknown>).window = globalThis;

const { prefs } = await import('../src/game/prefs');
prefs.set({ battleSpeed: 4 });
const { Game } = await import('../src/game/store');

// A fixed sequence keeps failures reproducible, just like the story bot.
let seed = 0x1a2b3c4d;
Math.random = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const failures: string[] = [];
let checks = 0;
function check(name: string, ok: boolean, detail = ''): void {
  checks += 1;
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
}

function withRandom<T>(roll: number, fn: () => T): T {
  const old = Math.random;
  Math.random = () => roll;
  try {
    return fn();
  } finally {
    Math.random = old;
  }
}

interface Handle {
  game: StoreGame;
  player: Creature;
  foe: Creature;
}

let battleSeq = 0;
function battleFor(speciesName: string, moveIds: string[], foeName = 'Pebblit'): Handle {
  const game = new Game();
  game.newGame({ name: 'Battle Pass' });
  game.zoneId = 'millrace_path';
  const player = makeCreature(speciesByName(speciesName).id, MAX_LEVEL);
  player.moves = [...moveIds];
  player.pp = {};
  for (const id of moveIds) player.pp[id] = MOVES[id]?.pp ?? 1;
  player.hp = statsOf(player).maxHp;
  game.s.party = [player];
  game.startTrainerBattle({
    id: `pass_${battleSeq++}`,
    name: 'Pass',
    title: 'Tester',
    team: [{ species: foeName, level: MAX_LEVEL }],
    intro: [],
    defeat: [],
    win: [],
    reward: 0,
  });
  if (!game.battle) throw new Error(`battle did not start for ${speciesName}`);
  game.battle.phase = 'choose';
  return { game, player, foe: game.battle.foe };
}

interface MoveInternals {
  performMove(
    user: Creature,
    userName: string,
    target: Creature,
    targetName: string,
    move: Move,
    userStages: Stages,
    targetStages: Stages,
    lines: string[],
    spendPp: boolean,
    timing?: number,
  ): void;
}

interface MoveResult {
  lines: string[];
  playerStages: Stages;
  foeStages: Stages;
  hpBefore: number;
  foeHpBefore: number;
}

interface ExecuteOptions {
  keepStatus?: boolean;
  playerStage?: { stat: keyof Stages; value: number };
}

/**
 * Execute one move through the same private routine the battle UI and AI use.
 * Keeping the foe out of the turn makes status/drain/stage assertions stable;
 * public turn-taking and AI PP are covered separately below.
 */
function executeMove(handle: Handle, move: Move, options: ExecuteOptions = {}): MoveResult {
  const internal = handle.game as unknown as MoveInternals;
  const player = handle.player;
  const foe = handle.foe;
  player.status = undefined;
  player.statusTurns = 0;
  if (!options.keepStatus) {
    foe.status = undefined;
    foe.statusTurns = 0;
  }
  player.hp = statsOf(player).maxHp;
  if (move.kind === 'heal') player.hp = Math.max(1, Math.floor(statsOf(player).maxHp / 2));
  if (move.drain) player.hp = Math.max(1, statsOf(player).maxHp - 100);
  foe.hp = 99999;
  if (move.id === STRUGGLE.id) delete player.pp[move.id];
  else player.pp[move.id] = move.pp;
  const playerStages = newStages();
  const foeStages = newStages();
  if (options.playerStage) playerStages[options.playerStage.stat] = options.playerStage.value;
  const lines: string[] = [];
  const hpBefore = player.hp;
  const foeHpBefore = foe.hp;
  withRandom(0.5, () =>
    internal.performMove(
      player,
      'Tester',
      foe,
      'Target',
      move,
      playerStages,
      foeStages,
      lines,
      true,
    ),
  );
  return { lines, playerStages, foeStages, hpBefore, foeHpBefore };
}

function statOf(stages: Stages, key: keyof Stages): number {
  return stages[key];
}

// --- every max-level species moveset ----------------------------------------
const finalMoveIds = new Set<string>();
const familyMoveSets = new Map<number, Set<string>>();
const familySignatures = new Map<number, string>();
let familyDuplicateCount = 0;
let familySignatureProblems = 0;
let finalEntries = 0;
for (const species of SPECIES) {
  const creature = makeCreature(species.id, MAX_LEVEL);
  const set = movesOf(creature);
  check(
    `${species.name}: four max-level moves`,
    set.length === 4,
    set.map((m) => m.id).join(','),
  );
  check(
    `${species.name}: max-level PP is initialised`,
    set.every((m) => creature.pp[m.id] === m.pp),
    set.map((m) => `${m.id}:${creature.pp[m.id]}/${m.pp}`).join(' '),
  );

  if (species.line >= 0) {
    const key = set.map((m) => m.id).join(',');
    const seen = familyMoveSets.get(species.line) ?? new Set<string>();
    if (seen.has(key)) familyDuplicateCount += 1;
    seen.add(key);
    familyMoveSets.set(species.line, seen);

    const signatures = set.map((m) => m.id).filter((id) => id.startsWith('sig_'));
    if (signatures.length !== 1) familySignatureProblems += 1;
    else {
      const previous = familySignatures.get(species.line);
      if (previous && previous !== signatures[0]) familySignatureProblems += 1;
      else familySignatures.set(species.line, signatures[0]);
    }
  }

  const handle = battleFor(species.name, set.map((m) => m.id));
  for (const move of set) {
    finalEntries += 1;
    finalMoveIds.add(move.id);
    const result = executeMove(handle, move);
    check(
      `${species.name} / ${move.id}: PP spends exactly once`,
      handle.player.pp[move.id] === move.pp - 1,
      `${handle.player.pp[move.id]}/${move.pp}`,
    );
    check(
      `${species.name} / ${move.id}: executes without missing data`,
      result.lines.length > 0 && result.lines[0].includes(move.name),
      result.lines[0] ?? 'no log',
    );
    if (move.kind === 'status') {
      check(`${species.name} / ${move.id}: applies ${move.status}`, handle.foe.status === move.status);
    } else if (move.kind === 'buff') {
      check(
        `${species.name} / ${move.id}: raises ${move.stat ?? 'atk'}`,
        statOf(result.playerStages, move.stat ?? 'atk') > 0,
      );
    } else if (move.kind === 'debuff') {
      check(
        `${species.name} / ${move.id}: lowers ${move.stat ?? 'atk'}`,
        statOf(result.foeStages, move.stat ?? 'atk') < 0,
      );
    } else if (move.kind === 'heal') {
      check(`${species.name} / ${move.id}: heals`, handle.player.hp > result.hpBefore);
    } else if (move.drain) {
      check(
        `${species.name} / ${move.id}: drains`,
        result.lines.some((line) => line.includes('drained')) && handle.player.hp > result.hpBefore,
      );
    } else {
      check(`${species.name} / ${move.id}: deals damage`, handle.foe.hp < result.foeHpBefore);
    }
  }
}
check(
  'every species contributes a four-slot late moveset',
  finalEntries === SPECIES.length * 4,
  `${finalEntries} entries`,
);
check(
  'every evolution stage has a distinct family max-level moveset',
  familyDuplicateCount === 0,
  `${familyDuplicateCount} duplicates`,
);
check(
  'every evolution stage keeps its family signature',
  familySignatureProblems === 0,
  `${familySignatureProblems} problems`,
);

// --- every move in the table ------------------------------------------------
const allMoves = Object.values(MOVES);
const category = (m: Move) =>
  m.kind === 'status'
    ? 'status'
    : m.kind === 'buff'
      ? 'buff'
      : m.kind === 'debuff'
        ? 'debuff'
        : m.kind === 'heal'
          ? 'heal'
          : m.drain
            ? 'drain'
            : m.power >= 120
              ? 'finisher'
              : 'damage';
const categories = new Map<string, number>();
for (const move of allMoves) {
  const kind = category(move);
  categories.set(kind, (categories.get(kind) ?? 0) + 1);
  const handle = battleFor('Spriglet', [move.id]);
  const result = executeMove(handle, move);
  check(`move ${move.id}: PP spends exactly once`, handle.player.pp[move.id] === move.pp - 1);
  check(`move ${move.id}: emits a usable move label`, result.lines.some((line) => line.includes(move.name)));

  if (move.kind === 'status') {
    check(`move ${move.id}: applies a status`, handle.foe.status === move.status);
    handle.foe.status = move.status;
    handle.foe.statusTurns = 0;
    const second = executeMove(handle, move, { keepStatus: true });
    check(
      `move ${move.id}: a second status is refused cleanly`,
      handle.foe.status === move.status && second.lines.some((line) => line.includes('already suffering')),
    );
  } else if (move.kind === 'buff') {
    const stat = move.stat ?? 'atk';
    check(`move ${move.id}: raises its stat`, statOf(result.playerStages, stat) > 0);
    const capped = executeMove(handle, move, { playerStage: { stat, value: 3 } });
    check(`move ${move.id}: its stage is capped at +3`, capped.playerStages[stat] === 3);
  } else if (move.kind === 'debuff') {
    check(
      `move ${move.id}: lowers the target's stat`,
      statOf(result.foeStages, move.stat ?? 'atk') < 0,
    );
  } else if (move.kind === 'heal') {
    check(`move ${move.id}: restores HP`, handle.player.hp > result.hpBefore);
  } else if (move.drain) {
    check(
      `move ${move.id}: restores HP from damage`,
      handle.player.hp > result.hpBefore && result.lines.some((line) => line.includes('drained')),
    );
  } else {
    check(`move ${move.id}: deals damage`, handle.foe.hp < result.foeHpBefore);
  }
}
check('every move table entry was executed', allMoves.length >= 172, String(allMoves.length));

// Struggle is the one move with no PP cost.
{
  const handle = battleFor('Spriglet', [STRUGGLE.id]);
  const result = executeMove(handle, STRUGGLE);
  check('Struggle does not consume PP', handle.player.pp[STRUGGLE.id] === undefined);
  check('Struggle deals recoil damage', result.lines.some((line) => line.includes('recoil')));
}

// --- move labels and status metadata ----------------------------------------
const moveNames = new Set<string>();
for (const move of allMoves) {
  moveNames.add(move.name);
  check(`label ${move.id}: has a name`, move.name.trim().length > 0 && move.name === move.name.trim());
  check(`label ${move.id}: has a power`, Number.isFinite(move.power) && move.power >= 0);
  check(`label ${move.id}: has an accuracy`, move.acc >= 0 && move.acc <= 100);
  check(`label ${move.id}: has PP`, Number.isInteger(move.pp) && move.pp > 0);
  check(`label ${move.id}: has a description`, move.desc.trim().length > 0);
  if (move.status) {
    check(`label ${move.id}: status has display metadata`, !!STATUS_INFO[move.status]);
  }
}
check('every move label is unique', moveNames.size === allMoves.length, `${moveNames.size}/${allMoves.length}`);

// --- AI choices and PP ------------------------------------------------------
{
  const foe = makeCreature(speciesByName('Pebblit').id, MAX_LEVEL);
  foe.moves = ['spore_cloud', 'focus', 'sap_siphon', 'heartwood_break'];
  foe.pp = { spore_cloud: 10, focus: 10, sap_siphon: 10, heartwood_break: 10 };
  const target = makeCreature(speciesByName('Spriglet').id, MAX_LEVEL);
  const usable = new Set(['spore_cloud', 'focus', 'sap_siphon', 'heartwood_break']);
  let picks = 0;
  for (let i = 0; i < 300; i++) {
    const pick = chooseFoeMove(foe, target);
    picks += 1;
    check('AI only chooses a move with PP', usable.has(pick.id), pick.id);
  }
  foe.pp.spore_cloud = 0;
  for (let i = 0; i < 100; i++) {
    check('AI skips a depleted move', chooseFoeMove(foe, target).id !== 'spore_cloud');
  }
  foe.pp = {};
  check('AI falls back to Struggle with no PP', chooseFoeMove(foe, target).id === STRUGGLE.id);
  check('AI made choices', picks === 300);

  for (const id of ['spore_cloud', 'focus', 'sap_siphon', 'heartwood_break']) {
    const solo = makeCreature(speciesByName('Pebblit').id, MAX_LEVEL);
    solo.moves = [id];
    solo.pp = { [id]: MOVES[id].pp };
    check(`AI can choose ${id}`, chooseFoeMove(solo, target).id === id);
  }
}

// --- public turn-taking: player PP gate and AI PP depletion -----------------
{
  // 0.76.259: a spent card is refused while another move still holds PP; with
  // every move spent the card falls back to Struggle so the fight can end.
  const handle = battleFor('Spriglet', ['spore_cloud', 'focus']);
  handle.player.pp.spore_cloud = 1;
  handle.player.pp.focus = 1;
  handle.game.battle!.phase = 'choose';
  handle.game.useBattleMove(0);
  check('player move spends its last PP', handle.player.pp.spore_cloud === 0);
  const logBefore = handle.game.battle!.log.length;
  handle.game.battle!.phase = 'choose';
  handle.game.useBattleMove(0);
  check(
    'a zero-PP move is refused and logs nothing',
    handle.player.pp.spore_cloud === 0 && handle.game.battle!.log.length === logBefore,
  );
}
{
  const handle = battleFor('Spriglet', ['spore_cloud']);
  handle.player.pp.spore_cloud = 0;
  handle.game.battle!.phase = 'choose';
  const logBefore = handle.game.battle!.log.length;
  handle.game.useBattleMove(0);
  check(
    'a spent move with no PP left anywhere falls back to Struggle',
    handle.game.battle!.log.length > logBefore &&
      handle.game.battle!.log.slice(logBefore).some((line) => /Struggle/i.test(line)),
    handle.game.battle!.log.slice(logBefore).join(' | '),
  );
}
{
  const handle = battleFor('Spriglet', ['spore_cloud'], 'Pebblit');
  handle.foe.moves = ['spore_cloud', 'focus'];
  handle.foe.pp = { spore_cloud: 10, focus: 10 };
  const before = handle.foe.pp.spore_cloud + handle.foe.pp.focus;
  handle.game.battle!.phase = 'choose';
  handle.game.useBattleMove(0);
  const after = handle.foe.pp.spore_cloud + handle.foe.pp.focus;
  check('AI spends one PP on its turn', after === before - 1, `${before} -> ${after}`);
}
{
  const handle = battleFor('Spriglet', ['spore_cloud']);
  handle.foe.moves = ['spore_cloud'];
  handle.foe.pp = { spore_cloud: 0 };
  handle.game.battle!.phase = 'choose';
  handle.game.useBattleMove(0);
  check(
    'AI with empty PP falls back to Struggle in a real turn',
    handle.game.battle!.log.some((line) => line.includes('Struggle')),
    handle.game.battle!.log.slice(-4).join(' | '),
  );
}

// --- report -----------------------------------------------------------------
const finalKinds = new Map<string, number>();
for (const id of finalMoveIds) {
  const move = MOVES[id];
  if (!move) continue;
  const kind = category(move);
  finalKinds.set(kind, (finalKinds.get(kind) ?? 0) + 1);
}
const report = [...categories.entries()].map(([kind, count]) => {
  const late = finalKinds.get(kind) ?? 0;
  return `${kind}: ${count} table / ${late} native late sets`;
});
console.log(
  `\nbattle pass: ${checks - failures.length}/${checks} checks passed`,
);
console.log(
  `species: ${SPECIES.length}; late moveset entries: ${finalEntries}; unique native moves: ${finalMoveIds.size}/${allMoves.length}`,
);
console.log(`coverage: ${report.join('; ')}`);
if (failures.length) {
  console.error(`\n${failures.length} failures:`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exitCode = 1;
}
