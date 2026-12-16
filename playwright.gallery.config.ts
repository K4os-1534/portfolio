import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/gallery",
  use: { baseURL: "http://127.0.0.1:3102" },
  webServer: {
    command: "next dev --hostname 127.0.0.1 --port 3102",
    url: "http://127.0.0.1:3102/design",
    timeout: 120000,
  },
});
