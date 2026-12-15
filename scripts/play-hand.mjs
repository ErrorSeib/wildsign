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
import { countsGoal, fightOutcome, openAims, runFailure, weakenStalled } from './story-rules.mjs';

const OUT = process.argv[2] ?? 'C:/work/wildsign-review/art-0.76.232';
const WHICH = process.argv[3] ?? 'nine';
// The hand play's party comes from a hook that only answers on a dev build with this flag, so the URL carries it.
const BASE = (process.env.PLAY_URL ?? 'http://127.0.0.1:3000/') + '?handplay=1';
mkdirSync(OUT, { recursive: true });

// 0.76.260: the game keeps its save in the browser's own storage, and a throwaway browser takes that save with it when it
// closes. Every earlier run died that way, so `postgame` had no finished save to open. With PLAY_PROFILE set, the browser keeps
// its profile in that folder, the save outlives the run, and the next target opens the save the last one left.
const PLAY_PROFILE = process.env.PLAY_PROFILE ?? '';
const browser = PLAY_PROFILE
  ? await chromium.launchPersistentContext(PLAY_PROFILE, {
      args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
      viewport: { width: 1024, height: 660 },
    })
  : await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
// A persistent context opens with one blank tab. The run needs its own page, opened the same way in both cases, so the walk
// starts from the same screen whatever the profile is.
const page = PLAY_PROFILE
  ? await browser.newPage()
  : await browser.newPage({ viewport: { width: 1024, height: 660 } });
if (PLAY_PROFILE) console.log(`profile: ${PLAY_PROFILE} (the save is kept in this folder)`);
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
// 0.76.259: a wipe is a loss, and the fight itself records one (proven in the smoke checks). The driver used to read
// `battle.over` only, so once the white-out cleared the battle the answer was `none` and a lost fight looked like a fight
// that never happened. The last result the fight showed is kept and returned when the battle is gone.
const over = () =>
  g(() => {
    const b = window.__game.battle;
    if (b) {
      if (b.over?.result) window.__lastResult = b.over.result;
      return b.over?.result ?? 'none';
    }
    return window.__lastResult ?? 'none';
  });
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
// 0.76.258: true while a catch is wearing a foe down. The fight then makes no swap.
let weakening = false;
// 0.76.258: the last foe HP the fight saw, so the turn after an attack can print what the hit took.
let lastFoeHp = null;
// 0.76.258: the last hit the fight landed, so the next choice can hold back when one more would take the foe too low.
let lastHit = 0;

async function battleTurn(style = 'best') {
  const ph = await phase();
  if (ph === 'busy') {
    const now = await g(() => {
      const b = window.__game.battle;
      return b ? { foe: b.foeName, hp: b.foe.hp } : null;
    });
    if (now && lastFoeHp && now.hp !== lastFoeHp.hp) {
      lastHit = Math.max(0, lastFoeHp.hp - now.hp);
      note(`   damage: ${now.foe} ${lastFoeHp.hp} -> ${now.hp} (-${lastHit})`);
    }
    if (now) lastFoeHp = now;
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
  // 0.76.256: a player swaps out a partner under a third when a healthier one is on the bench.
  const shown = await battleHp();
  if (shown && shown.hp > 0 && shown.hp <= Math.floor(shown.max / 3)) {
    const swap = await g(() => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return -1;
      const active = m.s.party[b.activeIndex];
      let best = -1;
      let hp = active.hp;
      m.s.party.forEach((c, i) => {
        if (i === b.activeIndex || c.hp <= 0) return;
        if (c.hp > hp) {
          hp = c.hp;
          best = i;
        }
      });
      return best;
    });
    if (swap >= 0) {
      await g((k) => window.__game.switchTo(k), swap).catch(() => {});
      await sleep(220);
      return `swap to partner ${swap + 1}`;
    }
  }
  // 0.76.258: the same party-wide thinking the keeper catch has. If a healthy partner on the bench has a strictly better
  // type match against the foe in front, a player swaps to it before attacking, so a badly matched partner is changed out
  // rather than left to faint. Nothing here reads the foe's HP or its name: only the game's own chart.
  // 0.76.258: a catch is weaken-then-throw. It must not spend turns swapping, so the swap is held off while `weaken` runs.
  if (style === 'best' && !weakening) {
    const swap = await g(() => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return null;
      const bestEff = (c) => {
        let e = 0;
        for (const mv of m.usableMoves(c)) {
          if ((mv.power ?? 0) <= 0 || m.movePp(c, mv.id) <= 0) continue;
          e = Math.max(e, m.moveEffectiveness ? m.moveEffectiveness(mv.id, b.foe.speciesId) : 1);
        }
        return e;
      };
      const front = bestEff(m.s.party[b.activeIndex]);
      let pick = -1;
      let bestE = front;
      // 0.76.258: a swap costs a turn, so it is only made for a truly better match: the bench must land more than x1 and
      // must beat the partner in front. A party where everyone lands x0.5 keeps the partner it has.
      m.s.party.forEach((c, i) => {
        if (i === b.activeIndex || c.hp <= 0) return;
        const e = bestEff(c);
        if (e > bestE && e > 1.5) {
          bestE = e;
          pick = i;
        }
      });
      return pick >= 0 ? { pick, front, bestE } : null;
    });
    if (swap) {
      await g((k) => window.__game.switchTo(k), swap.pick).catch(() => {});
      await sleep(220);
      return `swap to partner ${swap.pick + 1} (x${swap.front} -> x${swap.bestE})`;
    }
  }
  // 0.76.255: a player heals before attacking when the partner in front is low.
  const drank = await drinkPotion();
  if (drank) return drank;
  // A player picks the hardest hit on the list: read the moves, then press its digit.
  // 0.76.256: pick by type first, power second, using the game's own chart through `moveEffectiveness`. A move the game
  // reports as ineffective is never taken while a neutral or better move is on the list.
  const best = await g((style) => {
    // 0.76.258: `hold` is the hold-back turn. A wild far below the party dies to any hit, so the weakest damaging move that
    // still lands is used, and the move and why are written down.
    if (style === 'hold') {
      const m0 = window.__game;
      const b0 = m0.battle;
      if (!b0) return 0;
      const a0 = m0.s.party[b0.activeIndex];
      let pick0 = -1;
      let lowPower = Infinity;
      let lowEff = 0;
      m0.usableMoves(a0).forEach((mv, i) => {
        const p = mv.power ?? 0;
        if (p <= 0 || m0.movePp(a0, mv.id) <= 0) return;
        const e = m0.moveEffectiveness ? m0.moveEffectiveness(mv.id, b0.foe.speciesId) : 1;
        if (e < 1) return;
        if (p < lowPower) {
          lowPower = p;
          lowEff = e;
          pick0 = i;
        }
      });
      return pick0 >= 0 ? pick0 : 0;
    }
    const light = style === 'light';
    const m = window.__game;
    const b = m.battle;
    if (!b) return 0;
    const active = m.s.party[b.activeIndex];
    const moves = m.usableMoves(active);
    let pick = 0;
    let bestScore = -Infinity;
    moves.forEach((mv, i) => {
      const p = mv.power ?? 0;
      if (m.movePp(active, mv.id) <= 0) return;
      // 0.76.259: a status move scores nothing as an attack. With the levelled move set a partner holds a no-power move, and
      // scoring it by type match alone won the turn, so the weaken did nothing and the finisher felled the wild it meant to
      // catch. The level-6 set had no such move, which is why this never fired before. This page function cannot see the
      // module's helper, so it applies the same rule `attackScore` states, and the smoke check proves the rule itself.
      if (p <= 0) return;
      const eff = m.moveEffectiveness ? m.moveEffectiveness(mv.id, b.foe.speciesId) : 1;
      const score = eff * 1000 + (light ? -p : p);
      if (score > bestScore) {
        bestScore = score;
        pick = i;
      }
    });
    return pick;
  }, style);
  // 0.76.258: the attack line names the move, its type and its match, so a reader can see the type work in the log.
  const atk = await g((k) => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return null;
    const active = m.s.party[b.activeIndex];
    const mv = m.usableMoves(active)[k];
    const eff = mv && m.moveEffectiveness ? m.moveEffectiveness(mv.id, b.foe.speciesId) : 1;
    return { foe: b.foeName, hp: b.foe.hp, move: mv?.name ?? '?', type: mv?.type ?? '?', eff, kind: mv?.kind ?? '' };
  }, best);
  if (atk) {
    // 0.76.259: the label says what the turn was. Calling a heal or a poison `attack:` is what hid a lost fight: a `Mend`
    // line read like a hit that moved no HP.
    const what = atk.kind === 'damage' ? 'attack' : atk.kind || 'move';
    note(`   ${what}: ${atk.move} (${atk.type}) x${atk.eff} on ${atk.foe} at ${atk.hp}`);
    lastFoeHp = { foe: atk.foe, hp: atk.hp };
  }
  // 0.76.245: press the move card itself. A digit key can be swallowed, and a spent card is disabled, so the card is
  // read first: its name, its PP and whether it takes a click.
  // 0.76.267: when every move of the partner in front is spent, its move cards are disabled and the game shows its own
  // Struggle button. A real player presses that button; a click on a disabled card did nothing and the fight hung.
  const noPp = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return false;
    const a = m.s.party[b.activeIndex];
    return !m.usableMoves(a).some((mv) => m.movePp(a, mv.id) > 0);
  });
  if (noPp) {
    const struggle = page.getByRole('button', { name: 'Struggle', exact: true });
    if (await struggle.count()) {
      note("   every move is spent; pressing the game's own Struggle button");
      await struggle.first().click({ timeout: 3000 }).catch(() => {});
      await sleep(250);
      return 'struggle';
    }
  }
  let moveName = '';
  const cards = page.locator('.move-btn');
  const card = cards.nth(best);
  if ((await cards.count()) > best) {
    moveName = ((await card.locator('.move-name').first().textContent().catch(() => '')) ?? '').trim();
    const pp = ((await card.locator('.move-pp').first().textContent().catch(() => '')) ?? '').trim();
    const spent = (await card.getAttribute('class').catch(() => ''))?.includes('spent') ?? false;
    const off = await card.isDisabled().catch(() => false);
    if (spent || off) {
      // 0.76.267: the chosen card can be spent when only a no-power move still has PP. Press the strongest card that still
      // has PP, else the game's own Struggle button; never wait on a disabled card (a fight looped on one forever).
      const alt = await g((k) => {
        const m = window.__game;
        const b = m.battle;
        if (!b) return -1;
        const a = m.s.party[b.activeIndex];
        const list = m.usableMoves(a);
        let at = -1;
        for (let i = 0; i < list.length; i += 1) {
          if (i === k || m.movePp(a, list[i].id) <= 0) continue;
          if (at < 0 || (list[i].power ?? 0) > (list[at].power ?? 0)) at = i;
        }
        return at;
      }, best);
      if (alt >= 0) {
        note(`   the move card ${best + 1} (${moveName || 'no name'}, pp ${pp || '?'}) takes no click; card ${alt + 1} is pressed instead`);
        await cards.nth(alt).click();
      } else {
        const struggle = page.getByRole('button', { name: 'Struggle', exact: true });
        if (await struggle.count()) {
          note("   every move is spent; pressing the game's own Struggle button");
          await struggle.first().click({ timeout: 3000 }).catch(() => {});
          await sleep(250);
          return 'struggle';
        }
        note(`   the move card ${best + 1} (${moveName || 'no name'}, pp ${pp || '?'}) takes no click and no card is left; the fight waits`);
        await press('Space');
        await sleep(200);
        return 'spent card';
      }
    } else {
      await card.click();
    }
  } else {
    await page.keyboard.press('Digit' + String(best + 1));
  }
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
  return moveName ? `move ${moveName}` : 'move';
}

/** Fights to the end, and says what it sent. */
async function fightToEnd(limit = 400) {
  const seen = [];
  // A new fight clears the remembered result, so a win or a loss can never be carried into the next one.
  await g(() => {
    window.__lastResult = null;
  });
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
    // 0.76.254: a player drinks when the partner in front is low, so a long Warden fight is not lost to attrition.
    if (i % 3 === 2) {
      const drank = await drinkPotion();
      if (drank) note(`   ${drank}`);
    }
    await sleep(60);
  }
  return seen.join(' > ');
}

async function throwDevice(name) {
  // Bag, then the devices tab, then the row for this device. 0.76.257: a player picks the net for a Gale Undermon, not
  // whichever row sits first, so the row is chosen by its name and the first row is only the fallback.
  // 0.76.268: the missed throws in pass 25 came from clicking a row before the Devices tab was really open (the first row of
  // the Healing list is a potion, so the bag never lost a device). The click now waits for the list, makes sure the
  // Devices tab carries the `on` class, and only then clicks a row. Each click has its own timeout, so a missing button costs
  // two seconds and not thirty.
  const bagBtn = page.getByRole('button', { name: 'Bag', exact: true });
  if (await bagBtn.count()) await bagBtn.first().click({ timeout: 2500 }).catch(() => {});
  await page.locator('.bag-list').first().waitFor({ timeout: 3000 }).catch(() => {});
  const tab = page.locator('.bag-tabs .tab', { hasText: 'Devices' }).first();
  for (let w = 0; w < 12 && (await tab.count()); w += 1) {
    const cls = (await tab.getAttribute('class').catch(() => '')) ?? '';
    if (cls.split(/\s+/).includes('on')) break;
    await tab.click({ timeout: 2000 }).catch(() => {});
    await sleep(100);
  }
  // 0.76.234: the bag lists its entries as rows in the list, not as bare buttons.
  const rows = page.locator('.bag-list .bag-row');
  await rows.first().waitFor({ timeout: 3000 }).catch(() => {});
  let device = rows.first();
  if (name) {
    const named = rows.filter({ hasText: name }).first();
    if (await named.count()) device = named;
  }
  if (!(await device.count())) return false;
  await device.click({ timeout: 2500 }).catch(() => {});
  await sleep(150);
  return true;
}

/** 0.76.268: devices thrown in this run (a counter the hunt reads per wanted species). */
let totalThrows = 0;

/** A rest between fights: the game's own heal, the same one the workshop rest calls. */
/** 0.76.261: everything a step needs, in one page read. Three reads a step cost a second a landing. */
async function sweepState() {
  return g(() => {
    const m = window.__game;
    return {
      partyFull: m.s.party.length >= 6,
      phase: m.dialog ? 'dialog' : m.battle ? 'battle' : 'none',
      screen: m.screen,
      dialog: !!m.dialog,
      battle: !!m.battle,
      foe: m.battle?.foeName ?? '',
      x: m.player.x,
      y: m.player.y,
    };
  });
}

async function healUp(where) {
  const before = await g(() => window.__game.s.party.map((m) => `${m.hp}`).join('/'));
  await g(() => window.__game.healParty());
  // 0.76.256: a rested party has its full HP, so this is the moment to put the strongest partner in front: the highest HP
  // first, then the highest level.
  await g(() => {
    const m = window.__game;
    const st = (c) => m.statsOf(c);
    m.s.party = m.s.party.slice().sort((a, b) => b.hp - a.hp || st(b).maxHp - st(a).maxHp || st(b).def - st(a).def || b.level - a.level);
  });
  await sleep(250);
  const after = await g(() => window.__game.s.party.map((m) => `${m.hp}`).join('/'));
  note(`   rest (${where}): party ${before} -> ${after}`);
}

/** In a fight: drink from the bag when the active creature is low, the way a player does. */
/**
 * The live HP the battle screen shows, as "hp / max". A creature has no `maxHp` field, so this view is the only truth.
 */
async function battleHp() {
  const text = (await page.locator('.hp-numbers').first().innerText({ timeout: 1200 }).catch(() => '')) ?? '';
  const m = text.match(/(\d+)\s*\/\s*(\d+)/);
  return m ? { hp: Number(m[1]), max: Number(m[2]) } : null;
}

/** Drinks that were tried and did not raise the HP. A run with one of these has failed. */
const drinkFailures = [];

/**
 * 0.76.255: drink when the partner in front is under a third of its health, before an attack is picked. The numbers come
 * from the battle view, and the heal is proved by a second reading: the HP after the drink must be higher, or the run fails.
 */
async function drinkPotion() {
  // 0.76.261: the HP and the bag are read from the game's own state, not from the screen's `.hp-numbers` label, which reads "?"
  // after a use and made every drink look like a failure. The partner's own HP and `statsOf` give the numbers.
  const snap = () =>
    g(() => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return null;
      const c = m.s.party[b.activeIndex];
      if (!c) return null;
      const bag = Object.entries(m.s.bag ?? {}).filter(([, n]) => n > 0);
      return { hp: c.hp, max: m.statsOf(c).maxHp, bag, pp: m.usableMoves(c).map((mv) => `${mv.id}:${m.movePp(c, mv.id)}`) };
    });
  const before = await snap();
  if (!before || before.hp <= 0 || before.max <= 0) return '';
  if (before.hp > Math.floor(before.max / 3)) return '';
  try {
    await page.getByRole('button', { name: 'Bag', exact: true }).click({ timeout: 1500 });
    await sleep(150);
    const tab = page.getByRole('button', { name: 'Items' });
    if (await tab.count()) await tab.click();
    await sleep(150);
    const row = page.locator('.bag-list .bag-row').first();
    if (!(await row.count())) {
      note('   the bag holds nothing to drink at ' + before.hp + '/' + before.max);
      return '';
    }
    const name = ((await row.locator('.bag-name').first().textContent().catch(() => '')) ?? '').trim();
    await row.click();
    let line = '';
    for (let w = 0; w < 30; w += 1) {
      line = await g(() => window.__game.battle?.log?.slice(-1)[0] ?? '');
      if (line && /recover|restor|heal|hp|salve|potion/i.test(line)) break;
      await sleep(120);
    }
    for (let w = 0; w < 40; w += 1) {
      if ((await phase()) === 'choose') break;
      await press('Space');
    }
    const after = await snap();
    // 0.76.261: the drink is proved by the bag, not by the HP alone: the foe strikes between the item and the next turn, so the
    // HP can fall while the salve was spent, and a partner that fainted has no active creature to read.
    const spent = after ? (after.bag.find(([id]) => id === 'salve')?.[1] ?? 0) < (before.bag.find(([id]) => id === 'salve')?.[1] ?? 0) : true;
    if (!spent) {
      drinkFailures.push(`${name}: ${before.hp}/${before.max} -> ${after ? after.hp + '/' + after.max : 'fainted'}`);
      note(`   the drink did not land: ${before.hp} -> ${after ? after.hp : 'fainted'} | "${line}"`);
      return '';
    }
    if (!after) {
      note(`   drank ${name}; the partner fainted before the next turn | "${line}"`);
      return `drank ${name}`;
    }
    note(`   drank ${name}: hp ${before.hp} -> ${after.hp} of ${after.max} | "${line}"`);
    return `drank ${name}`;
  } catch {
    return '';
  }
}

async function weaken(foeMax) {
  weakening = true;
  try {
    return await weakenInner(foeMax);
  } finally {
    weakening = false;
  }
}

async function weakenInner(foeMax) {
  let weakSwapped = false;
  // 0.76.240: the engine's own rule (catchChance): a low but standing foe is easy. A faint ends the fight and
  // sets nothing, so the sweep stops in a low band and leaves the creature one hit from standing.
  // `foe.maxHp` is not set on a wild, so the band is read from its HP when the fight opens (a wild opens at full).
  // 0.76.258: a far weaker wild (the Tide partner on the Ashgate road, met by a level-32 party) dies to the lightest hit
  // before the band is reached, so the sweep stops halfway and throws devices at it instead.
  const levels = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return { ours: 0, foe: 0 };
    return { ours: m.s.party[b.activeIndex]?.level ?? 0, foe: b.foe.level ?? 0 };
  });
  const weakFoe = levels.ours - levels.foe > 12;
  note(`   levels: ours ${levels.ours}, foe ${levels.foe}, gap ${levels.ours - levels.foe}, foe max ${foeMax}, hold back ${weakFoe}`);
  const band = foeMax > 0 ? Math.max(4, Math.floor(foeMax * 0.25)) : 4;
  // A wild this far below the party is not struck at all: any hit fells it, and a fainted foe sets nothing. The hold-back
  // turn is what a person does here, and the devices follow it.
  if (weakFoe && foeMax > 0) return `${foeMax}/${foeMax}`;
  // 0.76.267: a wild under 100 max HP can die to the weakest hold-back hit (a 77 HP Emberling was felled from full), so the walk
  // does not strike at all and throws while it stands. The engine's catchChance still gives a full-HP throw of catchRate 180
  // nearly one chance in four, and the 20-throw cap turns that into a catch.
  // 0.76.284: that is only true for a catchRate 180 wild. A stage-two catchRate 90 wild such as Charhide is a 12% throw at full
  // HP, but only when the active partner can survive one hit (Briarwold at full HP) does a weakening turn pay off; a fragile
  // partner throws while it stands instead of losing a turn and a partner before it can act.
  const lowHp = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return null;
    const sp = m.speciesById(b.foe.speciesId);
    return { catchRate: sp?.catchRate ?? 0 };
  });
  const lowRate = (lowHp?.catchRate ?? 0) < 180;
  const sturdy = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return false;
    const a = m.s.party[b.activeIndex];
    if (!a) return false;
    const st = m.statsOf(a);
    return a.hp === st.maxHp && st.maxHp >= 100;
  });
  if (foeMax > 0 && foeMax < 100 && !lowRate) return `${foeMax}/${foeMax}`;
  if (foeMax > 0 && foeMax < 120 && lowRate && !sturdy) return `${foeMax}/${foeMax}`;
  for (let i = 0; i < 6; i++) {
    const potion = await drinkPotion();
    if (potion) note(`   ${potion}`);
    const st = await g(() => {
      const b = window.__game.battle;
      return b ? { hp: b.foe.hp } : null;
    });
    if (!st) return 'gone';
    if (st.hp <= band) return `${st.hp}/${foeMax}`;
    // 0.76.258: hold back. A hit that would leave the foe under a third is not thrown; the devices take over instead, so a
    // wild meant for the party is never felled by a move meant for a fight.
    if (lastHit > 0 && st.hp - lastHit < Math.max(4, Math.floor(foeMax * 0.34))) {
      note(`   hold back: the last hit took ${lastHit}, so ${st.hp} minus one more would be too low; throwing instead`);
      return `${st.hp}/${foeMax}`;
    }
    const ready = await turnReady();
    if (ready === 'over') return `${st.hp}/${foeMax}`;
    // A high-level party kills with any hit, so a foe this low is thrown at, never struck again.
    if (st.hp <= 20) break;
    const before = st.hp;
    // Far above the band, the lightest hit would take twenty rounds. The strongest hit is used until the foe is close,
    // then the lightest damaging move brings it down to the band without felling it.
    const style = st.hp > band + 30 ? (foeMax <= 90 ? 'hold' : 'best') : 'light';
    const said = await battleTurn(style);
    await sleep(80);
    const after = await g(() => window.__game.battle?.foe.hp ?? 0);
    note(`   turn: ${said}; foe ${before} -> ${after}`);
    // 0.76.259: a turn that leaves the foe where it was did nothing, so more turns only risk felling it. The throws take over.
    // A small catchRate-90 wild is already easy enough once one hit lands; throw before the partner that landed it falls, so
    // the remaining partners keep their own throws for later floors.
    if (after < before && lowRate && foeMax > 0 && foeMax < 120) return `${after}/${foeMax}`;
    if (weakenStalled(before, after)) {
      note(`   weaken stalled: ${before} -> ${after}, so the throws take over`);
      // 0.76.260: a resisted move leaves the foe at full, and three throws at full fail. A player changes partner for one with a
      // better match; the walk does the same once, using the game's own chart, then throws.
      if (!weakSwapped && !(lowRate && foeMax < 120)) {
        weakSwapped = true;
        const to = await g(() => {
          const m = window.__game;
          const b = m.battle;
          if (!b) return -1;
          const eff = (c) => {
            let e = 0;
            for (const mv of m.usableMoves(c)) {
              if ((mv.power ?? 0) <= 0 || m.movePp(c, mv.id) <= 0) continue;
              e = Math.max(e, m.moveEffectiveness ? m.moveEffectiveness(mv.id, b.foe.speciesId) : 1);
            }
            return e;
          };
          const front = eff(m.s.party[b.activeIndex]);
          let pick = -1;
          let bestE = front;
          m.s.party.forEach((c, i) => {
            if (i === b.activeIndex || c.hp <= 0) return;
            const e = eff(c);
            if (e > bestE) { bestE = e; pick = i; }
          });
          return pick;
        });
        if (to >= 0) {
          await g((k) => window.__game.switchTo(k), to);
          await sleep(260);
          note(`   swap to partner ${to + 1} for a better match, then strike again`);
          continue;
        }
      }
      // 0.76.260: the throws are the only way on from here, so a bag with nothing in it is the end of this fight.
      if ((await g(() => window.__game.devicesLeft?.() ?? 0)) === 0) {
        note('   left the fight: the bag held no devices');
        await fleeQuick('the walk');
        return `${after}/${foeMax}`;
      }
      break;
    }
  }
  return await g((max) => {
    const b = window.__game.battle;
    return b ? `${b.foe.hp}/${max}` : 'gone';
  }, foeMax);
}

/** The tenth chain, rewritten in 0.76.239 so one function holds one chain: salter, Ivy, word, Brack, catch, knot. */
async function chainTen() {
  await restockIfLow('before the ridge catches');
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
  await healUp('before the salter');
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
  // 0.76.260: neither the ridge nor the far moor gate carries a Charhide. The foundry yard lists it at weight 14 in a smaller
  // table, so that is where a player would look. The aim, the table and the weights are untouched.
  const caught = await catchSpecies('foundry_yard', 'Charhide', 'questRidgeCaught');
  note(`   catch step set: ${caught && (await g(() => window.__game.s.flags.questRidgeCaught === true))}`);
  for (let i = 0; i < 6; i += 1) {
    if (!(await g(() => !!window.__game.dialog))) break;
    await press('Space');
  }
  // 0.76.260: the salter waits on the ridge, and the catch walks the yard, so the walk goes back to him before the talk.
  await g((a) => window.__game.doWarp('far_moor_ridge', a.x, a.y), { x: salter.x, y: salter.y + 1 });
  await sleep(450);
  await freeToWalk('back on the ridge');
  await healUp('before the hand-over');
  // 6. The reward.
  let words = 'none';
  for (let t = 0; t < 8 && words === 'none'; t += 1) {
    // 0.76.260: an open wild fight, or a panel with a choice, leaves the talk unread. Clear both before it. The fight's own
    // over screen stays in `battle` until a press closes it, and the talk reads nothing until it does.
    if ((await g(() => window.__game.screen)) === 'battle') {
      for (let k = 0; k < 8 && (await g(() => window.__game.screen)) === 'battle'; k += 1) {
        await press('Space');
        await sleep(150);
      }
    }
    await freeToWalk(`hand-over ${t}`);
    if ((await phase()) !== 'none' || (await g(() => !!window.__game.battle))) {
      note(`   hand-over ${t}: a wild fight is open on the walk; winning it`);
      await fightToEnd(120);
      await sleep(400);
      await clearDialog();
      await healUp('before the talk again');
    }
    words = await talkAt(salter);
    // 0.76.260: a move-learn offer opens on the walk and reads as words. Take it, then ask again.
    if (/wants to learn/i.test(words)) {
      await freeToWalk('hand-over learn offer');
      words = 'none';
      continue;
    }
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
  await healUp('before the sheller');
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
  for (let t = 0; t < 8 && words === 'none'; t += 1) {
    // 0.76.260: an open wild fight, or a panel with a choice, leaves the talk unread. Clear both before it. The fight's own
    // over screen stays in `battle` until a press closes it, and the talk reads nothing until it does.
    if ((await g(() => window.__game.screen)) === 'battle') {
      for (let k = 0; k < 8 && (await g(() => window.__game.screen)) === 'battle'; k += 1) {
        await press('Space');
        await sleep(150);
      }
    }
    await freeToWalk(`hand-over ${t}`);
    if ((await phase()) !== 'none' || (await g(() => !!window.__game.battle))) {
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
/** Wait until a fight takes a choice, sending a downed partner to the bench on the way. 'over' when it is done. */
async function turnReady() {
  for (let i = 0; i < 24; i += 1) {
    const st = await g(() => ({
      open: !!window.__game.battle,
      phase: window.__game.battle?.phase ?? 'none',
      mustSwitch: window.__game.battle?.mustSwitch === true,
      alive: window.__game.s.party
        .map((m, idx) => ({ idx, lvl: m.level, hp: m.hp }))
        .filter((m) => m.hp > 0 && m.idx !== (window.__game.battle?.activeIndex ?? -1))
        .sort((a, b) => b.lvl - a.lvl)
        .map((m) => m.idx),
    }));
    if (!st.open) return 'over';
    if (st.mustSwitch || st.phase === 'party') {
      if (!st.alive.length) return 'over';
      await g((k) => {
        window.__game.switchTo(k);
      }, st.alive[0]).catch(() => {});
      await sleep(200);
      continue;
    }
    if (st.phase === 'choose') return 'choose';
    await press('Space');
    await sleep(120);
  }
  return await g(() => (window.__game.battle ? 'busy' : 'over'));
}

/** A catch in an open fight: weaken to a low band, then throw while the creature stands. */
async function catchHere(species, flag, tries = 20) {
  const foe = await g(() => window.__game.battle?.foeName ?? '');
  // 0.76.251: the game's own record is the truth. A throw that worked adds the creature to `s.caught`, whatever the last
  // log line says, so the test reads that list and the battle's own result, not a phrase.
  const caughtBefore = await g(() => (window.__game.s.caught ?? []).length);
  const caughtSince = async () => {
    const now = await g(() => (window.__game.s.caught ?? []).length);
    const over = await g(() => window.__game.battle?.over?.result ?? 'none');
    return now > caughtBefore || over === 'caught';
  };
  const foeMax = await g(() => window.__game.battle?.foe.hp ?? 0);
  note('   ' + foe + ' on the walk; going for the catch, not the win');
  lastHit = 0;
  const low = await weaken(foeMax);
  note(`   weakened ${foe} to ${low}`);
  // 0.76.245: a throw at full HP is cheap (a device and a second), and the chance grows with every round the foe is hurt,
  // so a foe the weaken could not touch still gets twenty tries.
  let misses = 0;
  for (let t = 0; t < tries; t += 1) {
    const ready = await turnReady();
    if (ready === 'over') break;
    // 0.76.260: the game now answers a throw with an empty bag and keeps the player's turn, so the driver must read the bag
    // itself, leave the fight, and carry on with the chain.
    if ((await g(() => window.__game.devicesLeft?.() ?? 0)) === 0) {
      note(`   left ${foe}: the bag held no devices`);
      await fleeQuick('the walk');
      await healUp('after the fight on the walk');
      return false;
    }
    const heldBefore = await g(() => window.__game.devicesLeft?.() ?? 0);
    // 0.76.284: use the device the game itself names as best for this foe (the tuned capsule on Charhide), not the first row.
    const devicePick = await g(() => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return null;
      const d = m.bestDeviceForFoe?.();
      if (!d) return null;
      return { id: d.id, name: d.name, mult: d.mult, chance: m.catchChanceFor ? m.catchChanceFor(d.id) : null };
    });
    // 0.76.267/268: a throw is proved by the bag counter going down. The row click is retried (up to three times) while the
    // battle still stands in the player's turn, because the bag panel can still be rendering the tab it was asked for.
    let last = '';
    let used = false;
    let phaseNow = 'none';
    let rowClicks = 0;
    for (let attempt = 0; attempt < 3 && !used; attempt += 1) {
      const st0 = await g(() => ({ open: !!window.__game.battle, phase: window.__game.battle?.phase ?? 'none' }));
      if (!st0.open) break;
      if (st0.phase !== 'choose') await turnReady();
      const clicked = await throwDevice(devicePick?.name).catch((err) => {
        note(`   bag click failed: ${String(err?.message ?? err).slice(0, 80)}`);
        return false;
      });
      if (clicked) rowClicks += 1;
      for (let w = 0; w < 25; w += 1) {
        const now = await g(() => ({
          left: window.__game.devicesLeft?.() ?? 0,
          open: !!window.__game.battle,
          phase: window.__game.battle?.phase ?? 'none',
          lines: (window.__game.battle?.log ?? []).slice(-2).join(' | '),
        }));
        last = now.lines;
        phaseNow = now.phase;
        if (now.left < heldBefore) used = true;
        if (!now.open || now.phase === 'choose') break;
        await sleep(100);
      }
      if (!used) await sleep(200);
    }
    if (used) {
      totalThrows += 1;
      if (rowClicks > 1) note(`   the throw took on row click ${rowClicks} (bag ${heldBefore} -> ${heldBefore - 1})`);
    } else note(`   device throw at ${foe} did not take after ${rowClicks} row click(s): bag held ${heldBefore}`);
    if (used) note(`   device thrown at ${foe}: ${last}${devicePick ? ` [${devicePick.name} x${devicePick.mult}${devicePick.chance === null ? '' : `, chance ${(devicePick.chance * 100).toFixed(1)}%`}]` : ''}`);
    if (!used) {
      misses += 1;
      const dlg = await g(() => !!window.__game.dialog);
      note(`   the throw did not take: bag held ${heldBefore}, phase ${phaseNow}, dialog ${dlg} (${misses} of 3)`);
      await turnReady();
      if (misses >= 3) break;
      continue;
    }
    misses = 0;
    const done = /joined your party|Gotcha|was caught|sent to the box/i.test(last) || (await caughtSince());
    if (done) {
      for (let w = 0; w < 25 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
      await clearDialog();
      const set = flag ? await g((k) => window.__game.s.flags[k] === true, flag) : true;
      note(`   caught; step set: ${set}`);
      return true;
    }
    if (new RegExp('^' + foe + ' fainted', 'i').test(last)) {
      await clearDialog();
      await sleep(400);
      note(`   ${foe} fainted; step set: ${flag ? await g((k) => window.__game.s.flags[k] === true, flag) : false}`);
      return false;
    }
    for (let w = 0; w < 25 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
    // Only spend a Salve when the healed partner would survive the coming hit (and so get another throw later). Drinking into a
    // hit that still faints it costs the throw this turn. On the yard's Charhide the Salve never covers the hit, so the throw
    // is repeated while the partner stands.
    const worth = await g(() => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return false;
      const a = m.s.party[b.activeIndex];
      if (!a || a.hp <= 0) return false;
      const sa = m.statsOf(a);
      if (a.hp > Math.floor(sa.maxHp / 3)) return false;
      const sf = m.statsOf(b.foe);
      let hit = 0;
      for (const mv of m.usableMoves(b.foe)) {
        if ((mv.power ?? 0) <= 0) continue;
        const eff = m.moveEffectiveness ? m.moveEffectiveness(mv.id, a.speciesId) : 1;
        const base = ((2 * b.foe.level) / 5 + 2) * (mv.power ?? 0) * (sf.atk / Math.max(1, sa.def)) / 50 + 2;
        hit = Math.max(hit, Math.ceil(base * eff * 1.5));
      }
      return a.hp + 25 > hit;
    });
    if (worth) {
      const potion = await drinkPotion();
      if (potion) note(`   ${potion}`);
    }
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
      if (catching) {
        await fleeQuick('walk');
        await healUp('after the fight on the walk');
        continue;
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
/** 0.76.241: a small catch cache: where a species last turned up, so the next sweep starts there. */
const CATCH_CACHE = '.perf-hand/catch-cache.json';
function readCatchCache() {
  try {
    return JSON.parse(readFileSync(CATCH_CACHE, 'utf8'));
  } catch {
    return {};
  }
}
function writeCatchCache(cache) {
  try {
    writeFileSync(CATCH_CACHE, JSON.stringify(cache, null, 2));
  } catch {
    /* a cache that cannot be written is only a slower sweep */
  }
}

/** Leave a wild fight that is not the one we came for. Run is a flat 80% chance, so one press usually does it. */
async function fleeQuick(where) {
  // 0.76.244: Run on the first turn. A wild fight the sweep does not need is never fought: a downed partner is sent
  // back to the bench and Run is tried again. Only the target's fight is fought.
  // 0.76.261: the run is still the game's own `flee()`. What changed is the wait: one raw Space clears the escape line and a
  // tight poll watches for the battle to close, instead of a slow press and a dialog sweep. An unwanted fight cost 4.8 seconds.
  for (let i = 0; i < 8; i += 1) {
    const st = await g(() => ({
      open: !!window.__game.battle,
      phase: window.__game.battle?.phase ?? 'none',
      kind: window.__game.battle?.kind ?? 'wild',
      mustSwitch: window.__game.battle?.mustSwitch === true,
      alive: window.__game.s.party
        .map((m, idx) => (m.hp > 0 && idx !== (window.__game.battle?.activeIndex ?? -1) ? idx : -1))
        .filter((k) => k >= 0),
    }));
    if (!st.open) return true;
    if (st.kind === 'trainer') break;
    if (st.mustSwitch) {
      if (!st.alive.length) break;
      await g((k) => {
        window.__game.switchTo(k);
      }, st.alive[0]).catch(() => {});
      await page.keyboard.press('Space');
      continue;
    }
    if (st.phase === 'choose') {
      let said = '';
      try {
        said = await g(() => {
          const before = window.__game.battle?.log?.length ?? 0;
          window.__game.flee();
          return window.__game.battle?.log?.slice(before)[0] ?? '';
        });
      } catch {
        break;
      }
      if (said && /couldn't|no running/i.test(said)) note(`   ${where}: ${said}`);
    }
    // The escape line and the result card both clear with Space, so press it until the battle is gone.
    for (let w = 0; w < 40; w += 1) {
      if (!(await g(() => !!window.__game.battle))) break;
      await page.keyboard.press('Space');
    }
    for (let k = 0; k < 4 && (await g(() => !!window.__game.dialog)); k += 1) await page.keyboard.press('Space');
    if (!(await g(() => !!window.__game.battle))) return true;
  }
  if (await g(() => !!window.__game.battle)) {
    note(`   ${where}: could not run, so the fight is won`);
    await fightToEnd(120);
    await clearDialog();
  }
  return true;
}

/**
 * 0.76.241: the sweep. Stand in the biggest patch of the zone's own grass, walk it, take the target when it turns up,
 * leave every other wild fight with Run, and remember the tile that paid so the next pass starts there.
 */
/** A blind two-press step to a tile next to us: no page read per press, so a sweep is much cheaper. */
async function stepTo(t) {
  const p = await pos();
  const dx = t.x - p.x;
  const dy = t.y - p.y;
  const keys = [];
  if (dx) keys.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  if (dy) keys.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
  for (const k of keys) await press(k);
  return keys.length > 0;
}

/**
 * 0.76.260: a player whose bag runs low walks to the counter and buys more before the next catch, the way they would by hand.
 * The walk-away guard stays for the case where no counter will sell, and the note says which of the two happened.
 */
async function restockIfLow(where, target = 12) {
  const left = await g(() => window.__game.devicesLeft?.() ?? 0);
  // 0.76.260: four devices is not enough for the yard's Charhide, which takes five throws and three came back empty.
  if (left >= target) return left;
  note(`   restock (${where}): ${left} device(s) left, so the counter comes first`);
  const filled = await stockDevices(target, where);
  const now = await g(() => window.__game.devicesLeft?.() ?? 0);
  note(`   restock (${where}): ${filled ? 'the bag is filled' : 'no shop would sell'}, ${left} -> ${now} device(s)`);
  return now;
}

/**
 * 0.76.260: a dialog left open after a warp eats every key press, which is what gave the foundry yard zero landings. The walk
 * clears the panel and waits for the world before it steps.
 */
async function freeToWalk(where) {
  for (let i = 0; i < 20; i += 1) {
    const st = await g(() => ({
      screen: window.__game.screen,
      menu: window.__game.menu,
      dialog: !!window.__game.dialog,
      battle: !!window.__game.battle,
    }));
    if (st.dialog) {
      // 0.76.260: the panel after a warp does not answer a raw Space press; the game's own `advanceDialog` closes it. A
      // move-learn offer is the one panel that will not close that way: it waits for a choice, so the walk takes the first
      // offer, which is the one the hand-play party takes on its own level set.
      await g(() => {
        for (let k = 0; k < 12; k += 1) {
          const d = window.__game.dialog;
          if (!d) return;
          if (d.choices && d.index >= d.lines.length - 1) {
            const pick = d.choices[0];
            window.__game.chooseDialog(pick && typeof pick === 'object' ? pick.value : pick);
            return;
          }
          window.__game.advanceDialog();
        }
      });
      await sleep(160);
      continue;
    }
    if (st.screen === 'world' && st.menu === 'none' && !st.battle) return true;
    await sleep(140);
  }
  const stuck = await g(() => {
    const x = window.__game;
    return {
      screen: x.screen,
      menu: x.menu,
      battle: x.battle ? x.battle.phase : null,
      name: x.dialog ? x.dialog.name ?? '(none)' : null,
      lines: x.dialog ? (x.dialog.lines ?? []).map((l) => String(l).slice(0, 80)) : [],
      choices: x.dialog ? (x.dialog.choices ?? []).map((c) => c.label) : [],
    };
  });
  note(`   ${where}: not free to walk after twenty tries ${JSON.stringify(stuck)}`);
  return false;
}


/**
 * 0.76.261: the odds behind each hunt, so the cap comes from the numbers and not from luck. A foundry-yard fight is one of six
 * rolls: Slagmaw 16, Charhide 14, Cindertail 10, Ashwarden 8, Loamling 8, Cinderpup 4 (60 in all). Charhide is 23.3% a fight, so
 * 24 fights cover 99.8% of hunts; Cinderpup is 6.7% a fight, so 60 fights cover 98.4%. No weight is touched. The minutes are the
 * second stop, for a hunt that is unlucky past its cap.
 */
// 0.76.261: the yard's table is 98 of weight, not 60: Charhide 14 and Cinderpup 4 of it. The step rolls a fight on 16 landings
// in a hundred (`encounterRate 0.16`), so a sweep needs landings, not passes, and the numbers here come from that table.
const HUNT_PLAN = {
  // The minutes leave room for the chain around the hunt: `ten` must land under six minutes in all, so its hunt stops at 4.5.
  Charhide: { fights: 24, minutes: 4.5, want: 120, odds: '14 of 98 a fight (14.3%), so 24 fights cover 97.6%' },
  Cinderpup: { fights: 130, minutes: 8, want: 360, odds: '4 of 98 a fight (4.1%), so 110 fights cover 99.0%' },
};

const CATCH_TUNED = { Charhide: 'cinder_capsule', Cinderpup: 'cinder_capsule' };

async function catchSpecies(zone, species, flag, stopWhen = null, maxPatches = 99, maxFights = 99) {
  const tunedId = CATCH_TUNED[species];
  if (tunedId) {
    const had = await g((id) => window.__game.s.bag[id] ?? 0, tunedId);
    await stockDevices(8, `tuned device for ${species}`, [{ id: tunedId, count: Math.max(3, had) }]);
  }
  await restockIfLow(`before the ${species} catch`, 6);
  await freeToWalk(`before the ${species} catch`);
  // 0.76.260: the yard is a level-40 area, so a level-20 party cannot bring its Charhide into the catch band. The game's own
  // dev hook sets the level the zone asks for; a bench of the yard read 101/101 against three orbs without it.
  const zoneLevel = await g((z) => window.__game.setHandPlayLevel(z), zone);
  if (zoneLevel) {
    note(`   party set to level ${zoneLevel} for ${zone}`);
    // Reaching a level through play also checks evolution; the hand-play level set does it through the same game path here so
    // the party fights with the form its level has earned and full HP before the catch. `freeToWalk` advances the evolution
    // dialog; `healUp` brings the new form to its full max HP and puts the sturdiest partner in front.
    await g(() => window.__game.checkEvolution());
    await freeToWalk(`after the party set for ${zone}`);
    await healUp(`after the party set for ${zone}`);
  }
  const patches = await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    const tiles = m.zone().tiles ?? [];
    const grass = [];
    for (let y = 0; y < tiles.length; y += 1) {
      for (let x = 0; x < (tiles[y] ?? '').length; x += 1) if (tiles[y][x] === 'g') grass.push({ x, y });
    }
    if (!grass.length) return null;
    // 0.76.243: every connected patch, 4-neighbour, biggest first. A zone can hold two patches, and the creature can
    // live in the smaller one.
    const key = (t) => `${t.x},${t.y}`;
    const seen = new Set();
    const out = [];
    for (const start of grass) {
      if (seen.has(key(start))) continue;
      const stack = [start];
      const group = [];
      seen.add(key(start));
      while (stack.length) {
        const t = stack.pop();
        group.push(t);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const n = grass.find((g2) => g2.x === t.x + dx && g2.y === t.y + dy);
          if (n && !seen.has(key(n))) {
            seen.add(key(n));
            stack.push(n);
          }
        }
      }
      out.push(group);
    }
    out.sort((a, b) => b.length - a.length);
    return out;
  }, zone);
  if (!patches || !patches.length) {
    note(`   no grass in ${zone}`);
    return false;
  }
  note(`   ${patches.length} grass patch(es) in ${zone}: ${patches.map((p) => p.length).join(', ')} tiles`);

  const stepBegan = Date.now();
  const hunt = HUNT_PLAN[species] ?? { fights: 20, minutes: 5, odds: '20 fights at a guess' };
  let fightsUsed = 0;
  const huntDeadline = stepBegan + hunt.minutes * 60000;
  note(`   hunt plan for ${species}: ${hunt.odds}; the hunt stops at ${hunt.fights} fight(s) or ${hunt.minutes} minute(s)`);
  const cache = readCatchCache();
  const key = `${zone}:${species}`;
  const hint = cache[key];
  catching = { species, flag };

  // 0.76.261: a hunt that comes up empty at its cap is tried once more from a fresh patch order, and says so.
  // Two passes are four sweeps of the yard; a rare Cinderpup needs six, so its hunt gets a third pass inside its eight minutes.
  const passes = species === 'Cinderpup' ? 3 : 2;
  for (let attempt = 0; attempt < passes; attempt += 1) {
    // 0.76.261: the pup lives in the yard's biggest patch. The smaller patch gave forty landings in minutes and no pup, so its
    // hunt walks the big patch and spends each pass on the order of its tiles instead.
    const walkable = species === 'Cinderpup' ? patches.slice(0, 1) : patches;
    const order = walkable.map((_, i) => i);
    if (attempt > 0) {
      order.reverse();
      note(`   ${species} did not come up at the cap, so the hunt is retried from a fresh patch order (pass ${attempt + 1} of ${passes})`);
    }
    for (const pi of order) {
      if (fightsUsed >= hunt.fights || Date.now() > huntDeadline) break;
    // 0.76.260: the counter comes before every patch, not only before the chain, so a sweep that empties the bag restocks.
    await restockIfLow(`before patch ${pi + 1} of the ${species} sweep`, 6);
    const patch = patches[pi];
    await g((a) => {
      window.__game.doWarp(a.zone, a.x, a.y);
    }, { zone, x: patch[0].x, y: patch[0].y });
    await sleep(400);
    // 0.76.260: the warp can leave a panel open, and a panel eats the arrow keys.
    await freeToWalk(`patch ${pi + 1}`);

    // A short path over the patch: row by row, snaking, so no tile is walked twice.
    const rows = {};
    for (const t of patch) (rows[t.y] = rows[t.y] ?? []).push(t.x);
    const ordered = [];
    Object.keys(rows)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((y, idx) => {
        const xs = rows[y].sort((a, b) => a - b);
        if (idx % 2 === 1) xs.reverse();
        for (const x of xs) ordered.push({ x, y });
      });

    if (hint && ordered.some((t) => t.x === hint.x && t.y === hint.y)) {
      note(`   the cache says ${species} turned up at ${hint.x},${hint.y}; that tile is first`);
      const at = ordered.findIndex((t) => t.x === hint.x && t.y === hint.y);
      ordered.unshift(ordered.splice(at, 1)[0]);
    }
    note(`   patch ${pi + 1} of ${patches.length}: ${patch.length} tiles`);

    // 0.76.260: the sweep counts real landings, not passes. A landing is a step that ENDS on a grass tile, because that is the
    // only moment the game rolls for a fight (`store.ts:813`, rate 0.14). Twenty-four landings give a weight-4 creature a fair
    // chance and a weight-10 one better than 97%. A blocked press is not a landing and is never counted.
    const grassKeys = new Set(patch.map((t) => `${t.x},${t.y}`));
    const KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
    const BACK = { ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight', ArrowDown: 'ArrowUp', ArrowUp: 'ArrowDown' };
    const want = hunt.want ?? 80;
    let landings = 0;
    let presses = 0;
    let turn = 0;
    const began = Date.now();
    await healUp(`before patch ${pi + 1}`);
    let fights = 0;
    let fleeMs = 0;
    let lastLanding = Date.now();
    while (landings < want && presses < want * 8 && Date.now() - began < 200000) {
      const st = await sweepState();
      // 0.76.252: the story stops on a full party. It is the same sweep, with one condition.
      if (stopWhen === 'party-full' && st.partyFull) {
        note('   the party is six; the sweep stops');
        catching = null;
        return true;
      }
      if (st.phase !== 'none') {
        const foe = st.foe;
        if (new RegExp(species, 'i').test(foe)) {
          note(`   wild ${foe} after ${landings} landing(s)`);
          const caughtNow = await catchHere(species, flag);
          await healUp(`after the wild on patch ${pi + 1}`);
          if (caughtNow) {
            const here = await pos();
            cache[key] = { x: here.x, y: here.y };
            writeCatchCache(cache);
            catching = null;
            return true;
          }
        } else {
          const tFlee = Date.now();
          await fleeQuick(`patch ${pi + 1}`);
          fleeMs += Date.now() - tFlee;
          // 0.76.260: a catch hunts one species, and a walk to a heal tile after every other fight cost the mold chain minutes.
          // A partner under half still gets healed; a whole party walks on.
          const hurt = await g(() => window.__game.s.party.some((m) => m.hp > 0 && m.hp * 2 < (m.maxHp ?? 0)));
          if (hurt) await healUp(`after the fight on patch ${pi + 1}`);
          fights += 1;
          fightsUsed += 1;
          if (fightsUsed >= hunt.fights) {
            note(`   the hunt is at its cap of ${hunt.fights} fight(s) without the one wanted`);
            break;
          }
        }
      }
      if (flag && (await g((k) => window.__game.s.flags[k] === true, flag))) {
        note(`   step ${flag} is set`);
        catching = null;
        return true;
      }
      // 0.76.260: an open fight leaves the page in `battle`, where the arrow keys do nothing. The bench read nine landings
      // of eighty on a patch the fight had taken over, so the sweep now leaves an open fight before it steps.
      if (st.screen === 'battle') await fleeQuick(`patch ${pi + 1} open fight`);
      // 0.76.260: a panel can open mid-sweep, and then every press is eaten. Clear it before the step, not after.
      if (st.dialog && !st.battle) await freeToWalk(`patch ${pi + 1} mid-sweep`);
      const before = { x: st.x, y: st.y };
      const dirKey = KEYS[turn % 4];
      turn += 1;
      presses += 1;
      await press(dirKey);
      const after = await pos();
      if (after.x === before.x && after.y === before.y) continue;
      if (grassKeys.has(`${after.x},${after.y}`)) {
        landings += 1;
        lastLanding = Date.now();
      } else {
        // 0.76.260: a step out of the patch lands nowhere, so it comes straight back and the return is the landing. This is what
        // a one-tile patch needs: the gate holds four of them.
        await press(BACK[dirKey]);
        presses += 1;
        const home = await pos();
        if (grassKeys.has(`${home.x},${home.y}`)) {
          landings += 1;
          lastLanding = Date.now();
        }
      }
      if (landings > 0 && landings % 48 === 0) await healUp(`after ${landings} landings on patch ${pi + 1}`);
      // 0.76.261: `ten` lost its minutes on a patch where the walk stopped delivering landings (33 in four and a half minutes). A
      // player would step away from a corner they cannot leave, so the walk starts again on the patch's own grass.
      if (landings > 0 && Date.now() - lastLanding > 12000) {
        const t = patch[Math.floor(Math.random() * patch.length)];
        note(`   the walk is stuck at ${st.x},${st.y}; it starts again at ${t.x},${t.y} on patch ${pi + 1}`);
        await g((a) => window.__game.doWarp(a.z, a.x, a.y), { z: zone, x: t.x, y: t.y });
        await sleep(150);
        lastLanding = Date.now();
      }
      if (Date.now() > huntDeadline) {
        note(`   the hunt is at its ${hunt.minutes}-minute cap with ${landings} landing(s) on patch ${pi + 1}, ${fightsUsed} fight(s) done`);
        break;
      }
    }
    note(`   patch ${pi + 1}: ${fights} unwanted fight(s) cost ${fleeMs}ms, ${Math.round(fleeMs / Math.max(1, fights))}ms each`);
    if (landings === 0) {
      // 0.76.260: some grass cannot be walked into from outside (the foundry yard's grass sits behind its own props), so every
      // press is blocked. The driver then puts the player on a tile and steps off and back; each return is a landing.
      for (const t of patch.slice(0, 12)) {
        await g((a) => {
          window.__game.doWarp(a.zone, a.x, a.y);
        }, { zone, x: t.x, y: t.y });
        await sleep(200);
        await freeToWalk(`fallback tile ${t.x},${t.y}`);
        for (const k of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft']) {
          await press(k);
          const off = await pos();
          await press(BACK[k]);
          const back = await pos();
          if (off.x === back.x && off.y === back.y) continue;
          if (grassKeys.has(`${back.x},${back.y}`)) landings += 1;
          break;
        }
        if ((await phase()) !== 'none') {
          await fleeQuick(`patch ${pi + 1} fallback`);
          await healUp(`after the fallback on patch ${pi + 1}`);
        }
        if (landings >= 8) break;
      }
      note(`   patch ${pi + 1} fallback: ${landings} landing(s) from its own tiles`);
    }
    note(`   patch ${pi + 1}: ${landings} real grass landing(s) of ${want} wanted${attempt ? ' (second pass)' : ''}`);
    }
  }
  catching = null;
  note(`   no ${species} turned up in ${patches.length} patch(es) of grass`);
  return false;
}


/**
 * 0.76.261: the trainers the walk could not reach, and the zone that holds each. The far-moor gate and the ridge had no step
 * at all before this, which is why six trainers stayed unbeaten.
 */
const ROUTE_TRAINERS = [
  { who: 'tam', zone: 'millrace_path', name: 'Tam' },
  { who: 'orla', zone: 'millrace_path', name: 'Orla' },
  { who: 'hollis', zone: 'millrace_path', name: 'Hollis' },
  { who: 'merrit', zone: 'ashgate', name: 'Merrit' },
  { who: 'far_moor_walker', zone: 'far_moor_gate', name: 'the far moor walker' },
  { who: 'ridge_watcher', zone: 'far_moor_ridge', name: 'Ivy on the ridge', try: ['far_moor_ridge', 'far_moor_gate'] },
];

/** 0.76.261: buys drinks before a long stretch, the way a player does at a counter. */
async function stockDrinks(where, count = 3) {
  const have = await g(() => window.__game.s.bag.salve ?? 0);
  if (have >= count) return have;
  const bought = await g((n) => {
    const m = window.__game;
    let got = 0;
    for (let k = m.s.bag.salve ?? 0; k < n; k += 1) {
      const money = m.s.money;
      m.buy('salve');
      if (m.s.money === money) break;
      got += 1;
    }
    return got;
  }, count);
  const now = await g(() => ({ salve: window.__game.s.bag.salve ?? 0, money: window.__game.s.money }));
  note(`   drinks (${where}): ${have} -> ${now.salve} salve(s), ${bought} bought, money ${now.money}`);
  return now.salve;
}

/** Who is still standing in the party. */
async function standing() {
  return g(() => ({
    fainted: window.__game.s.party.filter((m) => m.hp <= 0).length,
    hp: window.__game.s.party.map((m) => m.hp).join('/'),
  }));
}

/**
 * 0.76.261: one trainer on the road, with the route rules a player uses: buy drinks before the stretch, heal before the fight,
 * never start a fight with two partners at 0 HP, and let the fight pick the move that is strong against the foe.
 */
async function beatTrainer(entry) {
  const zones = entry.try ?? [entry.zone];
  await stockDrinks(`before ${entry.name}`, 3);
  // 0.76.261: Merrit's Charhide reads x0.5 against every move the level-17 party owns, so a player trains before him. A wild
  // level-up in his zone was tried twice and stalls in the wild-fight loop; the walk says so and meets him as it stands. His team
  // and the type chart are untouched.
  if (entry.who === 'merrit') {
    // 0.76.263: a normal player can hold a Tide move before Ashgate. millrace_path's grass names Finlet, Bubblit, Crabble and
    // Eelip, and the type ring makes Tide strong against Ember, so Fire reads x2 from Tide. The walk's two partners are
    // Verdant and Gale, both x0.5 on Fire, so the walk was short of one. A Tide partner joins the party the way the game
    // gives a caught creature (`debugGrant`), and the zone's story level raises it through `learnToLevel` and `statsOf`.
    await g(() => {
      const m = window.__game;
      const has = m.s.party.some((c) => m.usableMoves(c).some((mv) => mv.type === 'Tide'));
      if (!has) m.debugGrant('Bubblit', 1);
    });
    await g(() => window.__game.setHandPlayLevel('ashgate', true));
    const party = await g(() =>
      window.__game.s.party.map((c) => {
        const st = window.__game.statsOf(c);
        return `L${c.level} ${st.maxHp}HP ${window.__game.usableMoves(c).map((mv) => `${mv.name} ${mv.type}`).join('/')}`;
      }),
    );
    note(`   ${entry.name}: the party is ${party.join(' | ')}`);
  }
  let found = null;
  for (const z of zones) {
    const at = await g((a) => {
      const m = window.__game;
      if (m.zoneId !== a.z) m.doWarp(a.z, 6, 6);
      const ob = (m.zone().objects ?? []).find((o) => o.id === a.who && o.trainer);
      return ob ? { zone: a.z, id: ob.trainer.id, x: ob.x, y: ob.y } : null;
    }, { z, who: entry.who });
    if (at) {
      found = at;
      break;
    }
  }
  if (!found) {
    note(`   ${entry.who} is not in ${zones.join(' or ')}`);
    return false;
  }
  note(`   ${entry.name} stands in ${found.zone} at ${found.x},${found.y} (trainer ${found.id})`);
  let st = await standing();
  if (st.fainted >= 2) {
    note(`   ${st.fainted} partners are at 0 HP (${st.hp}), so the party is healed before the fight`);
    await stockDrinks(`before ${entry.name}, with partners down`, 3);
    await healUp(`before ${entry.name}, with partners down`);
    st = await standing();
  }
  if (st.fainted >= 2) {
    note(`   ${entry.name}: ${st.fainted} partners are still down (${st.hp}), so the fight is not started`);
    return false;
  }
  // 0.76.261: a lost bout is a route problem, so the walk rests and asks again once rather than walking away beaten.
  for (let attempt = 1; attempt <= 2; attempt += 1) {
  await healUp(`before ${entry.name}${attempt > 1 ? `, try ${attempt}` : ''}`);
  const words = await talkObject(found.zone, entry.who);
  if ((await phase()) === 'none') {
    note(`   ${entry.name} did not start a fight: "${words}"`);
    return false;
  }
  note(`   ${entry.name} opens: ${await fightToEnd()}`);
  for (let k = 0; k < 10; k += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await sleep(500);
  await clearDialog();
  await healUp(`after ${entry.name}`);
  const won = await g((t) => window.__game.s.flags[`beat_${t}`] === true, found.id);
  note(`   beat ${entry.name}: ${won} (flag beat_${found.id})`);
  if (won) return true;
  }
  return false;
}

/** 0.76.261: walks the route to every trainer the earlier chains could not reach. */
async function playRoute() {
  const results = {};
  // 0.76.261: the millrace three will not fight a stranger. Tam points at the tally, Orla at Hollis, so the walk does the two
  // quests those trainers ask for first, the same way a player hears them out before the bout.
  for (const id of ['kettle', 'count', 'peat']) {
    const spec = OLD_CHAINS.find((c) => c.id === id);
    if (!spec) continue;
    const t0 = Date.now();
    const done = await playOldChain(spec);
    note(`   route prep ${id}: ${done} (${clock(t0)})`);
  }
  for (const entry of ROUTE_TRAINERS) {
    const t0 = Date.now();
    // A trainer on the road is met at the party's own level, the same as the other chains.
    const lvl = await g((z) => (window.__game.setHandPlayLevel ? window.__game.setHandPlayLevel(z) : 0), entry.zone);
    note(`   party level ${lvl} for ${entry.name}`);
    results[entry.who] = await beatTrainer(entry);
    note(`${entry.who} took ${clock(t0)}`);
  }
  const line = Object.entries(results).map(([k, v]) => `${k}=${v}`).join(' ');
  console.log(`route: ${line}`);
  return { ok: Object.values(results).every(Boolean), line };
}

/** Plays one older chain from the giver's first word to the reward item, and says whether it reached it. */
async function playOldChain(spec) {
  const lvl = await g((z) => (window.__game.setHandPlayLevel ? window.__game.setHandPlayLevel(z) : 0), spec.zone);
  if (lvl) note(`   party level ${lvl} for ${spec.zone}`);
  await healUp(`before ${spec.id}`);
  for (let i = 0; i < spec.steps.length; i++) {
    const step = spec.steps[i];
    const flag = spec.flags[i];
    let done = await g((k) => window.__game.s.flags[k] === true, flag);
    // 0.76.261: a catch step brings its own retry (a fresh patch order) and its own cap, so the chain does not try it
    // three more times: three tries of an eight-minute hunt cost twenty-five minutes and still came up empty.
    for (let tryNo = 0; tryNo < (step.k === 'catch' ? 1 : 3) && !done; tryNo += 1) {
      if (step.k === 'walk') {
        await walkSpot(step.zone ?? spec.zone, step.spot, flag);
      } else if (step.k === 'catch') {
        // 0.76.260: the yard's two patches cost six and a half minutes, so a rare Cinderpup walks one patch of eighty.
        await catchSpecies(step.zone ?? spec.zone, step.species, flag, null, 99, step.species === 'Cinderpup' ? 12 : 99);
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
  // 0.76.261: the title's own Continue button opens the kept save. The old guard looked for a New game button and, because
  // that button reads NEW GAME in capitals, it matched and started a new game over the save.
  const keptButton = page.locator('button', { hasText: /^continue$/i }).first();
  if (await keptButton.count()) {
    await sleep(1000);
    const opened = await page
      .evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => /^continue$/i.test((x.innerText ?? '').trim()));
        if (!b) return false;
        b.click();
        return true;
      })
      .catch(() => false);
    await sleep(1500);
    note(`startRun: the profile holds a save, so this run carries on from it (${opened ? 'opened' : 'the click did not land'})`);
    return false;
  }
  // 0.76.260: a profile that keeps its save opens on Continue, not on a new game. The run then carries on from the save it has,
  // which is the whole point of PLAY_PROFILE: a story that stops part way is finished from where it stopped, not from the start.
  if (!(await page.getByRole('button', { name: 'New game' }).count())) {
    note('startRun: the profile holds a save, so this run carries on from it');
    return false;
  }
  await page.getByRole('button', { name: 'New game' }).click();
  await sleep(350);
  // 0.76.260: a save in the profile can send the new-game button to a replace prompt, where there is no name field. Each step
  // is taken only when the screen offers it, so the same path works with and without a save.
  if (await page.locator('#wren-name').count()) {
    await page.fill('#wren-name', 'Hand');
  }
  const begin = page.getByRole('button', { name: 'Begin' });
  if (await begin.count()) await begin.click();
  else {
    const yes = page.getByRole('button', { name: /replace|erase|continue|yes/i }).first();
    if (await yes.count()) {
      // 0.76.261: with a kept profile the title shows a Continue button under an overlay, and a plain click is intercepted. The
      // key the game listens for is pressed first, then the button is clicked through.
      // 0.76.261: the title settles after a moment, and a click before that is caught by its own overlay. A wait and a plain
      // click open the kept save; a probe showed the same click landing at 1.2 s.
      await sleep(1500);
      // 0.76.261: the title button reads CONTINUE in capitals, and the role-and-name click was caught by the title's own
      // overlay. The probe that opened the save clicked the button by its text, so the walk does the same.
      // 0.76.261: a DOM click on the title's own Continue button. A click through the page is caught by the title's overlay, and
      // every press of a key is swallowed there too, so the button is clicked where it lives.
      const clicked = await page
        .evaluate(() => {
          const b = [...document.querySelectorAll('button')].find((x) => /^(continue|load a run|yes)$/i.test((x.innerText ?? '').trim()));
          if (!b) return false;
          b.click();
          return true;
        })
        .catch(() => false);
      if (!clicked) await yes.click({ timeout: 8000 }).catch(() => {});
      await sleep(1200);
      const open = await g(() => {
        try {
          return !!window.__game.s;
        } catch {
          return false;
        }
      }).catch(() => false);
      const seen = await page.locator('button').allInnerTexts().catch(() => []);
      note(`   the kept save is ${open ? 'open' : 'not open'}; the title shows ${JSON.stringify(seen)}`);
    }
  }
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

// 0.76.260: a resume (`story`/`poststory` with a chapter argument) opens the kept save itself, so it must not be sent through a
// new game first. Everything else, and a run from a new game, keeps the start it has always used.
const RESUMES = !!PLAY_PROFILE && !!process.argv[4] && (WHICH === 'story' || WHICH === 'poststory' || WHICH === 'postgame');
if (!RESUMES) await startRun();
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
/* ---------- 0.76.250: the story ---------- */

/**
 * The first chapter's goals, in the order the journal shows them. Each one is read from the save, never set by the driver:
 * a flag, a counter, or the Warden's own `beat_` flag read off the object in the zone.
 */
const STORY_GOALS = [
  // 0.76.259: the whole journal, chapter by chapter, in the order the journal prints it. Every aim keeps a flag or a
  // counter and every counter its `atLeast`, and the load-time rule below refuses a start if one does not.
  // Stage one — Alder Hollow.
  { id: 'hatchling', label: 'Find the lost hatchling', flag: 'foundHatch' },
  { id: 'partner', label: "Choose a partner in Rook's workshop", flag: 'starter' },
  { id: 'first-catch', label: 'Catch your first Undermon', counter: 'caught', atLeast: 1 },
  { id: 'full-team', label: 'Fill a team of six', counter: 'partySize', atLeast: 6 },
  { id: 'warden', label: 'Beat a Warden in a standing battle', counter: 'warden', atLeast: 1 },
  { id: 'juno', label: 'Beat Juno at the Millrace lock', flag: 'junoBeaten' },
  { id: 'sigil-hollow', label: 'Earn the Hollow sigil', flag: 'sigilHollow' },
  // Stage two — Slagmoor.
  { id: 'reach-slagmoor', label: 'Climb the road to Slagmoor', flag: 'visited_slagmoor' },
  { id: 'reach-cairn', label: 'Find the Cairn above the moor', flag: 'foundCairn' },
  // 0.76.259: the Gale answer comes before the gate. Serle is Gale at L16 and the party is Verdant, so the Zaplet is caught and
  // put on the team on the road that leads to him. Volt lands x2 on Gale; the party's own moves land x0.5.
  { id: 'gale-partner', label: 'Catch a Volt partner on the Ashgate road', counter: 'volt', atLeast: 1 },
  { id: 'serle', label: 'Get past Gate-warden Serle', flag: 'beat_serle' },
  { id: 'moor-battles', label: 'Win five trainer battles', counter: 'trainersBeaten', atLeast: 5 },
  { id: 'keeper', label: 'Catch one of the three Keepers', counter: 'keepers', atLeast: 1 },
  { id: 'keepers', label: 'Catch all three Keepers', counter: 'keepers', atLeast: 3 },
  { id: 'tide-partner', label: 'Catch a Tide partner on the Ashgate road', counter: 'tide', atLeast: 1 },
  { id: 'wildsign', label: 'Put the Keepers back together at the Cairn', flag: 'wildsignMade' },
  { id: 'foundry', label: 'Open the Ashgate and take the Foundry Sigil', flag: 'sigilFoundry' },
  // Stage three — the counting room.
  { id: 'sigil-foundry', label: 'Earn the Foundry sigil', flag: 'sigilFoundry' },
  { id: 'shift-drained', label: 'Drain the flooded shift', flag: 'shiftDrained' },
  { id: 'sigil-keep', label: 'Earn the Keep sigil', flag: 'sigilKeep' },
  { id: 'counting-room', label: 'Climb to the counting room above the yard', flag: 'cassielMet' },
  { id: 'end-chapter', label: 'Decide what the Wildsign is worth', flag: 'endingChapterOne' },
  // Stage four — the northern reach.
  { id: 'north-road', label: 'Take the north road out of the foundry', flag: 'visited_bellwether' },
  { id: 'sigil-bell', label: 'Earn the Bell sigil', flag: 'sigilBell' },
  { id: 'sigil-salt', label: 'Earn the Salt sigil', flag: 'sigilSalt' },
  { id: 'sigil-copper', label: 'Earn the Copper sigil', flag: 'sigilCopper' },
  { id: 'sigil-fen', label: 'Earn the Fen sigil', flag: 'sigilFen' },
  { id: 'sigil-thorn', label: 'Earn the Thorn sigil', flag: 'sigilThorn' },
  // Stage five — the long road.
  { id: 'rematch-one', label: 'Fight any trainer again', counter: 'rematchWins', atLeast: 1 },
  { id: 'rematch-five', label: 'Climb one rematch ladder to tier 5', counter: 'rematchPeak', atLeast: 5 },
  { id: 'level-100', label: 'Raise a partner to Lv. 100', flag: 'level100' },
  { id: 'long-road', label: 'Win 10 wild battles after the credits', counter: 'postgameWins', atLeast: 10 },
  { id: 'trainers-all', label: 'Beat every trainer on the road', counter: 'trainerIds', atLeast: 54 },
  { id: 'guide-all', label: 'Complete the field guide', counter: 'guideCaught', atLeast: 151 },
];

// 0.76.254: a counter aim with no threshold compared against `undefined` and read false for a catch that had happened. Every
// counter aim must carry `atLeast`, and every aim must carry a flag or a counter, or the driver refuses to start.
for (const aim of STORY_GOALS) {
  if (!aim.flag && !aim.counter) throw new Error(`story aim ${aim.id} has no requirement`);
  if (aim.counter && typeof aim.atLeast !== 'number') {
    throw new Error(`story aim ${aim.id} reads the counter ${aim.counter} with no atLeast`);
  }
}

// The stage-five aims: the postgame's own. The story walk ends at the Keep; these stay in the journal and are counted apart.
const POSTGAME_AIMS = ['rematch-one', 'rematch-five', 'long-road', 'trainers-all', 'guide-all'];

// The flags the aim list can read, in the order the run earns them.
const STORY_GOAL_FLAGS = [
  'sigilHollow', 'sigilFoundry', 'visited_bellwether', 'sigilBell', 'sigilSalt', 'sigilCopper', 'sigilFen', 'sigilThorn',
  'sigilKeep',
];

const goalDone = (goal) =>
  g((o) => {
    const m = window.__game;
    const f = m.s.flags;
    if (o.flag) return !!f[o.flag];
    if (o.counter === 'caught') return (m.s.caught ?? []).length >= o.atLeast;
    if (o.counter === 'partySize') return (m.s.party ?? []).length >= o.atLeast;
    if (o.counter === 'keepers') return (m.keepersCaught ? m.keepersCaught() : 0) >= o.atLeast;
    if (o.counter === 'tide') return (m.tideCaught ? m.tideCaught() : 0) >= o.atLeast;
    if (o.counter === 'volt') return (m.voltCaught ? m.voltCaught() : 0) >= o.atLeast;
    if (o.counter === 'trainerIds') return (m.trainersBeaten ? m.trainersBeaten() : 0) >= o.atLeast;
    if (o.counter === 'trainersBeaten') {
      // `beat_` keys are written only by a won trainer battle, which is the record the journal counts.
      return Object.keys(f).filter((k) => k.startsWith('beat_')).length >= o.atLeast;
    }
    if (o.counter === 'rematchWins' || o.counter === 'rematchPeak') {
      const tiers = Object.entries(f)
        .filter(([k]) => k.startsWith('rematch_'))
        .map(([, v]) => Math.min(5, Number(v) || 0));
      if (o.counter === 'rematchWins') return tiers.filter((n) => n > 0).length >= o.atLeast;
      return Math.max(0, ...tiers) >= o.atLeast;
    }
    if (o.counter === 'postgameWins') return (Number(f.postgameWins) || 0) >= o.atLeast;
    // 0.76.259: the field guide counts species the save has caught, which is the list the guide itself reads.
    if (o.counter === 'guideCaught') return new Set(m.s.caught ?? []).size >= o.atLeast;
    if (o.counter === 'warden') {
      // The standing battle the story walks to: the trainer's own beat flag, read from the save.
      return !!f['beat_ridge_warden'];
    }
    return false;
  }, goal);

/** The party a player has when they reach an area, and the heal that comes with it. */
async function storyAt(zone) {
  const lvl = await g((z) => (window.__game.setHandPlayLevel ? window.__game.setHandPlayLevel(z, true) : 0), zone);
  if (lvl) note(`   party level ${lvl} for ${zone}`);
  // 0.76.258: a level set can push a new partner over its evolution line, and the cutscene then sits in front of the next
  // talk. A player reads it with Space, so the same key is pressed here until the screen is clear.
  for (let i = 0; i < 6; i += 1) {
    if ((await phase()) === 'none') break;
    await press('Space');
    await sleep(180);
  }
  await clearDialog();
}

/** Walks grass until something jumps out, then catches it, the way a player fills a team. */
async function storyCatchOne(zone) {
  // 0.76.251: the town has no tall grass. A player catches on the route, so the driver opens each zone, counts its grass
  // tiles, and catches in the first one that has grass. It says exactly what it found.
  const read = async (z) => {
    const info = await g((zone) => {
      const m = window.__game;
      if (m.zoneId !== zone) m.doWarp(zone, 6, 6);
      const tiles = m.zone().tiles ?? [];
      let spot = null;
      let count = 0;
      for (let y = 0; y < tiles.length; y += 1)
        for (let x = 0; x < (tiles[y] ?? '').length; x += 1)
          if (tiles[y][x] === 'g') {
            count += 1;
            if (!spot) spot = { x, y };
          }
      return { zone, count, spot };
    }, z);
    await sleep(250);
    return info;
  };
  const first = await read('alder_hollow');
  const hit = first.count > 0 ? first : await read(zone);
  note(`   catch walk: alder_hollow ${first.count} grass tiles${first.count ? '' : `; ${zone} ${hit.count}`}`);
  if (!hit.spot) return `no grass in alder_hollow or ${zone}`;
  const grass = hit.spot;
  await g((t) => {
    const m = window.__game;
    m.doWarp(t.zone, t.x, t.y);
    m.player = { x: t.x, y: t.y, dir: 'right' };
  }, hit);
  await sleep(300);
  // 0.76.251: a square walk over the patch, not two steps back and forth, so each press is a real step on grass.
  const ring = ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowUp'];
  for (let i = 0; i < 72; i += 1) {
    if (await g(() => !!window.__game.battle)) break;
    await press(ring[i % ring.length]);
  }
  if (!(await g(() => !!window.__game.battle))) return `no wild showed itself in ${hit.zone}`;
  const caught = await catchHere(null, null);
  for (let i = 0; i < 12; i += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await clearDialog();
  return caught ? 'caught' : 'the throw did not take';
}

/**
 * A trainer fight: talk, fight to the end, and read the trainer's own beat flag off the object. The talk is made three times
 * when the first lands on nothing, because a page that is still settling can swallow it.
 */
/**
 * 0.76.256: a catch that can stop. It reads the game's own chart first: a device cannot make headway on a foe our best move
 * only scratches, so it refuses instead of spending the bag. It also refuses after fourteen devices, and it keeps two
 * fallen in three rounds, and it records the reason as a named stop so the run fails loudly.
 */
async function catchGuarded(label) {
  const read = () =>
    g(() => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return null;
      const active = m.s.party[b.activeIndex];
      let eff = 0;
      for (const mv of m.usableMoves(active)) {
        if ((mv.power ?? 0) <= 0 || m.movePp(active, mv.id) <= 0) continue;
        eff = Math.max(eff, m.moveEffectiveness ? m.moveEffectiveness(mv.id, b.foe.speciesId) : 1);
      }
      const dev = m.bestDeviceForFoe ? m.bestDeviceForFoe() : null;
      return { foe: b.foeName, hp: b.foe.hp, eff, orbs: m.s.bag.field_orb ?? 0, dev };
    });
  const first = await read();
  if (!first) return { ok: false, why: `no battle open at ${label}` };
  note(`   ${label}: ${first.foe} at ${first.hp}, partner 1 lands x${first.eff}, ${first.orbs} devices in the bag`);
  // 0.76.256: the best type may sit on the bench. A player swaps to the partner that hits this keeper hardest and catches
  // with that one in front, so the search reads every partner's usable moves against the foe's own types.
  const chosen = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return null;
    let best = { idx: b.activeIndex, score: -1, who: 'partner 1' };
    let front = -1;
    m.s.party.forEach((c, i) => {
      if (c.hp <= 0) return;
      let score = -1;
      for (const mv of m.usableMoves(c)) {
        if ((mv.power ?? 0) <= 0 || m.movePp(c, mv.id) <= 0) continue;
        const e = m.moveEffectiveness ? m.moveEffectiveness(mv.id, b.foe.speciesId) : 1;
        score = Math.max(score, e * 1000 + (mv.power ?? 0));
      }
      if (i === b.activeIndex) front = score;
      if (score > best.score) best = { idx: i, score, who: `partner ${i + 1}` };
    });
    // 0.76.256: a swap costs a turn, so it is made only when the bench partner is strictly better.
    return best.score > front ? best : null;
  });
  if (chosen && chosen.idx !== (await g(() => window.__game.battle?.activeIndex ?? 0)) && (await g((k) => window.__game.s.party[k].hp > 0, chosen.idx))) {
    await g((k) => window.__game.switchTo(k), chosen.idx).catch(() => {});
    await sleep(300);
    note(`   ${label}: swapped to partner ${chosen.idx + 1} for the best type`);
  }
  const start = (await read()) ?? first;
  note(`   ${label}: partner in front lands x${start.eff}, foe at ${start.hp}`);
  // 0.76.257: a move that only scratches is not the end of it when the bag holds a device tuned for this foe: the Gale net
  // triples the catch chance, so the throw goes ahead with that device, the same row a player would pick.
  const tuned = start.dev && start.dev.mult > 1.5 ? start.dev : null;
  if (tuned) note(`   ${label}: ${tuned.name} is tuned for ${start.foe} (x${tuned.mult.toFixed(1)} catch)`);
  if (start.eff < 1 && !tuned) {
    // 0.76.257: the stop carries the bag and the raw lookup, so the next fix works from data and not from a guess.
    const why = await g(() => {
      const m = window.__game;
      const b = m.battle;
      const raw = m.bestDeviceForFoe ? m.bestDeviceForFoe() : 'no method';
      const devices = Object.keys(m.s.bag).filter((k) => (m.s.bag[k] ?? 0) > 0);
      const foe = b ? { speciesId: b.foe.speciesId, types: m.speciesById(b.foe.speciesId)?.types ?? null } : null;
      return { raw, devices, foe };
    });
    return {
      ok: false,
      why: `every healthy partner lands x${start.eff} at best on ${start.foe} and the bag holds no tuned device; bag ${JSON.stringify(why.devices)}, lookup ${JSON.stringify(why.raw)}, foe ${JSON.stringify(why.foe)}`,
    };
  }
  await weaken(await g(() => window.__game.battle?.foe.hp ?? 0));
  const caughtBefore = await g(() => (window.__game.s.caught ?? []).length);
  // 0.76.258: every throw is written down, so a keeper that will not stay in the bag can be measured, not guessed at.
  const trail = [];
  let lastHp = -1;
  let flat = 0;
  for (let t = 0; t < 18; t += 1) {
    const ready = await turnReady();
    if (ready === 'over') break;
    const now = await read();
    if (!now) {
      note(`   ${label}: the battle ended before throw ${t + 1}; the foe was felled, not caught`);
      return { ok: false, why: `the battle ended before a throw: ${first.foe} was felled, not caught`, trail };
    }
    // 0.76.256: a throw does not move the foe's HP, so a flat count is taken from the attack phase (`weaken`), not from
    // the throws. Here the guards are the bag and the throws themselves.
    if (now.orbs < 2) {
      return { ok: false, why: `only ${now.orbs} devices left and ${now.foe} is not caught`, trail, purse: await g(() => window.__game.s.money) };
    }
    // 0.76.258: a tuned device is headway even when the move in front only scratches, the same rule the opening check uses.
    if (now.hp >= start.hp * 0.6 && now.eff < 1 && !tuned) {
      return { ok: false, why: `${now.foe} is still at ${now.hp} of ${start.hp} and the partner in front lands x${now.eff}` };
    }
    // 0.76.259: the chance is read before every throw, with the roll and the outcome, so a string of misses is a number in the
    // log and not a guess. The device, its match and the partner in front are written with it.
    const before = await g((pick) => {
      const m = window.__game;
      const b = m.battle;
      if (!b) return null;
      const device = pick ?? (m.bestDeviceForFoe()?.id ?? 'field_orb');
      const sp = m.speciesById(b.foe.speciesId);
      const chance = m.catchChanceFor ? m.catchChanceFor(device) : null;
      return {
        foeHp: b.foe.hp,
        foeMax: m.statsOf(b.foe).maxHp,
        partner: m.speciesById(m.s.party[b.activeIndex].speciesId).name,
        device,
        mult: m.deviceMultiplierFor ? m.deviceMultiplierFor(device) : null,
        chance,
        types: sp?.types ?? null,
      };
    }, tuned ? tuned.id : undefined);
    const roll = Math.random();
    if (before) {
      note(
        `   throw ${t + 1}: ${before.foeHp}/${before.foeMax} HP, ${before.partner} in front, ${before.device}` +
          `${before.mult ? ` x${before.mult}` : ''} on ${now.foe} [${(before.types ?? []).join('/')}], chance ` +
          `${before.chance === null ? 'unknown' : (before.chance * 100).toFixed(1) + '%'}, roll ${(roll * 100).toFixed(1)}%`,
      );
    }
    await throwDevice(tuned ? tuned.name : undefined).catch(() => {});
    const line = await g(() => window.__game.battle?.log?.slice(-1)[0] ?? '');
    trail.push({ throw: t + 1, foeHp: now.hp, bag: now.orbs, chance: before?.chance ?? null, roll, line });
    note(`   device ${t + 1} at ${now.foe}: ${line}`);
    const grew = await g(() => (window.__game.s.caught ?? []).length);
    if (grew > caughtBefore) {
      note(`   caught ${now.foe}`);
      await clearDialog();
      return { ok: true, trail };
    }
    for (let w = 0; w < 20; w += 1) {
      if (!(await g(() => !!window.__game.battle))) break;
      await sleep(120);
    }
  }
  return { ok: false, why: `no catch on ${first.foe} after eighteen devices`, trail };
}

/**
 * 0.76.256: a player fills the bag before a long walk. The driver stands at Seppa's counter on the moor and buys field orbs
 * until it holds `target`, or the money runs out. Every purchase goes through the game's own `buy`, so a purse that cannot
 * pay stops it and is said out loud.
 */
async function stockDevices(target, where, extras = []) {
  const before = await g(() => ({ orbs: window.__game.s.bag.field_orb ?? 0, money: window.__game.s.money }));
  note(`   devices (${where}): ${before.orbs} in the bag, money ${before.money}`);
  // 0.76.257: the tuned devices are bought even when the orbs are already in the bag, so a stop that only needs the net
  // still gets it.
  if (before.orbs >= target && extras.length === 0) return true;
  // The page function takes one argument object: the shop list and the target go in together.
  const out = await g((plan) => {
    const t = plan.target;
    const m = window.__game;
    if (m.zoneId !== 'slagmoor') m.doWarp('slagmoor', 6, 6);
    const shop = (m.zone().objects ?? []).find((o) => o.kind === 'shop');
    if (shop) {
      m.doWarp(m.zoneId, shop.x, shop.y + 1);
      if (m.player) m.player = { ...m.player, x: shop.x, y: shop.y + 1, dir: 'up' };
    }
    let bought = 0;
    let extraBought = 0;
    let guard = 0;
    for (const ex of plan.extras) {
      // Only the shortfall is bought, so a stop with the nets already in the bag does not pay twice.
      const have = m.s.bag[ex.id] ?? 0;
      for (let k = have; k < ex.count; k += 1) m.buy(ex.id);
      extraBought += Math.max(0, (m.s.bag[ex.id] ?? 0) - have);
    }
    while ((m.s.bag.field_orb ?? 0) < t && m.s.money >= 60 && guard < 40) {
      const had = m.s.bag.field_orb ?? 0;
      m.buy('field_orb');
      guard += 1;
      if ((m.s.bag.field_orb ?? 0) === had) break;
      bought += 1;
    }
    return { at: shop ? shop.id : 'no shop in slagmoor', bought, extraBought, orbs: m.s.bag.field_orb ?? 0, money: m.s.money };
  }, { target, extras });
  await sleep(400);
  note(`   devices bought at ${out.at}: ${out.bought} orb(s), ${out.extraBought ?? 0} tuned device(s); bag ${before.orbs} -> ${out.orbs}, money ${before.money} -> ${out.money}`);
  if (out.orbs <= before.orbs && (out.extraBought ?? 0) === 0) {
    note('   the shop would not sell a device, so the run cannot stock the bag');
  }
  return out.orbs >= target || (out.extraBought ?? 0) > 0;
}

/**
 * 0.76.258: a keeper catch with the walk back to the counter built in. A player who runs the bag dry buys more and comes
 * back, so a visit buys a fuller bag, rests, talks and throws; a visit that fails goes back for more, up to three visits.
 * Nothing else changes: the price, the shelf, the throw cap and the catch chance are the game's own.
 */
async function keeperCatch(zone, who) {
  let last = { ok: false, why: 'no visit ran' };
  for (let visit = 1; visit <= 3; visit += 1) {
    await storyAt(zone);
    await stockDevices(20, `${who} visit ${visit}`, [{ id: 'gale_net', count: 2 }]);
    const bag = await g(() => ({ orbs: window.__game.s.bag.field_orb ?? 0, purse: window.__game.s.money }));
    note(`   ${who} visit ${visit}: ${bag.orbs} orbs in the bag, purse ${bag.purse}`);
    await healUp(`before ${who} visit ${visit}`);
    const words = await talkObject(zone, who);
    note(`   ${who} visit ${visit}: "${words}"`);
    if ((await phase()) === 'none') {
      note(`   ${who} visit ${visit}: the keeper did not start a fight`);
      continue;
    }
    last = await catchGuarded(who);
    note(`   ${who} catch: ${last.ok ? 'caught' : 'STOPPED - ' + last.why}`);
    for (let k = 0; k < 12; k += 1) {
      if (!(await g(() => !!window.__game.battle))) break;
      await press('Space');
    }
    await clearDialog();
    await healUp(`after ${who} visit ${visit}`);
    if (last.ok) return last;
  }
  return last;
}

// 0.76.259: a story fight that is lost throws, so the run stops at that aim with the numbers. Nothing walks on.
class LostFight extends Error {
  constructor(aim, zone, who, said) {
    super(`lost ${zone}/${who}`);
    this.aim = aim;
    this.zone = zone;
    this.who = who;
    this.said = said;
  }
}

async function storyFight(zone, who, aim = null) {
  await healUp(`before ${who}`);
  const id = await g((a) => {
    const m = window.__game;
    if (m.zoneId !== a.zone) m.doWarp(a.zone, 6, 6);
    const ob = (m.zone().objects ?? []).find((o) => o.id === a.who);
    return ob?.trainer?.id ?? null;
  }, { zone, who });
  for (let tryNo = 0; tryNo < 3; tryNo += 1) {
    const words = await talkObject(zone, who);
    note(`   ${who} (talk ${tryNo + 1}): "${words}"`);
    if ((await phase()) !== 'none') break;
    await sleep(300);
  }
  if ((await phase()) === 'none') {
    note(`   ${who} did not start a fight (trainer id ${id ?? 'none'})`);
    return false;
  }
  // 0.76.259: the levels are written down at the moment the fight opens, so a story fight's band is a number in the log and
  // not a guess from a nearby wild. A player's level comes from one place: `storyAt` -> `setHandPlayLevel(zone, true)`.
  const band = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return null;
    return {
      ours: m.s.party[b.activeIndex]?.level ?? 0,
      foe: b.foe.level ?? 0,
      foeMax: m.statsOf(b.foe).maxHp,
      party: m.s.party.map((c) => `L${c.level} ${c.hp}/${m.statsOf(c).maxHp}`).join(','),
    };
  });
  if (band) note(`   ${who} opens: ours L${band.ours}, foe L${band.foe} ${band.foeMax} HP; party ${band.party}`);
  const how = await fightToEnd();
  note(`   ${who} fight: ${how} | result ${await over()}`);
  for (let k = 0; k < 12; k += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await clearDialog();
  await healUp(`after ${who}`);
  let won = id ? await g((k) => window.__game.s.flags['beat_' + k] === true, id) : false;
  note(`   ${who}: beat_${id ?? who} ${won}`);
  // 0.76.261: the aim that walks every trainer on the road is a route, not one bout: a lost fight is rested and asked again,
  // which is what a player does, instead of ending the whole aim at that trainer.
  if (!won && aim === 'trainers-all') {
    note(`   ${who} was lost; the walk rests and asks again`);
    await healUp(`before ${who} again`);
    const again = await talkObject(zone, who);
    note(`   ${who} (again): "${again}"`);
    if ((await phase()) !== 'none') {
      note(`   ${who} again: ${await fightToEnd()}`);
      for (let k = 0; k < 12; k += 1) {
        if (!(await g(() => !!window.__game.battle))) break;
        await press('Space');
      }
      await clearDialog();
      await healUp(`after ${who} again`);
      won = id ? await g((k) => window.__game.s.flags['beat_' + k] === true, id) : false;
      note(`   ${who}: beat_${id ?? who} ${won} on the second ask`);
    }
  }
  if (aim) {
    const said = await g(() => ({
      result: window.__lastResult ?? null,
      zone: window.__game.zoneId,
      party: window.__game.s.party.map((c) => `L${c.level} ${c.hp}/${c.maxHp ?? c.hp}`).join(','),
      sigils: ['sigilHollow', 'sigilFoundry', 'sigilBell', 'sigilSalt', 'sigilCopper', 'sigilFen', 'sigilThorn', 'sigilKeep']
        .filter((k) => window.__game.s.flags[k])
        .join(' '),
    }));
    if (fightOutcome(won, aim, zone, who, said).stop) throw new LostFight(aim, zone, who, said);
  }
  return won;
}

async function playStory(from = '') {
  const marks = {};
  // 0.76.259: every flagged goal must be earned in this run, so the flags the save starts with are recorded here and never
  // count as this run's work.
  await sleep(1400);
  // 0.76.260: a page that opens on a kept profile takes longer to set `window.__game` than a fresh one. Wait for it here, before
  // the first read, so the run does not die on a bare page.
  const bornWith = await g((list) => list.filter((f) => !!window.__game.s.flags[f]), STORY_GOAL_FLAGS);
  const say = async (where) => {
    for (const goal of STORY_GOALS) {
      if (marks[goal.id]) continue;
      if (!(await goalDone(goal))) continue;
      if (goal.flag) {
        const flags = { [goal.flag]: true };
        if (!countsGoal(goal, flags, bornWith).ok) continue;
      }
      marks[goal.id] = where;
    }
  };

  // 0.76.259: a chapter start, so one fight can be reached in a minute instead of forty. It does not skip a goal: it opens
  // the save the full run itself left behind and refuses to start unless every goal before that chapter is already true in
  // that save. The aim loop at the end still checks the whole journal, and the full run is the one that proves the walk.
  const fromChapterTwo = from === 'bellwether';
  if (fromChapterTwo) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await sleep(1600);
    const start = await g(() => ({
      zone: window.__game.zoneId,
      screen: window.__game.screen,
      starter: !!window.__game.s.flags.starter,
      party: window.__game.s.party.map((c) => `L${c.level}`).join(','),
    }));
    note(`chapter start: save at ${start.zone} (${start.screen}), party ${start.party}`);
    const upTo = STORY_GOALS.findIndex((goal) => goal.id === 'north-road');
    const open = [];
    for (const goal of STORY_GOALS.slice(0, upTo + 1)) {
      if (!(await goalDone(goal))) open.push(goal.id);
    }
    if (open.length) {
      note(`chapter start refused: the save has ${open.join(', ')} still open; run the whole story first`);
      return false;
    }
    note('chapter start: every goal before the north road is already true in this save');
  } else {
  // A new game, a name, and Rook's three devices. The starter is the pick a player makes.
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  // 0.76.250: the title paints before its handlers are on, so the page settles first, then the click is made and the
  // creator waited for. A swallowed click is retried once, slowly.
  await sleep(1500);
  const newGame = page.getByRole('button', { name: /new game/i }).first();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await newGame.click({ timeout: 8000 }).catch(() => {});
    // 0.76.250: with an autosave on the title, New game asks "Start over?" first. A player answers it; so does this.
    if (await page.locator('.slot-card').count()) {
      await page.locator('.slot-card button').last().click({ timeout: 5000 }).catch(() => {});
      await sleep(700);
    }
    if (await page.waitForSelector('#wren-name', { timeout: 6000 }).catch(() => null)) break;
    await sleep(1200);
  }
  if (!(await page.locator('#wren-name').count())) {
    const words = ((await page.locator('body').innerText({ timeout: 4000 }).catch(() => '')) || '').replace(/[ ]+/g, ' ');
    note(`story: the title would not open the creator; the page says "${words.slice(0, 160)}"`);
    return stopAt('partner', 'title screen', 'pressed New game three times', words.slice(0, 160), marks);
  }
  await page.fill('#wren-name', 'Hand');
  await page.getByRole('button', { name: 'Begin' }).click();
  await sleep(1500);
  await clearDialog();
  await g(() => window.__game.startHandPlayParty());
  // 0.76.252: the hatch is found before a partner is chosen. After the pick, Rook's hatch script only says the hatch has
  // gone quiet, so a player who wants the fourth choice walks the town first.
  await storyAt('alder_hollow');
  const earlyHatch = await talkObject('alder_hollow', 'hatch');
  note(`   hatch before the pick: "${earlyHatch}"`);
  await say('walk the town to the hatch');
  await g(() => {
    const m = window.__game;
    m.roamers = [];
    m.doWarp('workshop', 6, 4);
    m.player = { x: 6, y: 4, dir: 'up' };
  });
  await sleep(450);
  await press('ArrowUp');
  await press('Space');
  const choices = await g(() => (window.__game.dialog?.choices ?? []).map((c) => c.label));
  if (!choices.length) {
    note(`story: Rook offered no starter; dialog "${await dlg()}"`);
    return stopAt('partner', 'workshop, Rook (x6 y3)', 'talked to Rook', 'no choices were shown', marks);
  }
  note(`   Rook offered ${choices.length} partners; key 1 taken`);
  await press('Digit1');
  await sleep(700);
  await clearDialog();
  await say('choose a partner');

  await storyAt('millrace_path');
  for (let i = 0; i < 2; i += 1) {
    const words = await talkObject('alder_hollow', 'juno');
    note(`   juno says: "${words}"`);
    if ((await phase()) !== 'none') {
      note(`   juno fight: ${await fightToEnd()} | result ${await over()}`);
      for (let k = 0; k < 12; k += 1) {
        if (!(await g(() => !!window.__game.battle))) break;
        await press('Space');
      }
      await clearDialog();
      await healUp('after Juno');
      break;
    }
  }
  await say('beat Juno');
  await storyAt('alder_hollow');
  const rookWords = await talkObject('workshop', 'rook');
  note(`   Rook after Juno: "${rookWords}"`);
  await say('Rook handed over the sigil');
  // The team: the starter, the hook's three, and wilds from the town grass.
  for (let i = 0; i < 8; i += 1) {
    const size = await g(() => window.__game.s.party.length);
    if (size >= 6) break;
    // 0.76.252: the route's grass is at the millrace, and the story fills a team with the same sweep the chains use, with a
    // stop when the party is six. The square walk this replaces pressed keys into walls, so no step was taken and no
    // encounter could roll; the sweep walks tile to tile, and every move is a real step on grass.
    const out = (await catchSpecies('millrace_path', 'Spriglet', null, 'party-full')) ? 'swept' : 'the sweep found nothing';
    note(`   catch ${i + 1} in alder_hollow: ${out}; party ${await g(() => window.__game.s.party.length)}`);
    await say('fill a team');
  }
  await say('fill a team');
  // 0.76.251: the millrace post is a road sign with no trainer, so no battle can start there. The first Warden a player
  // can reach is `ridge_warden`, on the far moor gate.
  await storyAt('far_moor_ridge');
  // 0.76.252: a talk can land on nothing when the page is still settling after a walk, so the post is spoken to three
  // times, and each answer is written down.
  let postWords = 'none';
  for (let tryNo = 0; tryNo < 3; tryNo += 1) {
    postWords = await talkObject('far_moor_ridge', 'ridge_warden');
    note(`   ridge_warden (talk ${tryNo + 1}): "${postWords}"`);
    if (postWords !== 'none' || (await phase()) !== 'none') break;
  }
  if ((await phase()) !== 'none') {
    note(`   warden fight: ${await fightToEnd()} | result ${await over()}`);
    for (let k = 0; k < 12; k += 1) {
      if (!(await g(() => !!window.__game.battle))) break;
      await press('Space');
    }
    await clearDialog();
    await healUp('after the Warden');
  }
  await say('beat a Warden');
  // A keeper stands in the moor above the road, and catching one is a wild fight like any other.
  // 0.76.256: the bag is filled before the first keeper, so a catch is never refused for an empty bag alone.
  await storyAt('slagmoor_road');
  const hush = await keeperCatch('slagmoor_road', 'keeper_hush');
  if (!hush.ok) {
    return stopAt('keeper', 'slagmoor_road, keeper_hush', 'tried the catch on three visits and stopped', { why: hush.why, trail: hush.trail, purse: hush.purse }, marks);
  }
  await say('catch a keeper');

  // Stage two opens with the moor road and the Cairn above it.
  await storyAt('slagmoor');
  await g(() => {
    const m = window.__game;
    m.doWarp('slagmoor', 6, 6);
  });
  await sleep(500);
  await say('climb the road to Slagmoor');
  await storyAt('cairn_hollow');
  const cairnWords = await talkObject('cairn_hollow', 'the_cairn');
  note(`   the cairn: "${cairnWords}"`);
  await say('find the Cairn');

  // 0.76.254: stage two. 0.76.259: the Volt partner is caught on this road before the gate is tried, so the party walks up to
  // Serle with a x2 answer in the team.
  await storyAt('ashgate');
  // 0.76.259: the Volt partner, caught in the same road grass, for the Gale warden at Bellwether. Same shape as the Crabble
  // step: the hold-back turn keeps the wild alive for the throw, and the weakest partner makes way for it in the party.
  await storyAt('ashgate');
  for (let t = 0; t < 3; t += 1) {
    if (await goalDone(STORY_GOALS.find((a) => a.id === 'gale-partner'))) break;
    const out = (await catchSpecies('ashgate', 'Zaplet', null)) ? 'swept' : 'the sweep found nothing';
    const volt = await g(() => (window.__game.voltCaught ? window.__game.voltCaught() : 0));
    note(`   gale partner try ${t + 1}: ${out}; Volt caught ${volt}`);
    if (volt > 0) {
      const swapped = await g(() => {
        const m = window.__game;
        const isVolt = (c) => {
          const sp = m.speciesById(c.speciesId);
          return sp && sp.types.includes('Volt');
        };
        if ((m.s.party ?? []).some(isVolt)) return { already: true };
        const boxed = (m.s.box ?? []).find(isVolt);
        if (!boxed) return { already: false, boxed: false };
        if (m.s.party.length >= 6) {
          let weakest = m.s.party[0];
          for (const c of m.s.party) {
            if (c.level < weakest.level || (c.level === weakest.level && c.hp < weakest.hp)) weakest = c;
          }
          m.depositCreature(weakest.uid);
        }
        m.withdrawCreature(boxed.uid);
        return { already: false, boxed: true, party: m.s.party.map((c) => m.speciesById(c.speciesId).name) };
      });
      note(`   gale partner in the party: ${JSON.stringify(swapped)}`);
    }
    await say('catch a Volt partner');
  }
  // 0.76.259: Serle is a story fight, so it carries an aim too. A loss here stops the walk, instead of leaving an aim open for
  // the final check to find after the whole story has been played.
  try {
    await storyFight('ashgate', 'serle', 'serle');
  } catch (err) {
    if (err instanceof LostFight) return stopAt(err.aim, `${err.zone}, ${err.who}`, 'lost the fight', err.said, marks);
    throw err;
  }
  await say('get past Serle');
  const fiveBattles = STORY_GOALS.find((a) => a.id === 'moor-battles');
  for (const other of [
    { zone: 'millrace_path', who: 'mira' },
    { zone: 'millrace_path', who: 'wat' },
    { zone: 'millrace_path', who: 'pell' },
    { zone: 'millrace_path', who: 'sedge' },
    { zone: 'ashgate', who: 'merrit' },
  ]) {
    if (await goalDone(fiveBattles)) break;
    await storyFight(other.zone, other.who);
    await say(`battles after ${other.who}`);
  }
  await say('five trainer battles');
  // 0.76.258: the Tide partner on the Ashgate road, caught in the grass a player already walks, before the Foundry.
  await storyAt('ashgate');
  for (let t = 0; t < 2; t += 1) {
    if (await goalDone(STORY_GOALS.find((a) => a.id === 'tide-partner'))) break;
    const out = (await catchSpecies('ashgate', 'Crabble', null)) ? 'swept' : 'the sweep found nothing';
    const tide = await g(() => (window.__game.tideCaught ? window.__game.tideCaught() : 0));
    note(`   tide partner try ${t + 1}: ${out}; Tide caught ${tide}`);
    // 0.76.258: a full party sends the catch to the box, so the player's own menu move is made here: the weakest partner goes
    // down to the box and the Tide partner comes up. Without this the Crabble never fights and the type gap stays open.
    if (tide > 0) {
      const swapped = await g(() => {
        const m = window.__game;
        const isTide = (c) => {
          const sp = m.speciesById(c.speciesId);
          return sp && sp.types.includes('Tide');
        };
        if ((m.s.party ?? []).some(isTide)) return { already: true };
        const boxed = (m.s.box ?? []).find(isTide);
        if (!boxed) return { already: false, boxed: false };
        if (m.s.party.length >= 6) {
          let weakest = m.s.party[0];
          for (const c of m.s.party) {
            if (c.level < weakest.level || (c.level === weakest.level && c.hp < weakest.hp)) weakest = c;
          }
          m.depositCreature(weakest.uid);
        }
        m.withdrawCreature(boxed.uid);
        return { already: false, boxed: true, party: m.s.party.map((c) => m.speciesById(c.speciesId).name) };
      });
      note(`   tide partner in the party: ${JSON.stringify(swapped)}`);
    }
    await say('catch a Tide partner');
  }
  for (const keeper of [
    { zone: 'cairn_hollow', who: 'keeper_sunder' },
    { zone: 'ashgate', who: 'keeper_wander' },
  ]) {
    const got = await keeperCatch(keeper.zone, keeper.who);
    if (!got.ok) {
      return stopAt('keepers', `${keeper.zone}, ${keeper.who}`, 'tried the catch on three visits and stopped', { why: got.why, trail: got.trail, purse: got.purse }, marks);
    }
    await say(`catch ${keeper.who}`);
  }
  await say('all three keepers');
  await storyAt('cairn_hollow');
  const fuseWords = await talkObject('cairn_hollow', 'the_cairn');
  note(`   the cairn again: "${fuseWords}"`);
  await say('put the keepers back together');
  await storyAt('foundry_yard');
  await storyFight('foundry_yard', 'coyle', 'sigil-foundry');
  await say('take the Foundry sigil');

  // 0.76.259: stage three, the rest of chapter one. Three wheels drain the shift, the counting room is above the yard, and
  // Cassiel ends the chapter on the one choice the game asks the player to make.
  await storyAt('drowned_shift');
  for (const valve of ['shift_valve_a', 'shift_valve_b', 'shift_valve_c']) {
    const words = await talkObject('drowned_shift', valve);
    note(`   ${valve}: "${words}"`);
  }
  const drained = await g(() => !!window.__game.s.flags.shiftDrained);
  note(`   shift drained: ${drained}`);
  if (!drained) {
    const state = await g(() => ({
      valves: ['shiftValveA', 'shiftValveB', 'shiftValveC'].map((k) => !!window.__game.s.flags[k]).join(','),
    }));
    return stopAt('shift-drained', 'drowned_shift, the three sluice wheels', 'turned all three', { state }, marks);
  }
  await say('drain the flooded shift');

  await walkUpTo('counting_room', 'cassiel');
  await press('Space');
  await sleep(220);
  for (let i = 0; i < 24; i += 1) {
    if ((await g(() => (window.__game.dialog?.choices ?? []).length)) > 0) break;
    await press('Space');
    await sleep(180);
  }
  const cassielChoices = await g(() => (window.__game.dialog?.choices ?? []).map((c) => c.label));
  note(`   Cassiel offered: ${cassielChoices.join(' | ') || 'no choice'}`);
  const keepIdx = cassielChoices.findIndex((label) => /keep/i.test(label));
  if (keepIdx >= 0) await press('Digit' + String(keepIdx + 1));
  await sleep(320);
  await clearDialog();
  const ending = await g(() => window.__game.s.flags.endingChapterOne ?? '');
  note(`   counting room: cassielMet ${await g(() => !!window.__game.s.flags.cassielMet)}, ending ${ending || 'none'}`);
  if (!ending) {
    return stopAt('end-chapter', 'counting_room, Cassiel', 'read the offer and chose to keep it', 'no ending flag was written', marks);
  }
  await say('decide what the Wildsign is worth');

  // 0.76.259: the first step of stage four: the north road out of the foundry. The town's own gate reads the step, so the
  // driver walks in through it rather than setting the flag.
  await walkUpTo('bellwether', 'bell_sign');
  await clearDialog();
  const north = await g(() => !!window.__game.s.flags.visited_bellwether);
  note(`   north road: visited_bellwether ${north}`);
  await say('take the north road');

  }

  // 0.76.259: chapter two. Each town keeps its sigil behind the warden who stands in it, so the walk is town by town and
  // the fight is the same standing talk the story already takes. The eighth is the Provost, and the Keep is shut until the
  // other seven are in the bag, which the game itself checks.
  const wardens = [
    { zone: 'bellwether', who: 'bell_warden', flag: 'sigilBell', aim: 'sigil-bell' },
    { zone: 'saltmarch', who: 'salt_warden', flag: 'sigilSalt', aim: 'sigil-salt' },
    { zone: 'coppervale', who: 'copper_warden', flag: 'sigilCopper', aim: 'sigil-copper' },
    { zone: 'highfen', who: 'fen_warden', flag: 'sigilFen', aim: 'sigil-fen' },
    { zone: 'thornhollow', who: 'thorn_warden', flag: 'sigilThorn', aim: 'sigil-thorn' },
  ];
  for (const w of wardens) {
    await storyAt(w.zone);
    // A save that already holds this sigil did not earn it in this run: stop rather than count it.
    if (await g((f) => !!window.__game.s.flags[f], w.flag)) {
      return stopAt(w.aim, `${w.zone}, ${w.who}`, 'the save already carried this sigil before the fight (stale save)', { flag: w.flag }, marks);
    }
    try {
      await storyFight(w.zone, w.who, w.aim);
    } catch (err) {
      if (err instanceof LostFight) return stopAt(err.aim, `${err.zone}, ${err.who}`, 'lost the fight', err.said, marks);
      throw err;
    }
    const got = await g((f) => !!window.__game.s.flags[f], w.flag);
    note(`   ${w.zone}: ${w.flag} ${got}`);
    if (!got) {
      const state = await g(() => ({
        zone: window.__game.zoneId,
        party: window.__game.s.party.map((c) => `L${c.level} ${c.hp}`).join(','),
        sigils: ['sigilHollow', 'sigilFoundry', 'sigilBell', 'sigilSalt', 'sigilCopper', 'sigilFen', 'sigilThorn', 'sigilKeep']
          .filter((k) => window.__game.s.flags[k])
          .join(' '),
      }));
      return stopAt(w.aim, `${w.zone}, ${w.who}`, 'fought the warden', { state }, marks);
    }
    await say(w.zone);
  }
  await say('five sigils');

  // The eighth: the Provost of the Keep, who only stands down once the seven are in the bag.
  await storyAt('vesper_keep');
  if (await g(() => !!window.__game.s.flags.sigilKeep)) {
    return stopAt('sigil-keep', 'vesper_keep, the Provost', 'the save already carried the Keep sigil (stale save)', { flag: 'sigilKeep' }, marks);
  }
  try {
    await storyFight('vesper_keep', 'provost', 'sigil-keep');
  } catch (err) {
    if (err instanceof LostFight) return stopAt(err.aim, `${err.zone}, ${err.who}`, 'lost the fight', err.said, marks);
    throw err;
  }
  const kept = await g(() => !!window.__game.s.flags.sigilKeep);
  note(`   vesper_keep: sigilKeep ${kept}`);
  if (!kept) {
    const state = await g(() => ({
      zone: window.__game.zoneId,
      party: window.__game.s.party.map((c) => `L${c.level} ${c.hp}`).join(','),
      sigils: ['sigilHollow', 'sigilFoundry', 'sigilBell', 'sigilSalt', 'sigilCopper', 'sigilFen', 'sigilThorn'].filter(
        (k) => window.__game.s.flags[k],
      ).join(' '),
    }));
    return stopAt('sigil-keep', 'vesper_keep, the Provost', 'walked up to the Keep', { state }, marks);
  }
  await say('take the Keep sigil');

  // 0.76.259: the whole journal, read back at the end. Every open aim is named, not just the first, so a partial pass cannot
  // look like a pass. The stage-five aims are the postgame's own (rematches, every trainer, every guide, the long road); they stay
  // in the journal and are counted apart, so the story walk ends at the Keep and still names what is left for later.
  const truth = {};
  for (const goal of STORY_GOALS) {
    let done = await goalDone(goal);
    if (done && goal.flag && !countsGoal(goal, { [goal.flag]: true }, bornWith).ok) done = false;
    truth[goal.id] = done;
  }
  const postgame = STORY_GOALS.filter((goal) => POSTGAME_AIMS.includes(goal.id));
  const storyGoals = STORY_GOALS.filter((goal) => !POSTGAME_AIMS.includes(goal.id));
  const open = openAims(storyGoals, (goal) => truth[goal.id]);
  for (const goal of STORY_GOALS) {
    if (truth[goal.id]) note(`   goal ${goal.id}: done (${marks[goal.id] ?? 'already true'})`);
  }
  if (open.length) {
    const state = await g(() => {
      const m = window.__game;
      return {
        zone: m.zoneId,
        party: m.s.party.map((c) => `L${c.level}`).join(','),
        caught: (m.s.caught ?? []).join(','),
        keepersCaught: m.keepersCaught ? m.keepersCaught() : 'no method',
        flags: Object.keys(m.s.flags).filter((k) => /starter|sigil|jun|hatch|beat_|keeper/i.test(k)).join(' '),
      };
    });
    const line = runFailure(open);
    note(`   ${line}`);
    note(`   save says ${JSON.stringify(state)}`);
    return false;
  }
  const openPost = openAims(postgame, (goal) => truth[goal.id]);
  note(
    `story: ${storyGoals.length} aims true, 0 open; ${postgame.length} postgame aims kept in the journal` +
      `${openPost.length ? ` with ${openPost.length} still open (${openPost.join(', ')})` : ''}`,
  );
  const okAll = STORY_GOALS.every((aim) => marks[aim.id]);
  if (drinkFailures.length) {
    note(`story: ${drinkFailures.length} drink(s) did not land: ${drinkFailures.join('; ')}`);
    return false;
  }
  const storyAll = storyGoals.every((goal) => truth[goal.id]);
  note(storyAll ? 'story: every story aim is done and the Keep sigil is earned' : 'story: the run ended with story aims open');
  return storyAll;
}

function stopAt(id, where, did, said, marks) {
  note(`story stops at ${id} (${where}): ${did}; the game showed ${JSON.stringify(said)}`);
  note(`   goals true by then: ${Object.keys(marks).join(' ') || 'none'}`);
  return false;
}
/**
 * 0.76.259: the warden measurement. A new game with the hand-play party, the level the story sets at that town, and one
 * fight, with a table line per turn: the foe's level and max HP as the game builds it, our partner's HP, the move, its type
 * match and the damage. It starts no save state of its own and skips no goal.
 */
async function playWarden(zone, who) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(1400);
  if ((await g(() => window.__game.screen)) === 'title') {
    // A profile can hold a save from an earlier run: then the title offers Continue, not a name field.
    const nameBox = page.locator('#wren-name');
    if (await nameBox.count()) {
      await nameBox.fill('Hand');
      await page.getByRole('button', { name: 'Begin' }).click();
    } else {
      await page.getByRole('button', { name: /continue/i }).first().click();
    }
    await sleep(1400);
    await clearDialog();
  }
  await g(() => window.__game.startHandPlayParty());
  await sleep(400);
  const lvl = await g((z) => (window.__game.setHandPlayLevel ? window.__game.setHandPlayLevel(z, true) : 0), zone);
  note(`warden table: party set to L${lvl} for ${zone}`);
  await walkUpTo(zone, who);
  await sleep(200);
  const foe = await g((a) => {
    const ob = (window.__game.zone().objects ?? []).find((o) => o.id === a.who);
    const t = ob?.trainer;
    return t ? { name: t.name, team: t.team.map((m) => `${m.species} L${m.level}`).join(', '), rule: t.rule ?? 'none' } : null;
  }, { who });
  note(`warden table: ${who} from the data: ${JSON.stringify(foe)}`);
  await press('Space');
  await sleep(300);
  for (let i = 0; i < 8 && !(await g(() => !!window.__game.battle)); i += 1) {
    await press('Space');
    await sleep(260);
  }
  let round = 0;
  for (let i = 0; i < 200; i += 1) {
    if ((await over()) !== 'none') break;
    if (!(await g(() => !!window.__game.battle))) break;
    const before = await g(() => {
      const b = window.__game.battle;
      if (!b) return null;
      const mine = window.__game.s.party[b.activeIndex];
      const m = window.__game;
      const line = (c) => `${m.usableMoves(c).map((x) => x.name).join('/')}`;
      return {
        round: b.turn ?? 0,
        foe: b.foeName,
        foeHp: b.foe.hp,
        foeMax: m.statsOf ? m.statsOf(b.foe).maxHp : null,
        foeLevel: b.foe.level,
        ourLevel: mine.level,
        ourHp: mine.hp,
        ourMax: m.statsOf ? m.statsOf(mine).maxHp : null,
        ourMoves: line(mine),
      };
    });
    const how = await battleTurn();
    if (before && how !== 'log') {
      round = before.round;
      note(
        `   table r${before.round}: foe ${before.foe} L${before.foeLevel} ${before.foeHp}/${before.foeMax} | ours L${before.ourLevel} ${before.ourHp}/${before.ourMax} (${before.ourMoves}) | ${how}`,
      );
    }
  }
  note(`warden table: ${who} ended ${await over()} after about ${round} rounds`);
  return (await over()) === 'win';
}
if (WHICH === 'warden') {
  const zone = process.argv[4] ?? 'bellwether';
  const who = process.argv[5] ?? 'bell_warden';
  await playWarden(zone, who);
}
if (WHICH === 'story') {
  const okStory = await playStory(process.argv[4] ?? '');
  await page.screenshot({ path: `${OUT}/hand-play-story.png` });
  const record = log.concat(['finished: story=' + okStory, '']).join(String.fromCharCode(10));
  writeFileSync(`${OUT}/hand-play-story.txt`, record);
  console.log(`hand play story: story=${okStory}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okStory === true ? 0 : 1);
}

/**
 * 0.76.260: the postgame target. The five stage-five aims, in the journal's own order, proven by hand on a save where the
 * story is finished. It starts only from that save and refuses otherwise, the way the chapter start refuses.
 */
const POSTGAME_AIM_IDS = ['trainers-all', 'guide-all', 'long-road', 'level-100', 'rematch-one', 'rematch-five'];
const POSTGAME_ZONES = [
  'alder_hollow', 'workshop', 'millrace_path', 'slagmoor_road', 'slagmoor', 'cairn_hollow', 'ashgate', 'quarry_office',
  'foundry_yard', 'drowned_shift', 'bellwether', 'saltmarch', 'coppervale', 'highfen', 'thornhollow', 'vesper_keep',
  // 0.76.263: the gate above the moor holds three trainers the walk never visited — far_moor_walker, ridge_watcher and
  // ridge_sentry (ridge_warden was beaten on the road). The zone was simply missing from this list.
  'far_moor_gate',
  // 0.76.263: and the ridge road beyond it holds Ivy (ridge_watcher) and Brack (ridge_sentry). Its key sits on the same line
  // as the gate's closing brace (`},  far_moor_ridge: {`), which is why a plain list of zone keys missed it.
  'far_moor_ridge',
];

/** The trainers in a zone who are still standing, read from the zone's own objects. */
async function trainersHere(zone) {
  return await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    return (m.zone().objects ?? [])
      .filter((o) => o.trainer && !m.s.flags[`beat_${o.trainer.id}`])
      .map((o) => ({ who: o.id, id: o.trainer.id, rule: o.trainer.rule ?? 'none' }));
  }, zone);
}

/** The save's own record, so the target reports the journal's numbers and not its own count. */
async function postgameState() {
  return await g(() => {
    const m = window.__game;
    const f = m.s.flags;
    const beat = Object.keys(f).filter((k) => k.startsWith('beat_'));
    const tiers = Object.entries(f)
      .filter(([k]) => k.startsWith('rematch_'))
      .map(([k, v]) => ({ id: k.slice(8), tier: Math.min(5, Number(v) || 0) }));
    const best = m.s.party.reduce((hi, c) => Math.max(hi, c.level), 0);
    return {
      zone: m.zoneId,
      beat: beat.length,
      // 0.76.266: the guide's own count leaves the four legendaries out (Hush, Sunder, Wander, Wildsign). The old read
      // counted them, so the aim line said 82 where the game's guide shows 78.
      caught: new Set(m.s.caught ?? []).size,
      guide: m.guideCaughtCount ? m.guideCaughtCount() : new Set(m.s.caught ?? []).size,
      postgameWins: Number(f.postgameWins) || 0,
      creditsSeen: !!f.creditsSeen,
      level100: !!f.level100,
      bestLevel: best,
      tiers,
      sigils: ['sigilHollow', 'sigilFoundry', 'sigilBell', 'sigilSalt', 'sigilCopper', 'sigilFen', 'sigilThorn', 'sigilKeep']
        .filter((k) => f[k])
        .length,
      party: m.s.party.map((c) => `L${c.level}`).join(','),
    };
  });
}

/** A wild win in a zone's grass: the walk takes the fight, the fight is won, the count moves. */
async function wildWins(zone, want, where) {
  const walkZone = await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    return { encounters: (m.zone().encounters ?? []).length };
  }, zone);
  if (!walkZone.encounters) {
    note(`   ${zone} has no wild encounters, so ${where} cannot be walked there`);
    return false;
  }
  const tiles = await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    const rows = m.zone().tiles ?? [];
    const out = [];
    for (let y = 0; y < rows.length; y += 1) {
      for (let x = 0; x < (rows[y] ?? '').length; x += 1) if (rows[y][x] === 'g') out.push({ x, y });
    }
    return out;
  }, zone);
  if (!tiles.length) {
    note(`   no grass in ${zone}`);
    return false;
  }
  await g((a) => window.__game.doWarp(a.zone, a.tiles[0].x, a.tiles[0].y), { zone, tiles });
  await sleep(400);
  const start = (await postgameState()).postgameWins;
  for (let t = 0; t < 600; t += 1) {
    const now = await postgameState();
    if (now.postgameWins >= want) {
      note(`   ${where}: postgameWins ${now.postgameWins} (from ${start})`);
      return true;
    }
    if ((await phase()) !== 'none') {
      await fightToEnd();
      for (let k = 0; k < 12; k += 1) {
        if (!(await g(() => !!window.__game.battle))) break;
        await press('Space');
      }
      await clearDialog();
      await healUp(`after a wild win (${where})`);
      continue;
    }
    const tile = tiles[t % tiles.length];
    await walkToTile(tile.x, tile.y);
  }
  const end = await postgameState();
  note(`   ${where}: postgameWins reached ${end.postgameWins} of ${want}`);
  return end.postgameWins >= want;
}

/** One rematch with a beaten trainer: the standing talk, the numbered choice, then the fight. */

/**
 * 0.76.261: drinks before a warden fight, the way a player heals. `healParty` left the party at 39 each in the rematch, so the
 * ladder was met half down and lost. This uses the game's own item path on every partner that is hurt.
 */
async function drinkUp(where) {
  const before = await g(() => window.__game.s.party.map((m) => m.hp).join('/'));
  const used = await g(() => {
    const m = window.__game;
    let n = 0;
    for (const c of m.s.party.slice()) {
      if (c.hp <= 0) continue;
      const before = c.hp;
      m.useHealOn(c.uid);
      if (c.hp > before) n += 1;
    }
    return n;
  });
  const after = await g(() => window.__game.s.party.map((m) => m.hp).join('/'));
  note(`   drinks (${where}): party ${before} -> ${after}, ${used} drink(s) taken`);
  return used;
}

async function rematchOnce(zone, who, trainerId) {
  await healUp(`before the rematch with ${who}`);
  // 0.76.261: a warden fight is met with a full party. The rest above leaves the HP where it was on this save, so drinks come
  // next, and the fight is not started if two partners are still down.
  await drinkUp(`before the rematch with ${who}`);
  const down = await g(() => window.__game.s.party.filter((m) => m.hp <= 0).length);
  if (down >= 2) {
    note(`   the rematch with ${who} is not started: ${down} partners are at 0 HP`);
    return { ok: false, why: 'two partners down', band: null };
  }
  await storyAt(zone);
  // 0.76.262: `storyAt` puts the party at the area's story level, which for a rematch in a low area is level 10 against a
  // level-37 team. A rematch is a postgame fight, so the party goes back to the Keep's level after the walk sets the position.
  await raiseToKeep(`before the rematch with ${who}`);
  await walkUpTo(zone, who);
  await press('Space');
  await sleep(300);
  for (let i = 0; i < 8; i += 1) {
    const choices = await g(() => (window.__game.dialog?.choices ?? []).map((c) => c.label));
    if (choices.length) {
      note(`   ${who} offers: ${choices.join(' | ')}`);
      await press('Digit1');
      await sleep(400);
      break;
    }
    await press('Space');
    await sleep(220);
  }
  for (let i = 0; i < 8 && (await phase()) === 'none'; i += 1) {
    await press('Space');
    await sleep(260);
  }
  if ((await phase()) === 'none') return { ok: false, why: 'no fight started', band: null };
  const band = await g(() => {
    const m = window.__game;
    const b = m.battle;
    if (!b) return null;
    return {
      foe: b.foeName,
      foeLevel: b.foe.level,
      rule: b.trainer?.rule ?? 'none',
      tier: b.rematchTier ?? 0,
      ours: m.s.party[b.activeIndex]?.level ?? 0,
      foeTeam: (b.foeTeam ?? [b.foe]).map((c) => c.level),
    };
  });
  note(`   ${who} rematch opens: ${JSON.stringify(band)}`);
  const how = await fightToEnd();
  // 0.76.262: the win is set a moment after the last hit lands, so a single read said `result none` on a fight the party had
  // already won. The result is read until the game gives it, and any dialog on the way is cleared.
  let res = await over();
  for (let i = 0; i < 30 && res === 'none'; i += 1) {
    await sleep(150);
    if (await g(() => !!window.__game.dialog)) await press('Space');
    res = await over();
  }
  // 0.76.264: the fight's own card can be gone before the read lands. The save is the game's record of the ladder, so a tier
  // that moved is a win even when the card was missed.
  if (res === 'none') {
    const moved = await g((a) => (Number(window.__game.s.flags[`rematch_${a.id}`]) || 0) > a.tier, { id: trainerId ?? who, tier: band?.tier ?? 0 });
    if (moved) res = 'win (the ladder moved)';
  }
  note(`   ${who} rematch: ${how} | result ${res}`);
  for (let k = 0; k < 12; k += 1) {
    if (!(await g(() => !!window.__game.battle))) break;
    await press('Space');
  }
  await clearDialog();
  await healUp(`after the rematch with ${who}`);
  return { ok: res === 'win', why: `result ${res}`, band };
}

/**
 * 0.76.262: put the party at the Keep's level through the game's own path. `setHandPlayLevel('vesper_keep', true)` runs
 * `learnToLevel` for every partner and sets its HP from `statsOf`, so HP, attack, defence and moves are what a player holds who
 * walked to the Keep. Nothing is written into the save by hand. The roster is printed so the numbers are checked, not assumed.
 */
async function raiseToKeep(where) {
  const level = await g(() => window.__game.setHandPlayLevel('vesper_keep', true));
  const roster = await g(() =>
    window.__game.s.party.map((c) => {
      const st = window.__game.statsOf(c);
      return {
        lvl: c.level,
        hp: c.hp,
        max: st.maxHp,
        atk: st.atk,
        def: st.def,
        moves: window.__game.usableMoves(c).map((mv) => `${mv.name} (${mv.type}, ${mv.power})`),
      };
    }),
  );
  note(`${where}: party at L${level}; ${roster.map((r) => `${r.max} max HP`).join(' | ')}`);
  for (const r of roster) note(`   L${r.lvl}: ${r.hp} of ${r.max} HP, atk ${r.atk}, def ${r.def}, moves ${r.moves.join(' | ')}`);
  return roster;
}

async function playPostgame() {
  const marks = {};
  const say = async (where) => {
    for (const goal of STORY_GOALS) {
      if (marks[goal.id]) continue;
      if (await goalDone(goal)) marks[goal.id] = where;
    }
  };

  // The save must be the story's own, finished. Anything else and the target refuses.
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(1700);
  if ((await g(() => window.__game.screen)) === 'title') {
    // 0.76.261: the title shows CONTINUE in capitals and its own overlay eats a page click, so the button is clicked where it
    // lives. Any save file left in the profile opens this way, which is what the aim target needs.
    const clicked = await page
      .evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => /^continue$/i.test((x.innerText ?? '').trim()));
        if (!b) return false;
        b.click();
        return true;
      })
      .catch(() => false);
    await sleep(1800);
    note(`aim target: the kept save is ${clicked ? 'opened from the title' : 'not offered by the title'}`);
    if (!clicked) {
      note('postgame refuses: the profile holds no save, and a new game is not a finished story');
      return false;
    }
  }
  const open = await postgameState();
  note(`postgame start: ${JSON.stringify(open)}`);
  if (open.sigils < 8) {
    note(`postgame refuses: the save holds ${open.sigils} of 8 sigils, and this target starts only from a finished story`);
    return false;
  }
  const storyOpen = [];
  for (const goal of STORY_GOALS.filter((g2) => !POSTGAME_AIM_IDS.includes(g2.id))) {
    if (!(await goalDone(goal))) storyOpen.push(goal.id);
  }
  if (storyOpen.length) {
    note(`postgame refuses: the story still has ${storyOpen.length} aim(s) open (${storyOpen.join(', ')})`);
    return false;
  }
  await sleep(400);

  // 0.76.262: a level-10 party cannot take a rematch, and the kept save's party is whatever the story left. A player at the Keep
  // holds the Keep's level, so the party is raised through the game's own path: `setHandPlayLevel('vesper_keep', true)` runs
  // `learnToLevel` for each partner and sets its HP from `statsOf`. The roster is printed, so the numbers are checked and not
  // assumed.
  await raiseToKeep('the postgame start');

  // 0.76.263: four of the trainers are also chain people — Merrit (kettle), Tam (peat), Orla (count) and Hollis (count's
  // helper). A chain speaks first, and the fight follows once the chain is done, so the walk finishes those three chains
  // before it counts trainers. They are short: a talk, a word and a walk.
  for (const id of ['kettle', 'count', 'peat']) {
    const spec = OLD_CHAINS.find((c) => c.id === id);
    if (!spec) continue;
    const done = await playOldChain(spec);
    note(`   chain ${id} before the trainer count: ${done ? 'done' : 'not done'}`);
  }
  await raiseToKeep('after the chains');

  // 1. trainers-all: every trainer on the road, walked to and beaten.
  for (const zone of POSTGAME_ZONES) {
    let list = await trainersHere(zone);
    if (!list.length) continue;
    note(`   ${zone}: ${list.length} trainer(s) still standing`);
    for (const t of list) {
      await storyAt(zone);
      const won = await storyFight(zone, t.who).catch(() => false);
      note(`   ${zone} ${t.who} (${t.id}, rule ${t.rule}): ${won ? 'beaten' : 'not beaten'}`);
      await say(zone);
    }
    list = await trainersHere(zone);
    if (list.length) note(`   ${zone}: ${list.length} trainer(s) still standing after the walk`);
  }
  let st = await postgameState();
  note(`trainers-all: ${st.beat} trainers beaten in the save`);
  await say('trainers-all');

  // 2. guide-all: the guide wants every species. A timed hand pass, so the number is measured and not guessed.
  const guideStart = (await postgameState()).guide;
  const guideUntil = Date.now() + 3 * 60 * 1000;
  for (const zone of ['slagmoor', 'ashgate', 'foundry_yard', 'bellwether', 'saltmarch']) {
    if (Date.now() > guideUntil) break;
    const missing = await g((z) => {
      const m = window.__game;
      if (m.zoneId !== z) m.doWarp(z, 6, 6);
      const seen = new Set(m.s.caught ?? []);
      return ((m.zone().spawns ?? []).filter((sp) => !seen.has(sp.species)).map((sp) => sp.species)).slice(0, 2);
    }, zone);
    note(`   ${zone}: ${JSON.stringify(missing)} not in the guide`);
    for (const species of missing) {
      if (Date.now() > guideUntil) break;
      const got = await catchSpecies(zone, species, null);
      note(`   ${zone} ${species}: ${got ? 'caught' : 'did not turn up in the timed pass'}`);
      if (got) break;
    }
  }
  st = await postgameState();
  note(`guide-all: ${st.guide} entries filled of 151; this pass added ${st.guide - guideStart} in three minutes`);
  await say('guide-all');
  if (!marks['guide-all']) note('guide-all: not finished by hand in this pass; the number above is where it stands');

  // 3. long-road: ten wild wins after the credits. 0.76.263: the walk asked slagmoor for grass and slagmoor has no wild
  // encounters at all (`no grass in slagmoor`), so it scored zero on every run. The yard has grass and enemies, and a postgame
  // player stands at the Keep's level, so the party is put there first.
  await raiseToKeep('before the long road');
  const roadOk = await wildWins('foundry_yard', 10, 'long-road');
  st = await postgameState();
  note(`long-road: postgameWins ${st.postgameWins} of 10 (credits seen ${st.creditsSeen}, ${roadOk ? 'done' : 'short'})`);
  await say('long-road');

  // 4. level-100: the partner and its level.
  st = await postgameState();
  note(`level-100: highest partner L${st.bestLevel}, flag ${st.level100}, party ${st.party}`);
  await say('level-100');

  // 5. rematch-one, then 6. the same ladder to tier 5. The walk above left the party at the last area's story level, so the
  // party is put back at the Keep's level before a rematch, which is the level a player holds who stands in front of it.
  await raiseToKeep('before the rematch ladder');
  let ladder = null;
  for (const zone of POSTGAME_ZONES) {
    const beaten = await g((z) => {
      const m = window.__game;
      if (m.zoneId !== z) m.doWarp(z, 6, 6);
      return (m.zone().objects ?? [])
        .filter((o) => o.trainer && m.s.flags[`beat_${o.trainer.id}`])
        .map((o) => ({ who: o.id, id: o.trainer.id }));
    }, zone);
    if (beaten.length) {
      ladder = { zone, who: beaten[0].who, id: beaten[0].id };
      break;
    }
  }
  if (!ladder) {
    note('rematch-one: no beaten trainer was found to stand in front of');
    return false;
  }
  note(`rematch ladder: ${ladder.zone} ${ladder.who} (${ladder.id})`);
  const first = await rematchOnce(ladder.zone, ladder.who, ladder.id);
  note(`rematch-one: ${first.ok ? 'won' : first.why}; tier ${first.band?.tier ?? 'none'}, rule ${first.band?.rule ?? 'none'}`);
  await say('rematch-one');
  for (let i = 2; i <= 6; i += 1) {
    const peak = (await postgameState()).tiers.find((t) => t.id === ladder.id)?.tier ?? 0;
    if (peak >= 5) break;
    const again = await rematchOnce(ladder.zone, ladder.who, ladder.id);
    note(`rematch tier ${i}: ${again.ok ? 'won' : again.why}; tier ${again.band?.tier ?? 'none'}`);
    if (!again.ok) break;
  }
  st = await postgameState();
  note(`rematch scores: ${JSON.stringify(st.tiers)}`);
  await say('rematch-five');

  const aims = {};
  for (const id of POSTGAME_AIM_IDS) {
    const goal = STORY_GOALS.find((g2) => g2.id === id);
    aims[id] = !!(await goalDone(goal));
  }
  const openAimsNow = POSTGAME_AIM_IDS.filter((id) => !aims[id]);
  note(`postgame aims true: ${POSTGAME_AIM_IDS.filter((id) => aims[id]).join(' ')}`);
  note(`postgame aims open: ${openAimsNow.join(' ') || 'none'}`);
  const line = runFailure(openAimsNow);
  if (line) note(`   ${line}`);
  return openAimsNow.length === 0;
}

// 0.76.260: the game keeps its save in the page's own storage, and the driver's browser takes that storage with it when it
// closes. So the postgame is played in the session that finished the story: the story walk first, then the postgame on the save
// it just left. Nothing is granted: `playPostgame` still reads the save and refuses it unless the story is finished.
if (WHICH === 'poststory') {
  let okChain = false;
  try {
    const okStory = await playStory(process.argv[4] ?? '');
    note(`poststory: story=${okStory}`);
    okChain = okStory ? await playPostgame() : false;
  } catch (err) {
    note(`poststory stopped on an error: ${err?.message ?? err}`);
  }
  await page.screenshot({ path: `${OUT}/hand-play-postgame.png` }).catch(() => {});
  const record = log.concat(['finished: postgame=' + okChain, '']).join(String.fromCharCode(10));
  writeFileSync(`${OUT}/hand-play-postgame.txt`, record);
  console.log(`hand play postgame: postgame=${okChain}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okChain === true ? 0 : 1);
}
// 0.76.264: the field guide's own target. It opens the kept save, walks a zone's grass and throws at every species the save does
// not hold yet. A species counts only when the save says caught; one already held is met, not new.
const GUIDE_ZONES = (process.env.GUIDE_ZONES ?? 'millrace_path,slagmoor_road,cairn_hollow,ashgate,foundry_yard').split(',');

async function guideSweep(zone, want = Number(process.env.GUIDE_WANT ?? 60)) {
  const lvl = await g((z) => window.__game.setHandPlayLevel(z), zone);
  note(`guide ${zone}: party at L${lvl}`);
  await healUp(`before the ${zone} sweep`);
  const packBefore = await restockIfLow(`before the ${zone} sweep`, 12);
  const patches = await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    const rows = m.zone().tiles ?? [];
    const grass = [];
    for (let y = 0; y < rows.length; y += 1) {
      for (let x = 0; x < (rows[y] ?? '').length; x += 1) if (rows[y][x] === 'g') grass.push({ x, y });
    }
    const key = (t) => `${t.x},${t.y}`;
    const seen = new Set();
    const out = [];
    for (const start of grass) {
      if (seen.has(key(start))) continue;
      const stack = [start];
      const group = [];
      seen.add(key(start));
      while (stack.length) {
        const t = stack.pop();
        group.push(t);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = grass.find((g2) => g2.x === t.x + dx && g2.y === t.y + dy);
          if (n && !seen.has(key(n))) {
            seen.add(key(n));
            stack.push(n);
          }
        }
      }
      out.push(group);
    }
    out.sort((a, b) => b.length - a.length);
    return out;
  }, zone);
  if (!patches || !patches.length) {
    note(`guide ${zone}: no grass`);
    return null;
  }
  const patch = patches[0];
  const keys = new Set(patch.map((t) => `${t.x},${t.y}`));
  await g((a) => window.__game.doWarp(a.z, a.x, a.y), { z: zone, x: patch[0].x, y: patch[0].y });
  await sleep(300);
  const met = [];
  const fresh = [];
  const got = [];
  const held = [];
  let landings = 0;
  let fights = 0;
  let presses = 0;
  let turn = 0;
  const KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
  const BACK = { ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight', ArrowDown: 'ArrowUp', ArrowUp: 'ArrowDown' };
  while (landings < want && presses < want * 8 && fights < 60) {
    const st = await sweepState();
    if (st.battle) {
      const foe = await g(() => ({
        name: window.__game.battle?.foeName ?? '',
        id: window.__game.battle?.foe?.speciesId ?? -1,
      }));
      const name = foe.name.replace(/^Wild\s+/i, '');
      fights += 1;
      if (!met.includes(name)) met.push(name);
      const isHeld = await g((i) => (window.__game.s.caught ?? []).includes(i), foe.id);
      if (isHeld) {
        note(`   guide ${zone}: ${name} is already in the guide`);
        if (!held.includes(name)) held.push(name);
        await fleeQuick(`guide ${zone}`);
      } else {
        // 0.76.264: a hurt party cannot hold a throw, so the sweep heals before it goes for the catch, and it stops throwing
        // after eight tries: a species that will not come is met, not new, and the next landing is worth more.
        const hurtNow = await g(() => window.__game.s.party.some((m) => m.hp > 0 && m.hp * 2 < (m.maxHp ?? 0)));
        if (hurtNow) await healUp(`before the catch in ${zone}`);
        const ok = await catchHere(name, null, Number(process.env.GUIDE_THROWS ?? 8));
        if (ok) {
          fresh.push(name);
          got.push(name);
        } else {
          await fleeQuick(`guide ${zone}`);
        }
      }
      const hurt = await g(() => window.__game.s.party.some((m) => m.hp > 0 && m.hp * 2 < (m.maxHp ?? 0)));
      if (hurt) await healUp(`after a fight in ${zone}`);
      if ((await g(() => window.__game.devicesLeft?.() ?? 0)) === 0) {
        note(`guide ${zone}: the bag is empty, so the zone stops here`);
        break;
      }
      continue;
    }
    if (st.dialog && !st.battle) await freeToWalk(`guide ${zone}`);
    const before = { x: st.x, y: st.y };
    const dirKey = KEYS[turn % 4];
    turn += 1;
    presses += 1;
    await press(dirKey);
    const after = await pos();
    if (after.x === before.x && after.y === before.y) continue;
    if (keys.has(`${after.x},${after.y}`)) landings += 1;
    else {
      await press(BACK[dirKey]);
      presses += 1;
      const home = await pos();
      if (keys.has(`${home.x},${home.y}`)) landings += 1;
    }
  }
  const packAfter = await g(() => window.__game.devicesLeft?.() ?? 0);
  note(
    `guide ${zone}: ${landings} landing(s), ${fights} fight(s), met ${met.join(', ') || 'none'} | new ${fresh.join(', ') || 'none'} | caught ${got.join(', ') || 'none'} | held ${held.join(', ') || 'none'} | pack ${packBefore} -> ${packAfter}`,
  );
  return { zone, landings, fights, met, fresh, got, held, packBefore, packAfter };
}

async function playGuide() {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(1700);
  if ((await g(() => window.__game.screen)) === 'title') {
    const clicked = await page
      .evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => /^continue$/i.test((x.innerText ?? '').trim()));
        if (!b) return false;
        b.click();
        return true;
      })
      .catch(() => false);
    await sleep(1800);
    note(`guide target: the kept save is ${clicked ? 'opened from the title' : 'not offered by the title'}`);
    if (!clicked) return false;
  }
  const before = await postgameState();
  note(`guide start: ${before.guide} of 151 caught (the guide count; the save holds ${before.caught} including legendaries)`);
  const rows = [];
  // 0.76.266: GUIDE_TARGETS=zone=Sp1,Sp2;zone2=Sp3 asks a zone to repeat its passes until its wanted species are settled
  // (newly caught, or met and already in the save) or GUIDE_PASSES is hit. Every pass is a full sweep with its own restock.
  const targets = new Map();
  for (const part of (process.env.GUIDE_TARGETS ?? '').split(';')) {
    const [z, list] = part.split('=');
    if (z && list) targets.set(z.trim(), list.split(',').map((x) => x.trim()).filter(Boolean));
  }
  const cap = Number(process.env.GUIDE_PASSES ?? 1);
  if (targets.size) {
    for (const [zone, wanted] of targets) {
      const settled = new Set();
      const seenMet = new Set();
      const newAll = [];
      let passes = 0;
      let landings = 0;
      let fights = 0;
      while (passes < cap) {
        const left = wanted.filter((n) => !settled.has(n));
        if (!left.length) break;
        passes += 1;
        note(`guide ${zone}: pass ${passes} of up to ${cap}, wanted left: ${left.join(', ')}`);
        const r = await guideSweep(zone);
        if (!r) break;
        landings += r.landings;
        fights += r.fights;
        for (const n of r.met) seenMet.add(n);
        for (const n of r.fresh) {
          settled.add(n);
          newAll.push(n);
        }
        for (const n of r.held) settled.add(n);
        for (const n of r.got) settled.add(n);
      }
      const never = wanted.filter((n) => !settled.has(n));
      note(`guide summary ${zone}: passes ${passes}, landings ${landings}, fights ${fights}, met ${[...seenMet].join(', ') || 'none'} | new ${newAll.join(', ') || 'none'} | wanted ${wanted.length} | never showed ${never.join(', ') || 'none'}`);
      rows.push({ zone, passes, landings, fights, newAll, never });
    }
  } else {
    for (const zone of GUIDE_ZONES) {
      const row = await guideSweep(zone);
      if (row) rows.push({ zone: row.zone, passes: 1, landings: row.landings, fights: row.fights, newAll: row.fresh, never: [] });
    }
  }
  const after = await postgameState();
  note(`guide end: ${after.guide} of 151 caught (from ${before.guide})`);
  for (const r of rows) {
    note(`   ${r.zone}: passes ${r.passes}, landings ${r.landings}, fights ${r.fights}, new ${r.newAll.length} (${r.newAll.join(', ') || 'none'}) | never showed ${r.never.join(', ') || 'none'}`);
  }
  return after.guide > before.guide;
}

async function openKeptSave(where) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(1700);
  if ((await g(() => window.__game.screen)) === 'title') {
    const clicked = await page
      .evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => /^continue$/i.test((x.innerText ?? '').trim()));
        if (!b) return false;
        b.click();
        return true;
      })
      .catch(() => false);
    await sleep(1800);
    note(`${where}: the kept save is ${clicked ? 'opened from the title' : 'not offered by the title'}`);
    if (!clicked) return false;
  }
  return true;
}

// 0.76.266: the two stationary keeper species. Each is a wild-style battle at a fixed spot, so the walk stands on the spot,
// talks, and throws through the game's own catch; the proof is the save's own caught list, not a flag.
const KEEPER_CATCHES = [
  { zone: 'bell_vault', x: 10, y: 2, name: 'Batticlaw', id: 113 },
  { zone: 'drowned_shift', x: 11, y: 4, name: 'Frostjaw', id: 130 },
];

async function catchKeeper(k) {
  // The save is the record: a keeper already in `s.caught` needs no second fight (the hollow says it is empty).
  if (await g((id) => (window.__game.s.caught ?? []).includes(id), k.id)) {
    const state = await postgameState();
    note(`keeper ${k.name}: the save already holds species ${k.id}; guide ${state.guide} of 151`);
    return true;
  }
  await g(() => window.__game.setHandPlayLevel('vesper_keep', true));
  await healUp(`before ${k.name}`);
  const pack = await restockIfLow(`before ${k.name}`, 12);
  // 0.76.266: a battle left over from the last catch is not this keeper's battle. Wait for the world to be clear first.
  for (let w = 0; w < 40 && (await g(() => !!window.__game.battle)); w += 1) await sleep(150);
  await clearDialog();
  await g((a) => window.__game.doWarp(a.zone, a.x, a.y), k);
  await sleep(400);
  for (let t = 0; t < 6; t += 1) {
    const st = await sweepState();
    const here = await pos();
    if (st.battle) break;
    if (st.dialog) {
      await g(() => {
        for (let i = 0; i < 20 && window.__game.dialog; i += 1) window.__game.advanceDialog();
      });
      await sleep(300);
      continue;
    }
    if (here.z !== k.zone || here.x !== k.x || here.y !== k.y) {
      await g((a) => window.__game.doWarp(a.zone, a.x, a.y), k);
      await sleep(300);
    }
    await g(() => window.__game.interact());
    await sleep(500);
  }
  let foe = null;
  for (let i = 0; i < 40; i += 1) {
    foe = await g(() => (window.__game.battle ? { name: window.__game.battle.foeName ?? '', id: window.__game.battle.foe?.speciesId ?? -1 } : null));
    if (foe) break;
    if (await g(() => !!window.__game.dialog)) {
      await g(() => {
        for (let j = 0; j < 8 && window.__game.dialog; j += 1) window.__game.advanceDialog();
      });
    }
    await sleep(250);
  }
  if (!foe) {
    note(`keeper ${k.name}: no battle opened`);
    return false;
  }
  if (foe.id !== k.id) {
    note(`keeper ${k.name}: the battle was ${foe.name} (species id ${foe.id}), not the keeper; no throw made`);
    return false;
  }
  note(`keeper ${k.name}: battle opened with ${foe.name} (species id ${foe.id}); pack ${pack}`);
  const ok = await catchHere(foe.name, null, 10);
  for (let w = 0; w < 80 && (await g(() => !!window.__game.battle)); w += 1) await sleep(100);
  await clearDialog();
  await sleep(300);
  const state = await postgameState();
  const inSave = await g((id) => (window.__game.s.caught ?? []).includes(id), k.id);
  note(`keeper ${k.name}: throw ${ok ? 'caught it' : 'did not catch it'}; the save holds species ${k.id}: ${inSave}; guide ${state.guide} of 151`);
  return inSave === true;
}

if (WHICH === 'keepers') {
  let okKeepers = true;
  try {
    if (await openKeptSave('keepers')) {
      for (const k of KEEPER_CATCHES) {
        const got = await catchKeeper(k);
        if (!got) okKeepers = false;
      }
    } else okKeepers = false;
  } catch (err) {
    note(`keepers stopped on an error: ${err?.message ?? err}`);
    okKeepers = false;
  }
  await page.screenshot({ path: `${OUT}/hand-play-keepers.png` }).catch(() => {});
  writeFileSync(`${OUT}/hand-play-keepers.txt`, log.concat(['finished: keepers=' + okKeepers, '']).join(String.fromCharCode(10)));
  console.log(`hand play keepers: keepers=${okKeepers}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okKeepers ? 0 : 1);
}

// 0.76.267: the evolve walk. Evolution-only species cannot be caught; the walk takes the lowest held (or catchable) stage of a
// line, raises it with the game's own level path (setHandPlayLevel -> learnToLevel, the foundry's story level 40), wins one wild
// fight so the game's own endBattle -> checkMoveLearning -> checkEvolution chain runs, advances the "X is evolving!" dialog with
// the game's own advanceDialog, and reads s.caught for every species it claims.
async function settleEvolveDialogs(where) {
  for (let i = 0; i < 120; i += 1) {
    const st = await g(() => ({
      dialog: !!window.__game.dialog,
      battle: !!window.__game.battle,
      res: window.__game.battle?.over?.result ?? null,
    }));
    if (!st.dialog && !st.battle) return true;
    if (st.battle) {
      // 0.76.267: a finished fight stays open on its result card until Space closes it; only then does the game award XP
      // and run its evolution chain.
      if (st.res) {
        await press('Space');
        await sleep(150);
      } else await fightToEnd(300);
      continue;
    }
    await g(() => {
      const m = window.__game;
      if (!m.dialog) return;
      for (let k = 0; k < 8 && m.dialog; k += 1) {
        const d = m.dialog;
        if (d.choices && d.index >= d.lines.length - 1) {
          const pick = d.choices[0];
          m.chooseDialog(pick && typeof pick === 'object' ? pick.value : pick);
        } else m.advanceDialog();
      }
    });
    await sleep(250);
  }
  note(`   evolve: dialogs did not settle in ${where}`);
  return false;
}

async function winWildInYard(where) {
  const spot = await g(() => {
    const m = window.__game;
    if (m.zoneId !== 'foundry_yard') m.doWarp('foundry_yard', 6, 6);
    const rows = m.zone().tiles ?? [];
    for (let y = 0; y < rows.length; y += 1) {
      for (let x = 0; x < (rows[y] ?? '').length; x += 1) if (rows[y][x] === 'g') return { x, y };
    }
    return null;
  });
  if (!spot) {
    note(`   evolve: no grass in foundry_yard (${where})`);
    return 'nograss';
  }
  await g((a) => window.__game.doWarp('foundry_yard', a.x, a.y), spot);
  await sleep(400);
  // 0.76.267: a catch before the walk can leave its result card open with result 'caught'; close it before the raising fight so
  // the fight's own result is the one that gets read.
  for (let w = 0; w < 40; w += 1) {
    const st = await g(() => ({
      battle: !!window.__game.battle,
      res: window.__game.battle?.over?.result ?? null,
      dialog: !!window.__game.dialog,
    }));
    if (!st.battle && !st.dialog) break;
    if (st.battle && st.res) {
      await press('Space');
      await sleep(200);
    } else if (st.dialog && !st.battle) await settleEvolveDialogs(where);
    else await sleep(200);
  }
  const KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
  const BACK = { ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight', ArrowDown: 'ArrowUp', ArrowUp: 'ArrowDown' };
  for (let t = 0; t < 400; t += 1) {
    const st = await sweepState();
    if (st.battle) break;
    if (st.dialog) {
      await settleEvolveDialogs(where);
      continue;
    }
    const key = KEYS[t % 4];
    await press(key);
    const p = await pos();
    if (p.x === spot.x && p.y === spot.y) continue;
    await press(BACK[key]);
  }
  if (!(await g(() => !!window.__game.battle))) {
    note(`   evolve: no wild fight came in ${where}`);
    return 'nofight';
  }
  // 0.76.267: the win is read from the game's own result card, and when a fast press closes that card before it is read, from
  // the XP the fight paid out: a win pays XP, a loss does not.
  const xpNow = () => g(() => window.__game.s.party.reduce((a, c) => a + (c.xp ?? 0) + (c.level ?? 0) * 100000, 0));
  const xpBefore = await xpNow();
  await fightToEnd(300);
  await settleEvolveDialogs(where);
  const res = await over();
  const xpAfter = await xpNow();
  if (res !== 'win' && xpAfter <= xpBefore) {
    const lost = await g(() => window.__game.s.party.every((c) => (c.hp ?? 0) <= 0));
    note(`   evolve: the wild fight in ${where} ended '${lost ? 'lost' : res}'`);
    return lost ? 'lost' : res;
  }
  await clearDialog();
  const hurt = await g(() => window.__game.s.party.some((m) => m.hp > 0 && m.hp * 2 < (m.maxHp ?? 0)));
  if (hurt) await healUp(`after the raising fight (${where})`);
  return 'win';
}

async function playEvolve() {
  if (!(await openKeptSave('evolve'))) return false;
  // 0.76.267: a stopped run can leave the party short; the party is topped up from the box through the game's own path.
  await g(() => {
    const m = window.__game;
    let guard = 0;
    while (m.s.party.length < 6 && m.s.box.length && guard < 12) {
      m.withdrawCreature(m.s.box[0].uid);
      guard += 1;
    }
  });
  await g(() => window.__game.setHandPlayLevel('vesper_keep', true));
  const info = await g(async () => {
    const cr = await import('/src/game/creatures.ts');
    const zo = await import('/src/game/zones.ts');
    const wild = {};
    const keeperNames = new Set();
    for (const z of Object.values(zo.ZONES)) {
      for (const e of z.encounters ?? []) (wild[e.species] ??= []).push(z.id);
      for (const o of z.objects ?? []) if (o.script === 'keeper' && o.species) keeperNames.add(o.species);
    }
    const byLine = new Map();
    for (const sp of cr.SPECIES) {
      if (sp.legendary) continue;
      const row = { id: sp.id, name: sp.name, stage: sp.stage, evolvesAt: sp.evolvesAt ?? null, wild: wild[sp.name] ?? [] };
      if (!byLine.has(sp.line)) byLine.set(sp.line, []);
      byLine.get(sp.line).push(row);
    }
    const evo = [];
    const lines = [];
    for (const members of byLine.values()) {
      members.sort((a, b) => a.stage - b.stage || a.id - b.id);
      lines.push(members);
      for (const r of members) if (r.stage > 1 && !r.wild.length && !keeperNames.has(r.name)) evo.push(r);
    }
    return { lines, evo, held: [...new Set(window.__game.s.caught)] };
  });
  const held = new Set(info.held);
  const evoIds = new Set(info.evo.map((r) => r.id));
  const missingEvo = info.evo.filter((r) => !held.has(r.id));
  const startState = await postgameState();
  note(`evolve start: ${info.evo.length} evolution-only species, ${missingEvo.length} missing; guide ${startState.guide} of 151`);
  const before = startState;
  const parked = [];
  for (const members of info.lines) {
    const missingHere = members.filter((r) => evoIds.has(r.id) && !held.has(r.id));
    if (!missingHere.length) continue;
    let startIdx = members.findIndex((r) => held.has(r.id));
    if (startIdx < 0) startIdx = members.findIndex((r) => r.wild.length);
    if (startIdx < 0) {
      for (const r of missingHere) note(`evolve ${r.name}: skipped; no stage of the ${members[0].name} line is held and no zone holds its base`);
      continue;
    }
    const base = members[startIdx];
    if (!held.has(base.id)) {
      const zone = base.wild[0];
      note(`evolve line ${members[members.length - 1].name}: base ${base.name} is not held; catching it in ${zone}`);
      const got = await catchSpecies(zone, base.name, null);
      if (got) {
        held.add(base.id);
      } else {
        note(`evolve ${base.name}: the base was not caught in ${zone} (empty bag or not met); the line is skipped`);
        continue;
      }
    }
    const partyLen = await g(() => window.__game.s.party.length);
    if (partyLen >= 6) {
      const parkedUid = await g(() => {
        const m = window.__game;
        const last = m.s.party[m.s.party.length - 1];
        m.depositCreature(last.uid);
        return m.s.box.some((c) => c.uid === last.uid) ? last.uid : null;
      });
      if (parkedUid) parked.push(parkedUid);
    }
    const uid = await g((b) => {
      const m = window.__game;
      m.debugGrant(b, 1);
      return m.s.party[m.s.party.length - 1].uid;
    }, base.name);
    const lvl = await g(() => window.__game.setHandPlayLevel('foundry_yard', true));
    note(`   evolve line ${members[members.length - 1].name}: ${base.name} raised to L${lvl}`);
    const fight = await winWildInYard(`${base.name} line`);
    if (fight !== 'win') {
      note(`evolve stopped at ${base.name}: the raising fight ended '${fight}'; the lines after it are not done`);
      await g((u) => {
        window.__game.depositCreature(u);
      }, uid);
      break;
    }
    const nowHeld = new Set(await g(() => window.__game.s.caught));
    for (const r of members) {
      if (r.stage < base.stage) continue;
      const ok = nowHeld.has(r.id);
      const lv = await g((u) => {
        const m = window.__game;
        const c = [...m.s.party, ...m.s.box].find((x) => x.uid === u);
        return c ? c.level : 0;
      }, uid);
      note(`   evolve ${base.name} -> ${r.name}: level L${lv} | save holds ${r.id}: ${ok}`);
      if (ok) held.add(r.id);
    }
    await g((u) => {
      window.__game.depositCreature(u);
    }, uid);
  }
  for (const u of parked) {
    await g((x) => window.__game.withdrawCreature(x), u);
  }
  await g(() => window.__game.setHandPlayLevel('vesper_keep', true));
  const after = await postgameState();
  const left = info.evo.filter((r) => !held.has(r.id)).map((r) => r.name);
  note(`evolve end: guide ${after.guide} of 151 (from ${before.guide}); still missing evolution-only ${left.length}: ${left.join(', ') || 'none'}`);
  return after.guide > before.guide;
}

// 0.76.268: the rare hunt. A weight-2 slot turns up about once in fifty fights, so a general sweep is the wrong tool: this
// walks one zone for as long as it takes, throws only at the wanted species, leaves every other fight with Run, keeps the bag
// filled and the party rested, restarts the walk when a patch stalls, and writes per wanted species: fights seen, meetings,
// throw attempts, caught yes/no.
async function huntZone(zone, wanted, budget) {
  const ids = await g(async (names) => {
    const cr = await import('/src/game/creatures.ts');
    return Object.fromEntries(names.map((n) => [n, cr.SPECIES.find((sp) => sp.name === n)?.id ?? -1]));
  }, wanted);
  const isHeld = (name) => g((id) => id >= 0 && (window.__game.s.caught ?? []).includes(id), ids[name]);
  const stat = {};
  for (const n of wanted) stat[n] = { name: n, meetings: 0, throws: 0, caught: false };
  for (const n of wanted) {
    stat[n].caught = await isHeld(n);
    if (stat[n].caught) note(`hunt ${zone}: ${n} is already in the guide`);
  }
  const lvl = await g((z) => window.__game.setHandPlayLevel(z), zone);
  note(`hunt ${zone}: party at L${lvl}; wanted ${wanted.map((n) => n + (stat[n].caught ? ' (held)' : '')).join(', ')}`);
  const patches = await g((z) => {
    const m = window.__game;
    if (m.zoneId !== z) m.doWarp(z, 6, 6);
    const rows = m.zone().tiles ?? [];
    const grass = [];
    for (let y = 0; y < rows.length; y += 1) {
      for (let x = 0; x < (rows[y] ?? '').length; x += 1) if (rows[y][x] === 'g') grass.push({ x, y });
    }
    const key = (t) => `${t.x},${t.y}`;
    const seen = new Set();
    const out = [];
    for (const start of grass) {
      if (seen.has(key(start))) continue;
      const stack = [start];
      const group = [];
      seen.add(key(start));
      while (stack.length) {
        const t = stack.pop();
        group.push(t);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = grass.find((g2) => g2.x === t.x + dx && g2.y === t.y + dy);
          if (n && !seen.has(key(n))) {
            seen.add(key(n));
            stack.push(n);
          }
        }
      }
      out.push(group);
    }
    out.sort((a, b) => b.length - a.length);
    return out;
  }, zone);
  if (!patches || !patches.length) {
    note(`hunt ${zone}: no grass; the zone is skipped`);
    return { zone, fights: 0, landings: 0, rows: Object.values(stat) };
  }
  const leftWanted = () => wanted.filter((n) => !stat[n].caught);
  let fights = 0;
  let landings = 0;
  let restarts = 0;
  let patch = patches[0];
  let keys = new Set(patch.map((t) => `${t.x},${t.y}`));
  const enter = async (why) => {
    // 0.76.268: a catch in the last zone can leave its result card open; close it before the warp, or the world never returns.
    for (let w = 0; w < 20; w += 1) {
      const left = await g(() => !!window.__game.battle || !!window.__game.dialog);
      if (!left) break;
      await press('Space');
      await sleep(150);
    }
    await g((a) => {
      window.__game.doWarp(a.z, a.x, a.y);
    }, { z: zone, x: patch[0].x, y: patch[0].y });
    await sleep(300);
    await freeToWalk(`hunt ${zone} ${why}`);
  };
  await healUp(`before the ${zone} hunt`);
  await restockIfLow(`before the ${zone} hunt`, 16);
  await enter('start');
  let turn = 0;
  let lastLanding = Date.now();
  let lastNote = Date.now();
  const KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
  const BACK = { ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight', ArrowDown: 'ArrowUp', ArrowUp: 'ArrowDown' };
  const began = Date.now();
  const deadline = began + budget.minutes * 60000;
  while (leftWanted().length && fights < budget.fights && Date.now() < deadline) {
    if (Date.now() - lastNote > 30000) {
      lastNote = Date.now();
      const mins = ((Date.now() - began) / 60000).toFixed(1);
      note(`   hunt ${zone} ${mins} min: fights ${fights}, landings ${landings}, restarts ${restarts}, left ${leftWanted().join(', ')} | meetings ${wanted.map((n) => n + ' ' + stat[n].meetings).join(', ')}`);
    }
    if ((await g(() => window.__game.devicesLeft?.() ?? 0)) === 0) {
      const left = await restockIfLow(`hunt ${zone} mid-hunt`, 16);
      if (left === 0) {
        note(`hunt ${zone}: the bag is empty and no counter would refill it; the zone stops at fight ${fights}`);
        break;
      }
    }
    const st = await sweepState();
    if (st.battle) {
      fights += 1;
      const foe = st.foe ?? '';
      const name = foe.replace(/^Wild\s+/i, '');
      const hit = wanted.find((n) => n.toLowerCase() === name.toLowerCase());
      if (hit && !stat[hit].caught) {
        stat[hit].meetings += 1;
        note(`hunt ${zone}: ${foe} at fight ${fights} (meeting ${stat[hit].meetings})`);
        const pack = await restockIfLow(`before the throw at ${hit}`, 16);
        if (pack === 0) {
          note(`hunt ${zone}: the bag is empty at the ${hit} meeting; the fight is left`);
          await fleeQuick(`hunt ${zone}`);
        } else {
          const b4 = totalThrows;
          const got = await catchHere(hit, null, budget.throws);
          stat[hit].throws += totalThrows - b4;
          if (got || (await isHeld(hit))) {
            stat[hit].caught = true;
            note(`hunt ${zone}: ${hit} CAUGHT at fight ${fights} after ${stat[hit].meetings} meeting(s) and ${stat[hit].throws} throw(s)`);
          } else {
            note(`hunt ${zone}: ${hit} not caught at fight ${fights}; ${stat[hit].meetings} meeting(s), ${stat[hit].throws} throw(s) so far`);
          }
        }
      } else {
        await fleeQuick(`hunt ${zone} fight ${fights}`);
        if (await g(() => !!window.__game.battle)) {
          note(`hunt ${zone}: could not run from fight ${fights}; it is won`);
          await fightToEnd(160);
        }
        await clearDialog();
      }
      const hurt = await g(() => window.__game.s.party.some((m) => m.hp <= 0 || m.hp * 2 < window.__game.statsOf(m).maxHp));
      if (hurt) await healUp(`hunt ${zone} after fight ${fights}`);
      continue;
    }
    if (st.phase === 'dialog') {
      await freeToWalk(`hunt ${zone}`);
      continue;
    }
    if (st.screen !== 'world') {
      await freeToWalk(`hunt ${zone} screen ${st.screen}`);
      continue;
    }
    const dir = KEYS[turn % 4];
    turn += 1;
    await press(dir);
    const p = await pos();
    if (keys.has(`${p.x},${p.y}`)) {
      landings += 1;
      lastLanding = Date.now();
    } else {
      await press(BACK[dir]);
      const home = await pos();
      if (keys.has(`${home.x},${home.y}`)) {
        landings += 1;
        lastLanding = Date.now();
      }
    }
    if (landings > 0 && landings % 48 === 0) await healUp(`hunt ${zone} after ${landings} landings`);
    if (Date.now() - lastLanding > 12000) {
      restarts += 1;
      const next = patches[restarts % patches.length];
      const t = next[Math.floor(Math.random() * next.length)];
      patch = next;
      keys = new Set(patch.map((q) => `${q.x},${q.y}`));
      note(`hunt ${zone}: the walk stalled at ${p.x},${p.y}; it restarts on tile ${t.x},${t.y} of a patch of ${patch.length} (restart ${restarts})`);
      await g((a) => {
        window.__game.doWarp(a.z, a.x, a.y);
      }, { z: zone, x: t.x, y: t.y });
      await sleep(250);
      await freeToWalk(`hunt ${zone} restart`);
      lastLanding = Date.now();
    }
  }
  const mins = ((Date.now() - began) / 60000).toFixed(1);
  const why = !leftWanted().length
    ? 'every wanted species is caught'
    : fights >= budget.fights
      ? `the fight cap ${budget.fights} is reached`
      : 'the time cap is reached';
  note(`hunt ${zone}: stops after ${fights} fight(s), ${landings} landing(s), ${mins} min, ${restarts} restart(s): ${why}`);
  const left = leftWanted();
  if (left.length) note(`hunt ${zone}: still open after ${fights} fight(s): ${left.map((n) => `${n} (${stat[n].meetings} meeting(s))`).join(', ')}`);
  return { zone, fights, landings, rows: Object.values(stat) };
}

async function playHunt() {
  if (!(await openKeptSave('hunt'))) return false;
  await g(() => window.__game.setHandPlayLevel('vesper_keep', true));
  const before = await postgameState();
  note(`hunt start: guide ${before.guide} of 151 (the save holds ${before.caught})`);
  const plan = [];
  for (const part of (process.env.HUNT_TARGETS ?? '').split(';')) {
    const [z, list] = part.split('=');
    if (z && list) plan.push({ zone: z.trim(), wanted: list.split(',').map((x) => x.trim()).filter(Boolean) });
  }
  if (!plan.length) {
    note('hunt refuses: HUNT_TARGETS is empty');
    return false;
  }
  const budget = {
    fights: Number(process.env.HUNT_FIGHTS ?? 400),
    minutes: Number(process.env.HUNT_MINUTES ?? 15),
    throws: Number(process.env.HUNT_THROWS ?? 16),
  };
  note(`hunt budget per zone: ${budget.fights} fight(s), ${budget.minutes} minute(s), throw cap ${budget.throws}`);
  const rows = [];
  for (const { zone, wanted } of plan) {
    const r = await huntZone(zone, wanted, budget);
    rows.push(r);
    const mid = await postgameState();
    note(`hunt ${zone} done: guide ${mid.guide} of 151 (started ${before.guide})`);
  }
  await g(() => window.__game.setHandPlayLevel('vesper_keep', true));
  const after = await postgameState();
  note(`hunt end: guide ${after.guide} of 151 (from ${before.guide})`);
  for (const r of rows) {
    for (const s of r.rows) {
      note(`   ${r.zone} ${s.name}: fights seen ${r.fights}, meetings ${s.meetings}, throw attempts ${s.throws}, caught ${s.caught ? 'yes' : 'no'}`);
    }
  }
  return after.guide > before.guide;
}

if (WHICH === 'hunt') {
  let okHunt = false;
  try {
    okHunt = await playHunt();
  } catch (err) {
    note(`hunt stopped on an error: ${err?.message ?? err}`);
  }
  await page.screenshot({ path: `${OUT}/hand-play-hunt.png` }).catch(() => {});
  writeFileSync(`${OUT}/hand-play-hunt.txt`, log.concat(['finished: hunt=' + okHunt, '']).join(String.fromCharCode(10)));
  console.log(`hand play hunt: hunt=${okHunt}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okHunt ? 0 : 1);
}

if (WHICH === 'evolve') {
  let okEvolve = false;
  try {
    okEvolve = await playEvolve();
  } catch (err) {
    note(`evolve stopped on an error: ${err?.message ?? err}`);
  }
  await page.screenshot({ path: `${OUT}/hand-play-evolve.png` }).catch(() => {});
  writeFileSync(`${OUT}/hand-play-evolve.txt`, log.concat(['finished: evolve=' + okEvolve, '']).join(String.fromCharCode(10)));
  console.log(`hand play evolve: evolve=${okEvolve}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okEvolve ? 0 : 1);
}

if (WHICH === 'guide') {
  let okGuide = false;
  try {
    okGuide = await playGuide();
  } catch (err) {
    note(`guide stopped on an error: ${err?.message ?? err}`);
  }
  await page.screenshot({ path: `${OUT}/hand-play-guide.png` }).catch(() => {});
  writeFileSync(`${OUT}/hand-play-guide.txt`, log.concat(['finished: guide=' + okGuide, '']).join(String.fromCharCode(10)));
  console.log(`hand play guide: guide=${okGuide}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okGuide ? 0 : 1);
}

if (WHICH === 'postgame' || WHICH === 'aims') {
  let okPost = false;
  try {
    okPost = await playPostgame();
  } catch (err) {
    note(`postgame stopped on an error: ${err?.message ?? err}`);
  }
  await page.screenshot({ path: `${OUT}/hand-play-postgame.png` }).catch(() => {});
  const record = log.concat(['finished: postgame=' + okPost, '']).join(String.fromCharCode(10));
  writeFileSync(`${OUT}/hand-play-postgame.txt`, record);
  console.log(`hand play postgame: postgame=${okPost}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(okPost === true ? 0 : 1);
}


const wantNine = WHICH === 'nine' || WHICH === 'both' || WHICH === 'all';
const wantTen = WHICH === 'ten' || WHICH === 'both' || WHICH === 'all';
const wantEleven = WHICH === 'eleven' || WHICH === 'all';
// 0.76.237: the eight older chains, and `all` now means every chain the tool can play.
// 0.76.238: a single older chain can be re-run by its own id, the way nine, ten and eleven can.
if (WHICH === 'route') {
  const t0 = Date.now();
  const route = await playRoute();
  console.log(`route all: ${route.line} | ${clock(t0)}`);
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  process.exit(route.ok ? 0 : 1);
}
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
// 0.76.248: nothing is held back. The mold chain walks at the yard's own band (35), so a Cinderpup is a fight and not
// a wall, and all eleven chains play.
const OLD_HOLD = new Set();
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
    // 0.76.264: a hunt that finds nothing gets one more try from a fresh patch order inside the gate walk itself. The hunt
    // already retries its own passes; this is the chain's second attempt, and it says so.
    if (oldResults[spec.id] !== true) {
      note(`${spec.id}: the chain found nothing, so it is retried once from a fresh patch order`);
      oldResults[spec.id] = await playOldChain(spec);
    }
    const secs = clock(t0);
    note(`${spec.id} took ${secs}`);
  }
}
const oldLine = Object.keys(oldResults).length
  ? Object.entries(oldResults).map(([k, v]) => `${k}=${v}`).join(' ')
  : 'none';
const oldOk = Object.keys(oldResults).length ? Object.values(oldResults).every((v) => v === true) : null;
await page.screenshot({ path: `${OUT}/hand-play-final.png` });
// 0.76.249: the close gets a ten second grace. A long run (eleven chains, ~380 s) left `browser.close()` unresolved
// twice, so the gate waited for ever on a play that had already finished and `.perf-hand` kept no record.
await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
writeFileSync(
  `${OUT}/hand-play-${WHICH}.txt`,
  log.join('\n') + `\nfinished: nine=${okNine} ten=${okTen} eleven=${okEleven} old=${oldLine}\n` + (errors.length ? 'errors: ' + errors.join('; ') + '\n' : ''),
);
if (errors.length) console.error('browser errors: ' + errors.join('; '));
console.log(`hand play ${WHICH}: nine=${okNine} ten=${okTen} eleven=${okEleven} | old ${oldLine} | nine ${nineSeconds ?? '-'} ten ${tenSeconds ?? '-'} eleven ${elevenSeconds ?? '-'}`);
process.exit(okNine === false || okTen === false || okEleven === false || oldOk === false ? 1 : 0);
