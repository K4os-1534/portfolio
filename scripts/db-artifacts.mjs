// Generate into memory first so a failed CLI invocation leaves tracked artifacts intact.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { format } from "prettier";

const mode = process.argv[2];
if (!["types", "policies", "check"].includes(mode))
  throw new Error("Expected types, policies or check");
function artifact(path, content) {
  if (mode === "check") {
    if (readFileSync(path, "utf8") !== content)
      throw new Error("Generated artifact differs: " + path);
    console.log("PASS drift check · " + path);
  } else writeFileSync(path, content);
}
if (mode !== "types") {
  const directory = "supabase/migrations";
  const accessMigrations = readdirSync(directory)
    .filter((name) => name.endsWith("_access.sql"))
    .sort();
  if (accessMigrations.length === 0) throw new Error("No access migrations found");
  const policies = accessMigrations
    .map((name) => readFileSync(directory + "/" + name, "utf8"))
    .join("\n");
  artifact("supabase/policies.sql", policies);
}
if (mode !== "policies") {
  const schema = execFileSync(
    "supabase",
    ["gen", "types", "typescript", "--local", "--schema", "public"],
    { encoding: "utf8" },
  );
  if (!schema.includes("export type Database"))
    throw new Error("Type generator returned no schema");
  artifact(
    "supabase/types/database.ts",
    await format(schema, { parser: "typescript", printWidth: 100 }),
  );
}
