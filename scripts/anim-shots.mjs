/**
 * Animation evidence from the running game.
 *
 * Two kinds of picture, both from the real build in Chromium:
 *
 *  1. Filmstrips. For each reworked family the script parks the shared idle clock on
 *     every frame of the loop, reads the sprite image the game is actually showing,
 *     adds two frames of the hurt beat, and tiles them into one strip. At 1x and 2x.
 *  2. Scenario frames. A battle driven through a move, a faint, an evolution and a
 *     capture throw, screenshotted at desktop, 2x window scale and phone width, plus
 *     the party and bestiary panels.
 *
 * Needs a dev server (default http://127.0.0.1:3000) and Playwright's chromium.
 *
 *   node scripts/anim-shots.mjs
 *   ANIM_OUT=shots/anim node scripts/anim-shots.mjs
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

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
      .filter((n) => n.includes('/src/'))
      .map((n) => [n.split('/src/')[1].split('?')[0], n]),
  ),
);

const shot = async (name, wait = 0, target = null) => {
  if (wait) await page.waitForTimeout(wait);
  const path = `${OUT}/${name}.png`;
  if (target) await page.locator(target).screenshot({ path });
  else await page.screenshot({ path });
  return path;
};

const setPrefs = async (patch) => {
  await page.evaluate(async ([urls, patch]) => {
    const { prefs } = await import(urls['game/prefs.ts']);
    prefs.set(patch);
  }, [urls, patch]);
  await page.waitForTimeout(250);
};

const team = async (names) => {
  await page.evaluate(async ([urls, names]) => {
    const { game } = await import(urls['game/store.ts']);
    const { makeCreature } = await import(urls['game/creature.ts']);
    const { speciesByName } = await import(urls['game/creatures.ts']);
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

const fight = async (foe) => {
  await page.evaluate(async ([urls, foe]) => {
    const { game } = await import(urls['game/store.ts']);
    const { makeCreature } = await import(urls['game/creature.ts']);
    const { speciesByName } = await import(urls['game/creatures.ts']);
    game.battle = null;
    await game.beginBattle({ kind: 'wild', foe: makeCreature(speciesByName(foe).id, 28), foeTeam: [] });
    game.battle.foeTeam = [game.battle.foe];
    game.battle.phase = 'choose';
    game.dialog = null;
  }, [urls, foe]);
};

const act = async (src) => {
  await page.evaluate(async ([urls, src]) => {
    const { game } = await import(urls['game/store.ts']);
    new Function('game', src)(game);
  }, [urls, src]);
};

/**
 * Tile the sprite the game is showing for each cell into one strip.
 *
 * The image source is the live `<img>` on the battle screen, so this is the game's own
 * frame, not a re-render of the plan. `cells` are `{frame, mood}`; the hurt cells are
 * read with the foe mid-strike.
 */
const strip = async (name, cells, scale, outName) => {
  const dataUrl = await page.evaluate(async ([urls, cells, scale]) => {
    const { setIdleFrame } = await import(urls['ui/sprites.tsx']);
    const { game } = await import(urls['game/store.ts']);
    const img = document.querySelector('.battle-foe .battle-sprite');
    if (!img) return null;
    const sources = [];
    for (const cell of cells) {
      if (cell.set) {
        setIdleFrame(cell.frame);
        game.battle.phase = 'choose';
        await new Promise((r) => setTimeout(r, 60));
      }
      if (cell.hurt) {
        // Land a hit so the battle view puts the foe into its hurt beat, then read the
        // sprite the game is drawing at that moment.
        game.battle.phase = 'choose';
        game.useBattleMove(0);
        await new Promise((r) => setTimeout(r, 30));
      }
      sources.push(img.getAttribute('src'));
    }
    const size = 96 * scale;
    const canvas = document.createElement('canvas');
    canvas.width = size * sources.length;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#5c6068';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const [i, src] of sources.entries()) {
      const el = new Image();
      el.src = src;
      await el.decode();
      ctx.drawImage(el, i * size, 0, size, size);
    }
    return canvas.toDataURL('image/png');
  }, [urls, cells, scale]);
  if (!dataUrl) return null;
  const file = `${OUT}/${outName}.png`;
  writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  return file;
};

// One representative per reworked family, plus an untouched control.
const FAMILIES = [
  ['biped-imp', 'Oakenby'],
  ['biped-golem', 'Ashwarden'],
  ['biped-knight', 'Cobbleknight'],
  ['biped-scarecrow', 'Acorny'],
  ['biped-brute', 'Thistlewick'],
  ['biped-hooded', 'Nightwarden'],
  ['serpent-stone', 'Gneissel'],
  ['serpent-dune', 'Coilit'],
  ['serpent-coil', 'Coilfang'],
  ['serpent-sand', 'Sandwrithe'],
  ['avian-crow', 'Tempestrel'],
  ['avian-bat', 'Songstorm'],
  ['avian-display', 'Wander'],
  ['control', 'Pyrewolf'],
];

const LOOP = [0, 1, 2, 3, 4, 5, 6, 7].map((f) => ({ frame: f, mood: 'idle', set: true }));
const strips = [];
for (const [label, name] of FAMILIES) {
  await team([name]);
  await fight(name);
  await page.waitForTimeout(350);
  const scales = label.startsWith('serpent') ? [1, 2, 4] : [1, 2];
  for (const scale of scales) {
    const file = await strip(label, LOOP, scale, `anim-loop-${label}-x${scale}`);
    if (file) strips.push(file);
  }
  // The hurt beat: the foe is struck, so the art gets `mood: hurt`.
  const hurt = await strip(
    label,
    [
      ...LOOP.slice(0, 6),
      { frame: 0, mood: 'hurt', hurt: true },
      { frame: 4, mood: 'hurt', hurt: true },
    ],
    label.startsWith('serpent') ? 4 : 2,
    `anim-beat-${label}-x4`,
  );
  if (hurt) strips.push(hurt);
}
console.log('strips', strips.length);

// Scenario frames at desktop scale.
await team(['Cobbleknight', 'Coilfang', 'Ashwarden']);
await fight('Quarryclaw');
await shot('anim-idle-0', 250);
await act('game.battle.phase = "choose"; game.useBattleMove(0);');
for (const [i, wait] of [60, 90, 120, 200].entries()) await shot(`anim-attack-${i}`, wait);
for (let i = 0; i < 8; i++) {
  const done = await page.evaluate(async (urls) => {
    const { game } = await import(urls['game/store.ts']);
    if (!game.battle) return true;
    game.battle.phase = 'choose';
    game.useBattleMove(0);
    return game.battle.foe.hp <= 0;
  }, urls);
  if (done) break;
  await page.waitForTimeout(500);
}
for (const [i, wait] of [30, 160, 380].entries()) await shot(`anim-faint-${i}`, wait);

await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  const { makeCreature } = await import(urls['game/creature.ts']);
  const { speciesByName } = await import(urls['game/creatures.ts']);
  game.battle = null;
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  game.s.party = [makeCreature(speciesByName('Quarrycub').id, 40)];
  game.touch();
  game.checkEvolution();
}, urls);
for (const [i, wait] of [200, 700, 900].entries()) await shot(`anim-evolve-${i}`, wait);

await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  game.dialog = null;
  game.battle = null;
}, urls);
await team(['Coilfang']);
await fight('Sandwrithe');
await act('game.battle.phase = "choose"; game.attemptCatch("field_orb");');
for (const [i, wait] of [160, 260, 380, 600].entries()) await shot(`anim-catch-${i}`, wait);

// Panels: party and bestiary at desktop.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  game.battle = null;
  game.dialog = null;
  game.screen = 'world';
  game.openMenu('party');
}, urls);
await shot('anim-party', 600, '.frame');
await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  game.openMenu('dex');
}, urls);
await shot('anim-dex', 700, '.frame');

// 2x window scale: the same battle, doubled.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  game.closeMenu();
}, urls);
await setPrefs({ windowScale: 2 });
await team(['Cobbleknight', 'Coilfang']);
await fight('Sandwrithe');
await shot('anim-battle-2x', 700, '.frame');

// Phone width: a narrow window on the same battle and the party panel.
await setPrefs({ windowScale: 1 });
await page.setViewportSize({ width: 560, height: 882 });
await page.waitForTimeout(500);
await shot('anim-battle-phone', 600, '.frame');
await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  game.openMenu('party');
}, urls);
await shot('anim-party-phone', 700, '.frame');
await page.evaluate(async (urls) => {
  const { game } = await import(urls['game/store.ts']);
  game.openMenu('dex');
}, urls);
await shot('anim-dex-phone', 800, '.frame');

console.log('errors', JSON.stringify(errors));
await browser.close();
