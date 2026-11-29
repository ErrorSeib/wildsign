import { expect, test, type Page } from '@playwright/test';

import { ZONES, WALKABLE, blockedAt } from '../../src/game/zones';

/**
 * A short, real-input path through the screens a new player sees first:
 * title -> new trainer -> starter choice -> Juno -> journal.
 *
 * The test deliberately uses the visible controls and keyboard shortcuts rather
 * than importing the store, so a broken screen, dialog or transition fails here.
 * It does import the zone map, but only to *walk*: see `walkTo`.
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
type Dir = 'ArrowUp' | 'ArrowRight' | 'ArrowDown' | 'ArrowLeft';

const DIRECTIONS: { dir: Dir; dx: number; dy: number }[] = [
  { dir: 'ArrowUp', dx: 0, dy: -1 },
  { dir: 'ArrowRight', dx: 1, dy: 0 },
  { dir: 'ArrowDown', dx: 0, dy: 1 },
  { dir: 'ArrowLeft', dx: -1, dy: 0 },
];

async function playerTile(page: Page): Promise<Tile> {
  const player = page.locator('.entity.player');
  return {
    x: Number(await player.getAttribute('data-player-x')),
    y: Number(await player.getAttribute('data-player-y')),
  };
}

/**
 * Everything the runtime refuses to stand on, from the game's own definition.
 *
 * A door is a wall you walk into: `WALKABLE` is `. , g F f s ~ P v` and never
 * includes `D`, because the warp fires on the step toward the doorway. Standing
 * props and zone objects (`sign`, `npc`, `script`, `shop`, `mender`) are solid
 * too - `scripts/playthrough.ts` has to include them or its planner walks into a
 * barrel forever, and this suite hit the same wall from the other side.
 */
function solid(zoneId: string, x: number, y: number): boolean {
  const zone = ZONES[zoneId];
  if (!zone) return true;
  const tile = zone.tiles[y]?.[x];
  if (!tile || !WALKABLE.has(tile)) return true;
  if (blockedAt(zone, x, y)) return true;
  return zone.objects.some((object) => object.x === x && object.y === y);
}

/** Shortest legal key sequence from a tile to a tile, or null. */
function route(zoneId: string, from: Tile, to: Tile): Dir[] | null {
  const key = (tile: Tile) => `${tile.x},${tile.y}`;
  if (from.x === to.x && from.y === to.y) return [];
  const previous = new Map<string, { from: string; dir: Dir }>();
  const seen = new Set([key(from)]);
  const queue: Tile[] = [from];
  while (queue.length) {
    const here = queue.shift()!;
    for (const { dir, dx, dy } of DIRECTIONS) {
      const next = { x: here.x + dx, y: here.y + dy };
      if (seen.has(key(next)) || solid(zoneId, next.x, next.y)) continue;
      seen.add(key(next));
      previous.set(key(next), { from: key(here), dir });
      if (next.x === to.x && next.y === to.y) {
        const dirs: Dir[] = [];
        let cursor = key(next);
        while (cursor !== key(from)) {
          const step = previous.get(cursor);
          if (!step) return null;
          dirs.unshift(step.dir);
          cursor = step.from;
        }
        return dirs;
      }
      queue.push(next);
    }
  }
  return null;
}

/**
 * Walk to a tile using the game's map and the game's keyboard.
 *
 * Earlier versions guessed a short coordinate route and pressed one direction at
 * a time. The town's only way to Rook's doorstep used to run the long way around
 * the bench and the town sign, so every step of the correct path was *further*
 * from the goal - a distance heuristic refuses to take it, and hard-coded
 * waypoints rot the moment a prop moves. The route is recomputed from where the
 * player actually is after every step, so a swallowed keypress self-corrects
 * instead of poisoning the rest of the walk.
 */
async function walkTo(page: Page, zoneId: string, to: Tile): Promise<void> {
  for (let step = 0; step < 300; step++) {
    const here = await playerTile(page);
    if (here.x === to.x && here.y === to.y) return;

    const dirs = route(zoneId, here, to);
    if (!dirs || !dirs.length) {
      throw new Error(`no route to ${to.x},${to.y} in ${zoneId} from ${here.x},${here.y}`);
    }

    // Movement is cadence-limited (~190 ms); a press can land mid-step and be
    // swallowed, so try a few times before declaring the tile a wall.
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.keyboard.press(dirs[0]);
      await page.waitForTimeout(260);
      const now = await playerTile(page);
      if (now.x !== here.x || now.y !== here.y) break;
      if (attempt === 2) {
        throw new Error(`${dirs[0]} from ${here.x},${here.y} in ${zoneId} went nowhere`);
      }
    }
  }
  const here = await playerTile(page);
  throw new Error(`could not walk to ${to.x},${to.y} in ${zoneId}; stopped on ${here.x},${here.y}`);
}

/** Rook's workshop: stand in front of the door and step into it. */
async function enterWorkshop(page: Page): Promise<void> {
  await walkTo(page, 'alder_hollow', { x: 6, y: 6 });
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.hud-zone')).toContainText("Rook's Workshop");
}

async function leaveWorkshop(page: Page): Promise<void> {
  // The exit is a doorway at (6, 7): walk to the floor beside it and step in.
  await walkTo(page, 'workshop', { x: 7, y: 7 });
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.hud-zone')).toContainText('Alder Hollow');

  // BL-088: the doorstep has to be a direct walk from the bridge, not a tour of
  // the town. Two props once sealed it, and this suite spent three red runs
  // looking for a twenty-step route nobody tells the player about. Assert the
  // shape of the walk before walking it.
  const doorstep = route('alder_hollow', { x: 8, y: 6 }, { x: 6, y: 6 });
  expect(doorstep, 'bridgehead to the workshop doorstep must be walkable').not.toBeNull();
  expect(doorstep!.length).toBeLessThanOrEqual(3);

  // Arriving puts you on the town-side doorstep; step down into the street.
  await walkTo(page, 'alder_hollow', { x: 6, y: 6 });
}

async function chooseMove(page: Page): Promise<void> {
  const fight = page.getByRole('button', { name: 'Fight' });
  if (!(await fight.isEnabled().catch(() => false))) return;

  // Use the battle's own 1-4 shortcut. It opens the timing bar directly and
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
  await walkTo(page, 'workshop', { x: 7, y: 3 });
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await clearDialogs(page, true);
  const starterChoices = page.locator('.dialog-choices .choice');
  await expect(starterChoices).toHaveCount(3);
  await starterChoices.filter({ hasText: STARTER }).click();
  await clearDialogs(page);

  // Leave the workshop and meet Juno by the millrace.
  await leaveWorkshop(page);
  await walkTo(page, 'alder_hollow', { x: 9, y: 10 });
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
