/**
 * Visual QA for the outdoor projection.
 *
 * Drives the real game in Chromium and captures the scenes that cannot be
 * judged from a build: the Alder -> Millrace seam, terrace and stair climbs,
 * tall roofs at maximum northward camera, the Slagmoor/road boundary, terrace
 * banks and depth ordering around scenery. Close-ups are captured at 2x.
 *
 *   node scripts/visual-qa.mjs                 # dev server on :3000
 *   VQA_BASE=http://127.0.0.1:4173 node scripts/visual-qa.mjs
 *
 * On a machine without the browser's shared libraries, unpack Playwright's
 * dependencies locally and point LD_LIBRARY_PATH at them first; see
 * TESTING.md ("Browser setup").
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.VQA_BASE ?? 'http://127.0.0.1:3000';
const OUT = process.env.VQA_OUT ?? 'shots/visual';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`shot ${name}`);
};

const store = () =>
  page.evaluate(async () => {
    const m = await import('/src/game/store.ts');
    const g = m.game;
    return {
      zone: g.zoneId,
      x: g.player.x,
      y: g.player.y,
      objects: g.zone().objects.map((o) => [o.id, o.x, o.y]),
    };
  });

/** BFS over the current zone's walkable tiles, then press the keys it found. */
const walk = async (tx, ty) => {
  const keys = await page.evaluate(
    async ([tx, ty]) => {
      const m = await import('/src/game/store.ts');
      const z = await import('/src/game/zones.ts');
      const zone = m.game.zone();
      const sx = m.game.player.x;
      const sy = m.game.player.y;
      const cols = zone.tiles[0].length;
      const rows = zone.tiles.length;
      const blocked = (x, y) => {
        if (x < 0 || y < 0 || x >= cols || y >= rows) return true;
        const t = zone.tiles[y][x];
        if (!z.WALKABLE.has(t) || t === 'v') return true;
        return zone.objects.some((o) => {
          if (o.x !== x || o.y !== y) return false;
          if (o.kind === 'item' && m.game.s.flags[`item_${m.game.zoneId}_${o.id}`]) return false;
          return true;
        });
      };
      const key = [null, 'ArrowRight', 'ArrowLeft', null, 'ArrowUp', null, null, null, 'ArrowDown'];
      const prev = new Map();
      const seen = new Set([`${sx},${sy}`]);
      let queue = [[sx, sy]];
      while (queue.length) {
        const next = [];
        for (const [x, y] of queue) {
          if (x === tx && y === ty) {
            const out = [];
            let cur = `${x},${y}`;
            while (cur !== `${sx},${sy}`) {
              const p = prev.get(cur);
              out.unshift(key[p.dir]);
              cur = p.from;
            }
            return out;
          }
          const around = [
            [1, 0, 1],
            [-1, 0, 2],
            [0, -1, 4],
            [0, 1, 8],
          ];
          for (const [dx, dy, dir] of around) {
            const nx = x + dx;
            const ny = y + dy;
            const k = `${nx},${ny}`;
            if (seen.has(k) || blocked(nx, ny)) continue;
            seen.add(k);
            prev.set(k, { from: `${x},${y}`, dir });
            next.push([nx, ny]);
          }
        }
        queue = next;
      }
      throw new Error(`no path from ${sx},${sy} to ${tx},${ty}`);
    },
    [tx, ty],
  );
  for (const k of keys) {
    await page.keyboard.press(k);
    await page.waitForTimeout(205);
  }
};

const clearDialogs = async () => {
  for (let i = 0; i < 40; i++) {
    const d = page.locator('.dialog');
    if (!(await d.count())) return;
    await d.click({ position: { x: 20, y: 20 } });
    await page.waitForTimeout(30);
  }
};

// --- first session -----------------------------------------------------------
await page.addInitScript(() => {
  localStorage.clear();
  localStorage.setItem('wildsign-prefs-v1', JSON.stringify({ battleSpeed: 4 }));
});
await page.goto(BASE);
await page.getByRole('button', { name: /new game/i }).click();
await page.locator('#wren-name').fill('QA');
await page.getByRole('button', { name: 'Begin' }).click();
await page.waitForTimeout(300);
await clearDialogs();
await page.waitForTimeout(600);
await shot('01-alder-start');
console.log('start', JSON.stringify(await store()));

// --- terrace climb -----------------------------------------------------------
// Find a walkable tile whose neighbour is one terrace higher, then sample the
// lift transform while the step settles.
const climb = await page.evaluate(async () => {
  const lp = await import('/src/ui/lowPolyMap.ts');
  const z = await import('/src/game/zones.ts');
  const zone = z.ZONES.alder_hollow;
  const walkable = z.WALKABLE;
  for (let y = 1; y < zone.tiles.length - 1; y++) {
    for (let x = 1; x < zone.tiles[0].length - 1; x++) {
      if (!walkable.has(zone.tiles[y][x])) continue;
      for (const [dx, dy, key] of [
        [1, 0, 'ArrowRight'],
        [0, 1, 'ArrowDown'],
      ]) {
        if (!walkable.has(zone.tiles[y + dy][x + dx])) continue;
        const here = lp.terrainHeight(zone, x, y);
        const there = lp.terrainHeight(zone, x + dx, y + dy);
        if (there > here) return { x, y, dx, dy, key, here, there };
      }
    }
  }
  return null;
});
console.log('terrace', JSON.stringify(climb));
if (climb) {
  await walk(climb.x, climb.y);
  await page.waitForTimeout(250);
  await shot('02-terrace-before');
  await page.keyboard.press(climb.key);
  const samples = await page.evaluate(async () => {
    const el = document.querySelector('.entity.player .lift');
    const out = [];
    for (let t = 0; t < 320; t += 20) {
      out.push([t, getComputedStyle(el).transform]);
      await new Promise((r) => setTimeout(r, 20));
    }
    return out;
  });
  const ys = samples.map(([t, m]) => [t, Number(m.split(',').pop().replace(')', ''))]);
  console.log('lift samples', JSON.stringify(ys));
  const distinct = new Set(ys.map(([, v]) => v.toFixed(1)));
  console.log('lift distinct values', distinct.size, [...distinct].join(' '));
  await shot('03-terrace-after');
}

// --- stairs ------------------------------------------------------------------
const stairs = await page.evaluate(async () => {
  const z = await import('/src/game/zones.ts');
  const zone = z.ZONES.alder_hollow;
  for (let y = 1; y < zone.tiles.length - 1; y++) {
    const x = zone.tiles[y].indexOf('s');
    if (x > 0) return { x, y };
  }
  return null;
});
if (stairs) {
  await walk(stairs.x, stairs.y + 1);
  await page.waitForTimeout(200);
  await shot('04-stairs');
}

// --- seam --------------------------------------------------------------------
// Alder Hollow is 30 wide at world x 0; Millrace starts at world x 30.
await walk(28, 7);
await page.waitForTimeout(300);
await shot('05-seam-alder');

const read = async (label) => {
  const t = await page.evaluate(() => document.querySelector('.map.world').style.transform);
  const st = await store();
  console.log(label, t, JSON.stringify([st.zone, st.x, st.y]));
};

await page.keyboard.press('ArrowRight');
await page.waitForTimeout(320);
await read('at x29');
await shot('06-seam-edge');

await page.keyboard.press('ArrowRight');
await page.waitForTimeout(360);
await read('crossed');
await shot('07-millrace');

await page.keyboard.press('ArrowRight');
await page.waitForTimeout(320);
await read('one step in');
await shot('07b-millrace-walk');

const warp = async (zone, x, y, name) => {
  await page.evaluate(
    async ([zone, x, y]) => {
      const m = await import('/src/game/store.ts');
      m.game.doWarp(zone, x, y);
    },
    [zone, x, y],
  );
  await page.waitForTimeout(700);
  await shot(name);
};

await warp('highfen', 15, 1, '08-highfen-north');
await page.waitForTimeout(200);
await shot('09-highfen-edge');
await page.keyboard.press('ArrowUp');
await page.waitForTimeout(400);
await shot('10-highfen-top');

// Depth ordering: trees and a house sharing rows.
await warp('alder_hollow', 12, 12, '11-depth-alder');
await page.keyboard.press('ArrowUp');
await page.waitForTimeout(300);
await shot('12-depth-alder-walk');
await warp('bellwether', 12, 14, '13-bellwether');

// --- seam and bank close-ups (2x, fresh session) -----------------------------
const zoom = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
zoom.on('pageerror', (e) => errors.push(`zoom: ${e.message}`));
await zoom.addInitScript(() => {
  localStorage.clear();
  localStorage.setItem('wildsign-prefs-v1', JSON.stringify({ battleSpeed: 4 }));
});
await zoom.goto(BASE);
await zoom.getByRole('button', { name: /new game/i }).click();
await zoom.locator('#wren-name').fill('QA');
await zoom.getByRole('button', { name: 'Begin' }).click();
await zoom.waitForTimeout(300);
for (let i = 0; i < 40; i++) {
  const d = zoom.locator('.dialog');
  if (!(await d.count())) break;
  await d.click({ position: { x: 20, y: 20 } });
  await zoom.waitForTimeout(30);
}
const zshot = async (name, clip) => {
  await zoom.screenshot({ path: `${OUT}/${name}.png`, ...(clip ? { clip } : {}) });
  console.log(`shot ${name}`);
};
const zwarp = async (zone, x, y) => {
  await zoom.evaluate(
    async ([zone, x, y]) => {
      const m = await import('/src/game/store.ts');
      m.game.doWarp(zone, x, y);
    },
    [zone, x, y],
  );
  await zoom.waitForTimeout(800);
};

// The Alder/Millrace seam at 2x: one treeline, no lane between trunk rows.
await zwarp('alder_hollow', 28, 7);
await zshot('20-seam-zoom', { x: 720, y: 120, width: 420, height: 660 });

// Slagmoor town to road: the trimmed boundary, walked south across it.
await zwarp('slagmoor', 15, 15);
await zoom.evaluate(async () => {
  const m = await import('/src/game/store.ts');
  m.game.s.flags.sigilHollow = true;
});
await zshot('21-slagmoor-edge', { x: 560, y: 260, width: 460, height: 400 });
const slagBefore = await zoom.evaluate(async () => {
  const m = await import('/src/game/store.ts');
  return [m.game.zoneId, m.game.player.x, m.game.player.y];
});
for (let i = 0; i < 4; i++) {
  await zoom.keyboard.press('ArrowDown');
  await zoom.waitForTimeout(300);
  for (let d = 0; d < 6; d++) {
    const dlg = zoom.locator('.dialog');
    if (!(await dlg.count())) break;
    await dlg.click({ position: { x: 20, y: 20 } });
    await zoom.waitForTimeout(50);
  }
}
const slagAfter = await zoom.evaluate(async () => {
  const m = await import('/src/game/store.ts');
  return [m.game.zoneId, m.game.player.x, m.game.player.y];
});
console.log('slagmoor crossing', JSON.stringify(slagBefore), '->', JSON.stringify(slagAfter));
await zshot('22-slagmoor-crossed', { x: 560, y: 200, width: 460, height: 460 });

// Maximum northward camera in three settlements.
await zwarp('highfen', 15, 1);
await zoom.keyboard.press('ArrowUp');
await zoom.waitForTimeout(500);
await zshot('23-highfen-max-north');
await zwarp('alder_hollow', 15, 1);
await zoom.keyboard.press('ArrowUp');
await zoom.waitForTimeout(500);
await zshot('24-alder-max-north');
await zwarp('vesper_keep', 14, 1);
await zoom.keyboard.press('ArrowUp');
await zoom.waitForTimeout(500);
await zshot('25-vesper-max-north');

// A terrace bank and a path that climbs one: warped straight to the edge.
const banks = await zoom.evaluate(async () => {
  const lp = await import('/src/ui/lowPolyMap.ts');
  const z = await import('/src/game/zones.ts');
  let bank = null;
  let path = null;
  for (const zone of Object.values(z.ZONES)) {
    if (!zone.world) continue;
    const rows = zone.tiles.length;
    const cols = zone.tiles[0].length;
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        if (!z.WALKABLE.has(zone.tiles[y][x])) continue;
        const h = lp.terrainHeight(zone, x, y);
        const south = lp.terrainHeight(zone, x, y + 1);
        const isPath = zone.tiles[y][x] === '.';
        const southIsPath = zone.tiles[y + 1]?.[x] === '.';
        const framed = x >= 4 && x <= cols - 6 && y >= 4 && y <= rows - 10;
        // Stand on the low ground and look at the face above: a real bank.
        const north = lp.terrainHeight(zone, x, y - 1);
        if (framed && north - h >= 22 && !bank) {
          bank = { zone: zone.id, x, y, north };
        }
        // A road with a bank right beside it: the case the walkway cap exists for.
        const east = lp.terrainHeight(zone, x + 1, y);
        const west = lp.terrainHeight(zone, x - 1, y);
        if (!path && isPath && Math.max(east, west) - h >= 11) {
          path = { zone: zone.id, x, y, h, side: east > west ? 'east' : 'west' };
        }
      }
    }
  }
  return { bank, path };
});
console.log('bank spots', JSON.stringify(banks));
if (banks.bank) {
  await zwarp(banks.bank.zone, banks.bank.x, banks.bank.y);
  await zshot('26-bank-zoom', { x: 600, y: 260, width: 420, height: 300 });
}
if (banks.path) {
  await zwarp(banks.path.zone, banks.path.x, banks.path.y);
  await zshot('27-path-bank-zoom', { x: 600, y: 280, width: 480, height: 380 });
}

console.log('page errors', JSON.stringify(errors));
await browser.close();
