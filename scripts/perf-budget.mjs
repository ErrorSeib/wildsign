/**
 * Frame budget on the minimum-spec machine.
 *
 * Frame times come from a `requestAnimationFrame` sampler in the page: the
 * interval between frames is what the player feels, and it does not care how the
 * work is split. The split itself comes from a Chrome trace over the same
 * window, bucketed by event name into script, style, layout, paint and
 * composite — read off the trace, not guessed from the code.
 *
 * Each scenario is measured in two parts:
 *   - `open`: the frame the screen appears on, captured on its own before any
 *     warm-up, because a mount hitch is exactly what an average hides;
 *   - `window`: eight seconds of the screen being used (walking, scrolling),
 *     with the trace running.
 *
 * The game is driven through `window.game`, which only exists in a dev build
 * (`src/main.tsx`). These numbers are therefore from the Vite dev server: React
 * in development mode and unbundled modules. That is the pessimistic side of the
 * production build, which is the right side to fail on.
 *
 * Usage:
 *   npm run dev -- --host 127.0.0.1 --port 3000     # in another shell
 *   node scripts/perf-budget.mjs [outDir]
 *
 * Environment: PERF_HEADLESS=1 (software rendering), PERF_WINDOW=ms, PERF_URL.
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.PERF_URL ?? 'http://127.0.0.1:3000/';
const WINDOW_MS = Number(process.env.PERF_WINDOW ?? 8000);
const OPEN_MS = 1200;
const WARMUP_MS = 1500;
const OUT = process.argv[2] ?? 'perf-out';
const HEADLESS = process.env.PERF_HEADLESS === '1';
const ONLY = process.env.PERF_ONLY
  ? process.env.PERF_ONLY.split(',').map((x) => x.trim())
  : null;
const VIEWPORT = { width: 1366, height: 768 };

const BUCKETS = {
  script: [
    'FunctionCall',
    'EvaluateScript',
    'v8.compile',
    'v8.compileModule',
    'v8.run',
    'RunMicrotasks',
    'TimerFire',
    'FireAnimationFrame',
    'FireIdleCallback',
    'EventDispatch',
    'GCEvent',
    'MajorGC',
    'MinorGC',
  ],
  style: ['UpdateLayoutTree', 'RecalculateStyles', 'ParseAuthorStyleSheet', 'ScheduleStyleRecalculation'],
  layout: ['Layout', 'PrePaint', 'UpdateLayer', 'UpdateLayerTree'],
  paint: ['Paint', 'PaintImage', 'Layerize', 'DecodeImage', 'ImageDecodeTask', 'Rasterize'],
  composite: ['CompositeLayers', 'Commit', 'ActivateLayerTree', 'DrawFrame', 'BeginMainFrame', 'GPUTask', 'RasterTask'],
};

const bucketOf = new Map();
for (const [bucket, names] of Object.entries(BUCKETS)) {
  for (const n of names) bucketOf.set(n, bucket);
}

const SAMPLER = () => {
  window.__perf = { frames: [] };
  let last = performance.now();
  const tick = (t) => {
    window.__perf.frames.push(t - last);
    last = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

/** Put the player in the world. Module imports happen here, not in `open`. */
async function world(page, zone = 'millrace_path', x = 8, y = 8) {
  await page.evaluate(
    async ({ zone, x, y }) => {
      const m = await import('/src/game/store.ts');
      const g = m.game;
      if (!g.save) {
        g.newGame({ name: 'PERF' });
        g.chooseStarter('Spriglet');
      }
      g.dialog = null;
      g.menu = 'none';
      g.creditsOpen = false;
      g.screen = 'world';
      g.doWarp(zone, x, y);
      g.dialog = null;
    },
    { zone, x, y },
  );
}

const SCENARIOS = [
  {
    name: 'title',
    async warm(page) {
      await world(page);
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.screen = 'title';
        m.game.touch();
      });
    },
    async open(page) {
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.screen = 'title';
        m.game.touch();
      });
    },
  },
  {
    name: 'overworld idle',
    async warm(page) {
      await world(page);
    },
    async open(page) {
      await world(page);
    },
  },
  {
    name: 'overworld walking (seam)',
    async warm(page) {
      await world(page, 'millrace_path', 18, 8);
    },
    async open(page) {
      await world(page, 'millrace_path', 18, 8);
    },
    async during(page) {
      await page.keyboard.down('ArrowRight');
      return async () => {
        await page.keyboard.up('ArrowRight');
        return page.evaluate(async () => {
          const m = await import('/src/game/store.ts');
          return m.game.zone().id;
        });
      };
    },
  },
  {
    name: 'wild battle',
    async warm(page) {
      await world(page);
    },
    async open(page) {
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.startWildBattle();
      });
    },
  },
  {
    /*
     * The first battle of a session used to stall for ~340ms and the two after
     * it were free. Three in a row in one page is the measurement that proves a
     * warm-up worked: the `open` column is battle one, `during` is two and
     * three.
     */
    name: 'wild battle x3 (first)',
    async warm(page) {
      await world(page);
    },
    async open(page) {
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.startWildBattle();
      });
    },
    async during(page) {
      const later = [];
      for (let i = 0; i < 2; i++) {
        await page.evaluate(async () => {
          const m = await import('/src/game/store.ts');
          m.game.endBattle?.();
          m.game.screen = 'world';
          m.game.dialog = null;
          m.game.touch();
        });
        await page.waitForTimeout(900);
        await page.evaluate(() => {
          window.__perf.frames.length = 0;
        });
        await page.evaluate(async () => {
          const m = await import('/src/game/store.ts');
          m.game.startWildBattle();
        });
        await page.waitForTimeout(1200);
        later.push(round1(summarise(await page.evaluate(() => window.__perf.frames.slice())).max));
      }
      return () => later;
    },
  },
  {
    name: 'trainer battle',
    async warm(page) {
      await world(page);
    },
    async open(page) {
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.startTrainerBattle({
          id: 'perf_trainer',
          name: 'Perf',
          title: 'Warden',
          team: [
            { species: 'Spriglet', level: 8 },
            { species: 'Emberling', level: 9 },
          ],
          intro: ['Let us see what you have.'],
          defeat: ['Well walked.'],
          win: ['Not yet.'],
          reward: 100,
        });
      });
    },
  },
  {
    name: 'field guide (151 cards)',
    async warm(page) {
      await world(page);
    },
    async open(page) {
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.openMenu('dex');
      });
    },
    // A still guide is one compositor frame; 151 mounted cards cost something
    // when they scroll, so the window scrolls the shelves.
    async during(page) {
      const wheel = setInterval(() => {
        page.mouse.wheel(0, 420).catch(() => {});
      }, 260);
      return async () => clearInterval(wheel);
    },
  },
  {
    name: 'bag (full)',
    async warm(page) {
      await world(page);
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        const items = await import('/src/game/items.ts');
        for (const id of Object.keys(items.ITEMS).slice(0, 14)) m.game.giveItem(id, 9);
      });
    },
    async open(page) {
      await page.evaluate(async () => {
        const m = await import('/src/game/store.ts');
        m.game.openMenu('bag');
      });
    },
    async during(page) {
      const wheel = setInterval(() => {
        page.mouse.wheel(0, 360).catch(() => {});
      }, 300);
      return async () => clearInterval(wheel);
    },
  },
];

function summarise(frames) {
  const sorted = [...frames].sort((a, b) => a - b);
  const at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;
  return {
    frames: frames.length,
    median: at(0.5),
    p95: at(0.95),
    p99: at(0.99),
    max: sorted[sorted.length - 1] ?? 0,
    over20: frames.filter((f) => f > 20).length,
    over33: frames.filter((f) => f > 33.4).length,
  };
}

/** The functions that own the open hitch, by self time in the trace. */
function topFunctions(events, n) {
  const byName = new Map();
  for (const e of events) {
    if (e.ph !== 'X' || typeof e.dur !== 'number') continue;
    if (e.name !== 'FunctionCall' && e.name !== 'EvaluateScript' && e.name !== 'EventDispatch' && e.name !== 'TimerFire' && e.name !== 'UpdateLayoutTree' && e.name !== 'Layout' && e.name !== 'Paint') continue;
    const fn = e.args?.data?.functionName || e.args?.data?.url?.split('/').pop() || e.name;
    byName.set(fn, (byName.get(fn) ?? 0) + e.dur / 1000);
  }
  return [...byName.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([fn, ms]) => ({ fn, ms: round1(ms) }));
}

/** Self time per function from a V8 CPU profile, in ms. */
function topProfile(profile, n) {
  if (!profile) return [];
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const self = new Map();
  const dt = profile.timeDeltas ?? [];
  const samples = profile.samples ?? [];
  for (let i = 0; i < samples.length; i++) {
    const node = byId.get(samples[i]);
    if (!node) continue;
    const cf = node.callFrame;
    const file = (cf.url || '').split('/').pop().replace(/\?.*$/, '');
    const where = file ? file + ':' + (cf.lineNumber + 1) : '';
    const key = ((cf.functionName || '(anonymous)') + ' ' + where).trim();
    self.set(key, (self.get(key) ?? 0) + (dt[i] ?? 0) / 1000);
  }
  return [...self.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([fn, ms]) => ({ fn, ms: round1(ms) }));
}

function summariseTrace(events) {
  const totals = { script: 0, style: 0, layout: 0, paint: 0, composite: 0 };
  let mainFrames = 0;
  for (const e of events) {
    if (e.name === 'BeginMainFrame') mainFrames++;
    if (e.ph !== 'X' || typeof e.dur !== 'number') continue;
    const bucket = bucketOf.get(e.name);
    if (!bucket) continue;
    totals[bucket] += e.dur / 1000;
  }
  return { totals, mainFrames };
}

const round1 = (n) => +n.toFixed(1);

(async () => {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    headless: HEADLESS,
    args: ['--window-size=1366,768', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'],
  });
  const results = [];
  const env = {};

  for (const sc of SCENARIOS.filter((x) => !ONLY || ONLY.includes(x.name))) {
    const page = await browser.newPage({ viewport: VIEWPORT });
    await page.addInitScript(SAMPLER);
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('fresh')) {
        localStorage.clear();
        sessionStorage.setItem('fresh', '1');
      }
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.game, null, { timeout: 30000 });
    if (!env.renderer) {
      env.renderer = await page.evaluate(() => {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl');
        const ext = gl?.getExtension('WEBGL_debug_renderer_info');
        return {
          renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
          vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : 'unknown',
          cores: navigator.hardwareConcurrency,
          dpr: devicePixelRatio,
          ua: navigator.userAgent,
        };
      });
    }

    // Warm: the screen is already up, modules are compiled, nothing is mounting.
    await sc.warm(page);
    await page.waitForTimeout(1200);

    // Open: only the transition, measured alone, with its own trace so the
    // function that owns the hitch is named rather than suspected.
    const cdpOpen = await page.context().newCDPSession(page);
    const openEvents = [];
    cdpOpen.on('Tracing.dataCollected', (d) => openEvents.push(...(d.value ?? [])));
    const openDone = new Promise((resolve) => cdpOpen.on('Tracing.tracingComplete', resolve));
    await cdpOpen.send('Profiler.enable');
    await cdpOpen.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdpOpen.send('Profiler.start');
    await cdpOpen.send('Tracing.start', {
      traceConfig: {
        includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'blink', 'cc', 'viz', 'gpu'],
      },
      transferMode: 'ReportEvents',
    });
    await page.evaluate(() => {
      window.__perf.frames.length = 0;
    });
    await sc.open(page);
    await page.waitForTimeout(OPEN_MS);
    const openFrames = await page.evaluate(() => window.__perf.frames.slice());
    await cdpOpen.send('Tracing.end');
    await openDone;
    const profile = await cdpOpen.send('Profiler.stop');
    await cdpOpen.detach();
    const openProfile = topProfile(profile.profile, 8);
    const openTrace = summariseTrace(openEvents);
    const openTop = topFunctions(openEvents, 6);

    await page.waitForTimeout(WARMUP_MS);

    // Window: the screen in use, with the trace running.
    const cdp = await page.context().newCDPSession(page);
    const events = [];
    cdp.on('Tracing.dataCollected', (d) => events.push(...(d.value ?? [])));
    const done = new Promise((resolve) => cdp.on('Tracing.tracingComplete', resolve));
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdp.send('Profiler.start');
    await cdp.send('Tracing.start', {
      traceConfig: {
        includedCategories: [
          'devtools.timeline',
          'disabled-by-default-devtools.timeline.frame',
          'blink',
          'cc',
          'viz',
          'gpu',
        ],
      },
      transferMode: 'ReportEvents',
    });

    await page.evaluate(() => {
      window.__perf.frames.length = 0;
    });
    const stopDuring = sc.during ? await sc.during(page) : null;
    await page.waitForTimeout(WINDOW_MS);
    const during = stopDuring ? await stopDuring() : null;
    const frames = await page.evaluate(() => window.__perf.frames.slice());
    const fpsReadout = await page.evaluate(
      () => document.querySelector('.fps-meter')?.textContent?.trim() ?? null,
    );
    await cdp.send('Tracing.end');
    await done;
    const windowProfile = await cdp.send('Profiler.stop');
    await cdp.detach();
    const windowHot = topProfile(windowProfile.profile, 8);

    // The sustained rate of the window, from the frames themselves. The HUD counter is a single 500 ms sample read
    // once at the end of the scenario, so one slow frame inside that one sample can print 34 FPS for a window whose
    // median frame is 17.5 ms (57 FPS). That column used to be the HUD sample alone, and it caused a false alarm; the
    // rate now comes from the window and the HUD sample is printed beside it.
    const stats = summarise(frames);
    const fpsSustained = Math.round(1000 / stats.median);
    const open = summarise(openFrames);
    const trace = summariseTrace(events);
    const perFrame = {};
    for (const [k, v] of Object.entries(trace.totals)) {
      perFrame[k] = +(v / Math.max(1, stats.frames)).toFixed(2);
    }
    results.push({
      scenario: sc.name,
      open: {
        frames: open.frames,
        median: round1(open.median),
        p95: round1(open.p95),
        p99: round1(open.p99),
        max: round1(open.max),
        over20: open.over20,
      },
      median: round1(stats.median),
      p95: round1(stats.p95),
      p99: round1(stats.p99),
      max: round1(stats.max),
      over20: stats.over20,
      over33: stats.over33,
      openTrace: {
        frames: openTrace.mainFrames,
        script: round1(openTrace.totals.script),
        style: round1(openTrace.totals.style),
        layout: round1(openTrace.totals.layout),
        paint: round1(openTrace.totals.paint),
        composite: round1(openTrace.totals.composite),
        top: openTop,
        hot: openProfile,
      },
      windowHot,
      perFrame,
      traceFrames: trace.mainFrames,
      fpsSustained,
      fpsReadout,
      zoneAfterWalk: during,
      laterBattles: Array.isArray(during) ? during : null,
      errors,
    });
    await page.close();
  }

  await browser.close();
  const report = {
    measuredAt: new Date().toISOString(),
    viewport: VIEWPORT,
    headless: HEADLESS,
    windowMs: WINDOW_MS,
    env,
    results,
  };
  writeFileSync(`${OUT}/perf.json`, JSON.stringify(report, null, 2));
  console.log(
    `renderer: ${env.renderer?.renderer} (cores ${env.renderer?.cores}, dpr ${env.renderer?.dpr})`,
  );
  console.log(
    'scenario                   open   med   p95   p99   max  >20  script style layout paint comp  fps  (meter = one HUD sample)',
  );
  for (const r of results) {
    const p = r.perFrame;
    console.log(
      `${r.scenario.padEnd(26)}${String(r.open.max).padStart(5)} ${String(r.median).padStart(5)} ${String(r.p95).padStart(5)} ${String(r.p99).padStart(5)} ${String(r.max).padStart(5)} ${String(r.over20).padStart(4)} ${String(p.script).padStart(6)} ${String(p.style).padStart(5)} ${String(p.layout).padStart(6)} ${String(p.paint).padStart(5)} ${String(p.composite).padStart(4)}  ${String(r.fpsSustained).padStart(3)} FPS${r.fpsReadout ? `  meter ${r.fpsReadout}` : ''}${r.laterBattles ? `  then ${r.laterBattles.join(' / ')}` : ''}`,
    );
  }
  console.log('\nwindow: what the trace says the screen spent while in use');
  for (const r of results) {
    const p = r.perFrame;
    const hot = (r.windowHot || []).slice(0, 5).map((f) => `${f.fn} ${f.ms}ms`).join(', ');
    console.log(
      `${r.scenario.padEnd(26)} p99 ${String(r.p99).padStart(5)} max ${String(r.max).padStart(6)} | script ${p.script} layout ${p.layout} paint ${p.paint} comp ${p.composite} | ${hot}`,
    );
  }
  console.log(`\nwrote ${OUT}/perf.json`);
})();
