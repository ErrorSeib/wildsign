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
import { makeCreature, statsOf } from '../src/game/creature';
import { SPECIES, speciesByName } from '../src/game/creatures';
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
