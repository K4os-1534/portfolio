import { expect, it } from "vitest";
import { latestReports, sampleData } from "@/lib/content/sample-data";
import { REPORT_ORDER, SECTIONS, sectionHref } from "@/lib/site/sections";

it("uses unique fragment targets in dossier order", () => {
  expect(REPORT_ORDER.map((entry) => entry.id)).toEqual([
    ...SECTIONS.map((section) => section.id),
    "footer",
  ]);
  expect(new Set(REPORT_ORDER.map((entry) => entry.id)).size).toBe(13);
  expect(SECTIONS.map((s) => sectionHref(s.id))).toEqual([
    "#summary",
    "#profile",
    "#attribution",
    "#motivation",
    "#capabilities",
    "#toolset",
    "#campaigns",
    "#credentials",
    "#intel",
    "#timeline",
    "#off-duty",
    "#contact",
  ]);
});
it("selects up to three published reports in descending date order without reordering the fixture", () => {
  const posts = [...sampleData.posts].reverse();
  expect(
    latestReports([...posts, { ...posts[0]!, status: "draft", published_at: "2099-01-01" }]),
  ).toEqual(sampleData.posts);
  expect(latestReports([])).toEqual([]);
  expect(posts[0]).toBe(sampleData.posts.at(-1));
});
