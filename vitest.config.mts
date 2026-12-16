import { fileURLToPath } from "node:url";
import path from "node:path";
import { defineConfig } from "vitest/config";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": projectRoot },
  },
  test: {
    // Node by default. A test that needs a DOM opts in with
    // `// @vitest-environment jsdom` at the top of its file.
    environment: "node",
    include: ["tests/unit/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reportsDirectory: "coverage",
      include: ["lib/**", "components/**"],
      reporter: ["text", "html", "lcov"],
    },
  },
});
