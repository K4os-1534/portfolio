import { describe, expect, it } from "vitest";
import { convertChirpy, chirpyTimestamp } from "@/lib/blog/chirpy";
import { legacyPostPath } from "@/lib/blog/legacy";

const fixture = [
  "---",
  "title: SAMPLE Report",
  'date: "2026-10-20 00:00:00 +0800"',
  "categories: [Field Notes, QA]",
  "tags: [QA, Reports]",
  "image:",
  "  path: /assets/cover.png",
  "pin: true",
  "math: true",
  "mermaid: true",
  "img_path: /assets/",
  "---",
  "## A heading",
  "",
  "> Carry a sheet.",
  "{: .prompt-tip }",
  "",
  '![Diagram](shape.webp "Shape"){: width="400" }',
  "",
  "[Another]({% post_url 2026-01-01-next %})",
  "[Link]({% link _posts/2026-01-01-next.md %})",
  "![Photo]({{ site.baseurl }}/assets/photo.png)",
  '{% include image.html src="/assets/photo.png" alt="Sample photo" %}',
  "",
  "$x^2$",
  "```mermaid",
  "flowchart LR",
  "A --> B",
  "```",
  "",
  "```text",
  "{{ keep_example }}",
  "```",
].join("\n");
const site = { url: "https://old.example", permalink: "/posts/:title/" };

describe("Chirpy conversion", () => {
  it("preserves the date instant, converts legacy features and emits safe destination paths", () => {
    const data = convertChirpy("2026-10-20-sample-report.md", fixture, () => true, site);
    expect(data.post.published_at).toBe("2026-10-19T16:00:00.000Z");
    expect(data.post.tags).toEqual(["QA", "Reports", "Field Notes"]);
    expect(data.post.status).toBe("draft");
    expect(data.source).toMatchObject({
      pinned: true,
      math: true,
      mermaid: true,
      originalDate: "2026-10-20 00:00:00 +0800",
    });
    expect(data.post.content_md).toContain("> [!TIP]");
    expect(data.post.content_md).toContain("](/blog/next)");
    expect(data.post.content_md).toContain("{{ keep_example }}");
    expect(data.post.content_md).toContain("```mermaid");
    expect(data.post.content_md).toContain("$x^2$");
    expect(data.post.content_md).toMatch(
      /!\[Diagram\]\(\/media\/chirpy\/sample-report\/[a-f0-9]+\.webp "Shape"\)/,
    );
    expect(data.assets).toHaveLength(3);
    expect(data.warnings).toEqual([]);
    expect(data.redirect).toEqual({
      source: "/posts/sample-report/",
      destination: "/blog/sample-report",
      status: 301,
    });
  });

  it("flags unresolved syntax and assets and keeps malformed paths out of the map", () => {
    const data = convertChirpy(
      "2026-10-20-sample.md",
      fixture + "\n{% unknown %}\n",
      () => false,
      site,
    );
    expect(data.warnings).toEqual(
      expect.arrayContaining(["Unconverted Liquid syntax.", "Missing or unsupported local image."]),
    );
    expect(data.assets).toEqual([]);
    expect(legacyPostPath("/posts/sample")).toBe("/posts/sample/");
    expect(legacyPostPath("/posts/../sample/")).toBeNull();
    expect(legacyPostPath("//example.invalid/posts/sample")).toBeNull();
    expect(() => chirpyTimestamp("tomorrow")).toThrow("Unsupported date.");
  });
});

it("exports drafts, 301 metadata and re-encoded local WebP assets", async () => {
  const { migrateChirpy } = await import("@/lib/blog/migrate-chirpy");
  const { mkdtemp, mkdir, readFile, rm, writeFile } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { default: sharp } = await import("sharp");
  const root = await mkdtemp(join(tmpdir(), "chirpy-fixture-"));
  try {
    const checkout = join(root, "checkout");
    const output = join(root, "output");
    await mkdir(join(checkout, "_posts"), { recursive: true });
    await mkdir(join(checkout, "assets"));
    await writeFile(
      join(checkout, "_config.yml"),
      "url: https://old.example\npermalink: /posts/:title/\n",
    );
    await writeFile(
      join(checkout, "_posts", "2026-10-20-sample.md"),
      "---\ntitle: SAMPLE converted draft\ndate: 2026-10-20 00:00:00 +0800\n---\n![Sample marker](/assets/marker.jpeg)\n",
    );
    await sharp({ create: { width: 12, height: 10, channels: 3, background: "grey" } })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toFile(join(checkout, "assets", "marker.jpeg"));
    const run = await migrateChirpy(checkout, output);
    const [post] = JSON.parse(await readFile(join(output, "posts.json"), "utf8"));
    expect(post).toMatchObject({ status: "draft", is_public: false, source_date: "2026-10-20" });
    expect(run.redirects).toEqual([
      { source: "/posts/sample/", destination: "/blog/sample", status: 301 },
    ]);
    const path = /\/media\/([^)]*)/.exec(post.content_md)?.[1];
    expect(path).toMatch(/\.webp$/);
    const image = await sharp(join(output, "assets", path!)).metadata();
    expect(image).toMatchObject({ width: 10, height: 12, format: "webp" });
    expect(image.exif).toBeUndefined();
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
