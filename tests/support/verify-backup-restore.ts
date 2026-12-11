import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/supabase/types/database";

async function main() {
  const archive = process.argv[2];
  if (!archive) throw new Error("Supply the test archive. The local target must be empty.");
  const local = JSON.parse(
    execFileSync("supabase", ["status", "-o", "json"], { encoding: "utf8" }),
  );
  assert.match(local.API_URL, /^http:\/\/127\.0\.0\.1:\d+$/);
  const env = {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: local.API_URL,
    SUPABASE_SECRET_KEY: local.SERVICE_ROLE_KEY,
  };
  execFileSync(process.execPath, ["--import", "tsx", "scripts/restore-backup.ts", archive], {
    env,
    stdio: "inherit",
  });
  const entries = unzipSync(readFileSync(archive));
  const manifest = JSON.parse(strFromU8(entries["content.json"]!)) as {
    data: Record<string, unknown[]>;
    assets: { bucket: string; path: string; mime: string }[];
  };
  const db = createClient<Database>(local.API_URL, local.SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  function sorted(rows: readonly unknown[]) {
    return [...rows].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  for (const [name, expected] of Object.entries(manifest.data)) {
    const { data, error } = await db.from(name as keyof Database["public"]["Tables"]).select("*");
    assert.equal(error, null, name);
    assert.deepEqual(sorted(data ?? []), sorted(expected), name);
  }
  for (const asset of manifest.assets) {
    const { data, error } = await db.storage.from(asset.bucket).download(asset.path);
    assert.equal(error, null, asset.bucket);
    assert.equal(data!.type, asset.mime);
    assert.deepEqual(
      new Uint8Array(await data!.arrayBuffer()),
      entries["files/" + asset.bucket + "/" + asset.path],
    );
  }
  console.log(
    `PASS backup round trip · ${Object.keys(manifest.data).length} tables · ${manifest.assets.length} byte-equivalent files`,
  );
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Backup verification failed.");
  process.exitCode = 1;
});
