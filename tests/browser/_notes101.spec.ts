/** TEMPORARY capture for 0.76.101: all 83 base drawings, 3x, labelled. Not a gate. */
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';

const OUT = 'C:/work/wildsign-review/intake-0.76.101';
const GEN = 'C:/work/wildsign/src/game/art/generated';
const base = JSON.parse(readFileSync('C:/work/wildsign/node_modules/.cache/base.json', 'utf8')) as {
  name: string; arch: string; types: string[]; note: string;
}[];
const b64 = (p: string): string => {
  try {
    return `data:image/png;base64,${readFileSync(p).toString('base64')}`;
  } catch {
    return '';
  }
};

test('grid', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.setContent(`<style>
  body{margin:0;background:#161a16;color:#dfe6d8;font:12px/1.35 ui-monospace,monospace}
  h1{font-size:16px;margin:0;padding:12px 16px 8px}
  .g{display:flex;flex-wrap:wrap;padding:0 10px 10px}
  figure{margin:4px;width:170px;text-align:center}
  img{image-rendering:pixelated;display:block;margin:0 auto;background:#222}
  figcaption{font-size:10px;color:#c3ccb8} .a{color:#7f8f74;font-size:9px}
  </style><body><h1>0.76.101 &mdash; all ${base.length} base drawings at 3x, with arch</h1>
  <div class="g">${base.map((s) => `<figure><img src="${b64(`${GEN}/${s.name.toLowerCase()}.png`)}" width="192">
  <figcaption>${s.name} <span class="a">${s.arch}/${s.types.join('-')}</span></figcaption></figure>`).join('')}</div>
  </body>`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/all-83-x3.png`, fullPage: true });
});
