import { migrateChirpy } from "../lib/blog/migrate-chirpy";

async function main() {
  const [input, mode, output, ...extra] = process.argv.slice(2);
  if (
    !input ||
    extra.length ||
    (mode !== "--dry-run" && mode !== "--output") ||
    (mode === "--output") !== Boolean(output)
  )
    throw new Error(
      "Usage: node --import tsx scripts/migrate-chirpy.ts <chirpy-checkout> --dry-run | --output <new-directory>",
    );
  const report = await migrateChirpy(input, output);
  console.log(JSON.stringify(report, null, 2));
  if (report.posts.some(({ warnings }) => warnings.length)) process.exitCode = 2;
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Migration failed.");
  process.exitCode = 1;
});
