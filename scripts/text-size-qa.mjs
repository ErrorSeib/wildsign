/**
 * Text-size audit. Walks the five text-heavy surfaces (dialog, pause menu, field
 * guide, Settings, battle) at every offered text size and reports:
 *   - leaf text whose own box clips it horizontally,
 *   - fixed-height panels whose content is taller than the panel,
 *   - key panels whose box leaves the 1280x720 frame.
 *
 * Usage: node scripts/text-size-qa.mjs [outDir] [baseUrl]
 * Screenshots land in outDir (default /tmp/text-qa) for a human to look at.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const OUT = process.argv[2] ?? '/tmp/text-qa';
const BASE = process.argv[3] ?? 'http://127.0.0.1:3000/';
const SCALES = [0.9, 1, 1.3];

mkdirSync(OUT, { recursive: true });

const audit = () => {
  const frameEl = document.querySelector('.frame');
  if (!frameEl) return { error: 'no frame' };
  const frame = frameEl.getBoundingClientRect();
  const name = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/)[0] : '';
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}`;
  };
  const inScroller = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY)) return true;
    }
    return false;
  };
  // The world map is a clipped canvas by design, not text.
  const ignore = new Set(['div.map-viewport']);
  const clipped = [];
  const outside = [];
  for (const el of frameEl.querySelectorAll('*')) {
    if (ignore.has(name(el))) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
    if (el.childElementCount === 0) {
      const text = (el.textContent ?? '').trim();
      if (!text) continue;
      if (
        el.scrollWidth > el.clientWidth + 1 &&
        /(hidden|clip)/.test(cs.overflowX) &&
        cs.textOverflow !== 'ellipsis'
      ) {
        clipped.push({ el: name(el), text: text.slice(0, 40), over: el.scrollWidth - el.clientWidth });
      }
    }
    const clippedY = /(hidden|clip)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (clippedY && !inScroller(el)) {
      clipped.push({
        el: name(el),
        text: (el.textContent ?? '').trim().slice(0, 30),
        over: el.scrollHeight - el.clientHeight,
        axis: 'y',
      });
    }
  }
  const panels = [
    '.dialog',
    '.menu-card',
    '.battle-console',
    '.battle-info',
    '.panel-card',
    '.hud-panel',
    '.console-log',
  ];
  for (const sel of panels) {
    for (const el of frameEl.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.left < frame.left - 1 || r.right > frame.right + 1 || r.top < frame.top - 1 || r.bottom > frame.bottom + 1) {
        outside.push({
          el: sel,
          dx: Math.round(Math.max(0, frame.left - r.left) + Math.max(0, r.right - frame.right)),
          dy: Math.round(Math.max(0, frame.top - r.top) + Math.max(0, r.bottom - frame.bottom)),
        });
      }
    }
  }
  // Blocks that paint an opaque background: if two of these overlap, one is
  // hiding the other's words. This is the failure the clip checks cannot see.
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
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width > 2 && r.height > 2) rects.push({ sel, el, r });
    }
  }
  const overlaps = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i];
      const b = rects[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      // A child inside a panel is not an overlap of panels.
      if (a.el.closest(b.sel) === b.el || b.el.closest(a.sel) === a.el) continue;
      const layered =
        (a.sel === '.menu-card' && b.sel === '.hud-panel') ||
        (a.sel === '.dialog' && b.sel === '.hud-panel') ||
        (a.sel === '.battle-info' && b.sel === '.panel-card');
      if (layered) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 4 && h > 4) overlaps.push({ a: a.sel, b: b.sel, w: Math.round(w), h: Math.round(h) });
    }
  }

  const fontOf = (sel) => {
    const el = document.querySelector(sel);
    return el ? Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10 : null;
  };
  return {
    dialogFont: fontOf('.dialog-text'),
    logFont: fontOf('.log-line'),
    tabFont: fontOf('.tab'),
    clipped: clipped.slice(0, 12),
    outside,
    overlaps: overlaps.slice(0, 8),
  };
};

const shot = (page, scale, screen) =>
  page.locator('.frame').screenshot({ path: `${OUT}/${scale}-${screen}.png` });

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
      await page.evaluate(async () => (await import('/src/game/store.ts')).game.chooseDialog('c'));
    } else {
      await d.click({ position: { x: 24, y: 24 } });
    }
    await page.waitForTimeout(60);
  }
};

const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const report = [];

for (const scale of SCALES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('fresh')) {
      localStorage.clear();
      sessionStorage.setItem('fresh', '1');
    }
  });
  await page.goto(BASE);
  await page.evaluate(async (s) => (await import('/src/game/prefs.ts')).prefs.set({ textScale: s }), scale);
  await page.waitForTimeout(150);
  report.push({ scale, screen: 'title', audit: await page.evaluate(audit) });
  await shot(page, scale, 'title');
  await page.getByRole('button', { name: /new game/i }).click();
  await page.locator('#wren-name').fill('QA');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.waitForTimeout(400);
  await closeDialogs(page);
  // A run starts with an empty party; the starter is picked in the workshop, so
  // give the harness one directly before it tries to fight.
  await page.evaluate(async () => {
    const { game } = await import('/src/game/store.ts');
    game.chooseStarter('Spriglet');
  });
  await closeDialogs(page);
  await page.evaluate(async (s) => (await import('/src/game/prefs.ts')).prefs.set({ textScale: s }), scale);
  await page.waitForTimeout(200);
  const applied = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--text-scale').trim(),
  );

  // 1. Dialog: a long line and two choices, the tallest dialog the game draws.
  await page.evaluate(async () => {
    const { game } = await import('/src/game/store.ts');
    game.say([
      'The millrace has been taking things all season, and nobody in the hollow will say which things. Brann says it is silt. Brann says a lot of things.',
      'Soothe the water and come back before dark.',
    ], {
      name: 'MENDER ILSE',
      choices: [
        { label: 'I will look at the race.', value: 'a' },
        { label: 'Ask about the takings.', value: 'b' },
        { label: 'Leave it for now.', value: 'c' },
      ],
    });
  });
  await settle(page);
  report.push({ scale, applied, screen: 'dialog', audit: await page.evaluate(audit) });
  await shot(page, scale, 'dialog');
  await closeDialogs(page);

  // 2. Pause menu (journal).
  await page.evaluate(async () => (await import('/src/game/store.ts')).game.openMenu('journal'));
  await page.waitForTimeout(250);
  report.push({ scale, screen: 'journal', audit: await page.evaluate(audit) });
  await shot(page, scale, 'journal');

  // 2b. The other pause tabs: party, bag, map, help.
  for (const tab of ['party', 'bag', 'map', 'help']) {
    await page.evaluate(async (t) => (await import('/src/game/store.ts')).game.openMenu(t), tab);
    await page.waitForTimeout(250);
    report.push({ scale, screen: tab, audit: await page.evaluate(audit) });
    await shot(page, scale, tab);
  }

  // 2c. Help scrolls to the type matrix, which is the widest table in the game.
  await page.evaluate(async () => (await import('/src/game/store.ts')).game.openMenu('help'));
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    const body = document.querySelector('.menu-body');
    if (body) body.scrollTop = body.scrollHeight;
  });
  await page.waitForTimeout(250);
  report.push({ scale, screen: 'help-bottom', audit: await page.evaluate(audit) });
  await shot(page, scale, 'help-bottom');

  // 3. Field guide, top and mid scroll.
  await page.evaluate(async () => (await import('/src/game/store.ts')).game.openMenu('dex'));
  await page.waitForTimeout(400);
  report.push({ scale, screen: 'guide-top', audit: await page.evaluate(audit) });
  await shot(page, scale, 'guide-top');
  await page.evaluate(() => {
    const body = document.querySelector('.menu-body');
    if (body) body.scrollTop = Math.floor(body.scrollHeight * 0.42);
  });
  await page.waitForTimeout(250);
  report.push({ scale, screen: 'guide-mid', audit: await page.evaluate(audit) });
  await shot(page, scale, 'guide-mid');

  // 4. Settings, top and bottom.
  await page.evaluate(async () => (await import('/src/game/store.ts')).game.openMenu('options'));
  await page.waitForTimeout(300);
  report.push({ scale, screen: 'settings-top', audit: await page.evaluate(audit) });
  await shot(page, scale, 'settings-top');
  await page.evaluate(() => {
    const body = document.querySelector('.menu-body');
    if (body) body.scrollTop = body.scrollHeight;
  });
  await page.waitForTimeout(250);
  report.push({ scale, screen: 'settings-bottom', audit: await page.evaluate(audit) });
  await shot(page, scale, 'settings-bottom');

  // 5. Battle: console menu, then the four-move grid.
  await page.evaluate(async () => {
    const { game } = await import('/src/game/store.ts');
    game.closeMenu();
    // A town has no encounters; step onto the route first.
    game.doWarp('millrace_path', 15, 8);
    game.startWildBattle();
  });
  await page.waitForSelector('.battle-screen', { timeout: 5000 });
  await page.waitForTimeout(900);
  report.push({ scale, screen: 'battle', audit: await page.evaluate(audit) });
  await shot(page, scale, 'battle');
  const fight = page.locator('.console-menu .battle-btn').first();
  if (await fight.count()) {
    await fight.click();
    await page.waitForTimeout(500);
    report.push({ scale, screen: 'battle-moves', audit: await page.evaluate(audit) });
    await shot(page, scale, 'battle-moves');
  }

  report.push({ scale, screen: 'errors', errors });
  await page.close();
}

await browser.close();
for (const row of report) console.log(JSON.stringify(row));
