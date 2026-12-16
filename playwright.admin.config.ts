import { defineConfig, devices } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import base from "./playwright.config";

const local = JSON.parse(execFileSync("supabase", ["status", "-o", "json"], { encoding: "utf8" }));
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(local.API_URL))
  throw new Error("Admin tests require the dedicated local Supabase project.");
const dbContainer = process.env.PORTFOLIO_TEST_DB_CONTAINER ?? "supabase_db_k4os-portfolio";
const databasePort = new URL(local.DB_URL).port;
const bindings = execFileSync("docker", ["port", dbContainer, "5432/tcp"], { encoding: "utf8" });
if (
  !databasePort ||
  !bindings
    .trim()
    .split("\n")
    .some((line) => line.endsWith(`:${databasePort}`))
)
  throw new Error("The admin test SQL container must match the local Supabase database.");
process.env.PORTFOLIO_TEST_DB_CONTAINER = dbContainer;
process.env.PORTFOLIO_TEST_DB_URL = local.API_URL;
const key = process.env.PHASE5_TEST_KEY ?? randomBytes(32).toString("hex");
process.env.PHASE5_TEST_KEY = key;
process.env.PHASE5_LOCAL_SERVICE = local.SERVICE_ROLE_KEY;
process.env.PHASE5_LOCAL_ANON = local.PUBLISHABLE_KEY;
process.env.NEXT_PUBLIC_SITE_URL = "https://127.0.0.1:3100";
export default defineConfig({
  testDir: "./tests/admin",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  outputDir: "test-results/admin",
  use: { ...base.use, trace: "off", screenshot: "off" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    ...(process.env.PHASE5_ALL_ENGINES === "1"
      ? [
          { name: "firefox", use: devices["Desktop Firefox"] },
          { name: "webkit", use: devices["Desktop Safari"] },
        ]
      : []),
  ],
  webServer: {
    ...base.webServer!,
    reuseExistingServer: false,
    env: {
      PORTFOLIO_SAMPLE_DATA: "0",
      NEXT_PUBLIC_SUPABASE_URL: local.API_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: local.PUBLISHABLE_KEY,
      SUPABASE_SECRET_KEY: local.SERVICE_ROLE_KEY,
      NEXT_PUBLIC_SITE_URL: "https://127.0.0.1:3100",
      ADMIN_PATH: "verification-desk",
      ADMIN_SESSION_KEY: key,
    },
  },
});
