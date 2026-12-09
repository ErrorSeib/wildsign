/**
 * Creature art shots from the running game.
 *
 * Drives the real build in Chromium and captures what art review needs: a battle
 * frame for each reviewed species at play scale, the party and guide lists, and a 2x
 * window scale inspection of the same four. Needs a dev server (default
 * http://127.0.0.1:3000) and Playwright's chromium.
 *
 *   node scripts/art-shots.mjs            # writes docs/screenshots/creature-*.png
 *   ART_OUT=shots/art node scripts/art-shots.mjs
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.ART_BASE ?? 'http://127.0.0.1:3000';
const OUT = process.env.ART_OUT ?? 'docs/screenshots';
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
await page.fill('#wren-name', 'Art');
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

// The families this review pass touched, plus one untouched control (Pyrewolf).
const WORLD_SPECIES = ['Shadeling', 'Duskwisp', 'Hollowling', 'Hollowmaw', 'Veilpup', 'Veilhound', 'Dimmoth', 'Gloomwing', 'Sablet', 'Grimlet', 'Nocturne', 'Umbrawraith', 'Nightwarden', 'Zaplet', 'Sparkspur', 'Coilit', 'Coilfang', 'Staticub', 'Staticlaw', 'Battic', 'Batticlaw', 'Pylonlet', 'Pyloncrest', 'Joulet', 'Joulefang', 'Thundershrike', 'Voltmane', 'Arcwyrm', 'Capacitoad', 'Dynamo', 'Pebblit', 'Cragjaw', 'Titanslate', 'Gritling', 'Shalefist', 'Bedrockon', 'Flintlet', 'Flintlance', 'Marlbug', 'Marlcarapace', 'Quarrycub', 'Quarryclaw', 'Gneissel', 'Sandwrithe', 'Basaltine', 'Cobbleknight', 'Obsidrake', 'Monolith', 'Coalit', 'Slagmaw', 'Magmafang', 'Wickling', 'Torchling', 'Pyrelord', 'Ashling', 'Ashwarden', 'Sootling', 'Sootclaw', 'Kindlet', 'Kindlemaw', 'Charco', 'Charhide', 'Scoria', 'Cindertail', 'Emberling', 'Cinderpup', 'Pyrewolf', 'Hearthbug', 'Krakenet', 'Mothlet', 'Veilmoth', 'Driftling', 'Driftwing', 'Swifttail', 'Talonstorm', 'Cloudpup', 'Cloudhound', 'Kitewing', 'Stormcrow', 'Breezlet', 'Aetherplume', 'Pipwing', 'Swoopclaw', 'Galecrest', 'Finlet', 'Shoalfin', 'Tidalisk', 'Krakenet', 'Foamwright', 'Acorny', 'Oakenby', 'Timberlord', 'Vinesque', 'Vinewrithe', 'Petalpuff', 'Petalash', 'Stalklet', 'Rootling', 'Rootgrave', 'Sunbloom', 'Boughbeast', 'Spriglet', 'Thistlevine', 'Briarwold', 'Fernick', 'Frondrake', 'Elderfrond', 'Snowlet', 'Frostail', 'Flurrit', 'Flurrend', 'Chillbug', 'Chillcarapace', 'Frostcub', 'Frostjaw', 'Glacierine', 'Glaciern', 'Permafrost', 'Snowveil', 'Mossip', 'Loamling', 'Mossheart', 'Stalkthorn', 'Creepcap', 'Thistlewick', 'Bubblit', 'Frothfin', 'Brinemaw', 'Crabble', 'Shellclaw', 'Deepcarapace', 'Eelip', 'Slitherfin', 'Gulpip', 'Mawtide', 'Rayfin', 'Skatide', 'Coralit', 'Coralcrest', 'Puddlet', 'Marshwake', 'Depthlamp', 'Fluffin', 'Skyswoop', 'Tempestrel', 'Chirpet', 'Warblewing', 'Songstorm', 'Cobblet', 'Icikle', 'Iciknight', 'Rimecolossus'];


const SPECIES = [
  // One 1x capture per body-plan family, so the torso work is checked at play scale and not
  // only on the contact sheets (a blob, an eel trunk and a songbird).
  'Mossip',
  // Route 1's bird line, stage 1 against stage 3, added in 0.76.31 so the growth is
  // checked in a real battle frame and not only on the contact sheet.
  // The Cobblet line at both ends, for the same like-for-like check (0.76.32).
  // The Tide family, all three stages in one run (0.76.33).
  // The crab family, all three stages (0.76.34).
  // The eel family, both stages (0.76.34).
  // Gulpip/Mawtide and Rayfin/Skatide (0.76.35).
  // Coralit and Puddlet families (0.76.36).
  // Frost family 1, both stages (0.76.37).
  'Snowlet',
  'Spriglet',
  'Acorny',
  'Finlet',
  'Pipwing',
  'Krakenet',
  'Emberling',
  'Coalit',
  'Cobbleknight',
  'Shadeling',
  'Duskwisp',
  'Hollowling',
  'Hollowmaw',
  'Veilpup',
  'Veilhound',
  'Dimmoth',
  'Gloomwing',
  'Sablet',
  'Grimlet',
  'Nocturne',
  'Umbrawraith',
  'Nightwarden',
  'Zaplet',
  'Sparkspur',
  'Coilit',
  'Coilfang',
  'Staticub',
  'Staticlaw',
  'Battic',
  'Batticlaw',
  'Pylonlet',
  'Pyloncrest',
  'Joulet',
  'Joulefang',
  'Thundershrike',
  'Voltmane',
  'Arcwyrm',
  'Pebblit',
  'Cragjaw',
  'Titanslate',
  'Gritling',
  'Shalefist',
  'Bedrockon',
  'Flintlet',
  'Flintlance',
  'Marlbug',
  'Marlcarapace',
  'Quarrycub',
  'Quarryclaw',
  'Gneissel',
  'Sandwrithe',
  'Basaltine',
  'Obsidrake',
  'Monolith',
  'Slagmaw',
  'Magmafang',
  'Wickling',
  'Torchling',
  'Pyrelord',
  'Ashling',
  'Ashwarden',
  'Sootling',
  'Sootclaw',
  'Kindlet',
  'Kindlemaw',
  'Charco',
  'Charhide',
  'Scoria',
  'Cindertail',
  'Cinderpup',
  'Pyrewolf',
  'Hearthbug',
  'Mothlet',
  'Veilmoth',
  'Driftling',
  'Driftwing',
  'Swifttail',
  'Talonstorm',
  'Cloudpup',
  'Cloudhound',
  'Kitewing',
  'Stormcrow',
  'Breezlet',
  'Aetherplume',
  'Swoopclaw',
  'Galecrest',
  'Shoalfin',
  'Tidalisk',
  'Krakenet',
  'Foamwright',
  'Oakenby',
  'Timberlord',
  'Vinesque',
  'Vinewrithe',
  'Petalpuff',
  'Petalash',
  'Stalklet',
  'Rootling',
  'Rootgrave',
  'Sunbloom',
  'Boughbeast',
  'Thistlevine',
  'Briarwold',
  'Fernick',
  'Frondrake',
  'Elderfrond',
  'Flurrit',
  'Flurrend',
  'Chillbug',
  'Chillcarapace',
  'Frostcub',
  'Frostjaw',
  'Glacierine',
  'Glaciern',
  'Permafrost',
  'Snowveil',
  'Frostail',
  'Coralit',
  'Coralcrest',
  'Puddlet',
  'Marshwake',
  'Gulpip',
  'Mawtide',
  'Rayfin',
  'Skatide',
  'Eelip',
  'Slitherfin',
  'Crabble',
  'Shellclaw',
  'Deepcarapace',
  'Bubblit',
  'Frothfin',
  'Brinemaw',
  'Capacitoad',
  'Cobblet',
  'Cobbleknight',
  'Monolith',
  'Rimecolossus',
  'Chirpet',
  'Songstorm',
  'Fluffin',
  'Tempestrel',
  'Eelip',
  'Stormcrow',
  // Quadruped and biped families with the new contour bodies.
  'Puddlet',
  'Marshwake',
  'Cloudpup',
  'Acorny',
  'Cobbleknight',
  'Gritling',
  'Ashwarden',
  'Cobbleknight',
  'Thistlewick',
  'Acorny',
  'Nightwarden',
  'Glacierine',
  'Permafrost',
  'Coilfang',
  'Sandwrithe',
  'Quarryclaw',
  // Formerly exact silhouette twins: their shapes differ only by authored silhouette data.
  'Frostcub',
  'Capacitoad',
  'Obsidrake',
  'Slagmaw',
  'Charhide',
  'Depthlamp',
  'Dynamo',
  'Mothlet',
  'Dimmoth',
  'Cindertail',
  'Arcwyrm',
  'Rayfin',
  'Battic',
  // Seventh quadruped form: the hearth-fox under a leaf frill.
  'Kindlet',
  'Kindlemaw',
  // One representative per limb style, so the leg pass is visible in the real game.
  'Puddlet',   // cloven hooves
  'Obsidrake', // raptor toes and a hock
  'Snowlet',   // flat plantigrade paws
  'Pebblit',   // armoured stumps
  'Acorny',    // biped boots
  'Thistlevine', // the hoofed deer line, untouched by the pass
  // The control: no silhouette entry at all, so it must be pixel-identical to v0.61.0.
  'Pyrewolf',

  'Loamling', 'Mossheart', 'Stalkthorn', 'Creepcap', 'Skyswoop', 'Warblewing', 'Icikle'];

// Optional: pass species names to capture only those, e.g. `node scripts/art-shots.mjs Iciknight`.
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith('-'));
if (ONLY.length) {
  WORLD_SPECIES.length = 0;
  WORLD_SPECIES.push(...ONLY);
  SPECIES.length = 0;
  SPECIES.push(...ONLY);
}

const setup = async () => {
  await page.evaluate(async ([urls, names]) => {
    const { game } = await import(urls['store.ts']);
    const { makeCreature } = await import(urls['creature.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    game.screen = 'world';
    game.dialog = null;
    game.menu = 'none';
    game.s.party = names.map((n, i) => makeCreature(speciesByName(n).id, 24 + i * 4));
    game.s.party.forEach((c) => { c.hp = c.maxHp; });
    game.touch();
  }, [urls, SPECIES]);
};

const shot = async (name, opts = {}) => {
  await page.waitForTimeout(opts.wait ?? 450);
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage: false });
  console.log('shot', path);
};

// 1. Battle at play scale, one frame per species.
await setup();
for (const name of SPECIES) {
  await page.evaluate(async ([urls, name]) => {
    const { game } = await import(urls['store.ts']);
    const { makeCreature } = await import(urls['creature.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    const foe = makeCreature(speciesByName(name).id, 26);
    game.beginBattle({ kind: 'wild', foe, foeTeam: [foe] });
    game.battle.phase = 'menu';
  }, [urls, name]);
  await shot(`creature-battle-${name.toLowerCase()}`);
}

// 1b. The walk pose in the world, where roamers actually use it, and a battle driven by real
//     input so the attack and hurt poses are captured from the shipped UI rather than forced.
await page.evaluate(async ([urls, name]) => {
  const { game } = await import(urls['store.ts']);
  const { makeCreature } = await import(urls['creature.ts']);
  const { speciesByName } = await import(urls['creatures.ts']);
  game.battle = null;
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  const foe = makeCreature(speciesByName(name).id, 26);
  await game.beginBattle({ kind: 'wild', foe, foeTeam: [foe] });
  game.battle.phase = 'menu';
}, [urls, 'Puddlet']);
await page.getByRole('button', { name: 'Fight' }).click();
await page.waitForTimeout(350);
await page.keyboard.press('1');
await page.waitForTimeout(150);
await page.getByRole('button', { name: 'STRIKE' }).click();
await page.waitForTimeout(220);
await shot('creature-battle-attack-1x', { wait: 0 });
await page.waitForTimeout(700);
await shot('creature-battle-hurt-1x', { wait: 0 });

await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.battle = null;
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  // Stand next to a roamer so the walk pose is in frame. The starting zone may have none, so find a
  // zone that does, spawn its roamers and stand beside the first.
  if (!game.roamers?.length) {
    const { ZONES } = await import(urls['zones.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    const key = Object.keys(ZONES).find((k) => (ZONES[k].roamers ?? []).length > 0);
    if (key !== undefined) {
      game.zoneId = Number.isNaN(Number(key)) ? key : Number(key);
      game.spawnRoamers();
    }
  }
  const r = game.roamers?.[0];
  if (r) {
    game.player.x = r.x;
    game.player.y = r.y + 1;
  }
  game.touch();
}, urls);
await shot('creature-world-roamers-1x', { wait: 1200 });

// 1c. A coiled serpent on the field path, at play scale. The coil body only ever appeared in battle
//     captures, so its walk pose was never seen where players meet it.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.battle = null;
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  game.zoneId = 'millrace_path';
  game.spawnRoamers();
  const r = game.roamers?.find((it) => it.species === 'Coilit') ?? game.roamers?.[0];
  if (r) {
    game.player.x = r.x;
    game.player.y = r.y + 1;
  }
  game.touch();
}, urls);
await shot('creature-world-coil-1x', { wait: 1400 });

for (const name of WORLD_SPECIES) {
  await page.evaluate(async ([urls, name]) => {
    const { game } = await import(urls['store.ts']);
    game.battle = null;
    game.screen = 'world';
    game.dialog = null;
    game.menu = 'none';
    const { ZONES } = await import(urls['zones.ts']);
    // Prefer a zone that places this species as a roamer; otherwise stand the first roamer
    // beside the player and set its species, which is what the sprite reads.
    const key = Object.keys(ZONES).find((k) => (ZONES[k].roamers ?? []).some((r) => r.species === name));
    if (key !== undefined) {
      game.zoneId = Number.isNaN(Number(key)) ? key : Number(key);
    }
    game.spawnRoamers();
    const { speciesByName } = await import(urls['creatures.ts']);
    const r = game.roamers?.[0];
    if (r) {
      // The world draws a roamer from `speciesId`, not from a name, and stands it at r.x/r.y.
      r.speciesId = speciesByName(name).id;
      r.x = game.player.x;
      r.y = game.player.y + 1;
    }
    game.touch();
  }, [urls, name]);
  await page.waitForTimeout(1000);
  // Crop to the player so the walk pose is readable at 1x rather than a speck on a map.
  await page.screenshot({ path: `${OUT}/creature-world-${name.toLowerCase()}.png`, clip: { x: 560, y: 250, width: 420, height: 300 } });
  console.log(`shot ${OUT}/creature-world-${name.toLowerCase()}.png`);
}

// 1d. The Frost singletons and Rimecolossus in one party list, so five big pale ice things can be
//     compared in a single frame instead of one at a time.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  const { makeCreature } = await import(urls['creature.ts']);
  const { speciesByName } = await import(urls['creatures.ts']);
  game.battle = null;
  game.screen = 'menu';
  game.menu = 'party';
  game.dialog = null;
  const names = ['Glacierine', 'Glaciern', 'Permafrost', 'Snowveil', 'Rimecolossus'];
  game.s.party = names.map((n, i) => makeCreature(speciesByName(n).id, 30 + i));
  game.s.party.forEach((c) => { c.hp = c.maxHp; });
  game.touch();
}, urls);
await shot('creature-party-frost-singletons-2x', { wait: 900 });

// 2. Party list and guide list, at play scale.
await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.battle = null;
  game.screen = 'menu';
  game.menu = 'party';
  game.touch();
}, urls);
await shot('creature-party-list', { wait: 700 });

await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.menu = 'dex';
  game.touch();
}, urls);
await shot('creature-guide-list', { wait: 700 });

// 3. The same battle at 2x window scale, and one guide card at 2x.
const setScale = async (scale) => {
  await page.evaluate(async ([urls, scale]) => {
    const { prefs } = await import(urls['prefs.ts']);
    prefs.set({ windowScale: scale });
  }, [urls, scale]);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  // Continue the autosave the first pass wrote.
  const cont = page.getByRole('button', { name: /Continue/i });
  if (await cont.count()) {
    await cont.first().click();
    await page.waitForTimeout(1200);
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(100);
    }
  }
};

await setScale('2');
// The reload dropped the injected party, so put it back before fighting.
await page.evaluate(async ([urls, names]) => {
  const { game } = await import(urls['store.ts']);
  const { makeCreature } = await import(urls['creature.ts']);
  const { speciesByName } = await import(urls['creatures.ts']);
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  game.s.party = names.map((n, i) => makeCreature(speciesByName(n).id, 24 + i * 4));
  game.s.party.forEach((c) => { c.hp = c.maxHp; });
  game.touch();
}, [urls, SPECIES]);
await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.screen = 'world';
  game.dialog = null;
  game.menu = 'none';
  await game.beginBattle({
    kind: 'wild',
    foe: (await import(urls['creature.ts'])).makeCreature(
      (await import(urls['creatures.ts'])).speciesByName('Ashwarden').id,
      25,
    ),
    foeTeam: [],
  });
  game.battle.foeTeam = [game.battle.foe];
  game.battle.phase = 'menu';
}, urls);
await shot('creature-battle-2x', { wait: 800 });

// 2x battle captures per body plan. The first 2x set only ever showed a biped (Ashwarden),
// which meant the limb and torso work was never proved at 2x in the real game.
for (const [who, label] of [
  ['Puddlet', 'quad-hoof'],
  ['Obsidrake', 'quad-claw'],
  ['Marshwake', 'quad-sway'],
  ['Cloudpup', 'quad-sprint'],
  ['Acorny', 'biped-sack'],
  ['Cobbleknight', 'biped-plate'],
  ['Gritling', 'biped-stone'],
  ['Mossheart', 'blob'],
  ['Coilfang', 'serpent'],
  ['Stormcrow', 'avian'],
]) {
  await page.evaluate(async ([urls, name]) => {
    const { game } = await import(urls['store.ts']);
    const { makeCreature } = await import(urls['creature.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    game.screen = 'world';
    game.dialog = null;
    game.menu = 'none';
    await game.beginBattle({
      kind: 'wild',
      foe: makeCreature(speciesByName(name).id, 25),
      foeTeam: [],
    });
    game.battle.foeTeam = [game.battle.foe];
    game.battle.phase = 'menu';
  }, [urls, who]);
  await shot(`creature-battle-2x-${label}`, { wait: 800 });
}

// 3b. Hurt frames at 2x, driven through the shipped UI for a coiled serpent and a quadruped, so the
//     hit pose is proved in the game and not only on a contact sheet.
for (const [name, label] of [
  ['Coilfang', 'serpent-hurt'],
  ['Puddlet', 'quad-hurt'],
]) {
  await page.evaluate(async ([urls, who]) => {
    const { game } = await import(urls['store.ts']);
    const { makeCreature } = await import(urls['creature.ts']);
    const { speciesByName } = await import(urls['creatures.ts']);
    game.battle = null;
    game.screen = 'world';
    game.dialog = null;
    game.menu = 'none';
    const foe = makeCreature(speciesByName(who).id, 26);
    await game.beginBattle({ kind: 'wild', foe, foeTeam: [foe] });
    game.battle.phase = 'menu';
  }, [urls, name]);
  await page.getByRole('button', { name: 'Fight' }).click();
  await page.waitForTimeout(350);
  await page.keyboard.press('1');
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: 'STRIKE' }).click();
  // Wait for the *damage* rather than a fixed delay: the hit pose only lasts as long as the pop,
  // and a fixed 700 ms caught the foe's counterattack instead of its flinch.
  await page.waitForSelector('.battle-foe.struck', { timeout: 5000 });
  await shot(`creature-battle-2x-${label}`, { wait: 0 });
}

await page.evaluate(async (urls) => {
  const { game } = await import(urls['store.ts']);
  game.battle = null;
  game.screen = 'menu';
  game.menu = 'party';
  game.touch();
}, urls);
await shot('creature-party-2x', { wait: 800 });

console.log('errors', JSON.stringify(errors));
await browser.close();
