/**
 * Visual QA for the outdoor projection.
 *
 * Drives the real game in Chromium and captures the scenes that cannot be
 * judged from a build: the Alder Hollow -> Millrace seam, terrace and stair
 * climbs, tall roofs near the top edge, and depth ordering around scenery.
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

console.log('page errors', JSON.stringify(errors));
await browser.close();
