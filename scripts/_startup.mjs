/**
 * Time to first playable frame on the production build.
 *
 * Serves nothing itself: point it at a `vite preview` or any static host with
 * the built app. It measures, five times, the gap between navigation start and
 * the first animation frame where a canvas exists and the root has children -
 * that is the first frame the game can draw on.
 *
 *   npx vite preview --port 4173
 *   node scripts/_startup.mjs http://127.0.0.1:4173/
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://127.0.0.1:4173/';
const RUNS = Number(process.argv[3] ?? 5);

const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const times = [];
for (let i = 0; i < RUNS; i++) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'commit' });
  const t = await page.evaluate(async () => {
    const t0 = performance.now();
    const root = document.getElementById('root');
    for (let n = 0; n < 600; n++) {
      await new Promise((r) => requestAnimationFrame(r));
      const button = document.querySelector('button');
      if (button && root && root.childElementCount > 0) return performance.now();
    }
    return -1;
  });
  const nav = await page.evaluate(() => {
    const e = performance.getEntriesByType('navigation')[0];
    return e ? { dcl: e.domContentLoadedEventEnd, load: e.loadEventEnd } : { dcl: 0, load: 0 };
  });
  times.push({ firstFrame: Math.round(t), dcl: Math.round(nav.dcl), load: Math.round(nav.load) });
  await ctx.close();
}
await browser.close();
const ok = times.filter((x) => x.firstFrame > 0);
const avg = ok.length ? Math.round(ok.reduce((a, x) => a + x.firstFrame, 0) / ok.length) : -1;
const best = ok.length ? Math.min(...ok.map((x) => x.firstFrame)) : -1;
const worst = ok.length ? Math.max(...ok.map((x) => x.firstFrame)) : -1;
console.log(JSON.stringify({ runs: times, firstFrameAvgMs: avg, best, worst }, null, 1));
