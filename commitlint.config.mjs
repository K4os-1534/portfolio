/**
 * Commit messages follow the Conventional Commits specification, e.g.
 * `feat(ui): add the button system`, `fix(theme): keep hover at AA contrast`.
 * The subject-prefix body of the release notes and the changelog are built
 * from these.
 */
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // The scope should name the part of the site that changed.
    "scope-empty": [2, "never"],
    "subject-case": [2, "always", ["sentence-case"]],
    "subject-full-stop": [2, "never", "."],
    "header-max-length": [2, "always", 72],
    "body-max-line-length": [2, "always", 100],
  },
};

export default config;
