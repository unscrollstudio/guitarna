import { defineConfig, devices } from "@playwright/test";

/**
 * E2E suite against PRODUCTION builds (see `npm run test:e2e`).
 * - main server:      `.next`          on E2E_PORT (default 3000)
 * - flag-off server:  `.next-flagoff`  on E2E_PORT + 1 (features.showArtists = false)
 * Both are started by Playwright; an already-running server is never reused, so a dev server
 * can't be tested by mistake.
 */
const PORT = Number(process.env.E2E_PORT ?? 3000);
const FLAG_OFF_URL = `http://localhost:${PORT + 1}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : 6,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    acceptDownloads: true,
  },
  webServer: [
    {
      command: `npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}/en`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { FORMS_PROVIDER: "mock", SCANEVENT_FORMS: "off" },
    },
    {
      command: `npx next start -p ${PORT + 1}`,
      url: `${FLAG_OFF_URL}/en`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { FORMS_PROVIDER: "mock", SCANEVENT_FORMS: "off", NEXT_DIST_DIR: ".next-flagoff", NEXT_PUBLIC_FEATURE_SHOW_ARTISTS: "false" },
    },
  ],
  projects: [
    { name: "mobile", use: { ...devices["iPhone 13"] } }, // 390px, WebKit (Mobile Safari)
    { name: "small", use: { browserName: "chromium", viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: "tablet", use: { browserName: "chromium", viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, hasTouch: true } },
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
  ],
});
