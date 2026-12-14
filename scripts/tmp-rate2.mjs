import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1024, height: 660 } });
await p.goto('http://127.0.0.1:3000/?handplay=1', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1600);
await p.getByRole('button', { name: 'New game' }).click();
await p.waitForTimeout(400);
await p.fill('#wren-name', 'R2');
await p.getByRole('button', { name: 'Begin' }).click();
await p.waitForTimeout(1800);
await p.evaluate(() => {
  const m = window.__game;
  m.startHandPlayParty();
  for (let k = 0; k < 12 && m.dialog; k += 1) m.advanceDialog();
  m.setHandPlayLevel('foundry_yard');
  m.doWarp('foundry_yard', 6, 6);
});
await p.waitForTimeout(400);
const spot = await p.evaluate(() => {
  const m = window.__game;
  const t = m.zone().tiles ?? [];
  for (let y = 0; y < t.length; y += 1) for (let x = 0; x < (t[y] ?? '').length; x += 1) if (t[y][x] === 'g') return { x, y };
  return null;
});
const table = await p.evaluate(() => {
  const z = window.__game.zone();
  return { total: z.encounters.reduce((s, e) => s + e.weight, 0), rate: z.encounterRate ?? 0.14, charhide: z.encounters.find((e) => e.species === 'Charhide')?.weight, cinderpup: z.encounters.find((e) => e.species === 'Cinderpup')?.weight };
});
console.log('TABLE', JSON.stringify(table), 'spot', JSON.stringify(spot));
for (let s = 0; s < 3; s += 1) {
  const got = await p.evaluate(async (sp) => {
    const m = window.__game;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    m.doWarp('foundry_yard', sp.x, sp.y);
    m.player = { x: sp.x, y: sp.y, dir: 'up' };
    for (let i = 0; i < 4; i += 1) await frame();
    const out = { landings: 0, fights: [] };
    for (let i = 0; i < 80; i += 1) {
      m.move('down');
      for (let k = 0; k < 2; k += 1) await frame();
      if (m.battle) {
        out.fights.push(m.battle.foeName);
        m.flee();
        for (let k = 0; k < 5; k += 1) await frame();
        for (let k = 0; k < 6 && m.dialog; k += 1) m.advanceDialog();
        m.doWarp('foundry_yard', sp.x, sp.y);
        m.player = { x: sp.x, y: sp.y, dir: 'up' };
        for (let k = 0; k < 3; k += 1) await frame();
        out.landings += 1;
        continue;
      }
      m.move('up');
      for (let k = 0; k < 2; k += 1) await frame();
      if (m.battle) {
        out.fights.push(m.battle.foeName);
        m.flee();
        for (let k = 0; k < 5; k += 1) await frame();
        for (let k = 0; k < 6 && m.dialog; k += 1) m.advanceDialog();
        m.doWarp('foundry_yard', sp.x, sp.y);
        m.player = { x: sp.x, y: sp.y, dir: 'up' };
        for (let k = 0; k < 3; k += 1) await frame();
        out.landings += 1;
        continue;
      }
      out.landings += 1;
    }
    return out;
  }, spot);
  const tally = {};
  for (const f of got.fights) tally[f] = (tally[f] ?? 0) + 1;
  console.log(`SWEEP ${s + 1} landings ${got.landings} fights ${got.fights.length} cinderpup ${tally['Cinderpup'] ?? 0} charhide ${tally['Charhide'] ?? 0} | ${JSON.stringify(tally)}`);
}
await b.close();
