import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1024, height: 660 } });
await p.goto('http://127.0.0.1:3000/?handplay=1', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
await p.getByRole('button', { name: /New game/i }).first().click();
await p.waitForTimeout(1500);
console.log('INPUTS:', await p.locator('input').evaluateAll((ns) => ns.map((n) => n.id + '|' + n.type + '|' + n.className)));
console.log('WREN:', await p.locator('#wren-name').count());
