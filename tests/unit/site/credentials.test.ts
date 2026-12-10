import { describe, expect, it } from "vitest";
import { filterCredentials, type Credential } from "@/lib/site/credentials";
const base: Credential = {
  id: "a",
  name: "Field Notes",
  kind: "ctf",
  issuer: "Sample issuer",
  year: 2026,
  platform: "Practice",
  event: "Field Weekend",
  rank: 2,
  image: null,
  alt: null,
  verify: null,
  sample: true,
};
const rows = [
  base,
  { ...base, id: "b", name: "Night Shift", year: 2024, rank: 1 },
  { ...base, id: "c", name: "Morning Field", platform: "Lab", event: "Morning", rank: null },
];
describe("certificate filters", () => {
  it("combines every selected facet with case-insensitive search", () => {
    expect(
      filterCredentials(
        rows,
        { year: "2026", platform: "Practice", event: "Field Weekend", rank: "2" },
        " FIELD ",
        "recent",
      ),
    ).toEqual([base]);
    expect(filterCredentials(rows, { platform: "Lab", rank: "2" }, "field", "recent")).toEqual([]);
  });
  it("sorts dates and ranks, keeps missing ranks last, and accepts empty input", () => {
    expect(filterCredentials(rows, {}, "", "rank").map((row) => row.id)).toEqual(["b", "a", "c"]);
    expect(filterCredentials(rows, {}, "", "oldest")[0]?.id).toBe("b");
    expect(filterCredentials([], {}, "", "recent")).toEqual([]);
  });
});
