import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testDir: "./tests/motion",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  outputDir: "test-results/motion",
  use: { ...base.use, trace: "retain-on-failure" },
  webServer: { ...base.webServer!, reuseExistingServer: false },
});
