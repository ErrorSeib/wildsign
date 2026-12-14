import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1024, height: 660 } });
await p.goto('http://127.0.0.1:3000/?handplay=1', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1600);
await p.getByRole('button', { name: 'New game' }).click();
await p.waitForTimeout(400);
await p.fill('#wren-name', 'Rt');
await p.getByRole('button', { name: 'Begin' }).click();
await p.waitForTimeout(1800);
await p.evaluate(() => {
  const m = window.__game;
  m.startHandPlayParty();
  for (let k = 0; k < 12 && m.dialog; k += 1) m.advanceDialog();
  m.setHandPlayLevel('foundry_yard');
  m.doWarp('foundry_yard', 6, 6);
});
await p.waitForTimeout(500);
const spot = await p.evaluate(() => {
  const m = window.__game;
  const t = m.zone().tiles ?? [];
  for (let y = 0; y < t.length; y += 1) for (let x = 0; x < (t[y] ?? '').length; x += 1) if (t[y][x] === 'g') return { x, y };
  return null;
});
await p.evaluate((s) => {
  const m = window.__game;
  m.doWarp('foundry_yard', s.x, s.y);
  m.player = { x: s.x, y: s.y, dir: 'up' };
}, spot);
await p.waitForTimeout(400);
const table = await p.evaluate(() => {
  const z = window.__game.zone();
  const total = z.encounters.reduce((s, e) => s + e.weight, 0);
  return { total, roamers: (z.roamers ?? []).length, rate: z.encounterRate ?? 0.14, list: z.encounters.map((e) => `${e.species}:${e.weight}`).join(' ') };
});
console.log('table', JSON.stringify(table), 'spot', JSON.stringify(spot));
const sweeps = [];
for (let s = 0; s < 3; s += 1) {
  const got = await p.evaluate(async () => {
    const m = window.__game;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    const out = { landings: 0, fights: [], blocked: 0 };
    let guard = 0;
    const resolve = async () => {
      for (let i = 0; i < 4; i += 1) await frame();
      if (m.battle) {
        out.fights.push({ foe: m.battle.foeName, kind: m.battle.kind });
        m.flee();
        for (let i = 0; i < 8; i += 1) await frame();
        for (let k = 0; k < 6 && m.dialog; k += 1) m.advanceDialog();
        return true;
      }
      return false;
    };
    while (out.landings < 80 && guard < 900) {
      guard += 1;
      const here = { x: m.player.x, y: m.player.y };
      m.move('down');
      if (await resolve()) continue;
      m.move('up');
      if (await resolve()) continue;
      const t = m.zone().tiles?.[m.player.y]?.[m.player.x];
      if (t === 'g') out.landings += 1;
      else if (m.player.x === here.x && m.player.y === here.y) out.blocked += 1;
    }
    return out;
  });
  sweeps.push(got);
  console.log(`sweep ${s + 1}: landings ${got.landings}, fights ${got.fights.length}, blocked ${got.blocked}`);
}
const all = sweeps.flatMap((x) => x.fights);
const cnt = (name) => all.filter((f) => new RegExp(name, 'i').test(f.foe)).length;
const n = all.length || 1;
const tally = {};
for (const f of all) tally[f.foe] = (tally[f.foe] ?? 0) + 1;
console.log(JSON.stringify({
  landings: sweeps.reduce((s, x) => s + x.landings, 0),
  fights: all.length,
  species: tally,
  charhide: cnt('Charhide'),
  cinderpup: cnt('Cinderpup'),
  charhidePct: ((100 * cnt('Charhide')) / n).toFixed(1),
  cinderpupPct: ((100 * cnt('Cinderpup')) / n).toFixed(1),
}));
await b.close();
