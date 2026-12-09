/** TEMPORARY capture for 0.76.101. Not a gate. */
import { readFileSync } from 'node:fs';
import { test } from '@playwright/test';

const OUT = 'C:/work/wildsign-review/intake-0.76.101';
const BEFORE = 'C:/work/wildsign-review/intake-0.76.100';
const GEN = 'C:/work/wildsign/src/game/art/generated';
type Row = {
  key: string; species: string; barFound: boolean; barRows: number; barCut: number; barKept: number; keptOld: boolean;
};
const rep = JSON.parse(readFileSync(`${OUT}/intake.json`, 'utf8')) as Row[];
const worst = [...rep].filter((r) => r.barFound).sort((a, b) => b.barKept - a.barKept).slice(0, 5);
const b64 = (p: string): string => `data:image/png;base64,${readFileSync(p).toString('base64')}`;

test('bar', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.setContent(`<style>
  body{margin:0;background:#161a16;color:#dfe6d8;font:13px/1.5 ui-monospace,monospace}
  h1{font-size:17px;margin:0;padding:16px 18px 0}p{margin:6px 18px 12px;color:#c3ccb8;max-width:1050px}
  img{image-rendering:pixelated;display:block}
  table{border-collapse:collapse;margin:0 18px}
  td{padding:6px 12px;border-bottom:1px solid #2b322a;vertical-align:top;text-align:center}
  .k{text-align:left;color:#9fb48f;width:110px;font-size:12px}
  .cap{font-size:10px;color:#7f8f74;margin-top:2px}
  .crop{width:200px;height:140px;overflow:hidden;position:relative}
  .crop img{position:absolute;left:0;bottom:0;width:256px}
  </style><body>
  <h1>0.76.101 &mdash; the five sprites with the most bar pixels kept back</h1>
  <p>Bottom of the sprite at 4x. Left is 0.76.100, right is 0.76.101. The crop shows the last 35 rows so the
  shadow line and the feet are both in frame. A cut pixel is one the shape test called bar; a kept pixel is one
  with body colour over it, so it is a foot or a leg and is never cut.</p>
  <table><tr>${worst.map((r) => `<td class="cap">${r.key} &mdash; cut ${r.barCut}, kept ${r.barKept}</td>`).join('')}</tr>
  <tr>${worst.map((r) => `<td><div class="crop"><img src="${b64(`${BEFORE}/${r.key}-x4.png`)}"></div>
  <div class="cap">0.76.100</div></td>`).join('')}</tr>
  <tr>${worst.map((r) => `<td><div class="crop"><img src="${b64(`${GEN}/${r.key}.png`)}" ></div>
  <div class="cap">0.76.101</div></td>`).join('')}</tr>
  </table></body>`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/bar-crops.png`, fullPage: true });
});
