import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests run against a production build, never the dev server, and over
 * HTTPS, never plain HTTP: the strict Content Security Policy, the hashed
 * assets, the real rendering path and the secure origin are what visitors get,
 * so they are what gets tested. `tests/support/serve-https.ts` explains why the
 * scheme matters.
 *
 * Ports 3100 (HTTPS) and 3101 (the site's own server behind it) are reserved
 * for this, so they can never collide with `next dev`.
 */
const PORT = 3100;
const baseURL = `https://127.0.0.1:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests",
  testMatch: ["**/e2e/**/*.spec.ts", "**/a11y/**/*.spec.ts"],
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    // The server's certificate is self-signed and belongs to nobody; the tests
    // are its only visitor.
    ignoreHTTPSErrors: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: "next build && tsx tests/support/serve-https.ts",
    url: baseURL,
    env: { PORTFOLIO_SAMPLE_DATA: process.env.PORTFOLIO_SAMPLE_DATA ?? "1" },
    ignoreHTTPSErrors: true,
    reuseExistingServer: !isCI,
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
