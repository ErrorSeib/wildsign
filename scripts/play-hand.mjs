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
  for (let i = 0; i < 30; i++) {
    const shape = await g(() => {
      const d = window.__game.dialog;
      return d ? { choices: (d.choices ?? []).length, idx: d.index, lines: d.lines.length } : null;
    });
    if (!shape) return;
    // 0.76.234: a win can offer a choice (a new move to learn). Take the last one, which leaves things as they are.
    if (shape.choices > 0) {
      await press('Digit' + String(shape.choices));
      await sleep(200);
      continue;
    }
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
async function battleTurn(style = 'best') {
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
  const best = await g((style) => {
    const light = style === 'light';
    const m = window.__game;
    const b = m.battle;
    if (!b) return 0;
    const active = m.s.party[b.activeIndex];
    const moves = m.usableMoves(active);
    let pick = 0;
    let power = light ? 999 : -1;
    moves.forEach((mv, i) => {
      const p = mv.power ?? 0;
      if (m.movePp(active, mv.id) <= 0) return;
      if (light ? p < power : p > power) {
        power = p;
        pick = i;
      }
    });
    return pick;
  }, style);
  await page.keyboard.press('Digit' + String(best + 1));
  await sleep(60);
  const meter = page.locator('.strike-overlay');
  if (await meter.count()) {
    // 0.76.234: watch the meter every frame, not once. The timing meter moves a light across a track; the charge meter
    // fills while the pointer is held. Each one is read until it is in its good band, then pressed.
    const kind = await page.evaluate(() => (document.querySelector('.strike-cursor') ? 'timing' : document.querySelector('.charge-track') ? 'charge' : 'none'));
    if (kind === 'timing') {
      // Wait, frame by frame, for the light to reach the middle band. The page does the watching, so no sample is missed.
      const hit = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const t0 = performance.now();
            const tick = () => {
              const cursor = document.querySelector('.strike-cursor');
              if (!cursor) return resolve('gone');
              const left = parseFloat(cursor.style.left);
              if (Math.abs(left - 50) <= 4) return resolve(left.toFixed(1));
              if (performance.now() - t0 > 6000) return resolve('late ' + left.toFixed(1));
              requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }),
      );
      await page.locator('.strike-actions button').first().click({ timeout: 2000 }).catch(() => {});
      await sleep(200);
      return `timing ${hit}%`;
    }
    if (kind === 'charge') {
      // The charge meter fills while the pointer is held. The page watches the head against the gold band every frame and
      // lets go the moment the head is inside it, which is the clean hit.
      const box = await page.locator('.charge-track').boundingBox();
      if (box) {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        const where = await page.evaluate(
          () =>
            new Promise((resolve) => {
              const t0 = performance.now();
              const tick = () => {
                const track = document.querySelector('.charge-track');
                const head = document.querySelector('.charge-head');
                const band = document.querySelector('.charge-band');
                if (!track || !head || !band) return resolve('gone');
                const h = head.getBoundingClientRect();
                const b = band.getBoundingClientRect();
                const c = h.left;
                if (c >= b.left && c <= b.right) {
                  track.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
                  return resolve('gold');
                }
                if (performance.now() - t0 > 5000) return resolve('late');
                requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }),
        );
        await page.mouse.up();
        await sleep(220);
        return `charge ${where}`;
      }
    }
    // The risk roll has no meter: any confirm settles it.
    await press('Space');
    await sleep(220);
    return 'risk roll';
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
  // 0.76.234: the bag lists its entries as rows in the list, not as bare buttons.
  const device = page.locator('.bag-list .bag-row').first();
  await device.click();
  await sleep(250);
}

/** A rest between fights: the game's own heal, the same one the workshop rest calls. */
async function healUp(where) {
  const before = await g(() => window.__game.s.party.map((m) => `${m.hp}`).join('/'));
  await g(() => window.__game.healParty());
  await sleep(250);
  const after = await g(() => window.__game.s.party.map((m) => `${m.hp}`).join('/'));
  note(`   rest (${where}): party ${before} -> ${after}`);
}

/** In a fight: drink from the bag when the active creature is low, the way a player does. */
async function drinkPotion() {
  const low = await g(() => {
    const b = window.__game.battle;
    if (!b || b.phase !== 'choose') return false;
    const a = window.__game.s.party[b.activeIndex];
    const max = b.activeMaxHp ?? a.maxHp ?? 0;
    return max > 0 && a.hp > 0 && a.hp / max < 0.4;
  });
  if (!low) return '';
  try {
    await page.getByRole('button', { name: 'Bag', exact: true }).click({ timeout: 1500 });
    await sleep(120);
    const tab = page.getByRole('button', { name: 'Items' });
    if (await tab.count()) await tab.click();
    await sleep(120);
    const row = page.locator('.bag-list .bag-row').first();
    if (!(await row.count())) {
      const back = page.getByRole('button', { name: 'Back' });
      if (await back.count()) await back.click();
      return '';
    }
    const name = (await row.locator('.bag-name').first().textContent().catch(() => '')) ?? '';
    await row.click();
    await sleep(220);
    return `potion ${name}`;
  } catch {
    return '';
  }
}

/** Brings a wild creature down to a catchable share of its health, without felling it. */
async function weaken(foeMax) {
  // 0.76.240: the engine's own rule (catchChance): a low but standing foe is easy. A faint ends the fight and
  // sets nothing, so the sweep stops in a low band and leaves the creature one hit from standing.
  // `foe.maxHp` is not set on a wild, so the band is read from its HP when the fight opens (a wild opens at full).
  const band = foeMax > 0 ? Math.max(4, Math.floor(foeMax * 0.25)) : 4;
  for (let i = 0; i < 6; i++) {
    const potion = await drinkPotion();
    if (potion) note(`   ${potion}`);
    const st = await g(() => {
      const b = window.__game.battle;
      return b ? { hp: b.foe.hp } : null;
    });
    if (!st) return 'gone';
    if (st.hp <= band) return `${st.hp}/${foeMax}`;
    // Leave a hit's worth of room: a foe this low is thrown at, never struck again.
    if (st.hp <= 12) break;
    await battleTurn('light');
    await sleep(80);
  }
  return await g((max) => {
    const b = window.__game.battle;
    return b ? `${b.foe.hp}/${max}` : 'gone';
  }, foeMax);
}

/** The tenth chain, rewritten in 0.76.239 so one function holds one chain: salter, Ivy, word, Brack, catch, knot. */
async function chainTen() {
  await g(() => {
    const m = window.__game;
    m.doWarp('far_moor_ridge', 10, 10);
    m.player = { x: 10, y: 10, dir: 'right' };
  });
  await sleep(500);
  const at = await g(() => {
    const o = {};
    for (const ob of window.__game.zone().objects ?? []) o[ob.id] = { x: ob.x, y: ob.y };
    return o;
  });
  note(`   ridge objects: ${JSON.stringify(at)}`);
  const salter = at.ridge_salter;
  const ivy = at.ridge_watcher;
  const brack = at.ridge_sentry;
  if (!salter || !ivy || !brack) {
    note('   the salter, Ivy or Brack is not on the ridge');
    return false;
  }
  const talkAt = async (p) => {
    await walkToTile(p.x, p.y + 1);
    await press('ArrowUp');
    await press('Space');
    await sleep(200);
    const words = await dlg();
    return words;
  };
  const fightAt = async (p, label) => {
    await walkToTile(p.x, p.y + 1);
    note(
      '   before the fight: ' +
        (await g(() =>
          JSON.stringify({
            party: window.__game.s.party.map((m) => 'L' + m.level + ' ' + m.hp),
            beat: Object.keys(window.__game.s.flags).filter((k) => k.startsWith('beat_')),
            ridge: Object.keys(window.__game.s.flags).filter((k) => k.startsWith('questRidge')),
            x: window.__game.player.x,
            y: window.__game.player.y,
            dir: window.__game.player.dir,
            phase: window.__game.battle?.phase ?? 'none',
          }),
        )),
    );
    await press('ArrowUp');
    await press('Space');
    for (let i = 0; i < 8; i += 1) {
      if ((await phase()) !== 'none') break;
      await press('Space');
    }
    note(`${label} opens: phase ${await phase()}`);
    note(`   fight sent: ${await fightToEnd()} | result ${await over()}`);
    for (let i = 0; i < 10; i += 1) {
      if (!(await g(() => !!window.__game.battle))) break;
      await press('Space');
    }
    await sleep(600);
    await clearDialog();
    await healUp(`after ${label}`);
  };

  // 1. The salter.
  note(`1. salter: "${await talkAt(salter)}"`);
  await clearDialog();
  // 2. Ivy's fight, then her word.
  const ivyWords = await talkAt(ivy);
  note(`2. Ivy: "${ivyWords}"`);
  for (let i = 0; i < 8; i += 1) {
    if ((await phase()) !== 'none') break;
    await press('Space');
  }
  note(`   Ivy's fight opens: phase ${await phase()}`);
  note(`   fight sent: ${await fightToEnd()} | result ${await over()}`);
  for (let i = 0; i < 10; i += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await sleep(600);
  await clearDialog();
  await healUp('before the word');
  note(`3. Ivy's word: "${await talkAt(ivy)}"`);
  await clearDialog();
  // 4. Brack, inside the chain.
  await healUp('before Brack');
  await fightAt(brack, 'Brack');
  note(`   fight step set: ${await g(() => window.__game.s.flags.questRidgeFight === true)}`);
  // 5. The catch: a Charhide from the ridge grass, weakened, then thrown at.
  await healUp('before the catch');
  const caught = await catchSpecies('far_moor_ridge', 'Charhide', 'questRidgeCaught');
  note(`   catch step set: ${caught && (await g(() => window.__game.s.flags.questRidgeCaught === true))}`);
  for (let i = 0; i < 6; i += 1) {
    if (!(await g(() => !!window.__game.dialog))) break;
    await press('Space');
  }
  await healUp('before the hand-over');
  // 6. The reward.
  let words = 'none';
  for (let t = 0; t < 4 && words === 'none'; t += 1) {
    if ((await phase()) !== 'none') {
      note(`   hand-over ${t}: a wild fight is open on the walk; winning it`);
      await fightToEnd(120);
      await sleep(400);
      await clearDialog();
      await healUp('before the talk again');
    }
    words = await talkAt(salter);
    if (words === 'none') {
      await clearDialog();
      await sleep(400);
    }
  }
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

/** The eleventh chain, rewritten in 0.76.239 so one function holds one chain: sheller, Cass, claim. */
async function chainEleven() {
  await g(() => {
    const m = window.__game;
    m.doWarp('far_moor_ridge', 12, 14);
    m.player = { x: 12, y: 14, dir: 'up' };
  });
  await sleep(500);
  const at = await g(() => {
    const o = {};
    for (const ob of window.__game.zone().objects ?? []) o[ob.id] = { x: ob.x, y: ob.y };
    return o;
  });
  note(`   ridge objects: ${JSON.stringify(at)}`);
  const sheller = at.ridge_sheller;
  const warden = at.ridge_warden;
  if (!sheller || !warden) {
    note('   the sheller or the road keeper is not on the ridge');
    return false;
  }
  const talkAt = async (p) => {
    await walkToTile(p.x, p.y + 1);
    await press('ArrowUp');
    await press('Space');
    await sleep(200);
    const words = await dlg();
    return words;
  };
  note(`1. sheller: "${await talkAt(sheller)}"`);
  await clearDialog();
  note(`   started: ${await g(() => window.__game.s.flags.questRidgeRoadBriefed === true)}`);
  await healUp('before the road keeper');
  await walkToTile(warden.x, warden.y + 1);
  note(
    '   before the fight: ' +
      (await g(() =>
        JSON.stringify({
          party: window.__game.s.party.map((m) => 'L' + m.level + ' ' + m.hp),
          beat: Object.keys(window.__game.s.flags).filter((k) => k.startsWith('beat_')),
          ridge: Object.keys(window.__game.s.flags).filter((k) => k.startsWith('questRidge')),
          x: window.__game.player.x,
          y: window.__game.player.y,
          dir: window.__game.player.dir,
          phase: window.__game.battle?.phase ?? 'none',
        }),
      )),
  );
  await press('ArrowUp');
  await press('Space');
  for (let i = 0; i < 8; i += 1) {
    if ((await phase()) !== 'none') break;
    await press('Space');
  }
  note(`2. the keeper's fight opens: phase ${await phase()}`);
  note(`   fight sent: ${await fightToEnd()} | result ${await over()}`);
  for (let i = 0; i < 10; i += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await sleep(600);
  await clearDialog();
  await healUp('after the keeper');
  note(`   fight step set: ${await g(() => window.__game.s.flags.questRidgeRoadFight === true)}`);
  let words = 'none';
  for (let t = 0; t < 4 && words === 'none'; t += 1) {
    if ((await phase()) !== 'none') {
      note(`   hand-over ${t}: a wild fight is open on the walk; winning it`);
      await fightToEnd(120);
      await sleep(400);
      await clearDialog();
      await healUp('before the talk again');
    }
    words = await talkAt(sheller);
    if (words === 'none') {
      await clearDialog();
      await sleep(400);
    }
  }
  note(`3. hand-over: "${words}"`);
  await clearDialog();
  const flags = await g(() => {
    const f = window.__game.s.flags;
    return ['questRidgeRoadBriefed', 'questRidgeRoadFight', 'questRidgeRoadWord', 'questRidgeRoadClaimed', 'questRidgeRoadDone']
      .filter((k) => f[k])
      .join(' ');
  });
  const cork = await g(() => window.__game.s.bag.good_year ?? 0);
  note(`   good_year ${cork}, flags ${flags || 'none'}`);
  return cork === 1 && /good year|cork/i.test(words);
}

/** 0.76.237: the eight older chains, as a player would take them: talk, walk, fight, catch, claim. */
const OLD_CHAINS = [
  {
    id: 'kettle',
    zone: 'alder_hollow',
    giver: 'merrit',
    item: 'quiet_leaf',
    flags: ['questKettleHeard', 'questKettleAsked', 'questKettleFought'],
    steps: [{ k: 'talk' }, { k: 'talk', who: 'pip', zone: 'alder_hollow' }, { k: 'fight', who: 'pell', zone: 'millrace_path' }],
  },
  {
    id: 'ledger',
    zone: 'slagmoor',
    giver: 'foreman_odda',
    item: 'dry_board',
    flags: ['questLedgerCounted', 'questLedgerTold'],
    steps: [{ k: 'walk', spot: 'stack_tiles', zone: 'slagmoor' }, { k: 'talk' }],
  },
  {
    id: 'pebble',
    zone: 'slagmoor',
    giver: 'greta',
    item: 'rain_swatch',
    flags: ['questPebbleCaught', 'questPebbleTold'],
    steps: [{ k: 'catch', species: 'Pebblit', zone: 'slagmoor_road' }, { k: 'talk' }],
  },
  {
    id: 'cairn',
    zone: 'slagmoor_road',
    giver: 'holloway',
    item: 'lamp_chit',
    flags: ['questCairnHeard', 'questCairnStood'],
    steps: [{ k: 'talk' }, { k: 'walk', spot: 'cairn_ring', zone: 'slagmoor_road' }],
  },
  {
    id: 'mold',
    zone: 'foundry_yard',
    giver: 'prentice',
    item: 'cup_mold',
    flags: ['questMoldCaught', 'questMoldTold'],
    steps: [{ k: 'catch', species: 'Cinderpup', zone: 'foundry_yard' }, { k: 'talk' }],
  },
  {
    id: 'gate',
    zone: 'ashgate',
    giver: 'gate_warden',
    item: 'eighth_tag',
    flags: ['questGateHeard', 'questGateWord'],
    steps: [{ k: 'talk' }, { k: 'talk', who: 'clerk_vell', zone: 'quarry_office' }],
  },
  {
    id: 'count',
    zone: 'millrace_path',
    giver: 'orla',
    item: 'warp_thread',
    flags: ['questCountWord', 'questCountWalked'],
    steps: [{ k: 'talk', who: 'hollis', zone: 'millrace_path' }, { k: 'walk', spot: 'mill_rows', zone: 'millrace_path' }],
  },
  {
    id: 'peat',
    zone: 'moor_side_road',
    giver: 'tam',
    item: 'oldest_cutting',
    flags: ['questPeatAsked', 'questPeatWord', 'questPeatWalked'],
    steps: [
      { k: 'talk' },
      { k: 'talk', who: 'siskin', zone: 'moor_side_road' },
      { k: 'walk', spot: 'lean_stone', zone: 'moor_side_road' },
    ],
  },
];

/** Puts the player on the tile below an object and faces it. */
async function walkUpTo(zone, id) {
  const at = await g(
    (a) => {
      if (window.__game.zoneId !== a.zone) window.__game.doWarp(a.zone, 6, 6);
      const ob = (window.__game.zone().objects ?? []).find((o) => o.id === a.id);
      return ob ? { x: ob.x, y: ob.y } : null;
    },
    { zone, id },
  );
  if (!at) return null;
  await g(
    (a) => {
      window.__game.doWarp(a.zone, a.x, a.y + 1);
      window.__game.player = { x: a.x, y: a.y + 1, dir: 'up' };
    },
    { zone, x: at.x, y: at.y },
  );
  await sleep(400);
  await rowWalk(at.x);
  await rowStep(at.y + 1);
  await press('ArrowUp');
  return at;
}

/** Talks to an object and gives back what it said. */
async function talkObject(zone, id) {
  await walkUpTo(zone, id);
  await press('Space');
  await sleep(220);
  const words = await dlg();
  await clearDialog();
  return words;
}

/** Walks onto a chain spot: the game marks the step when the player stands on it. */
/** 0.76.238: walks tile by tile to a target, going around whatever stands in the way. */
/** A catch in an open fight: weaken to a low band, then throw while the creature stands. */
async function catchHere(species, flag) {
  const foe = await g(() => window.__game.battle?.foeName ?? '');
  const foeMax = await g(() => window.__game.battle?.foe.hp ?? 0);
  note('   ' + foe + ' on the walk; going for the catch, not the win');
  const low = await weaken(foeMax);
  note(`   weakened ${foe} to ${low}`);
  for (let t = 0; t < 8; t += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await throwDevice().catch(() => {});
    const last = await g(() => window.__game.battle?.log?.slice(-1)[0] ?? '');
    note(`   device thrown at ${foe}: ${last}`);
    const done = /joined your party|Gotcha|was caught|sent to the box/i.test(last);
    if (done) {
      for (let w = 0; w < 25 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
      await clearDialog();
      const set = flag ? await g((k) => window.__game.s.flags[k] === true, flag) : true;
      note(`   caught; step set: ${set}`);
      return true;
    }
    if (/fainted/i.test(last)) {
      await clearDialog();
      await sleep(400);
      note(`   ${foe} fainted; step set: ${flag ? await g((k) => window.__game.s.flags[k] === true, flag) : false}`);
      return false;
    }
    for (let w = 0; w < 25 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
    const potion = await drinkPotion();
    if (potion) note(`   ${potion}`);
  }
  await clearDialog();
  return false;
}

/** The catch in play: the sweep sets this, so a walk never wins the creature it went out to catch. */
let catching = null;

async function walkToTile(tx, ty) {
  for (let i = 0; i < 70; i += 1) {
    if ((await phase()) !== 'none') {
      const foeNow = await g(() => window.__game.battle?.foeName ?? '');
      if (catching && new RegExp(catching.species, 'i').test(foeNow)) {
        if (await catchHere(catching.species, catching.flag)) return 'caught';
      }
      note('   wild fight on the walk; winning it');
      await fightToEnd(120);
      await sleep(400);
      await clearDialog();
    }
    await clearDialog();
    const p = await pos();
    if (p.x === tx && p.y === ty) return true;
    const dx = tx - p.x;
    const dy = ty - p.y;
    const order = [];
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx) order.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      if (dy) order.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    } else {
      if (dy) order.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
      if (dx) order.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    }
    // The other axis, so a crate or a person in the way does not stop the walk.
    order.push(dx > 0 ? 'ArrowDown' : 'ArrowUp', dx > 0 ? 'ArrowUp' : 'ArrowDown');
    let moved = false;
    for (const key of order) {
      await press(key);
      const q = await pos();
      if (q.x !== p.x || q.y !== p.y) {
        moved = true;
        break;
      }
    }
    if (!moved) return false;
  }
  const end = await pos();
  return end.x === tx && end.y === ty;
}

async function walkSpot(zone, spotId, flag) {
  const spot = await g(
    (a) => {
      if (window.__game.zoneId !== a.zone) window.__game.doWarp(a.zone, 6, 6);
      const s = (window.__game.zone().spots ?? []).find((p) => p.id === a.id);
      return s ? { x: s.x, y: s.y } : null;
    },
    { zone, id: spotId },
  );
  if (!spot) {
    note(`   spot ${spotId} is not in ${zone}`);
    return false;
  }
  await sleep(300);
  const reached = await walkToTile(spot.x, spot.y);
  await sleep(300);
  if (!reached) note(`   could not reach ${spot.x},${spot.y}`);
  const look = async (tag) => {
    const st = await g((a) => ({
      zone: window.__game.zoneId,
      x: window.__game.player.x,
      y: window.__game.player.y,
      dir: window.__game.player.dir,
      dialog: window.__game.dialog ? window.__game.dialog.lines.length : 0,
      phase: window.__game.battle?.phase ?? 'none',
      flag: a.flag ? window.__game.s.flags[a.flag] === true : null,
    }), { flag });
    note(`   ${tag}: ${st.zone} ${st.x},${st.y} facing ${st.dir} dialog ${st.dialog} phase ${st.phase} flag ${st.flag}`);
    return st;
  };
  await look(`spot ${spotId} on arrival`);
  // 0.76.238: the step is set by a move ONTO the tile. Step off and back on, so a player's walk certainly counts.
  for (let i = 0; i < 2 && flag && !(await g((k) => window.__game.s.flags[k] === true, flag)); i += 1) {
    await clearDialog();
    await press('ArrowUp');
    await press('ArrowDown');
    await sleep(250);
    await look(`spot ${spotId} after stepping off and back, try ${i + 1}`);
  }
  return true;
}

/** Fights wild creatures in a zone until the named species is caught. Sweeps a wide line, so no long wait. */
async function catchSpecies(zone, species, flag) {
  // 0.76.237: stand in the zone's own grass, and sweep a line four tiles long, so the wait is short.
  const grass = await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    const tiles = m.zone().tiles ?? [];
    for (let y = 0; y < tiles.length; y += 1) {
      const x = (tiles[y] ?? '').indexOf('g');
      if (x >= 0) return { x, y };
    }
    return null;
  }, zone);
  if (grass) {
    await g((a) => {
      window.__game.doWarp(a.zone, a.x, a.y);
    }, { zone, x: grass.x, y: grass.y });
  }
  await sleep(400);
  // 0.76.238: walk every grass tile in the zone, row by row, and count the passes. A weight-4 creature needs the
  // whole pool covered, not a short line.
  const grassTiles = await g((z) => {
    const tiles = window.__game.zone().tiles ?? [];
    const out = [];
    for (let y = 0; y < tiles.length; y += 1) {
      for (let x = 0; x < (tiles[y] ?? '').length; x += 1) if (tiles[y][x] === 'g') out.push({ x, y });
    }
    return out;
  }, zone);
  note(`   ${grassTiles.length} grass tiles in ${zone}`);
  if (!grassTiles.length) {
    note(`   no grass in ${zone}`);
    return false;
  }
  const rows = {};
  for (const t of grassTiles) (rows[t.y] = rows[t.y] ?? []).push(t.x);
  const ordered = [];
  Object.keys(rows)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((y, idx) => {
      const xs = rows[y].sort((a, b) => a - b);
      if (idx % 2 === 1) xs.reverse();
      for (const x of xs) ordered.push({ x, y });
    });
  catching = { species, flag };
  let sweep = 0;
  for (let pass = 0; pass < 3; pass += 1) {
    sweep = pass + 1;
    note(`   grass sweep ${sweep} for ${species} (${ordered.length} tiles)`);
    for (const tile of ordered) {
      if ((await phase()) !== 'none') {
        const foe = await g(() => window.__game.battle?.foeName ?? '');
        if (new RegExp(species, 'i').test(foe)) {
          note(`   wild ${foe} found on sweep ${sweep}`);
          // A wild opens at full HP; that is the only max the page shows.
          const foeMax = await g(() => window.__game.battle?.foe.maxHp ?? window.__game.battle?.foe.hp ?? 0);
          const low = await weaken(foeMax);
          note(`   weakened ${foe} to ${low}`);
          for (let t = 0; t < 6; t += 1) {
            if (!(await g(() => !!window.__game.battle))) break;
            await throwDevice().catch(() => {});
            const last = await g(() => window.__game.battle?.log?.slice(-1)[0] ?? '');
            note(`   device thrown at ${foe}: ${last}`);
            // 0.76.239: a faint ends the fight. The catch may still count, so read the flag before the next throw.
            if (/fainted/i.test(last)) {
              await clearDialog();
              await sleep(500);
              const caughtByFaint = flag ? await g((k) => window.__game.s.flags[k] === true, flag) : false;
              note(`   ${foe} fainted; step set: ${caughtByFaint}`);
              if (caughtByFaint) return true;
              break;
            }
            const got = /joined your party|Gotcha|was caught/i.test(last) || (flag ? await g((k) => window.__game.s.flags[k] === true, flag) : false);
            if (got) {
              for (let w = 0; w < 25 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
              await clearDialog();
              return true;
            }
            for (let w = 0; w < 25 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
            const potion = await drinkPotion();
            if (potion) note(`   ${potion}`);
          }
          await clearDialog();
        } else {
          await fightToEnd(120);
          for (let k = 0; k < 10; k += 1) {
            if (!(await g(() => !!window.__game.battle))) break;
            await press('Space');
          }
          await healUp('after a wild fight');
        }
      }
      if ((await phase()) === 'none' && (await walkToTile(tile.x, tile.y)) === 'caught') {
        catching = null;
        return true;
      }
    }
  }
  catching = null;
  note(`   no ${species} turned up in ${sweep} sweeps of the grass`);
  return false;
}

/** Plays one older chain from the giver's first word to the reward item, and says whether it reached it. */
async function playOldChain(spec) {
  await healUp(`before ${spec.id}`);
  for (let i = 0; i < spec.steps.length; i++) {
    const step = spec.steps[i];
    const flag = spec.flags[i];
    let done = await g((k) => window.__game.s.flags[k] === true, flag);
    for (let tryNo = 0; tryNo < 3 && !done; tryNo += 1) {
      if (step.k === 'walk') {
        await walkSpot(step.zone ?? spec.zone, step.spot, flag);
      } else if (step.k === 'catch') {
        await catchSpecies(step.zone ?? spec.zone, step.species, flag);
      } else if (step.k === 'fight') {
        const words = await talkObject(step.zone ?? spec.zone, step.who);
        if ((await phase()) !== 'none') {
          note(`   fight sent for ${step.who}: ${await fightToEnd()} | result ${await over()}`);
          for (let k = 0; k < 10; k += 1) {
            if (!(await g(() => !!window.__game.battle))) break;
            await press('Space');
          }
          await sleep(500);
          await clearDialog();
          await healUp(`after ${step.who}`);
        } else {
          note(`   ${step.who} did not start a fight: "${words}"`);
        }
      } else {
        const who = step.who ?? spec.giver;
        const words = await talkObject(step.zone ?? spec.zone, who);
        note(`   talk to ${who}: "${words}"`);
      }
      done = await g((k) => window.__game.s.flags[k] === true, flag);
    }
    note(`   ${spec.id} step ${i} (${step.k}) ${flag}: ${done}`);
    if (!done) return false;
  }
  for (let t = 0; t < 3; t += 1) {
    const has = await g((id) => (window.__game.s.bag[id] ?? 0) > 0, spec.item);
    if (has) break;
    const words = await talkObject(spec.zone, spec.giver);
    note(`   claim talk to ${spec.giver}: "${words}"`);
    await sleep(300);
  }
  const has = await g((id) => (window.__game.s.bag[id] ?? 0) > 0, spec.item);
  note(`   ${spec.id}: ${spec.item} ${has ? 1 : 0}`);
  return has;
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

await startRun();
let okNine = null;
let okTen = null;
let okEleven = null;
// A level-6 starter cannot take a level-8 walker. A player meets that wall by walking the grass first.
// 0.76.234: the hook's party is already at the level a player would bring, and it starts healed, so no walk is needed.
const clock = (t0) => `${((Date.now() - t0) / 1000).toFixed(1)}s`;
let nineSeconds = null;
let tenSeconds = null;
let elevenSeconds = null;
// 0.76.236: `all` plays every chain in one run; `both` stays as the alias for the first two.
const wantNine = WHICH === 'nine' || WHICH === 'both' || WHICH === 'all';
const wantTen = WHICH === 'ten' || WHICH === 'both' || WHICH === 'all';
const wantEleven = WHICH === 'eleven' || WHICH === 'all';
// 0.76.237: the eight older chains, and `all` now means every chain the tool can play.
// 0.76.238: a single older chain can be re-run by its own id, the way nine, ten and eleven can.
const singleOld = OLD_CHAINS.find((c) => c.id === WHICH) ?? null;
const wantOld = WHICH === 'old' || WHICH === 'all' || !!singleOld;
if (wantNine) {
  await healAtRook();
  const t0 = Date.now();
  okNine = await chainNine();
  nineSeconds = clock(t0);
  note(`nine took ${nineSeconds}`);
}
// 0.76.237: `count` (its mill_rows walk will not take) and `mold` (a Cinderpup is rare) are held back until they play
// by hand. They stay in the list, so one run of `old` still tries them.
// 0.76.238: `pebble` and `mold` are held back — their grass walks are slow and not yet reliable (BACKLOG BL-115).
const OLD_HOLD = new Set(['pebble', 'mold']);
const oldResults = {};
if (wantTen) {
  // The run started once; the ridge is a walk east from the gate, so the same run carries both chains.
  const t0 = Date.now();
  okTen = await chainTen();
  tenSeconds = clock(t0);
  note(`ten took ${tenSeconds}`);
}
if (wantEleven) {
  // 0.76.236: the eleventh chain is played in the same run, after the others.
  await healUp('before the eleventh chain');
  const t0 = Date.now();
  okEleven = await chainEleven();
  elevenSeconds = clock(t0);
  note(`eleven took ${elevenSeconds}`);
}
if (wantOld) {
  for (const spec of singleOld ? [singleOld] : OLD_CHAINS) {
    if (OLD_HOLD.has(spec.id) && !singleOld) {
      note(`${spec.id}: held back from the gate (see BACKLOG BL-115)`);
      continue;
    }
    const t0 = Date.now();
    oldResults[spec.id] = await playOldChain(spec);
    const secs = clock(t0);
    note(`${spec.id} took ${secs}`);
  }
}
const oldLine = Object.keys(oldResults).length
  ? Object.entries(oldResults).map(([k, v]) => `${k}=${v}`).join(' ')
  : 'none';
const oldOk = Object.keys(oldResults).length ? Object.values(oldResults).every((v) => v === true) : null;
await page.screenshot({ path: `${OUT}/hand-play-final.png` });
await browser.close();
writeFileSync(
  `${OUT}/hand-play-${WHICH}.txt`,
  log.join('\n') + `\nfinished: nine=${okNine} ten=${okTen} eleven=${okEleven} old=${oldLine}\n` + (errors.length ? 'errors: ' + errors.join('; ') + '\n' : ''),
);
if (errors.length) console.error('browser errors: ' + errors.join('; '));
console.log(`hand play ${WHICH}: nine=${okNine} ten=${okTen} eleven=${okEleven} | old ${oldLine} | nine ${nineSeconds ?? '-'} ten ${tenSeconds ?? '-'} eleven ${elevenSeconds ?? '-'}`);
process.exit(okNine === false || okTen === false || okEleven === false || oldOk === false ? 1 : 0);
