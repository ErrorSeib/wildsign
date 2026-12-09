/** Lay game screenshots out on one sheet so a whole pass can be reviewed in one look.
 *  node scripts/_montage38.mjs <out.png> <cols> <file...> */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [out, cols, ...files] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
const cell = (f) => {
  const url = 'file:///' + resolve(f).split('\\').join('/');
  const label = f.split('/').pop().split('\\').pop();
  return `<div style="position:relative"><img src="${url}" style="width:100%;display:block">` +
    `<span style="position:absolute;left:5px;top:3px;color:#ffe9a0;font:13px monospace;text-shadow:0 0 3px #000">${label}</span></div>`;
};
const html = `<body style="margin:0;background:#1b1b26;display:grid;grid-template-columns:repeat(${cols},1fr);gap:5px;padding:5px">` +
  files.map(cell).join('') + '</body>';
writeFileSync('node_modules/.cache/montage.html', html);
await page.goto('file:///' + resolve('node_modules/.cache/montage.html').split('\\').join('/'));
await page.waitForTimeout(800);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('montage', out);
