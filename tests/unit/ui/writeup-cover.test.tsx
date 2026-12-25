import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { WriteupCard } from "@/components/sections/writeup-card";

const card = {
  title: "Notes",
  description: "Field notes",
  motif: "terminal",
  tag: "HTB",
  sample: false,
} as const;

it("uses the same topic illustration in the editor preview and the public card", () => {
  for (const preview of [true, false]) {
    const html = renderToStaticMarkup(<WriteupCard {...card} preview={preview} />);
    expect(html).toContain('data-illustration="stone-gate"');
  }
});

it("leaves an uploaded cover untouched even for a recognized topic", () => {
  const html = renderToStaticMarkup(<WriteupCard {...card} cover="/cover.png" />);
  expect(html).toContain('src="/cover.png"');
  expect(html).not.toContain("data-illustration");
});
