import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash, randomBytes } from "node:crypto";

const local = JSON.parse(execFileSync("supabase", ["status", "-o", "json"], { encoding: "utf8" }));
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(local.API_URL))
  throw new Error("The public integration suite requires the dedicated loopback stack.");
process.env.PORTFOLIO_TEST_DB_URL = local.API_URL;
const secret = process.env.PHASE4_TEST_SECRET ?? randomBytes(32).toString("hex");
process.env.PHASE4_TEST_SECRET = secret;
process.env.PHASE4_DB_SERVICE = local.SERVICE_ROLE_KEY;
export default defineConfig({
  testDir: "./tests/public-db",
  fullyParallel: false,
  workers: 1,
  outputDir: "test-results/public-db",
  use: { ...base.use },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    ...base.webServer!,
    reuseExistingServer: false,
    env: {
      PORTFOLIO_SAMPLE_DATA: "0",
      NEXT_PUBLIC_SUPABASE_URL: local.API_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: local.PUBLISHABLE_KEY,
      NEXT_PUBLIC_SITE_URL: "https://127.0.0.1:3100",
      PORTFOLIO_REVALIDATE_SECRET: secret,
      SUPABASE_SECRET_KEY: local.SERVICE_ROLE_KEY,
      PORTFOLIO_PUBLIC_CV_PATH: "phase4-verify/approved.pdf",
      PORTFOLIO_PUBLIC_CV_SHA256: createHash("sha256")
        .update(readFileSync("app/cv/sample-cv.pdf"))
        .digest("hex"),
      ADMIN_PATH: "editor-area",
    },
  },
});
