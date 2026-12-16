import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import betterTailwind from "eslint-plugin-better-tailwindcss";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Unused bindings are errors here, not warnings. A leading underscore
      // marks an intentional omission (e.g. `_event`).
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },

  /*
   * Tailwind class hygiene. Tailwind silently generates nothing for a class it
   * does not recognise, so a typo like `ease-gentl` leaves no trace. These
   * rules make that an error, along with classes that conflict with each
   * other and classes that no longer exist. They read the real design system
   * from the stylesheet entry point, so a class only counts as known if
   * `styles/globals.css` can produce it.
   */
  {
    files: ["**/*.ts", "**/*.tsx"],
    settings: {
      "better-tailwindcss": {
        entryPoint: "./styles/globals.css",
      },
    },
    ...betterTailwind.configs["correctness-error"],
    rules: {
      ...betterTailwind.configs["correctness-error"].rules,
      "better-tailwindcss/no-deprecated-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
    },
  },

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
    "next.config.ts",
  ]),
]);

export default eslintConfig;
