import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const names = ["SUPABASE_SECRET_KEY", "ADMIN_SESSION_KEY", "PORTFOLIO_REVALIDATE_SECRET"];
const configured = names.map((name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} to a test value before building and scanning.`);
  return { name, value };
});

const root = ".next/static";
const entries = (await readdir(root, { recursive: true, withFileTypes: true })).filter((entry) =>
  entry.isFile(),
);
if (!entries.some((entry) => entry.name.endsWith(".js"))) {
  throw new Error("Build the production site before scanning browser assets.");
}

for (const { name, parentPath } of entries) {
  const path = join(parentPath, name);
  const bytes = await readFile(path);
  for (const secret of configured) {
    if (bytes.includes(secret.value)) throw new Error(`${secret.name} appears in ${path}.`);
  }
}

console.log(`No configured server values in ${entries.length} browser assets.`);
