import { createHmac, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { expect, test, type APIRequestContext, type BrowserContext } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { PDFDocument } from "pdf-lib";
import { strFromU8, unzipSync } from "fflate";
import sharp from "sharp";
import AxeBuilder from "@axe-core/playwright";
import type { Database } from "@/supabase/types/database";

const origin = "https://127.0.0.1:3100";
const url = process.env.PORTFOLIO_TEST_DB_URL!;
const root = "/verification-desk";
const service = createClient<Database>(url, process.env.PHASE5_LOCAL_SERVICE!, {
  auth: { persistSession: false },
});
const publicKey = process.env.PHASE5_LOCAL_ANON!;
const password = randomBytes(28).toString("hex");
const email = "phase5-" + randomBytes(8).toString("hex") + "@example.invalid";
const userEmail = "reader-" + email;
let identity: string, reader: string;
let authenticator = "";
let signedContext: BrowserContext;
const sectionNames = [
  "dashboard",
  "blog_cards",
  "certifications",
  "ctf_events",
  "tools",
  "campaigns",
  "skills",
  "profile",
  "links",
  "cv",
  "audit",
  "backup",
];
const ids: string[] = [];
const stored: { bucket: "portfolio-public" | "portfolio-drafts" | "portfolio-cv"; path: string }[] =
  [];

function succeeded<R extends { data: unknown; error: unknown }>(result: R): NonNullable<R["data"]> {
  expect(result.error).toBeNull();
  return result.data as NonNullable<R["data"]>;
}
function sql(text: string) {
  return execFileSync(
    "docker",
    [
      "exec",
      "-i",
      process.env.PORTFOLIO_TEST_DB_CONTAINER ?? "supabase_db_k4os-portfolio",
      "psql",
      "-X",
      "-At",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
    ],
    { input: text, encoding: "utf8" },
  );
}
const call = (request: APIRequestContext, action: string, data: unknown = {}) =>
  request.post("/api/admin/" + action, { headers: { Origin: origin }, data });
function code(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = Array.from(secret, (c) => alphabet.indexOf(c).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((value) => parseInt(value, 2)));
  const count = Buffer.alloc(8);
  count.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const mac = createHmac("sha1", key).update(count).digest();
  return String((mac.readUInt32BE(mac.at(-1)! & 15) & 0x7fffffff) % 1000000).padStart(6, "0");
}
async function signIn(request: APIRequestContext) {
  const response = await call(request, "login", { email, password });
  expect(response.status(), await response.text()).toBe(200);
}
async function sessionId(request: APIRequestContext) {
  // The provisioned identity owns only this test project's sessions.
  const cookie = (await request.storageState()).cookies.find((c) => c.name === "k4os-admin");
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.secure).toBe(true);
  expect(cookie?.sameSite).toBe("Strict");
  return sql(
    `select id from auth.sessions where user_id='${identity}' order by created_at desc limit 1;`,
  ).trim();
}

test.describe.configure({ mode: "serial" });
test.beforeAll(async ({ browser }) => {
  identity = succeeded(
    await service.auth.admin.createUser({ email, password, email_confirm: true }),
  ).user!.id;
  reader = succeeded(
    await service.auth.admin.createUser({ email: userEmail, password, email_confirm: true }),
  ).user!.id;
  sql(`insert into private.admin_allowlist(user_id) values ('${identity}');`);
  signedContext = await browser.newContext({ baseURL: origin, ignoreHTTPSErrors: true });
});
test.afterAll(async () => {
  if (signedContext) await signedContext.close();
  for (const obj of stored) await service.storage.from(obj.bucket).remove([obj.path]);
  await service.from("cv_versions").delete().in("id", ids);
  if (identity) await service.auth.admin.deleteUser(identity);
  if (reader) await service.auth.admin.deleteUser(reader);
});

test("every admin screen requires sign-in and rejects a non-allowlisted account", async ({
  request,
  page,
}) => {
  const internal = await request.get("/admin", { headers: { "x-portfolio-admin-route": "1" } });
  expect(internal.status()).toBe(404);
  for (const screen of sectionNames) {
    const response = await request.get(root + "?screen=" + screen, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain("?screen=login");
  }
  await page.goto(root);
  await expect(page.getByRole("heading", { name: "Admin sign-in" })).toBeVisible();
  const response = await call(request, "login", { email: userEmail, password });
  expect(response.status()).toBe(401);
  const missing = await call(request, "login", { email: "unknown-" + email, password });
  expect(await response.json()).toEqual(await missing.json());
  expect((await call(request, "save", {})).status()).toBe(401);
  expect((await call(request, "hide-samples")).status()).toBe(401);
});

test("browser password and MFA enrollment enforce AAL2, wrong codes, and replay", async () => {
  const page = await signedContext.newPage();
  await page.goto(root);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Authenticator verification" })).toBeVisible();
  const id = await sessionId(signedContext.request);
  expect(id).toMatch(/^[a-f0-9-]{36}$/);
  expect((await call(signedContext.request, "save", {})).status()).toBe(403);
  expect((await call(signedContext.request, "hide-samples")).status()).toBe(403);
  expect(
    (await signedContext.request.get(root + "?screen=blog_cards", { maxRedirects: 0 })).headers()
      .location,
  ).toContain("screen=mfa");
  const direct = createClient<Database>(url, publicKey, { auth: { persistSession: false } });
  succeeded(await direct.auth.signInWithPassword({ email, password }));
  expect(
    (
      await direct
        .from("skills")
        .insert({ name: "Unauthorized", confidence: 1, evidence_note: "Blocked" })
    ).error?.code,
  ).toBe("42501");
  await page.getByRole("button", { name: "Set up authenticator" }).click();
  authenticator = (await page.locator("code").textContent())!;
  const wrong = code(authenticator) === "000000" ? "000001" : "000000";
  await page.getByLabel("Authenticator code").fill(wrong);
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    "Authenticator code could not be verified.",
  );
  const correct = code(authenticator);
  await page.getByLabel("Authenticator code").fill(correct);
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page.getByRole("heading", { name: "Admin dashboard" })).toBeVisible();
  const status = await call(signedContext.request, "mfa-status");
  const { factorId } = await status.json();
  expect(
    (await call(signedContext.request, "mfa-verify", { factorId, code: correct })).status(),
  ).toBe(400);
  await page.close();
});

test("rate limits lock the identifier and reset after the window, with equivalent errors", async ({
  request,
}) => {
  const unknown = "locked-" + email;
  for (let i = 0; i < 5; i++)
    expect((await call(request, "login", { email: unknown, password })).status()).toBe(401);
  const locked = await call(request, "login", { email: unknown, password });
  expect(locked.status()).toBe(429);
  expect(await locked.json()).toEqual(
    await (await call(request, "login", { email: "another-" + email, password })).json(),
  );
  sql("update private.rate_limits set expires_at=now()-interval '1 second';");
  expect((await call(request, "login", { email: unknown, password })).status()).toBe(401);
});

test("mutations require the configured Origin, including upload and export", async () => {
  for (const action of [
    "save",
    "delete",
    "reorder",
    "relationships",
    "upload",
    "publish-cv",
    "backup",
    "logout",
    "login",
  ]) {
    for (const headers of [{}, { Origin: "https://other.example" }] as Record<string, string>[]) {
      const response = await signedContext.request.post("/api/admin/" + action, {
        headers,
        data: {},
      });
      expect(response.status(), action).toBe(403);
    }
  }
});

test("all editor entities save, update and delete through protected routes", async () => {
  const prefix = "SAMPLE phase5 ";
  const shared = { is_public: false, is_sample: true };
  const drafts = {
    skills: {
      name: prefix + "skill",
      confidence: 5,
      evidence_note: "Evidence",
      sort_order: 0,
    },
    certifications: {
      name: prefix + "certificate",
      issuer: "Fixture",
      kind: "ctf",
      issued_on: null,
      verify_url: null,
      image_path: null,
      image_alt: null,
      event: null,
      platform: null,
      rank: null,
      event_year: null,
      sort_order: 0,
    },
    blog_cards: {
      title: prefix + "writeup",
      description: "Fixture description",
      url: "https://k4os-1534.github.io/posts/admin-fixture/",
      tag: "Fixture",
      cover_path: null,
      motif: "notebook",
      sort_order: 0,
    },
    ctf_events: {
      name: prefix + "event",
      year: 2025,
      team: null,
      rank: null,
      platform: null,
      certificate_image_path: null,
      writeup_blog_card_id: null,
    },
    tools: {
      slug: "phase5-tool",
      name: prefix + "tool",
      purpose: "Fixture",
      status: "Prototype",
      features: [],
      repo_url: null,
      demo_media_path: null,
      long_description_md: "Fixture",
      usage_example: null,
      requirements: [],
      changelog: [],
    },
    campaigns: {
      slug: "phase5-operation",
      title: prefix + "campaign",
      objective: "Fixture",
      approach: "Fixture",
      outcome: "Fixture",
      impact: "medium",
      links: [],
      lessons: null,
    },
    links: {
      label: prefix + "link",
      kind: "other",
      url: "https://example.com/portfolio",
      email_fragments: null,
    },
  };
  for (const [entity, fields] of Object.entries(drafts)) {
    const invalid = await call(signedContext.request, "save", { entity, fields: {} });
    expect(Object.keys((await invalid.json()).issues).length).toBeGreaterThan(0);
    const created = await call(signedContext.request, "save", {
      entity,
      fields:
        entity === "blog_cards"
          ? { ...fields, is_sample: true, published: false }
          : { ...fields, ...shared },
    });
    const { row } = await created.json();
    expect(row?.id, entity).toBeTruthy();
    const update = await call(signedContext.request, "save", {
      entity,
      id: row.id,
      updatedAt: row.updated_at,
      fields:
        entity === "blog_cards"
          ? { ...fields, is_sample: true, published: true }
          : { ...fields, ...shared, is_public: true },
    });
    const changed = (await update.json()).row;
    expect(changed?.id, entity).toBe(row.id);
    expect(
      (
        await call(signedContext.request, "delete", {
          entity,
          id: row.id,
          updatedAt: row.updated_at,
        })
      ).status(),
    ).toBe(409);
    expect(
      (
        await call(signedContext.request, "delete", {
          entity,
          id: row.id,
          updatedAt: changed.updated_at,
        })
      ).status(),
    ).toBe(200);
    const { data } = await service
      .from("audit_log")
      .select("*")
      .eq("table_name", entity)
      .eq("actor", identity)
      .order("id", { ascending: false })
      .limit(3);
    expect(data?.map((entry) => entry.operation)).toEqual(["DELETE", "UPDATE", "INSERT"]);
    expect(data?.[0]?.before_summary).toBeTruthy();
    expect(data?.[2]?.after_summary).toBeTruthy();
  }
  const original = succeeded(await service.from("profile").select("*").single());
  const fields = {
    tagline: original.tagline,
    summary: original.summary,
    motivation: original.motivation,
    origin: original.origin,
    avatar_path: original.avatar_path,
    is_public: original.is_public,
    is_sample: original.is_sample,
  };
  const edited = (
    await (
      await call(signedContext.request, "save", {
        entity: "profile",
        id: original.id,
        updatedAt: original.updated_at,
        fields: { ...fields, summary: prefix + "profile" },
      })
    ).json()
  ).row;
  expect(edited.summary).toBe(prefix + "profile");
  expect(
    (
      await call(signedContext.request, "delete", {
        entity: "profile",
        id: original.id,
        updatedAt: edited.updated_at,
      })
    ).status(),
  ).toBe(200);
  expect(
    (await (await call(signedContext.request, "save", { entity: "profile", fields })).json()).row
      .summary,
  ).toBe(original.summary);
});

test("certificate reorder and campaign relationships apply atomically", async () => {
  const original = succeeded(await service.from("certifications").select("id").order("sort_order"));
  expect(original.length).toBeGreaterThan(1);
  const order = original.map((row) => row.id).reverse();
  const page = await signedContext.newPage();
  try {
    await page.goto(root + "?screen=certifications");
    const sampleFilter = page.getByLabel("Sample filter");
    await sampleFilter.selectOption("samples");
    await expect(page.getByText("Show all records to change their order.")).toBeVisible();
    await sampleFilter.selectOption("all");
    const down = page.getByRole("button", { name: /^Move .+ down$/ }).first();
    await down.press("Enter");
    await expect
      .poll(
        async () =>
          succeeded(await service.from("certifications").select("id").order("sort_order"))[0]?.id,
      )
      .toBe(original[1]!.id);
    expect((await call(signedContext.request, "reorder", { ids: order })).status()).toBe(200);
    expect(
      succeeded(await service.from("certifications").select("id").order("sort_order")).map(
        (row) => row.id,
      ),
    ).toEqual(order);
    expect(
      (await call(signedContext.request, "reorder", { ids: [order[0], order[0]] })).status(),
    ).toBe(400);
  } finally {
    await page.close();
    expect(
      (
        await call(signedContext.request, "reorder", { ids: original.map((row) => row.id) })
      ).status(),
    ).toBe(200);
  }
  const campaign = succeeded(await service.from("campaigns").select("id").limit(1).single());
  const tools = succeeded(
    await service.from("campaign_tools").select("tool_id").eq("campaign_id", campaign.id),
  ).map((row) => row.tool_id);
  const cards = succeeded(
    await service.from("campaign_blog_cards").select("blog_card_id").eq("campaign_id", campaign.id),
  ).map((row) => row.blog_card_id);
  try {
    expect(
      (
        await call(signedContext.request, "relationships", {
          id: campaign.id,
          tools: [],
          cards: [],
        })
      ).status(),
    ).toBe(200);
    expect(
      succeeded(
        await service.from("campaign_tools").select("tool_id").eq("campaign_id", campaign.id),
      ),
    ).toEqual([]);
    expect(
      succeeded(
        await service
          .from("campaign_blog_cards")
          .select("blog_card_id")
          .eq("campaign_id", campaign.id),
      ),
    ).toEqual([]);
  } finally {
    expect(
      (
        await call(signedContext.request, "relationships", { id: campaign.id, tools, cards })
      ).status(),
    ).toBe(200);
  }
});

test("upload validation strips image metadata and publishes only the selected CV version", async () => {
  const send = (visibility: string, mime: string, data: Buffer) =>
    signedContext.request.post("/api/admin/upload", {
      headers: {
        Origin: origin,
        "content-type": mime,
        "x-asset-visibility": visibility,
        "x-file-name": "../../ignored",
      },
      data,
    });
  const hostile = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><script></script></svg>");
  expect((await send("public", "image/svg+xml", hostile)).status()).toBe(415);
  expect((await send("public", "image/png", hostile)).status()).toBe(415);
  expect((await send("public", "application/pdf", hostile)).status()).toBe(415);
  expect((await send("public", "image/png", Buffer.alloc(10 * 1024 * 1024 + 1))).status()).toBe(
    413,
  );
  const original = await sharp({
    create: { width: 16, height: 16, channels: 3, background: "white" },
  })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer();
  expect((await sharp(original).metadata()).exif).toBeTruthy();
  const result = await send("private", "image/jpeg", original);
  const { path } = await result.json();
  expect(path).toMatch(/^drafts\/[0-9a-f-]{36}\.webp$/);
  stored.push({ bucket: "portfolio-drafts", path });
  const image = succeeded(await service.storage.from("portfolio-drafts").download(path));
  expect((await sharp(Buffer.from(await image.arrayBuffer())).metadata()).exif).toBeUndefined();
  expect((await signedContext.request.get("/media/" + path)).status()).toBe(404);
  const pdf = await PDFDocument.create();
  pdf.addPage();
  pdf.setAuthor("PRIVATE SAMPLE AUTHOR");
  const saved = await send("cv", "application/pdf", Buffer.from(await pdf.save()));
  const { version } = await saved.json();
  expect(version?.id).toBeTruthy();
  ids.push(version.id);
  stored.push({ bucket: "portfolio-cv", path: version.object_path });
  expect(version.active).toBe(false);
  const home = await signedContext.newPage();
  await home.goto("/");
  await expect(
    home.getByRole("main").getByRole("link", { name: /Download CV Sample PDF/i }),
  ).toBeVisible();
  expect((await call(signedContext.request, "publish-cv", { id: version.id })).status()).toBe(200);
  await home.reload();
  await expect(
    home.getByRole("main").getByRole("link", { name: "Download CV", exact: true }),
  ).toBeVisible();
  await home.close();
  const originalCv = await signedContext.request.get("/cv");
  expect(originalCv.headers()["content-disposition"]).toContain("K4os-CV.pdf");
  const cleaned = await PDFDocument.load(await originalCv.body(), { updateMetadata: false });
  expect(cleaned.getAuthor()).toBeUndefined();
  expect(cleaned.getPageCount()).toBe(1);
  const signed = await call(signedContext.request, "backup");
  expect(signed.status()).toBe(200);
  const archive = await signed.body();
  const contents = unzipSync(archive);
  const manifest = JSON.parse(strFromU8(contents["content.json"]!));
  expect(manifest.version).toBe(2);
  expect(manifest.data.blog_cards.length).toBeGreaterThan(0);
  expect(manifest.data.campaign_blog_cards.length).toBeGreaterThan(0);
  expect(manifest.data.cv_versions.some((row: { id: string }) => row.id === version.id)).toBe(true);
  expect(Buffer.from(contents["files/portfolio-cv/" + version.object_path]!)).toEqual(
    await originalCv.body(),
  );
  expect(contents["files/portfolio-drafts/" + path]).toBeTruthy();
  if (process.env.PHASE5_BACKUP_PROOF) writeFileSync(process.env.PHASE5_BACKUP_PROOF, archive);
});

test("editors are keyboard labelled, preview Blog cards, autosave and confirm deletion", async () => {
  const page = await signedContext.newPage();
  for (const screen of sectionNames) {
    await page.goto(root + "?screen=" + screen);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (screen === "skills") {
      await expect(page.getByLabel("Tactic")).toHaveCount(0);
      const confidence = page.getByRole("spinbutton", { name: "Confidence" });
      await expect(confidence).toHaveAttribute("max", "5");
      await expect(confidence).toHaveAttribute("min", "1");
    }
    if (screen === "tools") await expect(page.getByLabel("Language")).toHaveCount(0);
    if (screen === "blog_cards")
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
    if (!["dashboard", "cv", "audit", "backup"].includes(screen))
      await expect(page.getByRole("button", { name: "Save record" })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations.map((item) => item.id),
      screen,
    ).toEqual([]);
  }
  await page.goto(root + "?screen=blog_cards");
  await page.getByRole("button", { name: "New record" }).click();
  await page.getByLabel("Title", { exact: true }).fill("SAMPLE Autosave");
  await page.getByLabel("Description", { exact: true }).fill("Fixture description");
  await page
    .getByLabel("URL", { exact: true })
    .fill("https://k4os-1534.github.io/posts/admin-autosave/");
  await expect(page.getByRole("region", { name: "Card preview" })).toContainText(
    "Fixture description",
  );
  await expect(page.getByRole("status")).toHaveText("Draft autosaved.");
  const deleteButton = page.getByRole("button", { name: "Delete record", exact: true });
  await deleteButton.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Confirm deletion" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(deleteButton).toBeFocused();
  await deleteButton.press("Enter");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Confirm deletion" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "Record deleted." })).toHaveText(
    "Record deleted.",
  );
  await page.close();
});

test("Blog validates input, warns about unsaved work, and saves drag and keyboard ordering", async () => {
  const page = await signedContext.newPage();
  const baseUrl = "https://k4os-1534.github.io/posts/r6-admin-fixture/";
  const label = "R6 draft fixture";
  const secondLabel = "R6 reorder fixture";
  const original = succeeded(await service.from("blog_cards").select("id,sort_order"));
  try {
    await page.goto(root + "?screen=blog_cards");
    await page.getByRole("button", { name: "New record", exact: true }).click();
    await page.getByLabel("Title", { exact: true }).fill(label);
    await page.getByLabel("Description", { exact: true }).fill("Example summary.");
    await expect(page.getByText("16 / 160 characters")).toBeVisible();
    await page.getByLabel("URL", { exact: true }).fill("https://example.invalid/article");
    await page.getByLabel("URL", { exact: true }).press("Tab");
    await expect(
      page.getByText("Use an HTTPS article URL on an approved blog host."),
    ).toBeVisible();
    expect(
      await page.evaluate(() =>
        window.dispatchEvent(new Event("beforeunload", { cancelable: true })),
      ),
    ).toBe(false);
    const confirmation = page.waitForEvent("dialog", { timeout: 5000 });
    const selection = page.getByRole("button", { name: "New record", exact: true }).click();
    const dialog = await confirmation;
    expect(dialog.message()).toBe("Discard unsaved changes?");
    await dialog.dismiss();
    await selection;
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(label);
    await page.getByLabel("URL", { exact: true }).fill(baseUrl);
    await page.getByRole("button", { name: "Save record" }).click();
    await expect(page.getByRole("status")).toHaveText(/Record saved|Draft autosaved/);
    await page.getByLabel("Published", { exact: true }).check();
    await page.getByRole("button", { name: "Save record" }).click();
    await expect(page.getByRole("status")).toHaveText("Record saved.");
    await expect(
      page
        .getByRole("region", { name: "Card preview" })
        .getByRole("link", { name: /Read on blog/ }),
    ).toHaveAttribute("href", baseUrl);
    const published = succeeded(
      await service.from("blog_cards").select("published").eq("url", baseUrl).single(),
    );
    expect(published.published).toBe(true);
    await page.getByLabel("Published", { exact: true }).uncheck();
    await page.getByRole("button", { name: "Save record" }).click();
    await expect(page.getByRole("status")).toHaveText("Record saved.");

    succeeded(
      await service
        .from("blog_cards")
        .insert({
          title: secondLabel,
          url: baseUrl + "second/",
          description: "Reorder fixture.",
          sort_order: 99999,
        })
        .select("id"),
    );
    await page.reload();
    const records = page.getByRole("region", { name: "Records" });
    const first = records
      .getByRole("listitem")
      .filter({ has: page.getByRole("button", { name: label, exact: true }) });
    const second = records
      .getByRole("listitem")
      .filter({ has: page.getByRole("button", { name: secondLabel, exact: true }) });
    // Reload restores scroll from the form. Keep both rows in view throughout the drag.
    await first.evaluate((row) => row.scrollIntoView({ block: "center", behavior: "instant" }));
    await second.dragTo(first, { steps: 12 });
    await expect(page.getByRole("status")).toHaveText("Blog order saved.");
    await page.reload();
    const labels = () => records.getByRole("listitem").allTextContents();
    expect((await labels()).findIndex((value) => value.includes(secondLabel))).toBeLessThan(
      (await labels()).findIndex((value) => value.includes(label)),
    );
    await records.getByRole("button", { name: `Move ${secondLabel} down` }).press("Enter");
    await expect(page.getByRole("status")).toHaveText("Blog order saved.");

    const stale = succeeded(
      await service.from("blog_cards").select("id,updated_at").order("sort_order").order("id"),
    );
    succeeded(
      await service
        .from("blog_cards")
        .update({ description: "Changed elsewhere." })
        .eq("url", baseUrl)
        .select("id"),
    );
    expect(
      (
        await call(signedContext.request, "reorder-writeups", {
          order: stale.map((row) => ({ id: row.id, updatedAt: row.updated_at })),
        })
      ).status(),
    ).toBe(409);
  } finally {
    await page.close();
    await service
      .from("blog_cards")
      .delete()
      .in("url", [baseUrl, baseUrl + "second/"]);
    await Promise.all(
      original.map(async ({ id, sort_order }) =>
        succeeded(
          await service
            .from("blog_cards")
            .update({ sort_order })
            .eq("id", id)
            .neq("sort_order", sort_order)
            .select("id"),
        ),
      ),
    );
  }
});

test("sample filtering and dashboard hide-all keep owner records published", async () => {
  const page = await signedContext.newPage();
  const sampleUrl = "https://k4os-1534.github.io/posts/r6-sample-fixture/";
  const ownerUrl = "https://k4os-1534.github.io/posts/r6-owner-fixture/";
  const visibility = [
    ["profile", "is_public"],
    ["skills", "is_public"],
    ["certifications", "is_public"],
    ["ctf_events", "is_public"],
    ["tools", "is_public"],
    ["campaigns", "is_public"],
    ["links", "is_public"],
    ["blog_cards", "published"],
  ];
  const restore = visibility
    .map(([table, field]) => {
      const ids = sql(`select id from public.${table} where is_sample and ${field};`)
        .trim()
        .split("\n")
        .filter(Boolean);
      return ids.length
        ? `update public.${table} set ${field}=true where id in (${ids.map((id) => `'${id}'`).join(",")});`
        : "";
    })
    .join("\n");
  try {
    succeeded(
      await service
        .from("blog_cards")
        .insert([
          {
            title: "R6 sample fixture",
            description: "Sample test.",
            url: sampleUrl,
            is_sample: true,
            published: true,
          },
          {
            title: "R6 owner fixture",
            description: "Owner test.",
            url: ownerUrl,
            is_sample: false,
            published: true,
          },
        ])
        .select("id"),
    );
    await page.goto(root + "?screen=blog_cards");
    await page.getByLabel("Sample filter").selectOption("samples");
    await expect(
      page.getByRole("button", { name: "R6 sample fixture", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "R6 owner fixture", exact: true })).toHaveCount(
      0,
    );
    await page
      .getByRole("navigation", { name: "Admin sections" })
      .getByRole("link", { name: "Dashboard", exact: true })
      .click();
    const hideAll = page.getByRole("button", { name: "Hide all samples", exact: true });
    await page.route(
      "**/api/admin/hide-samples",
      (route) =>
        route.fulfill({
          status: 503,
          json: { error: "Sample content could not be hidden." },
        }),
      { times: 1 },
    );
    await hideAll.click();
    await expect(page.getByRole("alert").filter({ hasText: "could not be hidden" })).toBeVisible();
    await expect(hideAll).toBeEnabled();
    await hideAll.click();
    await expect(page.getByRole("status").filter({ hasText: /samples? hidden/ })).toBeVisible();
    await expect(page.getByText("0 published", { exact: true })).toBeVisible();
    await expect(hideAll).toBeDisabled();

    expect(await (await signedContext.request.get("/blog")).text()).toContain("R6 owner fixture");
    expect(await (await signedContext.request.get("/blog")).text()).not.toContain(
      "R6 sample fixture",
    );
    expect(await (await call(signedContext.request, "hide-samples")).json()).toEqual({ count: 0 });
    await page.goto(root + "?screen=blog_cards");
    await page.getByLabel("Sample filter").selectOption("samples");
    await expect(
      page
        .getByRole("button", { name: "R6 sample fixture", exact: true })
        .locator("..")
        .getByText("Draft"),
    ).toBeVisible();
  } finally {
    await page.close();
    await service.from("blog_cards").delete().in("url", [sampleUrl, ownerUrl]);
    if (restore) sql(restore);
  }
});

test("expired sessions fail and global sign-out revokes a second browser session", async ({
  browser,
}) => {
  const other = await browser.newContext({ baseURL: origin, ignoreHTTPSErrors: true });
  try {
    await signIn(other.request);
    const otherId = await sessionId(other.request);
    sql(`update auth.sessions set not_after=now()-interval '1 second' where id='${otherId}';`);
    expect((await call(other.request, "mfa-status")).status()).toBe(401);
    sql(`update auth.sessions set not_after=null where id='${otherId}';`);
    expect((await call(other.request, "mfa-status")).status()).toBe(200);
    expect((await call(signedContext.request, "logout")).status()).toBe(200);
    expect((await call(other.request, "mfa-status")).status()).toBe(401);
    expect(
      (await signedContext.request.get(root + "?screen=dashboard", { maxRedirects: 0 })).headers()
        .location,
    ).toContain("screen=login");
  } finally {
    await other.close();
  }
});
