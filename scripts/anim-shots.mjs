/**
 * Frame-by-frame animation evidence from the running game.
 *
 * Captures the battle at several moments through the idle loop, through an attack and
 * its hurt reaction, through a faint, through an evolution and through a capture
 * throw, so the frames can be inspected for misalignment, clipping, wrong scale and
 * ghosted leftovers. Needs a dev server (default http://127.0.0.1:3000).
 *
 *   node scripts/anim-shots.mjs                  # writes docs/screenshots/anim-*.png
 *   ANIM_OUT=shots/anim node scripts/anim-shots.mjs
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.ART_BASE ?? 'http://127.0.0.1:3000';
const OUT = process.env.ANIM_OUT ?? 'docs/screenshots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.getByRole('button', { name: 'New game' }).click();
await page.waitForTimeout(300);
await page.fill('#wren-name', 'Anim');
await page.getByRole('button', { name: 'Begin' }).click();
await page.waitForTimeout(1400);
for (let i = 0; i < 8; i++) {
  await page.keyboard.press('Space');
  await page.waitForTimeout(120);
}

const urls = await page.evaluate(() =>
  Object.fromEntries(
    performance
      .getEntriesByType('resource')
      .map((r) => r.name)
      .filter((n) => n.includes('/src/game/'))
      .map((n) => [n.split('/src/game/')[1].split('?')[0], n]),
  ),
);

const shot = async (name, wait = 0) => {
  if (wait) await page.waitForTimeout(wait);
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path });
  return path;
};

/** Put a fixed team in the player's party and clear any screen in the way. */
const team = async (names) => {
  await page.evaluate(async ([urls, names]) => {
    const { game } = await import(urls['store.ts']);
    const { makeCreature } = await import(urls['creature.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    game.battle = null;
    game.screen = 'world';
    game.dialog = null;
    game.menu = 'none';
    game.s.party = names.map((n, i) => makeCreature(speciesByName(n).id, 30 + i * 2));
    game.s.party.forEach((c) => { c.hp = c.maxHp; });
    game.s.bag.field_orb = 5;
    game.touch();
  }, [urls, names]);
};

/** Start a wild battle against `foe` and hand control back to the menu. */
const fight = async (foe) => {
  await page.evaluate(async ([urls, foe]) => {
    const { game } = await import(urls['store.ts']);
    const { makeCreature } = await import(urls['creature.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    game.battle = null;
    await game.beginBattle({ kind: 'wild', foe: makeCreature(speciesByName(foe).id, 28), foeTeam: [] });
    game.battle.foeTeam = [game.battle.foe];
    game.battle.phase = 'choose';
    game.dialog = null;
  }, [urls, foe]);
};

const act = async (fn) => {
  await page.evaluate(async ([urls, src]) => {
    const { game } = await import(urls['store.ts']);
    // eslint-disable-next-line no-new-func
    new Function('game', src)(game);
  }, [urls, fn]);
};

await team(['Cobbleknight', 'Coilfang', 'Ashwarden']);

// 1. Idle loop: three moments of the same battle frame.
await fight('Quarryclaw');
const idleShots = [];
for (let i = 0; i < 3; i++) idleShots.push(await shot(`anim-idle-${i}`, i === 0 ? 250 : 170));
console.log('idle', idleShots.length);

// 2. Attack and the hurt reaction that follows it.
await act('game.battle.phase = "choose"; game.useBattleMove(0);');
const atkShots = [];
for (const [i, wait] of [60, 90, 120, 200].entries()) atkShots.push(await shot(`anim-attack-${i}`, wait));
console.log('attack', atkShots.length);

// 3. Faint: keep swinging until the wild creature drops, then watch it go.
for (let i = 0; i < 8; i++) {
  const done = await page.evaluate(async (urls) => {
    const { game } = await import(urls['store.ts']);
    if (!game.battle) return true;
    game.battle.phase = 'choose';
    game.useBattleMove(0);
    return game.battle.foe.hp <= 0;
  }, urls);
  if (done) break;
  await page.waitForTimeout(500);
}
const faintShots = [];
for (const [i, wait] of [30, 160, 380].entries()) faintShots.push(await shot(`anim-faint-${i}`, wait));
console.log('faint', faintShots.length);

// 4. Evolution: a stage-one creature that has outgrown its body.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  const { makeCreature } = await import(urls['creature.ts']);
  const { speciesByName } = await import(urls['creatures.ts']);
  game.battle = null;
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  const cub = makeCreature(speciesByName('Quarrycub').id, 40);
  game.s.party = [cub];
  game.touch();
  game.checkEvolution();
}, urls);
const evoShots = [];
for (const [i, wait] of [200, 700, 900].entries()) evoShots.push(await shot(`anim-evolve-${i}`, wait));
console.log('evolve', evoShots.length);

// 5. Capture throw: the orb goes out, the creature goes in.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.dialog = null;
  game.battle = null;
}, urls);
await team(['Coilfang']);
await fight('Sandwrithe');
await act('game.battle.phase = "choose"; game.attemptCatch("field_orb");');
const catchShots = [];
for (const [i, wait] of [160, 260, 380, 600].entries()) catchShots.push(await shot(`anim-catch-${i}`, wait));
console.log('catch', catchShots.length);

console.log('errors', JSON.stringify(errors));
await browser.close();
