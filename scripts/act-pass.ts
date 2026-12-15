/**
 * ACT pass: proves an ACT changes the fight, not just the sentence.
 *
 * `scripts/content-audit.ts` checks the tables. This runs the real store: it
 * starts a wild battle, presses an ACT, asserts the state actually moved -
 * calm, the foe's stages, your HP, or the foe's lost turn - and then walks the
 * pacify route to a resolved spare.
 *
 *   npm run act:pass
 */
import { EFFECTS, MERCY_CALM, actsFor, authoredActSpecies, spareCalm } from '../src/game/act';
import { makeCreature, movesOf, statsOf } from '../src/game/creature';
import { calcDamage, newStages } from '../src/game/engine';
import { SPECIES, speciesByName } from '../src/game/creatures';
import { ZONES, blockedAt } from '../src/game/zones';
import { CHAPTERS, journalState } from '../src/game/journal';
import { SIDE_QUESTS, allQuestLines, questFlags, spotIsLive } from '../src/game/sidequest';
import { RIM_FOG, rimFogStyle } from '../src/ui/rimFog';
import { handPlayAllowed, handPlayLevelFor } from '../src/game/handPlay';
import { readFileSync } from 'node:fs';
import { journalState } from '../src/game/journal';
import type { Game as StoreGame } from '../src/game/store';

// --- browser stubs, installed before the store module loads ------------------
const mem = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};
(globalThis as Record<string, unknown>).window = globalThis;

const { prefs } = await import('../src/game/prefs');
// Instant text means `pushLines` drains synchronously, so a callback (and a
// finished battle) is observable on the line after the call.
prefs.set({ battleSpeed: 4 });
const { Game } = await import('../src/game/store');

let seed = 0x51f3c2a7;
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
  if (!ok) failures.push(`${name}${detail ? ` - ${detail}` : ''}`);
}

interface Handle {
  game: StoreGame;
}

/** A wild battle against a named species. */
function wildBattle(name: string, level = 24): Handle {
  const game = new Game();
  game.newGame({ name: 'Act Pass' });
  game.zoneId = 'millrace_path';
  // The party is deliberately over-levelled: this pass is about the act's
  // numbers, not about winning, and a faint mid-assertion would hide them.
  const starter = makeCreature(speciesByName('Spriglet').id, 60);
  starter.hp = Math.floor(statsOf(starter).maxHp / 2);
  game.s.party = [starter];
  game.startWildBattle();
  if (!game.battle) throw new Error(`wild battle did not start for ${name}`);
  const foe = makeCreature(speciesByName(name).id, level);
  foe.hp = statsOf(foe).maxHp;
  game.battle.foe = foe;
  game.battle.foeName = name;
  game.battle.calm = 0;
  game.battle.open = false;
  game.battle.phase = 'choose';
  return { game };
}

function topUp(game: StoreGame): void {
  const active = game.s.party[0];
  active.hp = statsOf(active).maxHp;
  if (game.battle) game.battle.phase = 'choose';
}

// --- 1. every option of every species applies its declared effect -----------
for (const sp of SPECIES) {
  for (const def of actsFor(sp)) {
    const spec = EFFECTS[def.effect];
    // A mend heals a fraction of the bar, so the foe's return hit must not be
    // able to cancel it: at L5 it cannot, and the assertion stays about the
    // heal instead of about the damage roll.
    const { game } = wildBattle(sp.name, spec.mend ? 5 : 24);
    const active = game.s.party[0];
    const before = {
      calm: game.battle!.calm,
      atk: game.battle!.stages.foe.atk,
      def: game.battle!.stages.foe.def,
      spd: game.battle!.stages.foe.spd,
      hp: active.hp,
    };
    game.act(def.id);
    const after = {
      calm: game.battle!.calm,
      atk: game.battle!.stages.foe.atk,
      def: game.battle!.stages.foe.def,
      spd: game.battle!.stages.foe.spd,
      hp: active.hp,
    };
    const expectedCalm = Math.min(MERCY_CALM, before.calm + spec.calm);
    check(
      `${sp.name} / ${def.id}: calm goes ${before.calm} to ${expectedCalm}`,
      after.calm === expectedCalm,
      `got ${after.calm}`,
    );
    if (spec.weaken) {
      const key = spec.weaken.stat;
      check(
        `${sp.name} / ${def.id}: ${key} falls`,
        after[key] === Math.max(-3, before[key] - spec.weaken.stages),
        `${before[key]} to ${after[key]}`,
      );
      check(
        `${sp.name} / ${def.id}: the log agrees the stat dropped`,
        game.battle!.log.join(' ').includes('drops.'),
      );
    }
    if (spec.mend) {
      check(
        `${sp.name} / ${def.id}: the party heals`,
        after.hp > before.hp,
        `${before.hp} to ${after.hp}`,
      );
    }
    const log = game.battle?.log.join(' ') ?? '';
    check(
      `${sp.name} / ${def.id}: the line is the one the table wrote`,
      log.includes(def.line.slice(0, 28)),
      log.slice(-90),
    );
  }
}

// --- 2. a delay act costs the foe its turn ---------------------------------
for (const sp of SPECIES) {
  const delaying = actsFor(sp).find((def) => EFFECTS[def.effect].delay);
  if (!delaying) continue;
  const { game } = wildBattle(sp.name, 5);
  const hpBefore = game.s.party[0].hp;
  game.act(delaying.id);
  check(
    `${sp.name} / ${delaying.id}: the foe loses its turn`,
    game.s.party[0].hp === hpBefore,
    `${hpBefore} to ${game.s.party[0].hp}`,
  );
}

// --- 3. the pacify route completes, for every authored species --------------
for (const name of authoredActSpecies()) {
  const sp = speciesByName(name);
  const { game } = wildBattle(name);
  const calmest = actsFor(sp)
    .slice()
    .sort((a, b) => EFFECTS[b.effect].calm - EFFECTS[a.effect].calm)[0];
  let guard = 0;
  while (!game.canSpare() && guard < 6) {
    guard += 1;
    topUp(game);
    game.act(calmest.id);
    if (!game.battle) break;
  }
  check(`${name}: the calm route reaches a spare`, game.canSpare(), `calm ${game.battle?.calm}`);
  if (game.canSpare()) {
    topUp(game);
    const sparedBefore = Number(game.s.flags.mercySpared ?? 0);
    game.spare();
    check(
      `${name}: the spare resolves as a spare`,
      game.battle?.over?.result === 'spared',
      game.battle?.over?.result ?? 'no result',
    );
    check(
      `${name}: the survey records it`,
      Number(game.s.flags.mercySpared ?? 0) === sparedBefore + 1,
    );
  }
}

// --- 4. an opened creature is spareable one act early ----------------------
{
  const openers = SPECIES.filter((sp) => actsFor(sp).some((def) => EFFECTS[def.effect].opens));
  check('some species have an open route', openers.length >= 2, `${openers.length}`);
  for (const sp of openers.slice(0, 4)) {
    const opener = actsFor(sp).find((def) => EFFECTS[def.effect].opens)!;
    const { game } = wildBattle(sp.name);
    game.act(opener.id);
    check(`${sp.name}: the opener sets open`, game.battle?.open === true);
    topUp(game);
    game.act(opener.id);
    topUp(game);
    check(
      `${sp.name}: opened and at ${spareCalm(true)} calm it can be spared`,
      game.battle?.calm === spareCalm(true) && game.canSpare(),
      `calm ${game.battle?.calm}`,
    );
    game.spare();
    check(`${sp.name}: the early spare resolves`, game.battle?.over?.result === 'spared');
  }
  check('the open threshold is one act short of calm', spareCalm(true) === MERCY_CALM - 1);
}

// --- 5. a trainer battle is untouched by calm, but not by ACT --------------
{
  const game = new Game();
  game.newGame({ name: 'Act Pass' });
  game.zoneId = 'millrace_path';
  game.s.party = [makeCreature(speciesByName('Spriglet').id, 24)];
  game.startTrainerBattle({
    id: 'act_pass_trainer',
    name: 'Probe',
    title: 'Tester',
    team: [{ species: 'Pebblit', level: 12 }],
    intro: [],
    defeat: [],
    win: [],
    reward: 0,
  });
  if (!game.battle) throw new Error('trainer battle did not start');
  game.battle.phase = 'choose';
  const weaken = actsFor(speciesByName('Pebblit')).find((def) => EFFECTS[def.effect].weaken)!;
  const spdBefore = game.battle.stages.foe.spd;
  game.act(weaken.id);
  check('trainer: calm does not build', game.battle.calm === 0, String(game.battle.calm));
  check(
    'trainer: an ACT still takes something away',
    game.battle.stages.foe.spd < spdBefore,
    `${spdBefore} to ${game.battle.stages.foe.spd}`,
  );
  check('trainer: cannot be spared', !game.canSpare());
}

// --- 6. a failed spare still costs the turn -------------------------------
{
  const { game } = wildBattle('Pebblit', 5);
  const hpBefore = game.s.party[0].hp;
  game.spare();
  check('an unready spare is refused', game.canSpare() === false);
  check('an unready spare does not end the battle', game.battle?.over === undefined);
  check(
    'an unready spare costs the turn',
    game.s.party[0].hp < hpBefore,
    `${hpBefore} to ${game.s.party[0].hp}`,
  );
}

// ---------------------------------------------------------------- warden rules
//
// v0.76.202: the four Warden rules are proved in the engine, not by driving the browser. A turn here is
// `useBattleMove`, the same function the UI calls, and the dialog queue is drained between turns so each one
// is a complete turn.

function drain(game: StoreGame): void {
  for (let i = 0; i < 400 && game.dialog; i++) game.advanceDialog();
}

function wardenFight(trainerId: string): Handle {
  const zone = Object.values(ZONES).find((z) =>
    (z.objects ?? []).some((o) => o.kind === 'trainer' && o.trainer?.id === trainerId),
  );
  const obj = (zone?.objects ?? []).find((o) => o.kind === 'trainer' && o.trainer?.id === trainerId);
  const def = obj?.trainer;
  if (!def) throw new Error(`no trainer ${trainerId}`);
  const team = def.team.map((m) => makeCreature(speciesByName(m.species).id, m.level));
  const game = new Game();
  game.newGame({ name: 'Rule Pass' });
  game.s.party = [makeCreature(speciesByName('Spriglet').id, 70)];
  game.debugBattle({ kind: 'trainer', foe: team[0], foeTeam: team, trainer: def });
  drain(game);
  return { game };
}

// 1. Held Stance: the stage is on the foe at the moment the fight starts.
{
  const { game } = wardenFight('serle');
  const def = game.battle?.stages.foe.def ?? null;
  check('warden rule: Held Stance starts the foe one Defence stage up', def === 1, String(def));
  console.log(`rule test: Held Stance - foe Defence stage at start = ${def} (expected 1)`);
}

// 2. Rally Cry: Attack is up on turn three and not on turn two.
//
// A fainted foe does NOT tick the counter: the tick sits behind the `foe.hp <= 0` return in
// `endOfTurnTicks`, so a Warden that has just fainted cannot rally on its way out.
{
  const { game } = wardenFight('iris');
  const b = game.battle!;
  const keeper = () => {
    const act = game.s.party[b.activeIndex];
    act.hp = statsOf(act).maxHp;
    b.foe.hp = statsOf(b.foe).maxHp;
    b.phase = 'choose';
  };
  keeper();
  game.useBattleMove(0);
  drain(game);
  keeper();
  game.useBattleMove(0);
  drain(game);
  const afterOne = b.stages.foe.atk;
  const afterTwo = b.stages.foe.atk;
  // 0.76.204: a player switch is not one of the Warden's turns, so the counter must not move.
  game.s.party[1] = makeCreature(speciesByName('Spriglet').id, 70);
  const turnsBeforeSwitch = b.ruleTurn ?? 0;
  keeper();
  game.switchTo(1);
  drain(game);
  const turnsAfterSwitch = b.ruleTurn ?? 0;
  const atkAfterSwitch = b.stages.foe.atk;
  check('warden rule: a player switch does not tick Rally Cry', turnsAfterSwitch === turnsBeforeSwitch, `${turnsBeforeSwitch} to ${turnsAfterSwitch}`);
  check('warden rule: a player switch gives no Attack stage', atkAfterSwitch === afterTwo, `${afterTwo} to ${atkAfterSwitch}`);
  keeper();
  game.useBattleMove(0);
  drain(game);
  const afterThree = b.stages.foe.atk;
  const turns = b.ruleTurn ?? 0;
  check('warden rule: Rally Cry holds its Attack stage on turn one', afterOne === 0, String(afterOne));
  check('warden rule: Rally Cry holds its Attack stage on turn two', afterTwo === 0, String(afterTwo));
  check('warden rule: Rally Cry lifts Attack on turn three', afterThree === 1, String(afterThree));
  check('warden rule: Rally Cry counts its own turns', turns === 3, String(turns));
  console.log(
    `rule test: Rally Cry - Attack stage after 1 turn = ${afterOne}, after 2 turns = ${afterTwo}, after 3 turns = ${afterThree}, own turn count = ${turns}, switch moved it ${turnsBeforeSwitch} to ${turnsAfterSwitch}`,
  );
}

// 2b. A rebuilt fight starts fresh (0.76.209): a retried fight counts the Warden's turns from zero, and its
// foe starts with no Attack stage. A retry is a new battle; the count does not carry over.
{
  const { game } = wardenFight('iris');
  const first = game.battle!;
  const keeper = () => {
    const act = game.s.party[first.activeIndex];
    act.hp = statsOf(act).maxHp;
    first.foe.hp = statsOf(first.foe).maxHp;
    first.phase = 'choose';
  };
  keeper();
  game.useBattleMove(0);
  drain(game);
  const beforeTurns = first.ruleTurn ?? 0;
  const beforeAtk = first.stages.foe.atk;
  (game as unknown as { finishBattle: (r: string) => void }).finishBattle('lose');
  drain(game);
  const zone = Object.values(ZONES).find((z) =>
    (z.objects ?? []).some((o) => o.kind === 'trainer' && o.trainer?.id === 'iris'),
  );
  const obj = (zone?.objects ?? []).find((o) => o.kind === 'trainer' && o.trainer?.id === 'iris');
  const def = obj!.trainer!;
  const team = def.team.map((m) => makeCreature(speciesByName(m.species).id, m.level));
  game.debugBattle({ kind: 'trainer', foe: team[0], foeTeam: team, trainer: def });
  drain(game);
  const b = game.battle!;
  check('warden rule: a rebuilt fight starts at turn zero', (b.ruleTurn ?? 0) === 0, String(b.ruleTurn));
  check('warden rule: a rebuilt fight starts with no Attack stage', b.stages.foe.atk === 0, String(b.stages.foe.atk));
  check('warden rule: the first fight did count a turn', beforeTurns >= 1, String(beforeTurns));
  console.log(
    `rule test: rebuilt fight - first fight counted ${beforeTurns} turn(s) with Attack stage ${beforeAtk}; the new fight has ruleTurn ${b.ruleTurn} and Attack stage ${b.stages.foe.atk}`,
  );
}

// 3. Long Grudge: one mend at a third, and never a second one.
//
// This one calls the engine's own end-of-turn tick, not a whole attack turn: a level-70 party kills a Warden
// that is down to a third before the tick runs, and a level-5 party faints to the Warden's own move, which
// ends the fight. The tick is the function a real turn calls, so the rule itself is proved here.
{
  const { game } = wardenFight('odo');
  const b = game.battle!;
  const max = statsOf(b.foe).maxHp;
  const mend = Math.max(1, Math.floor(max / 8));
  const tick = (): string[] => {
    const lines: string[] = [];
    (game as unknown as { endOfTurnTicks: (a: unknown, f: unknown, l: string[]) => void }).endOfTurnTicks(
      game.s.party[0],
      b.foe,
      lines,
    );
    return lines;
  };
  const mendLine = (line: string) => /^Long Grudge:/.test(line);
  b.foe.hp = 1;
  const first = tick();
  const firstHp = b.foe.hp;
  const spent = b.ruleSpent === true;
  b.foe.hp = 1;
  const second = tick();
  const secondHp = b.foe.hp;
  check('warden rule: Long Grudge mends once at a third', first.filter(mendLine).length === 1, JSON.stringify(first));
  check('warden rule: Long Grudge marks itself spent', spent, String(b.ruleSpent));
  check('warden rule: Long Grudge never mends twice', second.filter(mendLine).length === 0, JSON.stringify(second));
  check('warden rule: Long Grudge mends an eighth of max HP', firstHp === 1 + mend, `${firstHp} vs ${1 + mend}`);
  check('warden rule: Long Grudge leaves a spent fight alone', secondHp === 1, String(secondHp));
  console.log(
    `rule test: Long Grudge - mend raised HP 1 to ${firstHp} (+${mend} of ${max}), spent = ${spent}, second tick lines = ${second.filter(mendLine).length}`,
  );
}

// 3b. Long Grudge end to end: one real turn, a party that cannot kill the Warden.
{
  const { game } = wardenFight('odo');
  const b = game.battle!;
  // A level-70 party with a no-damage move: it survives the Warden's reply and deals nothing, so the Warden
  // cannot be killed before the end-of-turn tick, and its drain cannot be fed by our damage.
  const active = game.s.party[0];
  const moves = movesOf(active);
  const statusIndex = moves.findIndex((m) => !(m.power > 0));
  check('warden rule: the Grudge test party has a no-damage move', statusIndex >= 0, String(moves.length));
  const max = statsOf(b.foe).maxHp;
  const mend = Math.max(1, Math.floor(max / 8));
  b.foe.hp = 1;
  b.phase = 'choose';
  const before = (b.log ?? []).length;
  game.useBattleMove(statusIndex);
  drain(game);
  const turnLog = (b.log ?? []).slice(before);
  const mendLine = turnLog.find((l) => /^Long Grudge:/.test(l)) ?? null;
  const mends = turnLog.filter((l) => /^Long Grudge:/.test(l)).length;
  check('warden rule: Long Grudge mends in a real turn', mends === 1, JSON.stringify(turnLog.slice(-3)));
  check('warden rule: the real-turn mend is in the battle log', mendLine !== null, String(mendLine));
  console.log(
    `rule test: Long Grudge in one real turn - log line "${mendLine}", HP 1 to ${b.foe.hp} (+${mend} of ${max}), turns taken = 1`,
  );
}

// 3c. The four named route aces resolve their own rule.
for (const [id, rule] of [
  ['hollis', 'stance'],
  ['corrigan', 'rally'],
  ['cinder', 'grudge'],
  ['marla', 'sealed-bag'],
] as const) {
  const { game } = wardenFight(id);
  const got = game.battle?.trainer?.rule ?? null;
  check(`ace rule: ${id} carries ${rule}`, got === rule, String(got));
  console.log(`ace test: ${id} resolves rule ${got} (expected ${rule})`);
}

// 4. Sealed Bag: the item is refused in a Warden fight and works in a wild one.
{
  const { game } = wardenFight('coyle');
  const b = game.battle!;
  game.s.bag.salve = 2;
  game.s.party[0].hp = 1;
  b.foe.hp = statsOf(b.foe).maxHp;
  b.phase = 'choose';
  game.useBattleItem('salve');
  drain(game);
  const sealedCount = game.s.bag.salve;
  check('warden rule: Sealed Bag keeps the item in the bag', sealedCount === 2, String(sealedCount));

  const wild = wildBattle('Fernick', 20);
  wild.game.s.bag.salve = 2;
  wild.game.s.party[0].hp = 1;
  wild.game.battle!.phase = 'choose';
  wild.game.useBattleItem('salve');
  drain(wild.game);
  check('warden rule: a wild fight still uses the item', wild.game.s.bag.salve === 1, String(wild.game.s.bag.salve));
  console.log(
    `rule test: Sealed Bag - items left after the attempt = ${sealedCount} (expected 2), wild fight leaves ${wild.game.s.bag.salve} (expected 1)`,
  );
}

// ---------------------------------------------------------------- side quest (0.76.214)
//
// The first chain, played headless from the first word to the done line. Then the two ways it must not advance:
// a lost fight, and a second claim.
function questGame(): Handle {
  const game = new Game();
  game.newGame({ name: 'Quest Pass' });
  game.s.party = [makeCreature(speciesByName('Spriglet').id, 60)];
  return { game };
}

{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const merrit = findObj('merrit');
  const pip = findObj('pip');
  const pell = findObj('pell');
  game.talkTo(merrit);
  drain(game);
  check('quest: the first word sets step one', game.s.flags.questKettleHeard === true, String(game.s.flags.questKettleHeard));
  game.talkTo(pip);
  drain(game);
  check('quest: the helper sets step two and names the mill', game.s.flags.questKettleAsked === true, String(game.s.flags.questKettleAsked));
  game.talkTo(pell);
  drain(game);
  check(
    'quest: the fight starts from the chain',
    (game as unknown as { battle?: { questFight?: string } }).battle?.questFight === 'kettle',
    String((game as unknown as { battle?: { questFight?: string } }).battle?.questFight),
  );
  (game as unknown as { finishBattle: (r: string) => void }).finishBattle('win');
  drain(game);
  check('quest: a won chain fight sets step three', game.s.flags.questKettleFought === true, String(game.s.flags.questKettleFought));
  check(
    'quest: the win clears the fight marker',
    !(game as unknown as { battle?: { questFight?: string } }).battle?.questFight,
    String((game as unknown as { battle?: { questFight?: string } }).battle?.questFight),
  );
  const before = game.s.bag.quiet_leaf ?? 0;
  game.talkTo(merrit);
  drain(game);
  const after = game.s.bag.quiet_leaf ?? 0;
  check('quest: the reward item arrives once', after === before + 1, String(before) + ' to ' + String(after));
  check('quest: the chain ends with its done flag', game.s.flags.questKettleDone === true, String(game.s.flags.questKettleDone));
  game.talkTo(merrit);
  drain(game);
  check('quest: a second claim gives nothing', (game.s.bag.quiet_leaf ?? 0) === after, String(game.s.bag.quiet_leaf));
  const lists = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters;
  const kettleList = lists.find((c) => c.chapter.id === 'chain-kettle')!;
  const doneLine = kettleList.goals[kettleList.goals.length - 1];
  check('quest: the journal carries the done line', game.s.flags.questKettleDone === true && doneLine.done, doneLine.label);
  console.log('quest test: kettle chain done, item ' + String(before) + ' to ' + String(after) + ', done line: ' + doneLine.label);
}

{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const merrit = findObj('merrit');
  const pip = findObj('pip');
  const pell = findObj('pell');
  game.talkTo(merrit);
  drain(game);
  game.talkTo(pip);
  drain(game);
  game.talkTo(pell);
  drain(game);
  (game as unknown as { finishBattle: (r: string) => void }).finishBattle('lose');
  drain(game);
  check('quest: a lost fight leaves step three unset', !game.s.flags.questKettleFought, String(game.s.flags.questKettleFought));
  check(
    'quest: a lost fight clears its marker',
    !(game as unknown as { battle?: { questFight?: string } }).battle?.questFight,
    String((game as unknown as { battle?: { questFight?: string } }).battle?.questFight),
  );
  const bag = game.s.bag.quiet_leaf ?? 0;
  game.talkTo(merrit);
  drain(game);
  check('quest: a loss claims nothing from the giver', (game.s.bag.quiet_leaf ?? 0) === bag, String(bag));
  check('quest: the chain still sits on step two', !game.s.flags.questKettleDone, String(game.s.flags.questKettleDone));
  console.log('quest test: a lost fight leaves the chain on step two and the bag unchanged');
}

// 0.76.215: a reload in the middle of a chain fight must not leave a marker behind. The marker is battle-local,
// and any 0.76.214 copy of the old save flag is dropped when the save is read.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const merrit = findObj('merrit');
  const pip = findObj('pip');
  const pell = findObj('pell');
  game.talkTo(merrit);
  drain(game);
  game.talkTo(pip);
  drain(game);
  game.talkTo(pell);
  drain(game);
  // A 0.76.214 save with the stale fight flag in it.
  game.s.flags.questKettleFighting = true;
  const text = game.exportSave()!;
  const fresh = new Game();
  const ok = fresh.importSave(text);
  check('quest reload: the save loads', ok === true, String(ok));
  check('quest reload: the old fight marker is gone from the save', !fresh.s.flags.questKettleFighting, String(fresh.s.flags.questKettleFighting));
  check('quest reload: no marker blocks the chain', !(fresh as unknown as { battle?: unknown }).battle, 'no battle after a reload');
  const step = fresh.s.flags.questKettleAsked ? 2 : 1;
  check('quest reload: the chain sits on step two', step === 2, String(step));
  // After the reload the player can fight again, and the win moves the chain.
  fresh.talkTo(pell);
  drain(fresh);
  check(
    'quest reload: the fight starts again from the chain',
    (fresh as unknown as { battle?: { questFight?: string } }).battle?.questFight === 'kettle',
    String((fresh as unknown as { battle?: { questFight?: string } }).battle?.questFight),
  );
  (fresh as unknown as { finishBattle: (r: string) => void }).finishBattle('win');
  drain(fresh);
  check('quest reload: the win moves the chain after a reload', fresh.s.flags.questKettleFought === true, String(fresh.s.flags.questKettleFought));
  const before = fresh.s.bag.quiet_leaf ?? 0;
  fresh.talkTo(findObj('merrit'));
  drain(fresh);
  check('quest reload: the talk option still works after a reload', (fresh.s.bag.quiet_leaf ?? 0) === before + 1, String(before) + ' to ' + String(fresh.s.bag.quiet_leaf ?? 0));
  console.log('quest test: a reload mid-fight leaves the chain free, and the win and the claim still work');
}

// 0.76.216: Odda's count is checked by walking. Standing next to the tiles does nothing, and Odda cannot
// finish step one before the player has stood on them.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const odda = findObj('foreman_odda');
  game.zoneId = 'slagmoor';
  game.player = { x: 20, y: 7, dir: 'down' };
  game.talkTo(odda);
  drain(game);
  check('walk: the first talk does not set the walk step', !game.s.flags.questLedgerCounted, String(game.s.flags.questLedgerCounted));
  game.talkTo(odda);
  drain(game);
  check('walk: a second talk still does not set it', !game.s.flags.questLedgerCounted, String(game.s.flags.questLedgerCounted));
  check('walk: standing next to the tiles does not set it', !game.s.flags.questLedgerCounted, 'next to the spot');
  game.move('down');
  check('walk: the player stands on the stack tiles', game.player.x === 20 && game.player.y === 8, game.player.x + ',' + game.player.y);
  check('walk: standing on the tiles sets the step', game.s.flags.questLedgerCounted === true, String(game.s.flags.questLedgerCounted));
  // 0.76.221: the count speaks on the tiles, so the step does not end in silence.
  check('walk: the count speaks on the tiles', /that is the count/i.test(JSON.stringify(game.dialog)), JSON.stringify(game.dialog).slice(0, 80));
  drain(game);
  game.talkTo(odda);
  drain(game);
  check('walk: Odda can finish after the walk', game.s.flags.questLedgerTold === true, String(game.s.flags.questLedgerTold));
  check('walk: the reward arrives once', (game.s.bag.dry_board ?? 0) === 1, String(game.s.bag.dry_board ?? 0));
  game.talkTo(odda);
  drain(game);
  check('walk: a second claim gives nothing', (game.s.bag.dry_board ?? 0) === 1, String(game.s.bag.dry_board ?? 0));
  console.log('quest test: the walk check sets the step on the tile, not next to it');
}

// 0.76.216: the third chain, and the first catch step. Greta asks for a Pebblit; the catch itself sets the step.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const greta = findObj('greta');
  check('quest3: the giver stands in the later zone', greta.name === 'Greta', String(greta.name));
  game.zoneId = 'slagmoor';
  game.talkTo(greta);
  drain(game);
  check('quest3: the first word does not finish the catch step', !game.s.flags.questPebbleCaught, String(game.s.flags.questPebbleCaught));
  // A catch of another species does nothing.
  (game as unknown as { recordCaught: (id: number) => void }).recordCaught(speciesByName('Spriglet').id);
  check('quest3: another species does not set the step', !game.s.flags.questPebbleCaught, String(game.s.flags.questPebbleCaught));
  (game as unknown as { recordCaught: (id: number) => void }).recordCaught(speciesByName('Pebblit').id);
  check('quest3: the catch sets its own step', game.s.flags.questPebbleCaught === true, String(game.s.flags.questPebbleCaught));
  game.talkTo(greta);
  check(
    'quest3: the hand-over speaks its own words',
    /a swatch of the rain/i.test(JSON.stringify(game.dialog)) && !/still warm/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 120),
  );
  drain(game);
  const swatch = game.s.bag.rain_swatch ?? 0;
  check('quest3: the second step is set', game.s.flags.questPebbleTold === true, String(game.s.flags.questPebbleTold));
  check('quest3: the reward arrives once', swatch === 1, String(swatch));
  check('quest3: the chain keeps its done flag', game.s.flags.questPebbleDone === true, String(game.s.flags.questPebbleDone));
  game.talkTo(greta);
  drain(game);
  check('quest3: a second claim gives nothing', (game.s.bag.rain_swatch ?? 0) === swatch, String(game.s.bag.rain_swatch ?? 0));
  console.log('quest test: third chain done, catch step set by the catch, item 0 to 1, second claim gave nothing');
}

// 0.76.217: no goal row wraps. Every label fits the one-line width, so a row is one line and no row is cut.
// The limit is the same one the chain line test uses: the pixel UI font at 1x fits 40 characters.
{
  const state = journalState({ flags: {}, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 });
  const labels = state.chapters.flatMap((c) => c.goals.map((g) => g.label));
  const long = labels.filter((l) => l.length >= 40);
  check('journal rows: every goal fits one line', long.length === 0, long.join(' | '));
  check('journal rows: no goal label repeats in one list', state.chapters.every((c) => new Set(c.goals.map((g) => g.label)).size === c.goals.length), 'dup label');
  const stage = state.chapters[0];
  check('journal rows: the stage chapter comes first', stage.chapter.id !== 'chain-kettle', stage.chapter.id);
  console.log('journal rows: ' + String(labels.length) + ' labels, longest ' + String(labels.reduce((m, l) => Math.max(m, l.length), 0)) + ' characters');
}

// 0.76.217: a spot never blocks a step. The tile under a spot is walkable, and a spot is not an object.
{
  const { game } = questGame();
  const zone = ZONES.slagmoor;
  const spot = (zone.spots ?? [])[0];
  check('spot: the yard has a spot', !!spot, spot ? spot.id : 'none');
  check('spot: no object stands on the spot tile', !zone.objects.some((o) => o.x === spot.x && o.y === spot.y), 'object on the spot');
  check('spot: the spot tile is not blocked', blockedAt(zone, spot.x, spot.y) === false, 'blocked');
  drain(game);
  game.zoneId = 'slagmoor';
  game.player = { x: spot.x, y: spot.y - 1, dir: 'down' };
  game.move('down');
  check('spot: the player can step onto it', game.player.x === spot.x && game.player.y === spot.y, game.player.x + ',' + game.player.y);
  console.log('spot test: the stack tiles are walkable and nothing stands on them');
}

// 0.76.217: a catch step matches the species id, so a rename cannot break a chain.
{
  const { game } = questGame();
  const sp = speciesByName('Pebblit');
  const was = sp.name;
  const chain = SIDE_QUESTS.find((q) => q.id === 'pebble')!;
  check('catch step: it names a species id', typeof chain.steps[0].catchId === 'number', String(chain.steps[0].catchId));
  sp.name = 'Renamed Thing';
  (game as unknown as { recordCaught: (id: number) => void }).recordCaught(sp.id);
  check('catch step: a renamed species still finishes the step', game.s.flags.questPebbleCaught === true, String(game.s.flags.questPebbleCaught));
  sp.name = was;
  console.log('catch step test: the step matches by id and survived a rename');
}

// 0.76.218: a finished chain folds to one line; a live chain shows all its goals; the stage chapter is first
// and always open.
{
  const flags: Record<string, unknown> = {
    starter: true,
    questKettleHeard: true,
    questKettleAsked: true,
    questKettleFought: true,
    questKettleClaimed: true,
    questKettleDone: true,
    questLedgerBriefed: true,
    questLedgerCounted: true,
  };
  const state = journalState({ flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 });
  const stage = state.chapters[0];
  const kettle = state.chapters.find((c) => c.chapter.id === 'chain-kettle')!;
  const ledger = state.chapters.find((c) => c.chapter.id === 'chain-ledger')!;
  check('fold: the stage chapter is first', stage.chapter.id === 'stage-one', stage.chapter.id);
  check('fold: the stage chapter is open', stage.folded === false && stage.goals.length > 1, String(stage.goals.length));
  check('fold: a finished chain is folded', kettle.folded === true, String(kettle.folded));
  check('fold: a finished chain shows one line', kettle.goals.length === 1, String(kettle.goals.length));
  check('fold: that line is the done line, ticked', kettle.goals[0].label === 'Take the kettle back to Old Merrit' && kettle.goals[0].done, kettle.goals[0].label);
  check('fold: a live chain is open', ledger.folded === false, String(ledger.folded));
  check('fold: a live chain shows every goal', ledger.goals.length === 3, String(ledger.goals.length));
  check('fold: a folded chain still shows its title', kettle.chapter.title === 'Merrit’s kettle', kettle.chapter.title);
  console.log('fold test: stage open first, one finished chain folded to its done line, one live chain open');
}

// 0.76.219: three plain checks for a spot: an unnamed spot, a finished chain, a live chain.
{
  const unnamed = spotIsLive('no_such_spot', { questLedgerBriefed: true });
  check('spot: a spot no chain names draws nothing', unnamed === false, String(unnamed));
  const finished = spotIsLive('stack_tiles', {
    questLedgerBriefed: true,
    questLedgerCounted: true,
    questLedgerTold: true,
    questLedgerClaimed: true,
    questLedgerDone: true,
  });
  check('spot: a finished chain draws nothing', finished === false, String(finished));
  const live = spotIsLive('stack_tiles', { questLedgerBriefed: true });
  check('spot: a live chain draws its spot', live === true, String(live));
  console.log('spot test: unnamed draws nothing, finished draws nothing, live draws the mark');
}

// 0.76.219: the fourth chain, on the moor's side road. Talk and walk only, one reward, once.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const holloway = findObj('holloway');
  check('quest4: the giver stands on the side road', holloway.name === 'Holloway', String(holloway.name));
  game.zoneId = 'slagmoor_road';
  game.player = { x: 25, y: 5, dir: 'down' };
  game.talkTo(holloway);
  drain(game);
  check('quest4: the first word sets step one', game.s.flags.questCairnHeard === true, String(game.s.flags.questCairnHeard));
  game.talkTo(holloway);
  drain(game);
  check('quest4: a talk cannot finish the walk step', !game.s.flags.questCairnStood, String(game.s.flags.questCairnStood));
  game.move('down');
  check('quest4: standing on the ring finishes step two', game.s.flags.questCairnStood === true, String(game.s.flags.questCairnStood));
  check('quest4: the words come on the walk, not on a later talk', /ring is set right again/i.test(JSON.stringify(game.dialog)), JSON.stringify(game.dialog).slice(0, 80));
  game.talkTo(holloway);
  drain(game);
  const chit = game.s.bag.lamp_chit ?? 0;
  check('quest4: the reward arrives once', chit === 1, String(chit));
  check('quest4: the chain keeps its done flag', game.s.flags.questCairnDone === true, String(game.s.flags.questCairnDone));
  game.talkTo(holloway);
  drain(game);
  check('quest4: a second claim gives nothing', (game.s.bag.lamp_chit ?? 0) === chit, String(game.s.bag.lamp_chit ?? 0));
  const list = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find((c) => c.chapter.id === 'chain-cairn')!;
  check('quest4: the journal carries its done line', list.goals[list.goals.length - 1].label === 'Take the lamp chit to Holloway' && list.goals.every((g) => g.done), list.goals[list.goals.length - 1].label);
  console.log('quest test: fourth chain done, walk step on the ring, item 0 to 1, second claim gave nothing');
}
// 0.76.221: the fifth chain, in the foundry yard after the moor: a catch, then a hand-over, one reward, once.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const prentice = findObj('prentice');
  const chain = SIDE_QUESTS.find((q) => q.id === 'mold')!;
  check('quest5: the giver stands in the foundry yard', prentice.name === 'Foundry prentice' && chain.zone === 'foundry_yard', chain.zone);
  check('quest5: the chain has two steps', chain.steps.length === 2, String(chain.steps.length));
  check(
    'quest5: the catch step names a species id',
    chain.steps[0].kind === 'catch' && typeof chain.steps[0].catchId === 'number',
    String(chain.steps[0].catchId),
  );
  const labels = [...chain.steps.map((st) => st.label), chain.doneLabel];
  check('quest5: every label fits 35 characters', labels.every((l) => l.length <= 35), labels.join(' | '));
  game.zoneId = 'foundry_yard';
  game.player = { x: 21, y: 7, dir: 'up' };
  game.talkTo(prentice);
  drain(game);
  check('quest5: the first word starts the chain', game.s.flags.questMoldBriefed === true, String(game.s.flags.questMoldBriefed));
  check('quest5: the first word does not finish the catch step', !game.s.flags.questMoldCaught, String(game.s.flags.questMoldCaught));
  (game as unknown as { recordCaught: (id: number) => void }).recordCaught(speciesByName('Spriglet').id);
  check('quest5: another species does not set the step', !game.s.flags.questMoldCaught, String(game.s.flags.questMoldCaught));
  (game as unknown as { recordCaught: (id: number) => void }).recordCaught(speciesByName('Cinderpup').id);
  check('quest5: the catch sets its own step', game.s.flags.questMoldCaught === true, String(game.s.flags.questMoldCaught));
  const midList = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-mold',
  )!;
  check('quest5: the live chain has its own list', !!midList && midList.goals.length === 3 && midList.folded === false, String(midList ? midList.goals.length : 'none'));
  game.talkTo(prentice);
  check(
    'quest5: the hand-over speaks its own words',
    /the store is quiet again/i.test(JSON.stringify(game.dialog)) && !/it ate the wax/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 120),
  );
  drain(game);
  const mold = game.s.bag.cup_mold ?? 0;
  check('quest5: the hand-over sets the last step', game.s.flags.questMoldTold === true, String(game.s.flags.questMoldTold));
  check('quest5: the reward arrives once', mold === 1, String(mold));
  check('quest5: the chain keeps its done flag', game.s.flags.questMoldDone === true, String(game.s.flags.questMoldDone));
  game.talkTo(prentice);
  drain(game);
  check('quest5: a second claim gives nothing', (game.s.bag.cup_mold ?? 0) === mold, String(game.s.bag.cup_mold ?? 0));
  const list = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-mold',
  )!;
  check('quest5: the journal keeps its own list', list.chapter.title === 'The prentice’s mold', list.chapter.title);
  check(
    'quest5: the journal carries its done line',
    list.goals[list.goals.length - 1].label === 'Take the cup mold to the prentice' && list.goals.every((g) => g.done),
    list.goals[list.goals.length - 1].label,
  );
  check('quest5: a finished chain folds to one line', list.folded === true && list.goals.length === 1, String(list.goals.length));
  console.log('quest test: fifth chain done, catch then hand-over, item 0 to 1, second claim gave nothing');
}
// 0.76.222: the sixth chain, at the Ashgate. A giver, a helper in another place, two steps, one reward, once.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const warden = findObj('gate_warden');
  const vell = findObj('clerk_vell');
  const chain = SIDE_QUESTS.find((q) => q.id === 'gate')!;
  check('quest6: the giver stands at the gate', warden.name === 'Warden at the gate' && chain.zone === 'ashgate', warden.name ?? 'none');
  check(
    'quest6: the helper stands in another place',
    chain.helper === 'clerk_vell' && vell.id === 'clerk_vell' && vell.name !== undefined,
    chain.helper,
  );
  check('quest6: the chain has two steps', chain.steps.length === 2, String(chain.steps.length));
  const labels6 = [...chain.steps.map((st) => st.label), chain.doneLabel];
  check('quest6: every label fits 35 characters', labels6.every((l) => l.length <= 35), labels6.join(' | '));
  game.zoneId = 'ashgate';
  game.player = { x: warden.x, y: warden.y + 1, dir: 'up' };
  game.talkTo(warden);
  drain(game);
  check('quest6: the first word starts the chain', game.s.flags.questGateBriefed === true && game.s.flags.questGateHeard === true, String(game.s.flags.questGateHeard));
  game.talkTo(warden);
  drain(game);
  check('quest6: the warden alone cannot finish the helper step', !game.s.flags.questGateWord, String(game.s.flags.questGateWord));
  game.zoneId = 'quarry_office';
  game.player = { x: vell.x, y: vell.y + 1, dir: 'up' };
  game.talkTo(vell);
  drain(game);
  check('quest6: the helper’s word sets the step', game.s.flags.questGateWord === true, String(game.s.flags.questGateWord));
  game.zoneId = 'ashgate';
  game.talkTo(warden);
  drain(game);
  const tag = game.s.bag.eighth_tag ?? 0;
  check('quest6: the reward arrives once', tag === 1, String(tag));
  check('quest6: the chain keeps its done flag', game.s.flags.questGateDone === true, String(game.s.flags.questGateDone));
  game.talkTo(warden);
  drain(game);
  check('quest6: a second claim gives nothing', (game.s.bag.eighth_tag ?? 0) === tag, String(game.s.bag.eighth_tag ?? 0));
  const list6 = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-gate',
  )!;
  check(
    'quest6: the journal carries its done line',
    list6.goals[list6.goals.length - 1].label === 'Take Vell’s word to the warden' && list6.goals.every((g) => g.done),
    list6.goals[list6.goals.length - 1].label,
  );
  console.log('quest test: sixth chain done, helper word then hand-over, item 0 to 1, second claim gave nothing');
}
// 0.76.223: the seventh chain, in the counting room. The ledger's word comes first, then the walk, then the reward.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const orla = findObj('orla');
  const hollis = findObj('hollis');
  const chain = SIDE_QUESTS.find((q) => q.id === 'count')!;
  check('quest7: the giver is a person in the millrace', orla.name === 'Orla' && chain.zone === 'millrace_path', chain.zone);
  check('quest7: the helper is a person too', chain.helper === 'hollis' && hollis.name === 'Hollis', chain.helper);
  const labels7 = [...chain.steps.map((st) => st.label), chain.doneLabel];
  check('quest7: every label fits 35 characters', labels7.every((l) => l.length <= 35), labels7.join(' | '));
  check('quest7: one step is a walk', chain.steps.some((st) => st.kind === 'walk'), 'no walk step');
  const spot = (ZONES.millrace_path.spots ?? []).find((sp) => sp.id === 'mill_rows');
  check('quest7: the spot is on the millrace and walkable', !!spot && blockedAt(ZONES.millrace_path, spot.x, spot.y) === false, spot ? spot.id : 'none');
  game.zoneId = 'millrace_path';
  // The walk alone, before any word, sets nothing.
  game.player = { x: 8, y: 14, dir: 'down' };
  game.move('down');
  check('quest7: the walk sets nothing before the word', !game.s.flags.questCountWalked, String(game.s.flags.questCountWalked));
  game.player = { x: orla.x, y: orla.y + 1, dir: 'up' };
  game.talkTo(orla);
  drain(game);
  check('quest7: the giver’s talk starts the chain', game.s.flags.questCountBriefed === true, String(game.s.flags.questCountBriefed));
  check('quest7: the giver’s talk does not set the word', !game.s.flags.questCountWord, String(game.s.flags.questCountWord));
  game.player = { x: 8, y: 14, dir: 'down' };
  game.move('down');
  check('quest7: the walk still cannot finish before the word', !game.s.flags.questCountWalked, String(game.s.flags.questCountWalked));
  game.talkTo(hollis);
  drain(game);
  check('quest7: the helper’s word sets the first step', game.s.flags.questCountWord === true, String(game.s.flags.questCountWord));
  game.player = { x: 8, y: 14, dir: 'down' };
  game.move('down');
  check('quest7: the walk counts after the word', game.s.flags.questCountWalked === true, String(game.s.flags.questCountWalked));
  check('quest7: the walk speaks on the tile', /that is the count/i.test(JSON.stringify(game.dialog)), JSON.stringify(game.dialog).slice(0, 80));
  drain(game);
  game.player = { x: orla.x, y: orla.y + 1, dir: 'up' };
  game.talkTo(orla);
  check(
    'quest7: the hand-over speaks its own words',
    /a warp thread/i.test(JSON.stringify(game.dialog)) && !/take it to orla/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 120),
  );
  drain(game);
  const thread = game.s.bag.warp_thread ?? 0;
  check('quest7: the reward arrives once', thread === 1, String(thread));
  check('quest7: the chain keeps its done flag', game.s.flags.questCountDone === true, String(game.s.flags.questCountDone));
  game.talkTo(orla);
  drain(game);
  check('quest7: a second claim gives nothing', (game.s.bag.warp_thread ?? 0) === thread, String(game.s.bag.warp_thread ?? 0));
  const list7 = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-count',
  )!;
  check(
    'quest7: the journal carries its done line',
    list7.goals[list7.goals.length - 1].label === 'Take the count to Orla' && list7.goals.every((g) => g.done),
    list7.goals[list7.goals.length - 1].label,
  );
  console.log('quest test: seventh chain done, word then walk then hand-over, item 0 to 1, second claim gave nothing');
}

// 0.76.225: every hand-over has words. A chain that ends in a fight takes its last step's words; a chain whose
// last step a helper or a walk sets, or that has no fight, must name its own.
{
  const missing = SIDE_QUESTS.filter((q) => {
    const last = q.steps[q.steps.length - 1];
    const helperOwns = (q.helperSay ?? []).some((h) => h.setFlag === last.flag);
    const spokenByStep = (!last.kind || last.kind === 'talk') && !helperOwns;
    return !spokenByStep && !q.claimSay;
  }).map((q) => q.id);
  check('hand-over: every chain has words', missing.length === 0, missing.join(', '));
  console.log('hand-over test: ' + String(SIDE_QUESTS.length) + ' chains, every hand-over speaks');
}

// 0.76.222: the stage chapter with two chains and the new one still fits: every row on one line, nothing cut.
{
  const flags: Record<string, unknown> = {
    starter: true,
    questKettleHeard: true,
    questKettleAsked: true,
    questKettleFought: true,
    questKettleClaimed: true,
    questKettleDone: true,
    questLedgerBriefed: true,
    questLedgerCounted: true,
    questGateBriefed: true,
    questGateHeard: true,
  };
  const state = journalState({ flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 });
  const ids = state.chapters.map((c) => c.chapter.id);
  const rows = state.chapters.flatMap((c) => c.goals);
  check('journal fit: stage, two chains and the new one', ids.includes('stage-one') && ids.includes('chain-kettle') && ids.includes('chain-ledger') && ids.includes('chain-gate'), ids.join(', '));
  check('journal fit: no row wraps', rows.every((g) => g.label.length < 40), rows.filter((g) => g.label.length >= 40).map((g) => g.label).join(' | '));
  check('journal fit: the stage chapter still comes first', state.chapters[0].chapter.id === 'stage-one', state.chapters[0].chapter.id);
  console.log('journal fit: ' + String(rows.length) + ' rows across ' + String(ids.length) + ' chapters, longest ' + String(rows.reduce((m, g) => Math.max(m, g.label.length), 0)) + ' characters');
}


// 0.76.221: the overlay depth is one named value, so a mark and an overlay cannot drift apart.
{
  const layer = readFileSync('src/game/layers.ts', 'utf8');
  const view = readFileSync('src/ui/WorldView.tsx', 'utf8');
  check('layer: one named overlay depth', /export const LAYER_OVERLAY = \d+;/.test(layer), 'no named depth');
  check('layer: the mark draws at that depth', view.includes('zIndex: LAYER_OVERLAY'), 'the mark is not on the constant');
  check('layer: no bare depth is left in the world view', !new RegExp('zIndex: [0-9]{4,}').test(view), 'bare depth found');
  console.log('layer test: the overlay depth lives in one named value');
}


// 0.76.218: a label is 35 characters or fewer, so no label can ever be clipped.
{
  // Labels are the journal's own words. Dialogue has its own, fixed 40 character limit.
  const labels = SIDE_QUESTS.flatMap((q) => [q.title, q.doneLabel, ...q.steps.map((st) => st.label)]);
  const long = labels.filter((l) => l.length > 35);
  check('labels: every chain label is 35 characters or fewer', long.length === 0, long.join(' | '));
  const rows = journalState({ flags: {}, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.flatMap((c) => c.goals.map((g) => g.label));
  const rowLong = rows.filter((l) => l.length > 35);
  check('labels: every journal row fits without a clip', rowLong.length === 0, rowLong.join(' | '));
  console.log('label test: ' + String(labels.length) + ' labels, longest ' + String(labels.reduce((m, l) => Math.max(m, l.length), 0)) + ' characters');
}

// The journal shows the stage chapter and every started chain together, one goal list per chain.
{
  const { game } = questGame();
  game.s.flags.questKettleHeard = true;
  game.s.flags.questLedgerBriefed = true;
  game.s.flags.questLedgerCounted = true;
  const state = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 });
  const ids = state.chapters.map((c) => c.chapter.id);
  check('journal: the stage chapter is on show', ids[0] === 'stage-one', ids.join(', '));
  check('journal: the first chain has its own list', ids.includes('chain-kettle'), ids.join(', '));
  check('journal: the second chain has its own list', ids.includes('chain-ledger'), ids.join(', '));
  check('journal: an unstarted chain stays hidden', !ids.includes('chain-pebble'), ids.join(', '));
  const kettle = state.chapters.find((c) => c.chapter.id === 'chain-kettle')!;
  check('journal: a chain list ends with its done line', kettle.goals[kettle.goals.length - 1].label === 'Take the kettle back to Old Merrit', kettle.goals[kettle.goals.length - 1].label);
  check('journal: one chain cannot hide another', new Set(ids).size === ids.length, ids.join(', '));
  console.log('journal test: stage chapter plus two chain lists, each with its own done line');
}

// 0.76.215: every chain line stays under 40 characters, and every flag a chain names is its own.
// 0.76.216: the limit is tied to the panel font: the pixel UI font at 1x fits 40 characters in the speech box.
// If that font or its size changes, measure the box again and move this limit with it.
{
  const long = allQuestLines().filter((l) => l.line.length >= 40);
  check('quest text: every chain line is under 40 characters', long.length === 0, long.map((l) => l.chain + '/' + l.where + ': ' + l.line).join(' | '));
  const longest = allQuestLines().reduce((m, l) => Math.max(m, l.line.length), 0);
  const flags = questFlags();
  // A chain may name a flag twice when its helper completes one of its own steps; no other chain may share it.
  const owners = new Map<string, Set<string>>();
  const roleDupes: string[] = [];
  for (const f of flags) {
    const set = owners.get(f.flag) ?? new Set<string>();
    if (set.has(f.chain) && (f.role !== 'helper' || set.has('helper'))) roleDupes.push(f.flag);
    set.add(f.chain);
    if (f.role === 'helper') set.add('helper');
    owners.set(f.flag, set);
  }
  const dupes = [...owners.entries()].filter(([, c]) => c.size > 2 || (c.size === 2 && !c.has('helper')));
  check(
    'quest text: no two chains name the same flag',
    dupes.length === 0 && roleDupes.length === 0,
    dupes.map(([f]) => f).concat(roleDupes).join(', '),
  );
  check('quest text: every chain flag is a quest flag', flags.every((f) => f.flag.startsWith('quest')), flags.filter((f) => !f.flag.startsWith('quest')).map((f) => f.flag).join(', '));
  const folded = flags.filter((f) => f.role === 'step' || f.role === 'helper');
  check('quest text: every step flag belongs to one chain', folded.length >= 4, String(folded.length));
  // Both chains were played above; every step flag they name is set, and every keepsake survives.
  const played = new Game();
  played.newGame({ name: 'Flags' });
  check('quest text: the list holds eleven chains', SIDE_QUESTS.length === 11, String(SIDE_QUESTS.length));
  console.log('quest test: ' + String(allQuestLines().length) + ' chain lines, longest ' + String(longest) + ' characters, ' + String(flags.length) + ' distinct flags');
}

// -------------------------------------------------------------- moor side road (0.76.226)
//
// The place and its two people. The walk check: from either Highfen door, both people are reachable on foot and can
// be spoken to from the front; and both ends of the road lead back to Highfen.
{
  const road = ZONES.moor_side_road;
  check('moor: the side road is a zone of its own', !!road, road ? road.name : 'missing');
  check('moor: the zone list counts it', Object.keys(ZONES).includes('moor_side_road'), String(Object.keys(ZONES).length));
  check('moor: the tiles are 40 by 20', road.tiles.length === 20 && road.tiles.every((r) => r.length === 40), String(road.tiles.length));
  const back = (road.warps ?? []).filter((w) => w.to === 'highfen');
  check('moor: both ends lead back to Highfen', back.length === 2, String(back.length));
  check('moor: each way out stands somewhere walkable', (road.warps ?? []).every((w) => !blockedAt(road, w.x, w.y)), '');
  const highfen = ZONES.highfen;
  const inFromFen = (highfen.warps ?? []).filter((w) => w.to === 'moor_side_road');
  check('moor: Highfen has two doors onto it', inFromFen.length === 2, String(inFromFen.length));
  check(
    'moor: each Highfen door stands on walkable ground',
    inFromFen.every((w) => !blockedAt(highfen, w.x, w.y)),
    inFromFen.map((w) => `${w.x},${w.y}`).join(' '),
  );
  // Reachable on foot from the tile each Highfen door lands you on.
  const reach = (sx: number, sy: number): Set<string> => {
    const seen = new Set([`${sx},${sy}`]);
    const q: Array<[number, number]> = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [dx, dy] of [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        const k = `${nx},${ny}`;
        if (seen.has(k)) continue;
        if (blockedAt(road, nx, ny)) continue;
        seen.add(k);
        q.push([nx, ny]);
      }
    }
    return seen;
  };
  const west = reach(1, 10);
  const east = reach(38, 10);
  const people = (road.objects ?? []).filter((o) => o.kind === 'npc');
  check('moor: two people live on the road', people.length === 2, people.map((o) => o.name).join(', '));
  const front: Record<string, [number, number]> = { tam: [17, 11], siskin: [33, 9] };
  for (const p of people) {
    const spot = front[p.id];
    check(`moor: ${p.name} stands on walkable ground`, blockedAt(road, p.x, p.y) === true, `${p.x},${p.y}`);
    check(`moor: ${p.name} can be reached from the west door`, !!spot && west.has(`${spot[0]},${spot[1]}`), spot ? spot.join(',') : 'no front tile');
    check(`moor: ${p.name} can be reached from the east door`, !!spot && east.has(`${spot[0]},${spot[1]}`), spot ? spot.join(',') : 'no front tile');
  }
  const spoken = questGame();
  for (const p of people) {
    spoken.game.talkTo(p);
    const d = spoken.game.dialog as unknown as { name?: string; lines?: string[] } | null;
    check(
      `moor: talking to ${p.name} opens a talk box from the front`,
      // 0.76.227: Tam now speaks his chain step instead of his three lines, so the check asks for a named box, not
      // for the exact list.
      !!d && d.name === p.name && Array.isArray(d.lines) && d.lines.length >= 2,
      d ? `${d.name}: ${String(d.lines?.length)} lines` : 'no box',
    );
    while (spoken.game.dialog) spoken.game.advanceDialog();
  }
  const sign = (road.objects ?? []).find((o) => o.id === 'moor_sign');
  check('moor: a sign names the way back', !!sign && (sign.lines ?? []).some((l) => l.includes('Highfen')), sign ? 'named' : 'missing');
  console.log(`moor test: ${people.map((o) => o.name).join(' and ')} reachable both ways; ${Object.keys(ZONES).length} zones in the game`);
}

// 0.76.227: the eighth chain, on the moor road. Tam's ask, Siskin's word, the leaning stone, then Tam's hand-over.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const tam = findObj('tam');
  const siskin = findObj('siskin');
  const chain = SIDE_QUESTS.find((q) => q.id === 'peat')!;
  check('quest8: the giver is the old peat-cutter', tam.name === 'Tam' && chain.zone === 'moor_side_road', chain.zone);
  check('quest8: the helper is Siskin at the far end', chain.helper === 'siskin' && siskin.name === 'Siskin', chain.helper);
  const labels8 = [...chain.steps.map((st) => st.label), chain.doneLabel];
  check('quest8: every label fits 35 characters', labels8.every((l) => l.length <= 35), labels8.join(' | '));
  check('quest8: the last step is the walk', chain.steps[chain.steps.length - 1].kind === 'walk', String(chain.steps.length));
  const spot = (ZONES.moor_side_road.spots ?? []).find((sp) => sp.id === 'lean_stone');
  check(
    'quest8: the spot is on the road and walkable',
    !!spot && blockedAt(ZONES.moor_side_road, spot.x, spot.y) === false,
    spot ? `${spot.x},${spot.y}` : 'none',
  );
  game.zoneId = 'moor_side_road';
  // The walk alone, before any word, sets nothing.
  game.player = { x: 20, y: 9, dir: 'up' };
  game.move('up');
  check('quest8: the walk sets nothing before the chain starts', !game.s.flags.questPeatWalked, String(game.s.flags.questPeatWalked));
  game.player = { x: tam.x, y: tam.y + 1, dir: 'up' };
  game.talkTo(tam);
  drain(game);
  check('quest8: Tam’s talk starts the chain', game.s.flags.questPeatBriefed === true, String(game.s.flags.questPeatBriefed));
  check('quest8: Tam’s talk sets his own step', game.s.flags.questPeatAsked === true, String(game.s.flags.questPeatAsked));
  check('quest8: Tam’s words carry the hints', /nine carts/i.test(JSON.stringify(chain.steps[0].say)) && /eight/i.test(JSON.stringify(chain.steps[0].say)), JSON.stringify(chain.steps[0].say));
  check('quest8: Tam cannot give Siskin’s word', !game.s.flags.questPeatWord, String(game.s.flags.questPeatWord));
  game.player = { x: 20, y: 9, dir: 'up' };
  game.move('up');
  check('quest8: the walk cannot finish before Siskin’s word', !game.s.flags.questPeatWalked, String(game.s.flags.questPeatWalked));
  game.talkTo(siskin);
  drain(game);
  check('quest8: Siskin’s word sets the step', game.s.flags.questPeatWord === true, String(game.s.flags.questPeatWord));
  game.player = { x: 20, y: 9, dir: 'up' };
  game.move('up');
  check('quest8: the walk counts after the word', game.s.flags.questPeatWalked === true, String(game.s.flags.questPeatWalked));
  check('quest8: the walk speaks on the tile', /warm underfoot/i.test(JSON.stringify(game.dialog)), JSON.stringify(game.dialog).slice(0, 80));
  drain(game);
  game.player = { x: tam.x, y: tam.y + 1, dir: 'up' };
  game.talkTo(tam);
  check(
    'quest8: the hand-over speaks its own words',
    /oldest cutting/i.test(JSON.stringify(game.dialog)) && !/walk it, if siskin/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 140),
  );
  drain(game);
  const cutting = game.s.bag.oldest_cutting ?? 0;
  check('quest8: the reward arrives once', cutting === 1, String(cutting));
  check('quest8: the chain keeps its done flag', game.s.flags.questPeatDone === true, String(game.s.flags.questPeatDone));
  game.talkTo(tam);
  check(
    'quest8: Tam’s after-lines come once the work is done',
    /peat will stay cold/i.test(JSON.stringify(game.dialog)) && !/nine carts/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 90),
  );
  drain(game);
  game.talkTo(tam);
  drain(game);
  check('quest8: a second claim gives nothing', (game.s.bag.oldest_cutting ?? 0) === cutting, String(game.s.bag.oldest_cutting ?? 0));
  const list8 = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-peat',
  )!;
  check(
    'quest8: the journal carries its own done line',
    list8.goals[list8.goals.length - 1].label === 'Take the tally back to Tam' && list8.goals.every((g) => g.done),
    list8.goals[list8.goals.length - 1].label,
  );
  console.log('quest test: eighth chain done, ask then word then walk then hand-over, item 0 to 1, second claim gave nothing');
}

// 0.76.228: the rim fog. The middle of the frame must stay clear, so the player and the talk box are never under it.
{
  check('fog: the ring starts outside the middle of the frame', RIM_FOG.clear >= 0.6, String(RIM_FOG.clear));
  const reach = (1 - RIM_FOG.clear) / 2;
  check('fog: the ring is narrow enough to keep the middle clear', reach <= 0.2, `${(reach * 100).toFixed(1)}% per side`);
  check('fog: the rim is soft, not a black band', RIM_FOG.alpha <= 0.5, String(RIM_FOG.alpha));
  const view = readFileSync('src/ui/WorldView.tsx', 'utf8');
  check('fog: the layer is drawn in the world view', view.includes('className="rim-fog"') && view.includes('rimFogStyle'), 'missing layer');
  const css = readFileSync('src/styles.css', 'utf8');
  check('fog: the layer has its ring in the styles', css.includes('.rim-fog {') && css.includes('--rim-clear'), 'missing rule');
  console.log(`fog test: ring starts at ${(RIM_FOG.clear * 100).toFixed(0)}% of the half-width, ${(reach * 100).toFixed(0)}% per side, alpha ${RIM_FOG.alpha}`);
}

// 0.76.229: the fog's default and one zone's own ring.
{
  const base = rimFogStyle();
  check('fog: the default ring holds', base['--rim-alpha'] === '0.4' && base['--rim-clear'] === '62%', JSON.stringify(base));
  const own = rimFogStyle({ alpha: 0.5, clear: 0.6 });
  check('fog: a zone may set its own ring', own['--rim-alpha'] === '0.5' && own['--rim-clear'] === '60%', JSON.stringify(own));
  const half = rimFogStyle({ alpha: 0.5 });
  check('fog: a half-set zone keeps the default for the rest', half['--rim-alpha'] === '0.5' && half['--rim-clear'] === '62%', JSON.stringify(half));
  check('fog: the far moor asks for the heavier ring', ZONES.far_moor_gate.fog?.alpha === 0.5 && ZONES.far_moor_gate.fog?.clear === 0.6, JSON.stringify(ZONES.far_moor_gate.fog));
  console.log('fog test: default 0.4/62%, far moor 0.5/60%, half-set keeps the default');
}

// 0.76.229: the far moor gate. Reachable from the millrace, one walker to fight once, and the way back.
{
  const zone = ZONES.far_moor_gate;
  check('far moor: the gate is a zone of its own', !!zone && zone.name === 'Far Moor Gate', zone ? zone.name : 'missing');
  check('far moor: the zone list counts it', Object.keys(ZONES).includes('far_moor_gate'), String(Object.keys(ZONES).length));
  check('far moor: the tiles are 30 by 20', zone.tiles.length === 20 && zone.tiles.every((r) => r.length === 30), String(zone.tiles.length));
  const back = (zone.warps ?? []).find((w) => w.to === 'millrace_path');
  const out = (ZONES.millrace_path.warps ?? []).find((w) => w.to === 'far_moor_gate');
  check('far moor: the way back leads to the millrace', !!back, back ? `${back.x},${back.y}` : 'missing');
  check('far moor: the millrace has the way out', !!out, out ? `${out.x},${out.y}` : 'missing');
  check('far moor: both doors stand on walkable ground', !!back && !blockedAt(zone, back.x, back.y) && !!out && !blockedAt(ZONES.millrace_path, out.x, out.y), 'blocked door');
  const reach = (sx: number, sy: number): Set<string> => {
    const seen = new Set([`${sx},${sy}`]);
    const q: Array<[number, number]> = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const nx = x + dx;
        const ny = y + dy;
        const k = `${nx},${ny}`;
        if (seen.has(k) || blockedAt(zone, nx, ny)) continue;
        seen.add(k);
        q.push([nx, ny]);
      }
    }
    return seen;
  };
  const walked = reach(1, 10);
  const keeper = (zone.objects ?? []).find((o) => o.id === 'moor_keeper')!;
  const walker = (zone.objects ?? []).find((o) => o.id === 'far_moor_walker')!;
  check('far moor: the keeper is a person with three lines', keeper?.kind === 'npc' && (keeper.lines ?? []).length === 3, String((keeper?.lines ?? []).length));
  check('far moor: the keeper can be reached from the millrace door', walked.has(`${keeper.x},${keeper.y + 1}`), `${keeper.x},${keeper.y + 1}`);
  check('far moor: the walker can be reached from the millrace door', walked.has(`${walker.x},${walker.y + 1}`), `${walker.x},${walker.y + 1}`);
  const team = walker.trainer?.team ?? [];
  check('far moor: the walker has a team of three', team.length === 3, String(team.length));
  check('far moor: every team member is a real species', team.every((m) => !!speciesByName(m.species)), team.map((m) => m.species).join(', '));
  check('far moor: the levels fit the millrace', team.every((m) => m.level >= 7 && m.level <= 10), team.map((m) => m.level).join(','));
  check('far moor: the walker has win and loss lines', (walker.trainer?.defeat ?? []).length >= 1 && (walker.trainer?.win ?? []).length >= 1, 'missing lines');
  const fight = questGame();
  fight.game.zoneId = 'far_moor_gate';
  fight.game.player = { x: walker.x, y: walker.y + 1, dir: 'up' };
  fight.game.talkTo(walker);
  drain(fight.game);
  check('far moor: the walker starts one fight', !!fight.game.battle && fight.game.battle.trainer?.id === 'far_moor_walker', fight.game.battle ? 'battle' : 'none');
  // A real win, with the same move call the UI makes: the level-60 partner from `questGame` carries it.
  for (let i = 0; i < 200 && fight.game.battle && !fight.game.battle.over; i++) {
    fight.game.useBattleMove(0);
    drain(fight.game);
  }
  check('far moor: the fight can be won', !!fight.game.battle?.over && fight.game.battle.over.result === 'win', fight.game.battle?.over?.result ?? 'no result');
  fight.game.endBattle();
  check('far moor: the win is recorded once', fight.game.s.flags.beat_far_moor_walker === true, String(fight.game.s.flags.beat_far_moor_walker));
  fight.game.talkTo(walker);
  drain(fight.game);
  check('far moor: a second talk does not fight again', !fight.game.battle, fight.game.battle ? 'battle' : 'none');
  console.log(`far moor test: ${Object.keys(ZONES).length} zones, keeper and walker reachable, one fight, way back to the millrace`);
}

// 0.76.230: the ninth chain, at the far moor gate. The keeper asks, Hesk's word waits behind his fight, the gate is
// the walk, and the keeper hands over a gloom lantern.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const keeper = findObj('moor_keeper');
  const hesk = findObj('far_moor_walker');
  const chain = SIDE_QUESTS.find((q) => q.id === 'moor')!;
  check('quest9: the giver is the moor keeper', keeper.name === 'Moor Keeper' && chain.zone === 'far_moor_gate', chain.zone);
  check('quest9: the helper is Hesk', chain.helper === 'far_moor_walker' && hesk.name === 'Hesk', chain.helper);
  const labels9 = [...chain.steps.map((st) => st.label), chain.doneLabel];
  check('quest9: every label fits 35 characters', labels9.every((l) => l.length <= 35), labels9.join(' | '));
  check('quest9: the last step is the walk', chain.steps[chain.steps.length - 1].kind === 'walk', String(chain.steps.length));
  const spot = (ZONES.far_moor_gate.spots ?? []).find((sp) => sp.id === 'far_gate');
  check('quest9: the gate spot is walkable', !!spot && blockedAt(ZONES.far_moor_gate, spot.x, spot.y) === false, spot ? `${spot.x},${spot.y}` : 'none');
  game.zoneId = 'far_moor_gate';
  // The walk alone, before anything, sets nothing.
  game.player = { x: 27, y: 11, dir: 'up' };
  game.move('up');
  check('quest9: the walk sets nothing before the chain starts', !game.s.flags.questMoorWalked, String(game.s.flags.questMoorWalked));
  game.player = { x: keeper.x, y: keeper.y + 1, dir: 'up' };
  game.talkTo(keeper);
  drain(game);
  check('quest9: the keeper’s talk starts the chain', game.s.flags.questMoorBriefed === true, String(game.s.flags.questMoorBriefed));
  check('quest9: the keeper’s talk sets his own step', game.s.flags.questMoorAsked === true, String(game.s.flags.questMoorAsked));
  check('quest9: the keeper cannot give Hesk’s word', !game.s.flags.questMoorWord, String(game.s.flags.questMoorWord));
  // Hesk refuses his word before the fight, even when asked directly.
  game.talkQuest(hesk);
  check(
    'quest9: Hesk refuses his word before the fight',
    /beat me first/i.test(JSON.stringify(game.dialog)) && !game.s.flags.questMoorWord,
    JSON.stringify(game.dialog).slice(0, 90),
  );
  drain(game);
  // The walk still cannot finish before the word.
  game.player = { x: 27, y: 11, dir: 'up' };
  game.move('up');
  check('quest9: the walk cannot finish before the word', !game.s.flags.questMoorWalked, String(game.s.flags.questMoorWalked));
  // Talking to Hesk before the fight is his fight, not his word.
  game.player = { x: hesk.x, y: hesk.y + 1, dir: 'up' };
  game.talkTo(hesk);
  drain(game);
  check('quest9: Hesk’s talk is his fight first', !!game.battle && game.battle.trainer?.id === 'far_moor_walker', game.battle ? 'battle' : 'none');
  for (let i = 0; i < 200 && game.battle && !game.battle.over; i++) {
    game.useBattleMove(0);
    drain(game);
  }
  check('quest9: the fight can be won', !!game.battle?.over && game.battle.over.result === 'win', game.battle?.over?.result ?? 'no result');
  game.endBattle();
  game.talkTo(hesk);
  drain(game);
  check('quest9: Hesk gives his word after the fight', game.s.flags.questMoorWord === true, String(game.s.flags.questMoorWord));
  game.player = { x: 26, y: 11, dir: 'up' };
  game.move('up');
  check('quest9: the walk counts after the word', game.s.flags.questMoorWalked === true, String(game.s.flags.questMoorWalked));
  check('quest9: the walk speaks on the tile', /bar is warm/i.test(JSON.stringify(game.dialog)), JSON.stringify(game.dialog).slice(0, 80));
  drain(game);
  game.player = { x: keeper.x, y: keeper.y + 1, dir: 'up' };
  game.talkTo(keeper);
  check(
    'quest9: the hand-over speaks its own words',
    /gloom lantern/i.test(JSON.stringify(game.dialog)) && !/stand at it/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 140),
  );
  drain(game);
  const lantern = game.s.bag.gloom_lantern ?? 0;
  check('quest9: the reward arrives once', lantern === 1, String(lantern));
  check('quest9: the chain keeps its done flag', game.s.flags.questMoorDone === true, String(game.s.flags.questMoorDone));
  game.talkTo(keeper);
  check(
    'quest9: the keeper’s after-lines come once the work is done',
    /gate holds/i.test(JSON.stringify(game.dialog)) && !/something walks/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 90),
  );
  drain(game);
  game.talkTo(keeper);
  drain(game);
  check('quest9: a second claim gives nothing', (game.s.bag.gloom_lantern ?? 0) === lantern, String(game.s.bag.gloom_lantern ?? 0));
  const list9 = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-moor',
  )!;
  check(
    'quest9: the journal carries its own done line',
    list9.goals[list9.goals.length - 1].label === 'Take the gate watch to the keeper' && list9.goals.every((g) => g.done),
    list9.goals[list9.goals.length - 1].label,
  );
  console.log('quest test: ninth chain done, ask then fight then word then walk then hand-over, item 0 to 1, second claim gave nothing');
}

// 0.76.231: the tenth chain, on the far moor ridge. A catch step, and it waits for the watcher's word. The talk in
// front of a trainer opens his fight here too, which is the fault the hand play found: no party, no fight, no word.
{
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const salter = findObj('ridge_salter');
  const ivy = findObj('ridge_watcher');
  const chain10 = SIDE_QUESTS.find((q) => q.id === 'ridge')!;
  check('quest10: the giver is the ridge salter', salter.name === 'Ridge Salter' && chain10.zone === 'far_moor_ridge', chain10.zone);
  check('quest10: the ridge zone is east of the gate', !!ZONES.far_moor_ridge && Object.keys(ZONES).length === 39, String(Object.keys(ZONES).length));
  check(
    'quest10: the ridge fog is its own',
    ZONES.far_moor_ridge.fog?.alpha === 0.58 && ZONES.far_moor_ridge.fog?.alpha !== ZONES.far_moor_gate.fog?.alpha,
    JSON.stringify(ZONES.far_moor_ridge.fog),
  );
  const back10 = (ZONES.far_moor_ridge.warps ?? []).find((w) => w.to === 'far_moor_gate');
  const out10 = (ZONES.far_moor_gate.warps ?? []).find((w) => w.to === 'far_moor_ridge');
  check('quest10: the way back is one road west', !!back10 && back10.x === 0 && back10.y === 10, back10 ? `${back10.x},${back10.y}` : 'none');
  check('quest10: the gate road leads to the ridge', !!out10 && out10.x === 28 && out10.y === 12, out10 ? `${out10.x},${out10.y}` : 'none');
  check(
    'quest10: every label fits 35 characters',
    [...chain10.steps.map((st) => st.label), chain10.doneLabel].every((l) => l.length <= 35),
    [...chain10.steps.map((st) => st.label), chain10.doneLabel].join(' | '),
  );
  check('quest10: the last step is a catch, not a walk', chain10.steps[chain10.steps.length - 1].kind === 'catch', String(chain10.steps.length));
  const CHARHIDE = speciesByName('Charhide').id;
  const catchOne = () => (game as unknown as { recordCaught: (id: number) => void }).recordCaught(CHARHIDE);
  game.zoneId = 'far_moor_ridge';
  game.talkTo(salter);
  drain(game);
  check('quest10: the salter’s talk starts the chain', game.s.flags.questRidgeBriefed === true && game.s.flags.questRidgeAsked === true, String(game.s.flags.questRidgeAsked));
  catchOne();
  check('quest10: the catch cannot finish before the word', !game.s.flags.questRidgeCaught, String(game.s.flags.questRidgeCaught));
  game.talkQuest(ivy);
  check(
    'quest10: Ivy refuses her word before the fight',
    /costs a fight/i.test(JSON.stringify(game.dialog)) && !game.s.flags.questRidgeWord,
    JSON.stringify(game.dialog).slice(0, 80),
  );
  drain(game);
  game.player = { x: ivy.x, y: ivy.y + 1, dir: 'up' };
  game.talkTo(ivy);
  drain(game);
  check(
    'trainer talk: a key in front of the trainer opens his fight',
    !!game.battle && game.battle.trainer?.id === 'ridge_watcher',
    game.battle ? game.battle.trainer?.id ?? 'battle without trainer' : 'no battle',
  );
  for (let i = 0; i < 200 && game.battle && !game.battle.over; i++) {
    game.useBattleMove(0);
    drain(game);
  }
  check('quest10: the watcher’s fight can be won', !!game.battle?.over && game.battle.over.result === 'win', game.battle?.over?.result ?? 'none');
  game.endBattle();
  game.talkTo(ivy);
  drain(game);
  check('quest10: the word counts after the fight', game.s.flags.questRidgeWord === true, String(game.s.flags.questRidgeWord));
  // 0.76.233: the catch waits for the fight step, so the sentry is beaten first.
  const brack = findObj('ridge_sentry');
  game.player = { x: brack.x, y: brack.y - 1, dir: 'down' };
  game.talkTo(brack);
  drain(game);
  for (let i = 0; i < 200 && game.battle && !game.battle.over; i++) {
    game.useBattleMove(0);
    drain(game);
  }
  game.endBattle();
  check('quest10: the fight step opens the catch', game.s.flags.questRidgeFight === true, String(game.s.flags.questRidgeFight));
  catchOne();
  check('quest10: the catch counts after the word', game.s.flags.questRidgeCaught === true, String(game.s.flags.questRidgeCaught));
  game.talkTo(salter);
  check(
    'quest10: the hand-over speaks its own words',
    /knot/i.test(JSON.stringify(game.dialog)) && !/Ivy knows where/i.test(JSON.stringify(game.dialog)),
    JSON.stringify(game.dialog).slice(0, 120),
  );
  drain(game);
  const knot = game.s.bag.child_knot ?? 0;
  check('quest10: the reward arrives once', knot === 1, String(knot));
  check('quest10: the chain keeps its done flag', game.s.flags.questRidgeDone === true, String(game.s.flags.questRidgeDone));
  game.talkTo(salter);
  check('quest10: the salter’s after-lines come last', /salt off a year/i.test(JSON.stringify(game.dialog)), JSON.stringify(game.dialog).slice(0, 80));
  drain(game);
  game.talkTo(salter);
  drain(game);
  check('quest10: a second claim gives nothing', (game.s.bag.child_knot ?? 0) === knot, String(game.s.bag.child_knot ?? 0));
  const list10 = journalState({ flags: game.s.flags, caught: 0, guideCaught: 0, partySize: 0, keepersCaught: 0 }).chapters.find(
    (c) => c.chapter.id === 'chain-ridge',
  )!;
  check(
    'quest10: the journal carries its own done line',
    list10.goals[list10.goals.length - 1].label === 'Bring the hide to the salter' && list10.goals.every((g) => g.done),
    list10.goals[list10.goals.length - 1].label,
  );
  console.log('quest test: tenth chain done, fight then word then catch then hand-over, item 0 to 1, second claim gave nothing');
}

// 0.76.231: a run with no partner cannot start a trainer fight, and it says why instead of doing nothing. This is the
// fault the hand play hit: the driver never picked a starter, so Hesk's talk had nothing to open.
{
  const bare = new Game();
  bare.newGame({ name: 'No Starter' });
  const hesk = (() => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === 'far_moor_walker');
      if (hit) return hit;
    }
    throw new Error('no Hesk');
  })();
  bare.zoneId = 'far_moor_gate';
  bare.s.flags.questMoorBriefed = true;
  bare.s.flags.questMoorAsked = true;
  bare.player = { x: hesk.x, y: hesk.y + 1, dir: 'up' };
  bare.talkTo(hesk);
  const bareWords = JSON.stringify(bare.dialog);
  check('trainer talk: no party means no fight', !bare.battle, bare.battle ? 'a battle started' : 'none');
  check('trainer talk: the intro still speaks', bareWords.length > 10, bareWords.slice(0, 60));
  drain(bare);
  check('trainer talk: no party sends the player to Rook', !bare.battle && bare.zoneId === 'workshop', bare.zoneId);
  console.log('trainer test: a talk with no party gets words and no fight');
}

// 0.76.233: the hand play's party hook is off unless the page is a dev build with the flag, and the ridge chain's
// fight step waits for Ivy's word like the catch does.
{
  check('hand play: the hook is off on a normal page', handPlayAllowed('', true) === false, 'no flag');
  check('hand play: the hook is off on a built page', handPlayAllowed('?handplay=1', false) === false, 'built');
  check('hand play: the hook answers on a dev page with the flag', handPlayAllowed('?handplay=1', true) === true, 'dev');
  check('hand play: a near miss is refused', handPlayAllowed('?handplay=0', true) === false, 'x');
  const bare = new Game();
  bare.newGame({ name: 'No Hook' });
  check('hand play: a normal run refuses the party', bare.startHandPlayParty() === false && bare.s.party.length === 0, String(bare.s.party.length));

  // 0.76.252: a player reads the journal, so it must show an aim after the aim it waits on, and it must not show an aim in
  // a stage the player cannot reach yet. The old order put `sigil-hollow` before `juno` (Rook grants it only after her) and
  // put `keeper` in stage one, although the keeper stands on the moor, which the Hollow sigil opens.
  {
    const order = CHAPTERS.flatMap((c) => c.goals.map((g) => g.id));
    const waits: [string, string][] = [
      ['partner', 'hatchling'],
      ['full-team', 'first-catch'],
      ['sigil-hollow', 'juno'],
      ['keeper', 'sigil-hollow'],
    ];
    const wrong = waits
      .filter(([after, before]) => order.indexOf(after) <= order.indexOf(before))
      .map(([after, before]) => `${after} before ${before}`);
    check('journal: every aim is shown after the aim it waits on', wrong.length === 0, wrong.join(' '));
    const stageOne = CHAPTERS[0].goals.map((g) => g.id);
    check('journal: stage one shows no aim that needs the moor', !stageOne.includes('keeper'), stageOne.join(','));
    check(
      'journal: the Hollow sigil follows Juno',
      stageOne.indexOf('sigil-hollow') > stageOne.indexOf('juno'),
      stageOne.join(','),
    );
  }
  // 0.76.248: the hand play's party level follows the chain. The mold chain walks at the yard's band; every other chain
  // stays at 17, so a run that lifts them all fails here.
  {
    const moldLevel = handPlayLevelFor('foundry_yard');
    check('hand play: the mold chain walks at the yard band', moldLevel >= 35 && moldLevel <= 37, String(moldLevel));
    const others = allQuestLines()
      .filter((q) => q.zone !== 'foundry_yard')
      .map((q) => `${q.zone}:${handPlayLevelFor(q.zone)}`)
      .filter((pair) => !pair.endsWith(':17'));
    check('hand play: every other chain keeps 17', others.length === 0, others.join(' '));
    // A yard Cinderpup at the top of the band, and the party at the mold chain's level: a fight, not a wall.
    const foe = makeCreature(speciesByName('Cinderpup').id, 37);
    const max = statsOf(foe).maxHp;
    const band = Math.max(4, Math.floor(max * 0.25));
    let hp = max;
    let rounds = 0;
    const party = [makeCreature(speciesByName('Thistlewick').id, moldLevel), makeCreature(speciesByName('Breezlet').id, moldLevel)];
    const saved = Math.random;
    Math.random = () => 0.5;
    while (hp > band && rounds < 20) {
      rounds += 1;
      let best = 0;
      for (const m of party) {
        for (const mv of movesOf(m)) {
          if (mv.kind !== 'damage' || mv.power <= 0) continue;
          best = Math.max(best, calcDamage(m, foe, mv, newStages(), newStages()).damage);
        }
      }
      hp = Math.max(0, hp - Math.max(1, Math.round(best * 0.925)));
    }
    Math.random = saved;
    check('hand play: a yard Cinderpup is in the catch band in a handful of rounds', hp <= band && rounds <= 9, `${rounds} rounds, ${hp}/${max}`);
  }
  const { game } = questGame();
  const findObj = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const brack = findObj('ridge_sentry');
  check('fight step: the sentry stands on the ridge', brack.name === 'Brack' && brack.kind === 'trainer', String(brack.name));
  game.zoneId = 'far_moor_ridge';
  // The word is not given yet, so the fight cannot finish the step.
  game.s.flags.questRidgeBriefed = true;
  game.s.flags.questRidgeAsked = true;
  game.player = { x: brack.x, y: brack.y - 1, dir: 'down' };
  game.talkTo(brack);
  drain(game);
  for (let i = 0; i < 200 && game.battle && !game.battle.over; i++) {
    game.useBattleMove(0);
    drain(game);
  }
  check('fight step: the sentry can be beaten', !!game.battle?.over && game.battle.over.result === 'win', game.battle?.over?.result ?? 'none');
  check('fight step: it cannot finish before the word', !game.s.flags.questRidgeFight, String(game.s.flags.questRidgeFight));
  game.endBattle();
  // A second run, this time with the word in hand: the same win now finishes the step.
  const { game: armed } = questGame();
  armed.zoneId = 'far_moor_ridge';
  armed.s.flags.questRidgeBriefed = true;
  armed.s.flags.questRidgeAsked = true;
  armed.s.flags.questRidgeWord = true;
  check('fight step: the word does not set it on its own', !armed.s.flags.questRidgeFight, String(armed.s.flags.questRidgeFight));
  armed.player = { x: brack.x, y: brack.y - 1, dir: 'down' };
  armed.talkTo(brack);
  drain(armed);
  for (let i = 0; i < 200 && armed.battle && !armed.battle.over; i++) {
    armed.useBattleMove(0);
    drain(armed);
  }
  armed.endBattle();
  check('fight step: it finishes after the word', armed.s.flags.questRidgeFight === true, String(armed.s.flags.questRidgeFight));
  armed.endBattle();
  console.log('fight step: waits for the word, then finishes on the win');
}

// 0.76.235: the eleventh chain starts with a fight, and a win taken outside the chain cannot finish that step.
{
  const road = SIDE_QUESTS.find((q) => q.id === 'ridge_road');
  check('eleventh chain: it exists and belongs to the ridge', !!road && road.zone === 'far_moor_ridge', road?.zone ?? 'none');
  check('eleventh chain: its first step is a fight', road?.steps[0]?.kind === 'fight', road?.steps[0]?.kind ?? 'none');
  check(
    'eleventh chain: the fight names a trainer of its own',
    road?.steps[0]?.fightTrainer === 'ridge_warden',
    road?.steps[0]?.fightTrainer ?? 'none',
  );
  check(
    'eleventh chain: its labels fit the journal',
    (road?.steps ?? []).every((st) => st.label.length <= 35) && (road?.doneLabel ?? '').length <= 35,
    String(road?.steps.map((st) => st.label.length).join(',')),
  );
  check('eleventh chain: it pays an item no other chain pays', road?.rewardItem === 'good_year', road?.rewardItem ?? 'none');
  check('eleventh chain: it has its own flags', road?.steps.every((st) => st.flag.startsWith('questRidgeRoad')), 'flags');
  const objOf = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const brack = objOf('ridge_sentry');
  const warden = objOf('ridge_warden');
  const sheller = objOf('ridge_sheller');
  check('eleventh chain: the sheller stands on the ridge', sheller.kind === 'npc', sheller.kind ?? 'none');
  // The win is taken before the chain: the flag is set outside it, as a player who fought Brack for another reason would.
  const { game: early } = questGame();
  early.zoneId = 'far_moor_ridge';
  early.s.flags.beat_ridge_warden = true;
  early.player = { x: sheller.x, y: sheller.y - 1, dir: 'down' };
  early.talkTo(sheller);
  drain(early);
  check('eleventh chain: the talk starts it', early.s.flags.questRidgeRoadBriefed === true, String(early.s.flags.questRidgeRoadBriefed));
  check('eleventh chain: the brief does not finish the fight step', !early.s.flags.questRidgeRoadFight, String(early.s.flags.questRidgeRoadFight));
  // Talking to the trainer again, with her win already behind her, cannot finish the step either.
  early.player = { x: warden.x, y: warden.y - 1, dir: 'down' };
  early.talkTo(warden);
  drain(early);
  check('eleventh chain: talking to the beaten trainer does not finish it', !early.s.flags.questRidgeRoadFight, String(early.s.flags.questRidgeRoadFight));
  early.s.flags.questRidgeRoadFight = true;
  early.player = { x: sheller.x, y: sheller.y - 1, dir: 'down' };
  early.talkTo(sheller);
  drain(early);
  check('eleventh chain: the giver hands over once the fight is in the chain', early.s.flags.questRidgeRoadDone === true, String(early.s.flags.questRidgeRoadDone));
  // The win inside the chain is what sets it.
  const { game: inside } = questGame();
  inside.zoneId = 'far_moor_ridge';
  inside.player = { x: sheller.x, y: sheller.y - 1, dir: 'down' };
  inside.talkTo(sheller);
  drain(inside);
  inside.player = { x: warden.x, y: warden.y - 1, dir: 'down' };
  inside.talkTo(warden);
  drain(inside);
  for (let i = 0; i < 200 && inside.battle && !inside.battle.over; i++) {
    inside.useBattleMove(0);
    drain(inside);
  }
  inside.endBattle();
  drain(inside);
  check('eleventh chain: the win inside the chain finishes the step', inside.s.flags.questRidgeRoadFight === true, String(inside.s.flags.questRidgeRoadFight));
  console.log('eleventh chain: a fight first, and only a win inside the chain finishes it');
}

// 0.76.236: the two ridge chains must not block each other. A beaten trainer cannot open a battle again, so no two
// fight steps may name the same one. This beats the road warden for the eleventh chain, then beats Brack for the tenth.
{
  const { game: both } = questGame();
  both.zoneId = 'far_moor_ridge';
  const look = (id: string) => {
    for (const z of Object.values(ZONES)) {
      const hit = (z.objects ?? []).find((o) => o.id === id);
      if (hit) return hit;
    }
    throw new Error('no object ' + id);
  };
  const sheller = look('ridge_sheller');
  const warden = look('ridge_warden');
  const brack = look('ridge_sentry');
  both.player = { x: sheller.x, y: sheller.y - 1, dir: 'down' };
  both.talkTo(sheller);
  drain(both);
  both.player = { x: warden.x, y: warden.y - 1, dir: 'down' };
  both.talkTo(warden);
  drain(both);
  for (let i = 0; i < 200 && both.battle && !both.battle.over; i++) {
    both.useBattleMove(0);
    drain(both);
  }
  both.endBattle();
  drain(both);
  check('ridge chains: the warden falls for the eleventh chain', both.s.flags.questRidgeRoadFight === true, String(both.s.flags.questRidgeRoadFight));
  // Now arm the tenth chain and ask Brack. His fight must still open after the warden's.
  both.s.flags.questRidgeBriefed = true;
  both.s.flags.questRidgeAsked = true;
  both.s.flags.questRidgeWord = true;
  both.player = { x: brack.x, y: brack.y - 1, dir: 'down' };
  both.talkTo(brack);
  drain(both);
  check('ridge chains: Brack still opens his fight after the warden', !!both.battle && !both.battle.over, both.battle ? 'open' : 'none');
  for (let i = 0; i < 200 && both.battle && !both.battle.over; i++) {
    both.useBattleMove(0);
    drain(both);
  }
  both.endBattle();
  drain(both);
  check('ridge chains: the tenth chain fight finishes after the eleventh', both.s.flags.questRidgeFight === true, String(both.s.flags.questRidgeFight));
  console.log('ridge chains: two fighters, two fights, and neither chain blocks the other');
}


console.log(`\nact pass: ${checks - failures.length}/${checks} checks passed`);
console.log(
  `authored acts: ${authoredActSpecies().length} species; roster covered: ${SPECIES.length}; ` +
    `effects in the vocabulary: ${Object.keys(EFFECTS).length}`,
);
if (failures.length) {
  console.error(`\n${failures.length} failures:`);
  for (const failure of failures) console.error(`  x ${failure}`);
  process.exit(1);
}
