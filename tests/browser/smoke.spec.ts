import { expect, test, type Page } from '@playwright/test';

/**
 * A short, real-input path through the screens a new player sees first:
 * title -> new trainer -> starter choice -> Juno -> journal.
 *
 * The test deliberately uses the visible controls and keyboard shortcuts rather
 * than importing the store, so a broken screen, dialog or transition fails here.
 */

const NEW_GAME = /new game/i;
const STARTER = /Spriglet/;

async function clearDialogs(page: Page, stopAtChoices = false): Promise<void> {
  for (let i = 0; i < 40; i++) {
    const dialog = page.locator('.dialog');
    if (!(await dialog.count())) return;
    if (stopAtChoices && (await page.locator('.dialog-choices .choice').count())) return;
    // Clicking the dialog completes the current line or advances to the next.
    await dialog.click({ position: { x: 20, y: 20 } });
    await page.waitForTimeout(30);
  }
  throw new Error('dialog did not finish');
}

type Tile = { x: number; y: number };

const DIRECTIONS = [
  { key: 'ArrowUp', dx: 0, dy: -1 },
  { key: 'ArrowRight', dx: 1, dy: 0 },
  { key: 'ArrowDown', dx: 0, dy: 1 },
  { key: 'ArrowLeft', dx: -1, dy: 0 },
] as const;

async function playerTile(page: Page): Promise<Tile> {
  const player = page.locator('.entity.player');
  return {
    x: Number(await player.getAttribute('data-player-x')),
    y: Number(await player.getAttribute('data-player-y')),
  };
}

/**
 * Walk to a tile with real key presses.
 *
 * Three things here are not obvious from the map, and each of them broke this
 * suite at least once:
 *
 * 1. A door is a wall you walk into. `WALKABLE` in `zones.ts` covers
 *    `. , g F f s ~ P v` and deliberately not `D`: the warp fires on the step
 *    toward the doorway, from the tile in front of it. Asking to stand *on* a
 *    door asks for a move the engine forbids.
 * 2. Movement is cadence-limited (~190 ms). One press can be swallowed while
 *    the previous step is settling, so a direction gets up to three attempts
 *    before it is recorded as a wall - a single dropped keypress used to
 *    permanently poison the route.
 * 3. Greedy one-key-at-a-time walking grinds against the first obstruction.
 *    The walker orders the neighbours by how much closer they get, remembers
 *    the edges it has bounced off at each tile, and prefers tiles it has not
 *    stood on yet, so it steps around a prop rather than shoving it.
 *
 * The target tile is still required exactly, movement is still the game's own
 * keyboard input, and the search is bounded.
 */
async function walkTo(page: Page, x: number, y: number): Promise<void> {
  const travelled: string[] = [];
  const refused = new Map<string, Set<string>>();
  const visits = new Map<string, number>();
  let here = await playerTile(page);

  const blocked = (tile: Tile, key: string): boolean =>
    refused.get(`${tile.x},${tile.y}`)?.has(key) ?? false;
  const visited = (tile: Tile): number => visits.get(`${tile.x},${tile.y}`) ?? 0;

  for (let step = 0; step < 160; step++) {
    if (here.x === x && here.y === y) return;

    const options = DIRECTIONS.map((direction) => {
      const tile = { x: here.x + direction.dx, y: here.y + direction.dy };
      return {
        ...direction,
        distance: Math.abs(tile.x - x) + Math.abs(tile.y - y),
        seen: visited(tile),
      };
    })
      .filter((option) => !blocked(here, option.key))
      .sort((a, b) => a.distance - b.distance || a.seen - b.seen);

    if (!options.length) break;

    let moved = false;
    for (const option of options) {
      for (let attempt = 0; attempt < 3; attempt++) {
        await page.keyboard.press(option.key);
        await page.waitForTimeout(260);
        const next = await playerTile(page);
        if (next.x === here.x && next.y === here.y) continue;
        visits.set(`${next.x},${next.y}`, visited(next) + 1);
        travelled.push(`${option.key}->${next.x},${next.y}`);
        here = next;
        moved = true;
        break;
      }
      if (moved) break;
      const id = `${here.x},${here.y}`;
      const set = refused.get(id) ?? new Set<string>();
      set.add(option.key);
      refused.set(id, set);
    }
    if (!moved) break;
  }

  if (here.x === x && here.y === y) return;
  throw new Error(
    `could not walk to ${x},${y}; stopped on ${here.x},${here.y} after ` +
      `${travelled.length} steps (last: ${travelled.slice(-6).join(' ') || 'none'})`,
  );
}

/** Stand in the doorway of Rook's workshop and step in. */
async function enterWorkshop(page: Page): Promise<void> {
  // Cross the river at the bridge, then approach from the east: (7, 6) is the
  // sign tile beside the bench, (6, 6) is the tile in front of the door.
  await walkTo(page, 8, 6);
  await walkTo(page, 6, 6);
  await page.keyboard.press('ArrowUp'); // step into the doorway
  await expect(page.locator('.hud-zone')).toContainText("Rook's Workshop");
}

async function leaveWorkshop(page: Page): Promise<void> {
  // The rug occupies the tile below Rook. Walk down its east side, then press
  // into the door tile at (6, 7); it is a doorway, not a floor.
  await walkTo(page, 7, 7);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(260);
  await expect(page.locator('.hud-zone')).toContainText('Alder Hollow');
  // Arriving puts you back on the workshop's doorstep; step clear of it.
  await walkTo(page, 6, 6);
}

async function chooseMove(page: Page): Promise<void> {
  const fight = page.getByRole('button', { name: 'Fight' });
  if (!(await fight.isEnabled().catch(() => false))) return;

  // Use the battle's own 1–4 shortcut. It opens the timing bar directly and
  // avoids racing the move-panel mount against the instant battle speed.
  await page.keyboard.press('1');
  await page.waitForTimeout(80);
  const strike = page.locator('.strike-overlay');
  if (await strike.isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'Strike' }).click();
  }
}

test('title -> starter -> first battle -> journal', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.addInitScript(() => {
    localStorage.clear();
    // Keep the battle exchange instant; this test is about screens and flow.
    localStorage.setItem('wildsign-prefs-v1', JSON.stringify({ battleSpeed: 4 }));
  });

  await page.goto('/');

  await expect(page.getByRole('button', { name: NEW_GAME })).toBeVisible();
  await page.getByRole('button', { name: NEW_GAME }).click();

  const nameInput = page.locator('#wren-name');
  await expect(nameInput).toBeVisible();
  await nameInput.fill('Smoke');
  await page.getByRole('button', { name: 'Begin' }).click();

  // The new-game narration, then the walk to Rook's door.
  await expect(page.locator('.hud-zone')).toContainText('Alder Hollow');
  await clearDialogs(page);
  await enterWorkshop(page);

  // The rug below Rook is not walkable; talk to him from the east aisle.
  await walkTo(page, 7, 3);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await clearDialogs(page, true);
  const starterChoices = page.locator('.dialog-choices .choice');
  await expect(starterChoices).toHaveCount(3);
  await starterChoices.filter({ hasText: STARTER }).click();
  await clearDialogs(page);

  // Leave the workshop, step around Rook's bench sign, recross at the bridge,
  // and meet Juno by the millrace.
  await leaveWorkshop(page);
  await walkTo(page, 8, 6);
  await walkTo(page, 8, 10);
  await walkTo(page, 9, 10);
  await page.keyboard.press('ArrowRight'); // face Juno; the tile itself is occupied
  await page.keyboard.press('Enter');
  await clearDialogs(page);

  // Juno's intro starts the first trainer battle.
  await expect(page.locator('.battle-screen')).toBeVisible();
  await expect(page.locator('.trainer-tag')).toContainText('Juno');
  await clearDialogs(page);
  await expect(page.getByRole('button', { name: 'Fight' })).toBeEnabled();

  for (let turn = 0; turn < 30; turn++) {
    if (await page.locator('.over-overlay').isVisible().catch(() => false)) break;
    if (await page.locator('.dialog').count()) {
      await clearDialogs(page);
      continue;
    }
    await chooseMove(page);
    await page.waitForTimeout(550);
  }

  await expect(page.locator('.over-overlay')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.world-hud')).toBeVisible();
  await clearDialogs(page);

  // Open the journal with the player-facing shortcut and check the run state.
  await page.keyboard.press('Escape');
  await expect(page.locator('.journal-chapter')).toContainText('Stage one');
  await expect(page.locator('.journal-chapter')).toContainText('Alder Hollow');
  await expect(page.locator('.goal.done', { hasText: 'Choose a partner' })).toBeVisible();
  await expect(page.locator('.journal-side')).toContainText('Caught');

  expect(pageErrors).toEqual([]);
});
