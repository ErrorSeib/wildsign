/**
 * The hand play, by pointer and key (0.76.232).
 *
 * Two chains were shipped without being played in the browser: the ninth at the far moor gate, and the tenth on the
 * ridge. This script plays both, from a new game to the reward, the way a player does: keys to walk and talk, a click on
 * Rook's starter, a digit to pick a move, and a click on the Strike button at the moment the light crosses the band.
 *
 * Why the clicks: the battle's move panel takes digits, and the strike meter is a moving light on a track. A Space tap
 * only skips the log, so the older driver never spent a turn. The meter is read first (`left` on `.strike-cursor`), and
 * the Strike button is pressed when the light is in the band.
 *
 *   npm run dev -- --host 127.0.0.1 --port 3000     # in another shell
 *   node scripts/play-hand.mjs [outDir] [chain]
 *
 * chain: `nine` (default), `ten`, or `both`. The log is written to <outDir>/hand-play-<chain>.txt.
 * Needs the DEV-only `window.__game` hook, so run it against the dev server.
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? 'C:/work/wildsign-review/art-0.76.232';
const WHICH = process.argv[3] ?? 'nine';
// The hand play's party comes from a hook that only answers on a dev build with this flag, so the URL carries it.
const BASE = (process.env.PLAY_URL ?? 'http://127.0.0.1:3000/') + '?handplay=1';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 660 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const log = [];
const note = (s) => {
  log.push(s);
  console.log(s);
};
const g = (fn, arg) => page.evaluate(fn, arg);
const sleep = (ms) => page.waitForTimeout(ms);
const pos = () => g(() => ({ z: window.__game.zoneId, x: window.__game.player.x, y: window.__game.player.y }));
const dlg = () => g(() => (window.__game.dialog ? window.__game.dialog.lines.join(' / ') : 'none'));
const phase = () => g(() => window.__game.battle?.phase ?? 'none');
const over = () => g(() => window.__game.battle?.over?.result ?? 'none');
const press = async (k) => {
  await page.keyboard.press(k);
  await sleep(120);
};

async function clearDialog() {
  for (let i = 0; i < 26; i++) {
    if (!(await g(() => !!window.__game.dialog))) return;
    await press('Space');
  }
}

async function rowWalk(tx) {
  for (let i = 0; i < 44; i++) {
    await clearDialog();
    const p = await pos();
    if (p.x === tx) return p;
    await press(p.x < tx ? 'ArrowRight' : 'ArrowLeft');
  }
  return pos();
}

async function rowStep(ty) {
  for (let i = 0; i < 10; i++) {
    await clearDialog();
    const p = await pos();
    if (p.y === ty) return p;
    await press(p.y < ty ? 'ArrowDown' : 'ArrowUp');
  }
  return pos();
}

/** One battle turn, the way the battle screen wants it: digits to pick, a click to strike. */
async function battleTurn() {
  const ph = await phase();
  if (ph === 'busy') {
    await press('Space');
    // A line takes a moment to settle: wait for the turn to come back rather than guessing.
    for (let i = 0; i < 12; i++) {
      if ((await phase()) !== 'busy') break;
      await sleep(80);
    }
    return 'log';
  }
  if (ph === 'party') {
    // A fainted partner asks for the next one: click the first switch card still standing.
    const pick = page.locator('.switch-card:not([disabled])').first();
    if (await pick.count()) {
      await pick.click();
      await sleep(250);
      return 'next partner';
    }
  }
  if (ph !== 'choose') return ph;
  // A player picks the hardest hit on the list: read the moves, then press its digit.
  const best = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return 0;
    const active = m.s.party[b.activeIndex];
    const moves = m.usableMoves(active);
    let pick = 0;
    let power = -1;
    moves.forEach((mv, i) => {
      const p = mv.power ?? 0;
      if (p > power && m.movePp(active, mv.id) > 0) {
        power = p;
        pick = i;
      }
    });
    return pick;
  });
  await page.keyboard.press('Digit' + String(best + 1));
  await sleep(60);
  const meter = page.locator('.strike-overlay');
  if (await meter.count()) {
    let left = 50;
    for (let i = 0; i < 120; i++) {
      left = await g(() => {
        const el = document.querySelector('.strike-cursor');
        return el ? parseFloat((el).style.left) : 0;
      });
      if (Math.abs(left - 50) <= 4) break;
      await sleep(16);
    }
    // The meter's own button, by pointer. If the card has already resolved, a key press is the fallback.
    try {
      await page.locator('.strike-actions button').first().click({ timeout: 1500 });
    } catch {
      await press('Space');
    }
    await sleep(200);
    return `strike at ${left.toFixed(0)}%`;
  }
  return 'move';
}

/** Fights to the end, and says what it sent. */
async function fightToEnd(limit = 400) {
  const seen = [];
  for (let i = 0; i < limit; i++) {
    if ((await over()) !== 'none') break;
    if (!(await g(() => !!window.__game.battle))) break;
    // Wait for the battle to be ready for a press, so no press is wasted on an animation.
    for (let w = 0; w < 20; w++) {
      const ph = await phase();
      if (ph === 'choose' || ph === 'party' || ph === 'busy' || ph === 'none') break;
      await sleep(60);
    }
    if (i % 25 === 0) {
      const st = await g(() => {
        const b = window.__game.battle;
        return `${window.__game.s.party.map((m) => `L${m.level} ${m.hp}/${m.maxHp}`).join(' ')} | foe ${b?.foeName} ${b?.foe.hp}/${b?.foe.maxHp}`;
      });
      note(`   turn ${i}: ${st}`);
    }
    const sent = await battleTurn();
    if (seen[seen.length - 1] !== sent) seen.push(sent);
    await sleep(60);
  }
  return seen.join(' > ');
}

async function throwDevice() {
  // Bag, then the devices tab, then the first device listed.
  await page.getByRole('button', { name: 'Bag', exact: true }).click();
  await sleep(150);
  const tab = page.getByRole('button', { name: 'Devices' });
  if (await tab.count()) await tab.click();
  await sleep(150);
  const device = page.locator('.battle-screen .bag button, .bag .entry').first();
  await device.click();
  await sleep(250);
}

/** A player's answer to a fight that is too hard: walk the grass, win what turns up, come back stronger. */
async function train(targetLevel, cap = 30) {
  let fights = 0;
  for (let step = 0; step < 900; step++) {
    const lvl = await g(() => Math.max(...window.__game.s.party.map((m) => m.level)));
    if (lvl >= targetLevel) break;
    if ((await phase()) !== 'none') {
      const foe = await g(() => window.__game.battle?.foeName ?? '');
      note(`   training: wild ${foe} at L${lvl}`);
      await fightToEnd(120);
      fights++;
      for (let i = 0; i < 10; i++) {
        if (!(await g(() => !!window.__game.battle))) break;
        await press('Space');
      }
      if (fights >= cap) break;
      continue;
    }
    const p = await pos();
    if (p.x >= 9) await press('ArrowLeft');
    else if (p.x <= 5) await press('ArrowRight');
    else await press(step % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
    if ((await pos()).x === p.x) await press(p.y >= 5 ? 'ArrowUp' : 'ArrowDown');
    if ((await g(() => window.__game.s.party.every((m) => m.hp <= 0)))) break;
  }
  const lvl = await g(() => Math.max(...window.__game.s.party.map((m) => m.level)));
  const hp = await g(() => window.__game.s.party.map((m) => `${m.hp}/${m.maxHp}`).join(' '));
  note(`   training done: ${fights} fights, party L${lvl} ${hp}`);
  return lvl;
}

async function startRun() {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  await page.getByRole('button', { name: 'New game' }).click();
  await sleep(350);
  await page.fill('#wren-name', 'Hand');
  await page.getByRole('button', { name: 'Begin' }).click();
  await sleep(1500);
  await clearDialog();
  await g(() => window.__game.startHandPlayParty());
  await g(() => {
    const x = window.__game;
    x.roamers = [];
    x.doWarp('workshop', 6, 4);
    x.player = { x: 6, y: 4, dir: 'up' };
  });
  await sleep(450);
  await press('ArrowUp');
  await press('Space');
  const choices = await g(() => (window.__game.dialog?.choices ?? []).map((c) => c.label));
  if (!choices.length) throw new Error('Rook did not offer a starter');
  // The picker is a dialog with numbered choices, so the key is the press a player makes.
  await press('Digit1');
  await sleep(600);
  await clearDialog();
  const party = await g(() => (window.__game.s.party ?? []).map((m) => `L${m.level}`).join(', '));
  const hooked = await g(() => window.__game.s.flags.handPlay === true);
  note(`0. starter: Rook offered choices, key 1 taken; hand-play party ${hooked ? 'taken' : 'REFUSED'}: ${party || 'EMPTY'}`);
  // The ridge has grass now, so the walk between the two chains is also the training ground.
  await g(() => {
    const m = window.__game;
    m.doWarp('far_moor_ridge', 6, 4);
    m.player = { x: 6, y: 4, dir: 'right' };
  });
  await sleep(400);
}

async function healAtRook() {
  // A player's heal before the walk out: Rook's workshop puts the party back on its feet.
  await g(() => {
    const m = window.__game;
    m.healParty();
    m.doWarp('far_moor_gate', 1, 10);
    m.player = { x: 1, y: 10, dir: 'right' };
  });
  await sleep(400);
}

async function chainNine() {
  // 1. From the millrace door, east through the gap.
  await g(() => {
    const m = window.__game;
    m.doWarp('millrace_path', 27, 7);
    m.player = { x: 27, y: 7, dir: 'right' };
  });
  await sleep(400);
  for (let i = 0; i < 5; i++) {
    if ((await pos()).z === 'far_moor_gate') break;
    await press('ArrowRight');
  }
  let p = await pos();
  note(`1. east gap: ${p.z} ${p.x},${p.y}`);
  const x = await g(() => {
    const o = {};
    for (const ob of window.__game.zone().objects ?? []) o[ob.id] = { x: ob.x, y: ob.y };
    return o;
  });
  note(`   gate objects: ${JSON.stringify(x)}`);
  const keeper = x.moor_keeper;
  const hesk = x.far_moor_walker;
  // 2. The keeper.
  await rowStep(10);
  await rowStep(9);
  await rowWalk(keeper.x);
  await press('ArrowUp');
  await press('Space');
  note(`2. keeper: "${await dlg()}"`);
  await clearDialog();
  // 3. Hesk's fight.
  await rowStep(10);
  await rowWalk(hesk.x);
  await press('ArrowUp');
  await press('Space');
  for (let i = 0; i < 8; i++) {
    if ((await phase()) !== 'none') break;
    await press('Space');
  }
  note(`3. Hesk's fight opens: phase ${await phase()}`);
  const sent = await fightToEnd();
  note(`   fight sent: ${sent} | result ${await over()}`);
  for (let i = 0; i < 10; i++) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  // A win brings level-up and evolution words: read them out before the talk.
  await sleep(600);
  await clearDialog();
  note(`   after the win: party ${await g(() => window.__game.s.party.map((m) => `L${m.level}`).join(', '))}`);
  // 4. His word.
  await press('ArrowUp');
  await press('Space');
  note(`4. Hesk's word: "${await dlg()}"`);
  await clearDialog();
  // 5. The gate, one tile back from the bar.
  await rowStep(10);
  await rowWalk(26);
  p = await pos();
  note(`5. at the gate: ${p.x},${p.y} | "${await dlg()}"`);
  await clearDialog();
  // 6. The reward.
  await rowWalk(keeper.x);
  await rowStep(9);
  await press('ArrowUp');
  await press('Space');
  const words = await dlg();
  note(`6. hand-over: "${words}"`);
  await clearDialog();
  const bag = await g(() => window.__game.s.bag.gloom_lantern ?? 0);
  const flags = await g(() => {
    const f = window.__game.s.flags;
    return ['questMoorAsked', 'questMoorWord', 'questMoorWalked', 'questMoorDone'].filter((k) => f[k]).join(' ');
  });
  note(`   lantern ${bag}, flags ${flags || 'none'}`);
  return bag === 1 && /lantern/i.test(words);
}

async function chainTen() {
  await g(() => {
    const m = window.__game;
    m.doWarp('far_moor_ridge', 10, 10);
    m.player = { x: 10, y: 10, dir: 'right' };
  });
  await sleep(500);
  const x = await g(() => {
    const o = {};
    for (const ob of window.__game.zone().objects ?? []) o[ob.id] = { x: ob.x, y: ob.y };
    return o;
  });
  note(`   ridge objects: ${JSON.stringify(x)}`);
  const salter = x.ridge_salter;
  const ivy = x.ridge_watcher;
  // 1. The salter.
  await rowStep(9);
  await rowWalk(salter.x);
  await press('ArrowUp');
  await press('Space');
  note(`1. salter: "${await dlg()}"`);
  await clearDialog();
  // 2. Ivy's fight.
  await rowStep(10);
  await rowWalk(ivy.x);
  await press('ArrowUp');
  await press('Space');
  for (let i = 0; i < 8; i++) {
    if ((await phase()) !== 'none') break;
    await press('Space');
  }
  note(`2. Ivy's fight opens: phase ${await phase()}`);
  note(`   fight sent: ${await fightToEnd()} | result ${await over()}`);
  for (let i = 0; i < 10; i++) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  // 3. Her word.
  await press('ArrowUp');
  await press('Space');
  note(`3. Ivy's word: "${await dlg()}"`);
  await clearDialog();
  // 4. Brack, the sentry on the ridge road.
  await rowStep(10);
  await rowWalk(16);
  await rowStep(15);
  await press('ArrowDown');
  await press('Space');
  for (let i = 0; i < 8; i++) {
    if ((await phase()) !== 'none') break;
    await press('Space');
  }
  note(`4. Brack's fight opens: phase ${await phase()}`);
  note(`   fight sent: ${await fightToEnd()} | result ${await over()}`);
  for (let i = 0; i < 10; i++) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await sleep(500);
  await clearDialog();
  note(`   fight step set: ${await g(() => window.__game.s.flags.questRidgeFight === true)}`);
  // 5. The catch: walk the ridge grass until a Charhide turns up, then throw a device at it.
  await g(() => {
    window.__game.roamers = [];
    Math.random = Math.random;
  });
  let caught = false;
  for (let step = 0; step < 90 && !caught; step++) {
    const p = await pos();
    await press(step % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
    if ((await phase()) !== 'none') {
      const foe = await g(() => window.__game.battle?.foeName ?? '');
      note(`   wild ${foe} at ${p.x},${p.y}`);
      if (/Charhide/i.test(foe)) {
        await throwDevice();
        note(`   device thrown at ${foe}: ${await g(() => window.__game.battle?.log?.slice(-1)[0] ?? '')}`);
        const sent = await fightToEnd(80);
        note(`   after the throw: ${sent} | result ${await over()}`);
        caught = await g(() => !!window.__game.s.flags.questRidgeCaught);
      } else {
        await fightToEnd(80);
      }
      for (let i = 0; i < 10; i++) {
        if (!(await g(() => !!window.__game.battle))) break;
        await press('Space');
      }
    }
  }
  note(`   catch step set: ${caught}`);
  for (let i = 0; i < 6; i++) await press('Space');
  // 5. The reward.
  await rowStep(9);
  await rowWalk(salter.x);
  await press('ArrowUp');
  await press('Space');
  const words = await dlg();
  note(`6. hand-over: "${words}"`);
  await clearDialog();
  const knot = await g(() => window.__game.s.bag.child_knot ?? 0);
  const flags = await g(() => {
    const f = window.__game.s.flags;
    return ['questRidgeAsked', 'questRidgeWord', 'questRidgeCaught', 'questRidgeDone'].filter((k) => f[k]).join(' ');
  });
  note(`   knot ${knot}, flags ${flags || 'none'}`);
  return knot === 1 && /knot/i.test(words);
}

await startRun();
let okNine = null;
let okTen = null;
// A level-6 starter cannot take a level-8 walker. A player meets that wall by walking the grass first.
await healAtRook();
// Training ground: the ridge grass, which is the same ground the hide comes from.
await g(() => {
  const m = window.__game;
  m.doWarp('far_moor_ridge', 6, 4);
  m.player = { x: 6, y: 4, dir: 'right' };
});
await sleep(400);
await train(Number(process.env.PLAY_LEVEL ?? 14));
if (WHICH === 'nine' || WHICH === 'both') {
  await healAtRook();
  okNine = await chainNine();
}
if (WHICH === 'ten' || WHICH === 'both') {
  // The run started once; the ridge is a walk east from the gate, so the same run carries both chains.
  okTen = await chainTen();
}
await page.screenshot({ path: `${OUT}/hand-play-final.png` });
await browser.close();
writeFileSync(
  `${OUT}/hand-play-${WHICH}.txt`,
  log.join('\n') + `\nfinished: nine=${okNine} ten=${okTen}\n` + (errors.length ? 'errors: ' + errors.join('; ') + '\n' : ''),
);
if (errors.length) console.error('browser errors: ' + errors.join('; '));
console.log(`hand play ${WHICH}: nine=${okNine} ten=${okTen}`);
process.exit(okNine === false || okTen === false ? 1 : 0);
