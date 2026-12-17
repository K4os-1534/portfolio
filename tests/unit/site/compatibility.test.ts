import { describe, expect, it } from "vitest";
import { redirectPath } from "@/lib/site/compatibility";

describe("portfolio compatibility redirects", () => {
  it.each([
    ["/writeups", "/blog"],
    ["/blog/tags/research/", "/blog"],
    ["/blog/a-post/opengraph-image.png", "/blog"],
    ["/security/", "/"],
    ["/tools/", "/work"],
    ["/tools/field-index", "/work/tools/field-index"],
    ["/campaigns/paper-trail/", "/work/projects/paper-trail"],
    ["/work/tools/field-index", undefined],
    ["/feed.xml", undefined],
    ["/blog", undefined],
    ["/blogger", undefined],
    ["/posts/retired/", undefined],
  ])("resolves %s to %s", (path, target) => {
    expect(redirectPath(path)).toBe(target);
  });
});
