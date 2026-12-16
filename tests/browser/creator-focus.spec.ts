import { expect, test } from '@playwright/test';

test('creator name field holds focus on open and typing changes the value', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/');

  await page.getByRole('button', { name: /new game/i }).click();
  const input = page.locator('#wren-name');
  await expect(input).toBeVisible();

  // The field takes focus when the creator card opens.
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('wren-name');

  // Typing works on the first press, without clicking the field.
  await page.keyboard.press('Control+A');
  await page.keyboard.type('Pass58');
  await expect(input).toHaveValue('Pass58');

  // Tab leaves the field for the next control, and Shift+Tab reaches it again.
  await page.keyboard.press('Tab');
  await expect.poll(() => page.evaluate(() => document.activeElement?.className ?? '')).toContain('look');
  await page.keyboard.press('Shift+Tab');
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('wren-name');
});
