/**
 * Text-size and viewport audit.
 *
 * Runs the matrix of (window size × text size) and, on every screen, fails on:
 *   - leaf text clipped inside its own box,
 *   - fixed panels whose content is taller than the panel,
 *   - key panels whose box leaves the 1280x720 frame,
 *   - two opaque panels overlapping (one hiding the other's words),
 *   - horizontal overflow inside a panel that should wrap,
 *   - a control whose own label does not fit its hit area,
 *   - text deliberately shortened with an ellipsis where it should wrap.
 *
 * The frame is a fixed 1280x720 stage scaled by CSS transform, so a narrow
 * window normally keeps the same layout at a smaller scale; the checks still
 * matter because that is a property of today's CSS, not a promise, and because
 * the audit measures the composed result rather than assuming it.
 *
 * Usage:  node scripts/text-size-qa.mjs [outDir] [baseUrl]
 * Needs the dev server: ./node_modules/.bin/vite --host 0.0.0.0 --port 3000
 * Exit code 1 means the matrix found something.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/text-qa';
const BASE = process.argv[3] ?? 'http://127.0.0.1:3000/';
const STEPS = [0.9, 1, 1.3];
const VIEWPORTS = [
  { name: 'wide', width: 1440, height: 900 },
  { name: 'narrow', width: 560, height: 882 },
  // BL-093 step 5: the two sizes the phone work is for. 390x844 is the portrait
  // board (480x1040 at 0.75); 844x390 is the same board turned over
  // (1040x480 at 11/16). Neither is a smaller desktop board.
  { name: 'phone', width: 390, height: 844 },
  { name: 'phone-landscape', width: 844, height: 390 },
];

mkdirSync(OUT, { recursive: true });

const audit = () => {
  const frameEl = document.querySelector('.frame');
  if (!frameEl) return { findings: [{ kind: 'frame', detail: 'no .frame' }] };
  const frame = frameEl.getBoundingClientRect();
  const name = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/)[0] : '';
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}`;
  };
  const text = (el) => (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 46);
  const findings = [];
  const add = (kind, el, extra = {}) =>
    findings.push({ kind, el: typeof el === 'string' ? el : name(el), text: typeof el === 'string' ? '' : text(el), ...extra });

  // Layers that stack on purpose: a menu over the world HUD, and the moves panel
  // over the player panel it replaces.
  const layered = (a, b) =>
    (a === '.menu-card' && b === '.hud-panel') ||
    (a === '.dialog' && b === '.hud-panel') ||
    (a === '.battle-info' && b === '.panel-card');

  // The world map is a clipped canvas by design, not text.
  const ignored = new Set(['div.map-viewport', 'canvas']);

  for (const el of frameEl.querySelectorAll('*')) {
    if (ignored.has(name(el))) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;

    if (el.childElementCount === 0) {
      const t = (el.textContent ?? '').trim();
      if (t) {
        if (
          el.scrollWidth > el.clientWidth + 1 &&
          /(hidden|clip)/.test(cs.overflowX) &&
          cs.textOverflow !== 'ellipsis'
        ) {
          add('clipped-x', el, { over: el.scrollWidth - el.clientWidth });
        }
        if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) {
          add('truncated', el, { over: el.scrollWidth - el.clientWidth });
        }
      }
    }
    if (/(hidden|clip)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      add('clipped-y', el, { over: el.scrollHeight - el.clientHeight });
    }
    // A panel that scrolls sideways should have wrapped instead.
    if (/auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) {
      add('scroll-x', el, { over: el.scrollWidth - el.clientWidth });
    }
    // A button whose own label sticks out of its hit area.
    if (el.matches('button, .btn, .tab, .mini-btn, .battle-btn, .move-btn, .choice')) {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        add('control-overflow', el, {
          dx: el.scrollWidth - el.clientWidth,
          dy: el.scrollHeight - el.clientHeight,
        });
      }
    }
  }

  for (const sel of ['.dialog', '.menu-card', '.battle-console', '.battle-info', '.panel-card', '.hud-panel', '.console-log']) {
    for (const el of frameEl.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (
        r.left < frame.left - 1 ||
        r.right > frame.right + 1 ||
        r.top < frame.top - 1 ||
        r.bottom > frame.bottom + 1
      ) {
        add('outside-frame', sel, {
          dx: Math.round(Math.max(0, frame.left - r.left) + Math.max(0, r.right - frame.right)),
          dy: Math.round(Math.max(0, frame.top - r.top) + Math.max(0, r.bottom - frame.bottom)),
        });
      }
    }
  }

  // A flex row whose children spill past it: a header label can collide with a
  // button without either box being clipped, so nothing above would see it.
  for (const sel of ['.card-head', '.menu-head', '.card-meta', '.menu-meta']) {
    for (const el of frameEl.querySelectorAll(sel)) {
      if (el.scrollWidth > el.clientWidth + 1) {
        add('row-overflow', el, { over: el.scrollWidth - el.clientWidth });
      }
    }
  }

  // The title wordmark's drop shadow hangs twelve pixels under its glyphs, so
  // the subtitle has to clear it at every text step. Measured in stage pixels,
  // not the scaled ones the transform reports.
  const logoMain = frameEl.querySelector('.logo-main');
  const logoSub = frameEl.querySelector('.logo-sub');
  if (logoMain && logoSub) {
    const stage = frameEl.getBoundingClientRect().width / 1280;
    const gap = (logoSub.getBoundingClientRect().top - logoMain.getBoundingClientRect().bottom) / stage;
    if (gap < 18) findings.push({ kind: 'logo-gap', el: '.logo', over: Math.round(18 - gap) });
  }

  // The map is drawn as SVG, so none of the HTML clipping checks see it. Its
  // labels must sit inside their card, and the whole map must be visible in the
  // tab without scrolling.
  for (const label of frameEl.querySelectorAll('text.zone-map-name')) {
    const box = label.getBBox();
    const card = label.parentElement?.querySelector('rect');
    if (!card) continue;
    const cx = Number(card.getAttribute('x'));
    const cy = Number(card.getAttribute('y'));
    const cw = Number(card.getAttribute('width'));
    const ch = Number(card.getAttribute('height'));
    const overX = box.x + box.width - (cx + cw - 6);
    const overY = box.y + box.height - (cy + ch - 2);
    if (overX > 0 || overY > 0) {
      findings.push({
        kind: 'map-label-overflow',
        el: 'text.zone-map-name',
        text: text(label),
        over: Math.round(Math.max(overX, overY)),
      });
    }
  }
  const zoneMap = frameEl.querySelector('.zone-map');
  const menuBody = frameEl.querySelector('.menu-body');
  if (zoneMap && menuBody) {
    const over = zoneMap.getBoundingClientRect().bottom - menuBody.getBoundingClientRect().bottom;
    if (over > 1) findings.push({ kind: 'map-below-fold', el: 'svg.zone-map', over: Math.round(over) });
  }

  const blocks = [
    '.toast',
    '.battle-weather',
    '.battle-info',
    '.console-log',
    '.console-menu',
    '.panel-card',
    '.battle-console',
    '.dialog',
    '.menu-card',
    '.hud-panel',
  ];
  const rects = [];
  for (const sel of blocks) {
    for (const el of frameEl.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width > 2 && r.height > 2) rects.push({ sel, el, r });
    }
  }
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i];
      const b = rects[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (layered(a.sel, b.sel) || layered(b.sel, a.sel)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 4 && h > 4) {
        findings.push({ kind: 'overlap', el: a.sel, text: b.sel, w: Math.round(w), h: Math.round(h) });
      }
    }
  }

  // Only the first few of each kind: a broken screen usually reports the same
  // leaf dozens of times.
  const seen = new Map();
  const capped = [];
  for (const f of findings) {
    const n = (seen.get(f.kind) ?? 0) + 1;
    seen.set(f.kind, n);
    if (n <= 4) capped.push(f);
  }
  const fontOf = (sel) => {
    const el = document.querySelector(sel);
    return el ? Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10 : null;
  };
  return {
    stageScale: Math.round((frameEl.getBoundingClientRect().width / 1280) * 1000) / 1000,
    dialogFont: fontOf('.dialog-text'),
    logFont: fontOf('.log-line'),
    tabFont: fontOf('.tab'),
    findings: capped,
    counts: [...seen.entries()].map(([kind, n]) => `${kind}:${n}`).join(' '),
  };
};

const shot = (page, vp, scale, screen) =>
  page.locator('.frame').screenshot({ path: `${OUT}/${vp}-${scale}-${screen}.png` });

/** Wait until the typewriter has typed the whole line, so a shot is not mid-reveal. */
const settle = async (page) => {
  let prev = -1;
  for (let i = 0; i < 60; i++) {
    const n = await page.evaluate(
      () => (document.querySelector('.dialog-text')?.textContent ?? '').length,
    );
    if (n > 0 && n === prev) return;
    prev = n;
    await page.waitForTimeout(60);
  }
};

const closeDialogs = async (page) => {
  for (let i = 0; i < 40; i++) {
    const d = page.locator('.dialog');
    if (!(await d.count())) return;
    if (await page.locator('.dialog-choices').count()) {
      await page.evaluate(async () => ((window.__game ??= (await import('/src/game/store.ts')).game)).chooseDialog('c'));
    } else {
      await d.click({ position: { x: 24, y: 24 } });
    }
    await page.waitForTimeout(50);
  }
};

const scrollBody = (page, where) =>
  page.evaluate((to) => {
    const body = document.querySelector('.menu-body');
    if (!body) return;
    body.scrollTop = to === 'bottom' ? body.scrollHeight : 0;
  }, where);

const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const rows = [];

for (const vp of VIEWPORTS) {
  for (const scale of STEPS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('fresh')) {
        localStorage.clear();
        sessionStorage.setItem('fresh', '1');
      }
    });
    const record = async (screen) => {
      rows.push({ viewport: vp.name, scale, screen, ...(await page.evaluate(audit)) });
      await shot(page, vp.name, scale, screen);
    };

    await page.goto(BASE);
    await page.evaluate(async (s) => (await import('/src/game/prefs.ts')).prefs.set({ textScale: s }), scale);
    await page.waitForTimeout(150);
    await record('title');

    await page.getByRole('button', { name: /new game/i }).click();
    await page.locator('#wren-name').fill('QA');
    await page.getByRole('button', { name: 'Begin' }).click();
    await page.waitForTimeout(400);
    await closeDialogs(page);
    // A run starts with an empty party; the starter is picked in the workshop.
    await page.evaluate(async () => ((window.__game ??= (await import('/src/game/store.ts')).game)).chooseStarter('Spriglet'));
    await closeDialogs(page);

    // Dialog: the longest shape the game draws, a two-line speech with choices.
    await page.evaluate(async () => {
      const game = (window.__game ??= (await import('/src/game/store.ts')).game);
      game.say(
        [
          'The millrace has been taking things all season, and nobody in the hollow will say which things. Brann says it is silt. Brann says a lot of things.',
          'Soothe the water and come back before dark.',
        ],
        {
          name: 'MENDER ILSE',
          choices: [
            { label: 'I will look at the race.', value: 'a' },
            { label: 'Ask about the takings.', value: 'b' },
            { label: 'Leave it for now.', value: 'c' },
          ],
        },
      );
    });
    await settle(page);
    await record('dialog');
    // Advance to the choices: the tallest dialog state, not just the first line.
    await page.locator('.dialog').click({ position: { x: 24, y: 24 } });
    await settle(page);
    await record('dialog-choices');
    await closeDialogs(page);

    // Every pause tab, with the scrolled end of the three long ones. The map is
    // recorded with the whole valley walked, so its longest names and every
    // sigil mark are drawn at every text step.
    for (const tab of ['journal', 'party', 'bag', 'map', 'help']) {
      if (tab === 'map') {
        await page.evaluate(async () => {
          const game = (window.__game ??= (await import('/src/game/store.ts')).game);
          const { ZONES } = await import('/src/game/zones.ts');
          for (const z of Object.values(ZONES)) game.s.flags[`visited_${z.id}`] = true;
          for (const flag of ['sigilHollow', 'sigilBell', 'sigilFoundry']) {
            game.s.flags[flag] = true;
          }
          game.openMenu('map');
        });
        await page.waitForTimeout(350);
        await record(tab);
        continue;
      }
      await page.evaluate(async (t) => ((window.__game ??= (await import('/src/game/store.ts')).game)).openMenu(t), tab);
      await page.waitForTimeout(250);
      await record(tab);
    }
    await scrollBody(page, 'bottom');
    await page.waitForTimeout(250);
    await record('help-bottom');

    await page.evaluate(async () => ((window.__game ??= (await import('/src/game/store.ts')).game)).openMenu('dex'));
    await page.waitForTimeout(350);
    await record('guide-top');
    await page.evaluate(() => {
      const body = document.querySelector('.menu-body');
      if (body) body.scrollTop = Math.floor(body.scrollHeight * 0.42);
    });
    await page.waitForTimeout(250);
    await record('guide-mid');

    await page.evaluate(async () => ((window.__game ??= (await import('/src/game/store.ts')).game)).openMenu('options'));
    await page.waitForTimeout(300);
    await record('settings-top');
    await scrollBody(page, 'bottom');
    await page.waitForTimeout(250);
    await record('settings-bottom');

    // Credits: the last screen of the run, at both ends of its scroller.
    await page.evaluate(async () => {
      const game = (window.__game ??= (await import('/src/game/store.ts')).game);
      game.closeMenu();
      game.creditsOpen = true;
      game.touch();
    });
    await page.waitForSelector('.credits-screen', { timeout: 5000 });
    await page.waitForTimeout(400);
    await record('credits-top');
    await page.evaluate(() => {
      const el = document.querySelector('.credits-screen');
      if (el) el.scrollTop = el.scrollHeight;
    });
    await page.waitForTimeout(250);
    await record('credits-bottom');

    // Battle: console, then the four-move grid.
    await page.evaluate(async () => {
      const game = (window.__game ??= (await import('/src/game/store.ts')).game);
      game.closeCredits();
      game.doWarp('millrace_path', 15, 8);
      game.startWildBattle();
    });
    await page.waitForSelector('.battle-screen', { timeout: 5000 });
    await page.waitForTimeout(900);
    await record('battle');
    const fight = page.locator('.console-menu .battle-btn').first();
    if (await fight.count()) {
      await fight.click();
      await page.waitForTimeout(500);
      await record('battle-moves');
      // Mercy carries the most rows of any panel: calm pips, copy, three
      // actions and now both vitals.
      await page.locator('.card-head .mini-btn').first().click();
      await page.waitForTimeout(200);
      const mercy = page.locator('.console-menu .battle-btn').nth(4);
      if (await mercy.count()) {
        await mercy.click();
        await page.waitForTimeout(350);
        await record('battle-mercy');
      }
    }

    rows.push({ viewport: vp.name, scale, screen: 'errors', findings: errors, counts: '' });
    await page.close();
  }
}

const isFail = (r) => (r.findings ?? []).some((f) => f.kind !== 'truncated');
const truncated = rows.flatMap((r) =>
  (r.findings ?? []).filter((f) => f.kind === 'truncated').map((f) => ({ ...f, scale: r.scale, viewport: r.viewport, screen: r.screen })),
);

let bad = 0;
for (const r of rows) {
  if (r.screen === 'errors') {
    if (r.findings.length) {
      bad++;
      console.log(`FAIL ${r.viewport} x${r.scale} page errors: ${JSON.stringify(r.findings)}`);
    }
    continue;
  }
  if (isFail(r)) {
    bad++;
    console.log(
      `FAIL ${r.viewport} x${r.scale} ${r.screen} (stage ${r.stageScale}): ${JSON.stringify(r.findings)}`,
    );
  }
}
if (truncated.length) console.log(`ELLIPSIS ${truncated.length}: ${JSON.stringify(truncated.slice(0, 6))}`);

const screens = rows.filter((r) => r.screen !== 'errors').length;
console.log(`text-size audit: ${screens} screens, ${VIEWPORTS.length}x${STEPS.length} matrix, ${bad} failing`);
await browser.close();
process.exitCode = bad === 0 ? 0 : 1;
