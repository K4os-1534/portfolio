// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticleMarkdown } from "@/components/blog/article";
import { Flowchart } from "@/components/blog/diagram";
import { sampleData } from "@/lib/content/sample-data";
import { articleUrl, headings, parseArticle } from "@/lib/blog/markdown";
import { filterPosts, postIsPublic, readingMinutes } from "@/lib/blog/posts";

function render(markdown: string) {
  return new DOMParser().parseFromString(
    renderToStaticMarkup(<ArticleMarkdown markdown={markdown} />),
    "text/html",
  );
}

describe("public report rendering", () => {
  it("renders headings, GFM tables, callouts, accessible math and footnotes", () => {
    const document = render(
      [
        "## Experiment",
        "",
        "Repeat[^one] with $x^2$.",
        "",
        "> [!TIP]",
        "> Save a copy.",
        "",
        "| Column |",
        "| --- |",
        "| Value |",
        "",
        "[^one]: Sample note.",
        "",
        "## Experiment",
      ].join("\n"),
    );
    expect(document.querySelectorAll("h2[id]").length).toBe(2);
    expect(document.getElementById("section-experiment-2")).toBeTruthy();
    expect(document.querySelector("table td")?.textContent).toBe("Value");
    expect(document.querySelector("aside[data-kind=tip]")?.textContent).toContain("Save a copy.");
    expect(document.querySelector("math")).toBeTruthy();
    expect(document.querySelector("[data-footnotes]")?.textContent).toContain("Sample note.");
    expect(headings(parseArticle("## Hello\n\n##### Deep"))).toMatchObject([
      { level: 2 },
      { level: 3 },
    ]);
  });

  it("omits raw HTML and blocked URLs, including nested markup, handlers and CSS", () => {
    const document = render(
      [
        '<div><script>alert(1)</script><svg onload="alert(1)"></svg><iframe srcdoc="<script>1</script>"></iframe></div>',
        "",
        "[one](javascript:alert%281%29) [two](data:text/html,script) [three](java&#x73;cript:bad)",
        "",
        "![](data:image/svg+xml,evil) ![](//example.invalid/file.png) ![Vector](/media/vector.svg)",
        "",
        '<img src=x onerror=alert(1) style="background:url(https://example.invalid)">',
        "",
        "[safe](https://example.org/path) [inside](/blog/test)",
      ].join("\n"),
    );
    expect(
      document.querySelectorAll("script,svg,iframe,img,style,[style],[onerror],[onload]"),
    ).toHaveLength(0);
    expect(
      [...document.querySelectorAll("a[href]")].map((link) => link.getAttribute("href")),
    ).toEqual(["https://example.org/path", "/blog/test"]);
    expect(articleUrl("/media/chirpy/sample.png", "src")).toBe("/media/chirpy/sample.png");
    expect(articleUrl("https://user@example.org", "href")).toBe("");
    expect(Flowchart({ value: "flowchart LR\nA[First] --> B[Second]" })).toBeTruthy();
    expect(Flowchart({ value: "flowchart LR\nclick A javascript:alert()" })).toBeNull();
  });

  it("finds title, tag and body, and respects the exact scheduling boundary", () => {
    const posts = sampleData.posts;
    expect(filterPosts(posts, "", "contact sheet")[0]?.slug).toBe("reading-contact-sheets");
    expect(filterPosts(posts, "", "reporting")[0]?.slug).toBe("notes-that-travel");
    expect(filterPosts(posts, "", "uncertainty")[0]?.slug).toBe("after-the-ctf");
    expect(filterPosts(posts, "", "").length).toBe(posts.length);
    expect(filterPosts(posts, "", "zzzxxyy")).toEqual([]);
    const post = {
      ...posts[0]!,
      status: "scheduled" as const,
      published_at: "2026-12-10T12:00:00.000Z",
    };
    const boundary = Date.parse(post.published_at);
    expect(postIsPublic(post, boundary - 1)).toBe(false);
    expect(postIsPublic(post, boundary)).toBe(true);
    expect(postIsPublic({ ...post, status: "draft" }, boundary + 1)).toBe(false);
    expect(readingMinutes("word ".repeat(221))).toBe(2);
  });
});
