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
 * This used to pick one direction per axis and press it fifty times. That is
 * fine on open ground and hopeless the moment a single tile is in the way: the
 * run failed on `could not walk to 6,5` while standing next to an obstruction
 * one step from the door it wanted. A walker that can step *around* something
 * tests the screens and transitions the spec is about, rather than testing that
 * the town layout has not moved a sign.
 *
 * It stays honest: the target tile is still required exactly, movement is still
 * the game's own keyboard input at its own cadence, and the search is bounded.
 */
async function walkTo(page: Page, x: number, y: number): Promise<void> {
  const travelled: string[] = [];
  const refused = new Map<string, Set<string>>();
  let here = await playerTile(page);

  const blocked = (tile: Tile, key: string): boolean =>
    refused.get(`${tile.x},${tile.y}`)?.has(key) ?? false;
  const remember = (tile: Tile, key: string): void => {
    const id = `${tile.x},${tile.y}`;
    const set = refused.get(id) ?? new Set<string>();
    set.add(key);
    refused.set(id, set);
  };

  for (let step = 0; step < 140; step++) {
    if (here.x === x && here.y === y) return;

    // Nearest first, so a detour is only taken when the direct way is shut.
    const options = DIRECTIONS.map((direction) => ({
      ...direction,
      distance: Math.abs(here.x + direction.dx - x) + Math.abs(here.y + direction.dy - y),
    }))
      .filter((option) => !blocked(here, option.key))
      .sort((a, b) => a.distance - b.distance);

    if (!options.length) break;

    let moved = false;
    for (const option of options) {
      await page.keyboard.press(option.key);
      // Movement is intentionally cadence-limited (190 ms normally).
      await page.waitForTimeout(260);
      const next = await playerTile(page);
      if (next.x === here.x && next.y === here.y) {
        remember(here, option.key);
        continue;
      }
      travelled.push(`${option.key}->${next.x},${next.y}`);
      here = next;
      moved = true;
      break;
    }
    if (!moved) break;
  }

  if (here.x === x && here.y === y) return;
  throw new Error(
    `could not walk to ${x},${y}; stopped on ${here.x},${here.y} after ` +
      `${travelled.length} steps (last: ${travelled.slice(-6).join(' ') || 'none'})`,
  );
}

async function leaveWorkshop(page: Page): Promise<void> {
  // The rug occupies the tile directly below Rook. Walk down its east side,
  // then step left onto the door tile at (6, 7).
  await walkTo(page, 7, 7);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(260);
  await expect(page.locator('.hud-zone')).toContainText('Alder Hollow');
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
  // Cross the river at the bridge, then approach Rook's door from the east so
  // the town sign does not block the way.
  await walkTo(page, 8, 6);
  await walkTo(page, 6, 5);
  await page.keyboard.press('ArrowUp'); // step onto the workshop door
  await expect(page.locator('.hud-zone')).toContainText("Rook's Workshop");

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
  await walkTo(page, 6, 6);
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
