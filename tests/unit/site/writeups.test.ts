import { describe, expect, it } from "vitest";
import { forms } from "@/lib/admin/forms";
import { convertWriteups } from "@/lib/content/convert-writeups";
import { allowedWriteupUrl, blogScene } from "@/lib/site/writeups";

const source = "https://notes.example.com";
const url = source + "/posts/example/";

describe("external writeup cards", () => {
  it.each([
    "http://notes.example.com/posts/example",
    "https://notes.example.com.evil.example/posts/example",
    "https://user@notes.example.com/posts/example",
    "https://notes.example.com:1443/posts/example",
    "https://notes.example.com/",
    "https://notes.example.com/../",
    "https://notes.example.com/posts/a b",
    "https://notes.example.com\\/posts/example",
  ])("rejects an invalid or unapproved address %s", (candidate) => {
    expect(allowedWriteupUrl(candidate, "notes.example.com")).toBeUndefined();
  });

  it("normalizes a permitted URL and matches only exact case-insensitive host names", () => {
    expect(
      allowedWriteupUrl(
        "https://NOTES.EXAMPLE.COM/posts/example/",
        " notes.example.com , blog.example.com ",
      ),
    ).toBe(url);
  });

  it("validates the card limits and publication fields", () => {
    const fields = {
      title: "x".repeat(80),
      description: "y".repeat(160),
      url,
      tag: "z".repeat(40),
      motif: "terminal",
      cover_path: null,
      sort_order: 1,
      published: false,
      is_sample: true,
    };
    expect(forms.blog_cards.safeParse(fields).success).toBe(true);
    for (const invalid of [
      { title: fields.title + "x" },
      { description: fields.description + "y" },
      { tag: fields.tag + "z" },
      { motif: "unknown" },
      { url: "http://notes.example.com/article" },
      { sort_order: -1 },
      { published: "true" },
    ])
      expect(
        forms.blog_cards.safeParse({ ...fields, ...invalid }).success,
        Object.keys(invalid).join(),
      ).toBe(false);
  });

  it("converts explicit article paths to drafts and reports missing, duplicate and invalid links", () => {
    const row = {
      id: "1",
      title: "x".repeat(81),
      excerpt: "y".repeat(161),
      legacy_url: "/posts/example/",
      tags: ["z".repeat(41)],
      is_sample: true,
    };
    const { cards, skipped } = convertWriteups(
      [
        row,
        { ...row, id: "2" },
        { ...row, id: "3", legacy_url: null },
        { ...row, id: "4", legacy_url: "//another.example/article" },
      ],
      source,
      "notes.example.com",
    );
    expect(cards).toEqual([
      {
        id: "1",
        title: "x".repeat(80),
        description: "y".repeat(160),
        url,
        tag: "z".repeat(40),
        published: false,
        motif: "notebook",
        is_sample: true,
        sort_order: 1,
      },
    ]);
    expect(skipped).toEqual([
      { id: "2", reason: "Duplicate article URL" },
      { id: "3", reason: "No legacy URL" },
      { id: "4", reason: "Invalid article URL or card copy" },
    ]);
  });
});

describe("illustrated Blog covers", () => {
  it.each([
    ["Hack The Box", "gate"],
    [" HTB ", "gate"],
    ["web-exploitation", "library"],
    ["AD", "city"],
    ["Active Directory", "city"],
    ["DFIR", "lens"],
    ["Forensics", "lens"],
    ["osint", "village"],
    ["Research", "journal"],
  ])("selects the topic for %s", (tag, scene) => expect(blogScene(tag, "terminal")).toBe(scene));
  it("preserves a selected fallback when the topic is absent or unrelated", () => {
    expect(blogScene(null, "notebook")).toBe("journal");
    expect(blogScene("Administration", "terminal")).toBe("terminal");
    expect(blogScene("Hardware", "lens")).toBe("lens");
  });
});
