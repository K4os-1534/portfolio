// Integration checks use the disposable local project and never accept a remote endpoint.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const config = JSON.parse(execFileSync("supabase", ["status", "-o", "json"], { encoding: "utf8" }));
assert.match(config.API_URL, /^http:\/\/127\.0\.0\.1:\d+$/);
const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
const client = (key, token) =>
  createClient(config.API_URL, key, {
    auth,
    ...(token ? { accessToken: async () => token } : {}),
  });
const service = client(config.SERVICE_ROLE_KEY);
const anon = client(config.ANON_KEY);
const users = [];
const prefix = "phase3-" + randomUUID();
const buckets = ["portfolio-public", "portfolio-drafts", "portfolio-cv"];
const tables = [
  "profile",
  "skills",
  "certifications",
  "ctf_events",
  "tools",
  "campaigns",
  "blog_cards",
  "links",
  "campaign_tools",
  "campaign_blog_cards",
];
function ok(result, operation) {
  assert.ifError(result.error && new Error(operation + ": " + result.error.message));
  return result.data;
}
async function userSession(name) {
  const email = prefix + "-" + name + "@example.invalid";
  const password = randomBytes(32).toString("hex");
  const { user } = ok(
    await service.auth.admin.createUser({ email, password, email_confirm: true }),
    "create test user",
  );
  users.push(user.id);
  const sessionClient = client(config.ANON_KEY);
  const { session } = ok(
    await sessionClient.auth.signInWithPassword({ email, password }),
    "sign in",
  );
  return { user, sessionClient, token: session.access_token };
}
function totp(secret) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = Array.from(secret.replace(/=+$/, "").toUpperCase(), (c) => {
    const n = alphabet.indexOf(c);
    assert.ok(n >= 0);
    return n.toString(2).padStart(5, "0");
  }).join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", key).update(counter).digest();
  return String((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1000000).padStart(6, "0");
}

async function checkBucket(c, bucket, role) {
  const mayWrite = role === "admin-aal2" || role === "service";
  const mayRead = mayWrite || bucket === "portfolio-public";
  const ext = bucket === "portfolio-cv" ? "pdf" : "png";
  const mime = ext === "pdf" ? "application/pdf" : "image/png";
  const path = prefix + "/" + role + "." + ext;
  const api = c.storage.from(bucket),
    owner = service.storage.from(bucket);
  const original = Buffer.from("SAMPLE original"),
    replacement = Buffer.from("SAMPLE replacement");
  try {
    const insert = await api.upload(path, original, { contentType: mime });
    assert.equal(!insert.error, mayWrite, role + " insert " + bucket);
    if (!mayWrite) ok(await owner.upload(path, original, { contentType: mime }), "setup object");
    const list = await api.list(prefix);
    assert.equal(
      list.data?.some((f) => f.name === role + "." + ext) ?? false,
      mayRead,
      role + " list " + bucket,
    );
    const read = await api.download(path);
    assert.equal(!read.error, mayRead, role + " download " + bucket);
    const publicURL = api.getPublicUrl(path).data.publicUrl;
    const publicRead = await fetch(publicURL);
    assert.equal(publicRead.ok, bucket === "portfolio-public", "public URL " + bucket);
    await publicRead.arrayBuffer();
    const update = await api.update(path, replacement, { contentType: mime });
    assert.equal(!update.error, mayWrite, role + " update " + bucket);
    const bytes = ok(await owner.download(path), "verify update");
    assert.equal(await bytes.text(), (mayWrite ? replacement : original).toString());
    await api.remove([path]);
    const after = await owner.list(prefix);
    assert.equal(
      ok(after, "verify delete").some((f) => f.name === role + "." + ext),
      !mayWrite,
      role + " delete " + bucket,
    );
  } finally {
    ok(await owner.remove([path]), "remove test object");
  }
}
try {
  assert.deepEqual(
    ok(await service.storage.listBuckets(), "read bucket inventory")
      .map((bucket) => bucket.id)
      .sort(),
    [...buckets].sort(),
  );
  const regular = await userSession("reader");
  const admin = await userSession("admin");
  assert.match(admin.user.id, /^[a-f0-9-]{36}$/);
  execFileSync(
    "docker",
    [
      "exec",
      "-i",
      process.env.PORTFOLIO_TEST_DB_CONTAINER ?? "supabase_db_k4os-portfolio",
      "psql",
      "-X",
      "-U",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
    ],
    {
      input: `insert into private.admin_allowlist(user_id) values ('${admin.user.id}');`,
    },
  );
  const mfa = admin.sessionClient.auth.mfa;
  const enrollment = ok(await mfa.enroll({ factorType: "totp" }), "enroll TOTP");
  const elevated = ok(
    await mfa.challengeAndVerify({ factorId: enrollment.id, code: totp(enrollment.totp.secret) }),
    "verify TOTP",
  );
  for (const [role, c] of [
    ["anon", anon],
    ["user", client(config.ANON_KEY, regular.token)],
    ["admin-aal1", client(config.ANON_KEY, admin.token)],
    ["admin-aal2", client(config.ANON_KEY, elevated.access_token)],
    ["service", service],
  ]) {
    for (const table of tables) {
      const rows = ok(await c.from(table).select("*").limit(1), role + " select " + table);
      assert.equal(rows.length, 1, table + " seeded row");
    }
    if (role !== "anon")
      assert.equal(ok(await c.rpc("is_admin"), "identity"), role === "admin-aal2");
    for (const bucket of buckets) await checkBucket(c, bucket, role);
    console.log("PASS " + role + " · 11 seeded tables and 3 Storage API buckets");
  }
} finally {
  for (const id of users) ok(await service.auth.admin.deleteUser(id), "remove test identity");
}
