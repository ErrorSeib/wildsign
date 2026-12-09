/** TEMPORARY capture for 0.76.101: the six, and Hearthbug old against new. Not a gate. */
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';

const OUT = 'C:/work/wildsign-review/intake-0.76.101';
const PREV = 'C:/work/wildsign/src/game/art/previous';
const OLD = 'C:/work/wildsign-review/intake-0.76.100';
const GEN = 'C:/work/wildsign/src/game/art/generated';
const SIX = ['voltmane', 'arcwyrm', 'glacierine', 'rimecolossus', 'umbrawraith', 'hearthbug'];
const rep = JSON.parse(readFileSync(`${OUT}/intake.json`, 'utf8')) as {
  key: string; colours: number; cap: number; valueGap: number; faceForced: number; keptOld: boolean;
}[];
const byKey = new Map(rep.map((r) => [r.key, r]));
const b64 = (p: string): string => `data:image/png;base64,${readFileSync(p).toString('base64')}`;

test('six', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1000 });
  await page.setContent(`<style>
  body{margin:0;background:#161a16;color:#dfe6d8;font:13px/1.5 ui-monospace,monospace}
  h1{font-size:17px;margin:0;padding:16px 18px 0}p{margin:6px 18px 12px;color:#c3ccb8;max-width:1100px}
  img{image-rendering:pixelated;display:block}
  table{border-collapse:collapse;margin:0 18px}
  td{padding:8px 14px;border-bottom:1px solid #2b322a;vertical-align:middle}
  .k{color:#9fb48f;width:110px}.hd td{color:#7f8f74;font-size:11px;border:0}
  .num{width:96px;text-align:right}
  </style><body>
  <h1>0.76.101 &mdash; five new drawings and the Hearthbug redraw</h1>
  <p>1x is the size the game draws. Value gap is the lightest body colour minus the darkest, out of 255. "old map"
  means the hue guard rejected the new rows and kept the 0.76.98 mapping.</p>
  <table><tr class="hd"><td></td><td>1x</td><td>4x</td><td>colours</td><td>value gap</td><td></td></tr>
  ${SIX.map((k) => {
    const r = byKey.get(k)!;
    return `<tr><td class="k">${k}</td><td><img src="${b64(`${GEN}/${k}.png`)}" width="64"></td>
    <td><img src="${b64(`${GEN}/${k}.png`)}" width="256"></td>
    <td class="num">${r.colours} of ${r.cap}</td><td class="num">${r.valueGap}/255</td>
    <td class="num">${r.keptOld ? 'old map' : ''}</td></tr>`;
  }).join('')}
  </table>
  <h1 style="padding-top:20px">Hearthbug: 0.76.100 at 4x, then 0.76.101 at 4x</h1>
  <div style="display:flex;gap:18px;margin:8px 18px"><img src="${b64(`${OLD}/hearthbug-x4.png`)}" width="256">
  <img src="${b64(`${PREV}/hearthbug-0.76.100.png`)}" width="256"></div>
  </body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/six.png`, fullPage: true });
});
