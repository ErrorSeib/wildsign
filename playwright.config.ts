import { defineConfig } from '@playwright/test';

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4173);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
const ldLibraryPath = process.env.PLAYWRIGHT_LD_LIBRARY_PATH;

/**
 * The browser smoke suite runs against a dedicated Vite server, leaving the
 * normal dev server on port 3000 alone. Set PLAYWRIGHT_BASE_URL to test an
 * already-running preview or deployment instead.
 */
export default defineConfig({
  testDir: './tests/browser',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI ? [['line']] : [['list']],
  use: {
    baseURL,
    // Headless: the gates must never take the screen from the packaged app.
    headless: true,
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Standard `playwright install chromium` is the default. These overrides
    // let CI or a locked-down container point at its own Chromium build.
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      ...(ldLibraryPath
        ? { env: { ...process.env, LD_LIBRARY_PATH: ldLibraryPath } }
        : {}),
    },
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: `npm run dev -- --host 127.0.0.1 --port ${port}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
