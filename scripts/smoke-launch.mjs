import assert from "node:assert/strict";
import { request } from "node:https";
import { JSDOM } from "jsdom";
import sharp from "sharp";

function httpsOrigin(value) {
  const url = new URL(value);
  assert.equal(url.protocol, "https:", "Use an HTTPS origin.");
  assert.equal(url.href, url.origin + "/", "Use an origin with no path or credentials.");
  return url.origin;
}

const target = httpsOrigin(process.argv[2]);
const canonical = httpsOrigin(process.env.SMOKE_CANONICAL_ORIGIN ?? target);
const localTls = new URL(target).hostname === "127.0.0.1";
const headers = { "User-Agent": "Twitterbot/1.0" };
if (process.env.SMOKE_VERCEL_BYPASS_SECRET) {
  headers["x-vercel-protection-bypass"] = process.env.SMOKE_VERCEL_BYPASS_SECRET;
}

function get(path) {
  const url = new URL(path, target);
  assert.equal(url.origin, target, "Smoke requests stay on the supplied host.");
  return new Promise((resolve, reject) => {
    const call = request(url, { headers, rejectUnauthorized: !localTls }, async (response) => {
      try {
        const chunks = [];
        let length = 0;
        for await (const chunk of response) {
          length += chunk.length;
          assert(length <= 8 * 1024 * 1024, "Smoke response exceeds 8 MiB.");
          chunks.push(chunk);
        }
        resolve({
          status: response.statusCode,
          headers: response.headers,
          body: Buffer.concat(chunks),
        });
      } catch (error) {
        reject(error);
      }
    });
    call.setTimeout(15_000, () => call.destroy(new Error("Smoke request timed out for " + path)));
    call.on("error", reject);
    call.end();
  });
}

const pages = ["/", "/work", "/credentials", "/writeups", "/about"];
const images = new Set();

for (const path of pages) {
  const { status, headers, body } = await get(path);
  assert.equal(status, 200, path);
  assert.match(headers["content-security-policy"] ?? "", /script-src[^;]*'nonce-[^']+'/);
  assert.equal(headers["x-content-type-options"], "nosniff");
  const { window } = new JSDOM(body.toString());
  try {
    const doc = window.document;
    const meta = (key) =>
      doc.head.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.content?.trim();
    assert.equal(
      new URL(doc.head.querySelector('link[rel="canonical"]').href).href,
      new URL(path, canonical).href,
      path + " canonical",
    );
    for (const key of [
      "og:title",
      "og:description",
      "og:image:alt",
      "twitter:title",
      "twitter:description",
      "twitter:image:alt",
    ]) {
      assert(meta(key), path + " " + key);
    }
    assert.equal(meta("twitter:card"), "summary_large_image");
    for (const key of ["og:image", "twitter:image"]) {
      const image = new URL(meta(key));
      assert.equal(image.origin, canonical, path + " " + key);
      images.add(image.pathname + image.search);
    }
  } finally {
    window.close();
  }
  console.log(`PASS ${path} · status, headers, canonical and social metadata`);
}

for (const path of images) {
  const { status, headers, body } = await get(path);
  assert.equal(status, 200, "Social image");
  assert.match(headers["content-type"], /^image\/png\b/);
  const { width, height } = await sharp(body).metadata();
  assert.deepEqual([width, height], [1200, 630]);
  console.log("PASS social PNG · 1200 × 630");
}

for (const [path, destination] of [
  ["/blog", "/writeups"],
  ["/blog/tags/legacy/", "/writeups"],
  ["/security", "/"],
  ["/tools/contact-sheet", "/work/tools/contact-sheet"],
  ["/campaigns/paper-trail", "/work/projects/paper-trail"],
]) {
  const { status, headers } = await get(path);
  assert.equal(status, 301, path);
  assert(headers.location, path + " redirect location");
  assert.equal(
    new URL(headers.location, new URL(path, target)).href,
    new URL(destination, canonical).href,
    path,
  );
}
assert.equal((await get("/feed.xml")).status, 410);
for (const path of ["/design", "/admin", "/missing-launch-check"]) {
  assert.equal((await get(path)).status, 404, path);
}
console.log("PASS compatibility redirects, retired feed and private routes");

const sitemap = await get("/sitemap.xml");
assert.equal(sitemap.status, 200);
const { window } = new JSDOM(sitemap.body.toString(), { contentType: "application/xml" });
try {
  const urls = [...window.document.getElementsByTagName("loc")].map(
    (entry) => new URL(entry.textContent),
  );
  for (const url of urls) {
    assert.equal(url.origin, canonical);
    assert(!/^\/(?:admin|api|blog|design|500)(?:\/|$)/.test(url.pathname));
  }
  for (const path of pages) {
    assert(
      urls.some((url) => url.pathname === path),
      "Missing sitemap route " + path,
    );
  }
} finally {
  window.close();
}
for (const [path, field] of [
  ["/robots.txt", `Sitemap: ${canonical}/sitemap.xml`],
  ["/.well-known/security.txt", `Canonical: ${canonical}/.well-known/security.txt`],
]) {
  const response = await get(path);
  assert.equal(response.status, 200, path);
  const lines = response.body.toString().split(/\r?\n/);
  assert(lines.includes(field), path);
  if (path.endsWith("security.txt")) {
    assert(
      lines.some((line) => line.startsWith("Contact: ")),
      "Missing security contact",
    );
    const expires = lines.find((line) => line.startsWith("Expires: "));
    assert(
      Date.parse(expires?.slice("Expires: ".length) ?? "") > Date.now(),
      "Expired security.txt",
    );
  }
}
console.log("PASS sitemap, robots and security contact metadata");

const cv = await get("/cv");
assert.equal(cv.status, 200);
assert.match(cv.headers["content-type"], /^application\/pdf\b/);
assert.equal(cv.body.subarray(0, 5).toString(), "%PDF-");
assert.match(cv.headers["content-disposition"], /attachment/);
const sample = /\bSAMPLE\b/i.test(cv.headers["content-disposition"]);
if (process.env.SMOKE_REQUIRE_OWNER_CV === "1") {
  assert.equal(sample, false, "The owner CV is required for this run.");
}
console.log(`PASS CV download · ${sample ? "sample" : "owner"} PDF`);
