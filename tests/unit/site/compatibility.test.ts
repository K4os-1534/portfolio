import { describe, expect, it } from "vitest";
import { redirectPath } from "@/lib/site/compatibility";

describe("portfolio compatibility redirects", () => {
  it.each([
    ["/blog", "/writeups"],
    ["/blog/tags/research/", "/writeups"],
    ["/blog/a-post/opengraph-image.png", "/writeups"],
    ["/security/", "/"],
    ["/tools/", "/work"],
    ["/tools/field-index", "/work/tools/field-index"],
    ["/campaigns/paper-trail/", "/work/projects/paper-trail"],
    ["/work/tools/field-index", undefined],
    ["/feed.xml", undefined],
    ["/blogger", undefined],
    ["/posts/retired/", undefined],
  ])("resolves %s to %s", (path, target) => {
    expect(redirectPath(path)).toBe(target);
  });
});
