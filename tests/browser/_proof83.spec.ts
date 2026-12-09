/** TEMPORARY capture for the 0.76.83 review folder. Not a gate. */
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';

const OUT = 'C:/work/wildsign-review/style-0.76.83';
const OLD = 'C:/work/wildsign-review/style-0.76.82';
const TEN = ['spriglet', 'emberling', 'finlet', 'fluffin', 'mossip', 'creepcap', 'chirpet', 'pebblit', 'zaplet', 'bubblit'];
const NEXT = ['fernick', 'acorny', 'crabble', 'eelip', 'gulpip', 'pipwing', 'puddlet', 'rayfin', 'rootling', 'stalklet'];
const FIXED = ['chirpet', 'pebblit', 'creepcap', 'emberling'];

const d = (f: string): string => `data:image/png;base64,${readFileSync(`${OUT}/${f}`).toString('base64')}`;
const o = (f: string): string => `data:image/png;base64,${readFileSync(`${OLD}/${f}`).toString('base64')}`;

const CSS = `<style>
body{margin:0;background:#161a16;color:#dfe6d8;font:13px/1.5 ui-monospace,monospace}
h1{font-size:16px;padding:14px 16px 0;margin:0}h2{font-size:12px;padding:16px 16px 6px;margin:0;color:#9fb48f;letter-spacing:.08em}
p{padding:0 16px;max-width:96ch;color:#c3ccb8;margin:6px 0}
img{image-rendering:pixelated}
table{border-collapse:collapse;margin:0 16px}
td{border-bottom:1px solid #2b322a;padding:5px 10px;vertical-align:middle}
.n{color:#9fb48f;width:100px}
.hd td{color:#7f8f74;font-size:11px;border:0}
.row{display:flex;gap:8px;padding:0 16px;flex-wrap:wrap;align-items:flex-end}
.cap{font-size:10px;color:#8f9c84;text-align:center}
</style>`;

test('proofs', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1400, height: 900 });

  // ---- the four fixes, before and after, at 1x and 4x
  const fixRows = FIXED.map(
    (n) => `<tr><td class="n">${n}</td>
      <td><img src="${o(`${n}-x1.png`)}" width="64"></td>
      <td><img src="${o(`${n}-x4.png`)}" width="192"></td>
      <td style="color:#7f8f74">→</td>
      <td><img src="${d(`${n}-x1.png`)}" width="64"></td>
      <td><img src="${d(`${n}-x4.png`)}" width="192"></td></tr>`,
  ).join('');
  await page.setContent(`${CSS}<body>
    <h1>0.76.83 — the four fixes, before and after</h1>
    <p>Left pair is 0.76.82, right pair is 0.76.83. The 1x column is the size the game draws.</p>
    <table><tr class="hd"><td></td><td>before 1x</td><td>before 4x</td><td></td><td>after 1x</td><td>after 4x</td></tr>${fixRows}</table>
  </body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/before-after-4.png`, fullPage: true });

  // ---- the ten, before and after, 1x and 4x
  const tenRows = TEN.map(
    (n) => `<tr><td class="n">${n}</td>
      <td><img src="${o(`${n}-x1.png`)}" width="64"></td>
      <td><img src="${o(`${n}-x4.png`)}" width="160"></td>
      <td style="color:#7f8f74">→</td>
      <td><img src="${d(`${n}-x1.png`)}" width="64"></td>
      <td><img src="${d(`${n}-x4.png`)}" width="160"></td></tr>`,
  ).join('');
  await page.setContent(`${CSS}<body>
    <h1>0.76.83 — the ten, animal build</h1>
    <p>Before: 0.76.82, a bell on two feet. After: four legs with a bent knee, a tail, brows, a snout or ears, and a broken head corner.</p>
    <table><tr class="hd"><td></td><td>before 1x</td><td>before 4x</td><td></td><td>after 1x</td><td>after 4x</td></tr>${tenRows}</table>
  </body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/ten-before-after.png`, fullPage: true });

  // ---- the full sheet: twenty at 1x / 2x / 4x / silhouette
  const all = [...TEN, ...NEXT];
  const sheetRows = all.map(
    (n) => `<tr><td class="n">${n}</td>
      <td><img src="${d(`${n}-x1.png`)}" width="64"></td>
      <td><img src="${d(`${n}-x2.png`)}" width="128"></td>
      <td><img src="${d(`${n}-x4.png`)}" width="256"></td>
      <td><img src="${d(`${n}-silhouette-x4.png`)}" width="150"></td></tr>`,
  ).join('');
  await page.setContent(`${CSS}<body>
    <h1>Wildsign creature style 0.76.83 — twenty creatures</h1>
    <p>Style A build, style B poses, ink 1–2px with the light, one upper-left source in four tones plus a rim.
    Outline target: <code>refrence/ref-crop-4x.png</code>.</p>
    <table><tr class="hd"><td></td><td>1x</td><td>2x</td><td>4x</td><td>silhouette</td></tr>${sheetRows}</table>
  </body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/sheet.png`, fullPage: true });

  // ---- row at 1x on route ground
  await page.setContent(`<body style="margin:0;background:#3c4a38;padding:12px">
    <div style="font:11px monospace;color:#c8d2ba;margin-bottom:6px">the ten at 1x</div>
    <div style="display:flex;gap:8px">${TEN.map((n) => `<img src="${d(`${n}-x1.png`)}" width="64">`).join('')}</div>
    <div style="font:11px monospace;color:#c8d2ba;margin:10px 0 6px">the next ten at 1x</div>
    <div style="display:flex;gap:8px">${NEXT.map((n) => `<img src="${d(`${n}-x1.png`)}" width="64">`).join('')}</div>
  </body>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/row-1x.png`, fullPage: true });

  // ---- ours beside his 4x crop, same scale
  const crop = `data:image/png;base64,${readFileSync('C:/work/wildsign/refrence/ref-crop-4x.png').toString('base64')}`;
  await page.setContent(`${CSS}<body>
    <h1>Ours beside his, same scale</h1>
    <p>Left: our Emberling at 4x (256). Right: the orange fire-fox cropped from <code>ref-01.png</code> at 4x,
    no blur, <code>refrence/ref-crop-4x.png</code>.</p>
    <div class="row">
      <div><img src="${d('emberling-x4.png')}" width="256"><div class="cap">ours: Emberling</div></div>
      <div><img src="${crop}" width="256"><div class="cap">his: orange fire-fox</div></div>
    </div>
  </body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/compare.png`, fullPage: true });

  // ---- in the world at the game's 96 box
  await page.goto('http://127.0.0.1:3000/');
  await page.waitForTimeout(2200);
  await page.mouse.click(547, 585);
  await page.waitForTimeout(1800);
  await page.mouse.click(827, 620);
  await page.waitForTimeout(1800);
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1100);
  }
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1200);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(500);
  const imgs = all
    .map((n) => `<img class="c" src="${d(`${n}-x1.5-clear.png`)}">`)
    .join('');
  await page.evaluate((html) => {
    const d2 = document.createElement('div');
    d2.style.cssText =
      'position:fixed;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:4px;z-index:99999;pointer-events:none';
    d2.innerHTML = html;
    document.body.appendChild(d2);
    const st = document.createElement('style');
    st.textContent = '.c{width:96px;height:96px;image-rendering:pixelated;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}';
    document.head.appendChild(st);
  }, imgs);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/world.png` });
});
