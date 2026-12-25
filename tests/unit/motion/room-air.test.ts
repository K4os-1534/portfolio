import { expect, it } from "vitest";
import { steamPath } from "@/lib/motion/room-air";

it("steam bends with time and wind without moving the origin at the rim", () => {
  const first = steamPath(0, 0, 0);
  const later = steamPath(500, 0, 0);
  const gust = steamPath(500, 1, 0);
  for (const path of [first, later, gust]) expect(path).toMatch(/^M40 51Q/);
  expect(later).not.toBe(first);
  expect(gust).not.toBe(later);
  expect(steamPath(500, 0, 1)).toMatch(/^M51 51Q/);
});
