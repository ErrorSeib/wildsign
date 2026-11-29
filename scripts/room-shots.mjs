/**
 * Room identity shots.
 *
 * Captures six of the thirteen hub interiors from the actual game, not from a
 * separate renderer. Each room is warped into directly so the shot proves the
 * assembled map, lighting, props and HUD, not just the source data.
 *
 *   node scripts/room-shots.mjs [outDir] [baseUrl]
 *
 * Needs a dev server and Playwright chromium. The DEV-only `__game` hook is
 * intentional; production builds do not expose it.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] ?? 'docs/screenshots/0.76.3';
const BASE = process.argv[3] ?? 'http://127.0.0.1:3000/';
mkdirSync(OUT, { recursive: true });

const ROOMS = [
  { id: 'bell_lamp_room', name: 'bellwether-lamp-room' },
  { id: 'salt_brine_house', name: 'saltmarch-brine-house' },
  { id: 'copper_assay_office', name: 'coppervale-assay-office' },
  { id: 'fen_apothecary', name: 'highfen-apothecary' },
  { id: 'thorn_cider_cellar', name: 'thornhollow-cider-cellar' },
  { id: 'bell_vault_ossuary', name: 'bell-vault-ossuary' },
];

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.getByRole('button', { name: 'New game' }).click();
await page.waitForTimeout(300);
await page.fill('#wren-name', 'Rooms');
await page.getByRole('button', { name: 'Begin' }).click();
await page.waitForTimeout(1400);
for (let i = 0; i < 10; i++) {
  await page.keyboard.press('Space');
  await page.waitForTimeout(90);
}

const shots = [];
for (const room of ROOMS) {
  await page.evaluate(async (id) => {
    const game = window.__game;
    if (!game) throw new Error('DEV game hook is missing');
    const { ZONES } = await import('/src/game/zones.ts');
    const zone = ZONES[id];
    if (!zone) throw new Error(`missing interior zone ${id}`);
    // Stand on the room's doormat, which the content audit already proves is
    // walkable, so the shot never depends on a guessed coordinate.
    let spot = { x: 5, y: 6 };
    for (let y = 0; y < zone.tiles.length; y++) {
      const x = zone.tiles[y].indexOf('M');
      if (x >= 0) {
        spot = { x, y };
        break;
      }
    }
    game.doWarp(id, spot.x, spot.y);
  }, room.id);
  await page.waitForTimeout(700);
  const path = `${OUT}/${room.name}.png`;
  await page.screenshot({ path, fullPage: false });
  shots.push(path);
}
await browser.close();

if (errors.length) {
  console.error(`room shots: browser errors\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`room shots: ${shots.length} captured\n${shots.map((p) => `  ${p}`).join('\n')}`);
