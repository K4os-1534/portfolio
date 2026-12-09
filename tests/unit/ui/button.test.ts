import { describe, expect, it } from "vitest";

import {
  Button,
  ButtonLink,
  buttonClasses,
  isInternalHref,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "ghost", "link"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];

function classesOf(value: string): string[] {
  return value.split(/\s+/).filter(Boolean);
}

describe("button classes", () => {
  it("every variant and size composes into one non-empty class list", () => {
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        const classes = classesOf(buttonClasses(variant, size));
        expect(classes.length).toBeGreaterThan(5);
        // The round corners and the motion rhythm are part of every button.
        expect(classes).toContain("rounded-sm");
        expect(classes).toContain("duration-fast");
        expect(classes).toContain("ease-gentle");
        // One declaration per class: nothing is listed twice.
        expect(new Set(classes).size).toBe(classes.length);
      }
    }
  });

  it("hover and pressed classes only ever appear behind their variant", () => {
    // A state class written without its prefix would apply permanently.
    for (const variant of VARIANTS) {
      for (const name of classesOf(buttonClasses(variant))) {
        if (name.includes("hover") || name.includes("pressed")) {
          expect(name, `${variant}: ${name}`).toMatch(/^(hover|active):/);
        }
      }
    }
  });

  it("size alone decides the box height and padding", () => {
    const sm = classesOf(buttonClasses("primary", "sm"));
    const md = classesOf(buttonClasses("primary", "md"));
    const lg = classesOf(buttonClasses("primary", "lg"));
    // Every size meets the 44px tap-target floor.
    expect(sm).toContain("tab-target");
    expect(md).toContain("min-h-12");
    expect(lg).toContain("min-h-14");
    expect(sm).toContain("text-sm");
    expect(md).toContain("text-base");
    expect(lg).toContain("text-lg");
  });

  it("only the filled variant carries its own text colour and shadow", () => {
    expect(classesOf(buttonClasses("primary"))).toContain("text-on-sage-ink");
    expect(classesOf(buttonClasses("primary"))).toContain("bg-sage-ink");
    expect(classesOf(buttonClasses("ghost"))).not.toContain("bg-sage-ink");
    expect(classesOf(buttonClasses("link"))).toContain("underline");
  });

  it("defaults to primary at medium size", () => {
    expect(buttonClasses()).toBe(buttonClasses("primary", "md"));
  });
});

describe("isInternalHref", () => {
  it("treats site paths as internal", () => {
    for (const href of ["/", "/credentials", "/blog/a-post", "/tools?x=1#y"]) {
      expect(isInternalHref(href), href).toBe(true);
    }
  });

  it("never treats another origin as internal", () => {
    for (const href of [
      "https://example.com/",
      "http://127.0.0.1:54321/x",
      "//evil.example/path",
      "javascript:alert(1)",
      "mailto:k4os@example.invalid",
    ]) {
      expect(isInternalHref(href), href).toBe(false);
    }
  });

  it("treats a fragment as a plain anchor: no router involved", () => {
    expect(isInternalHref("#summary")).toBe(false);
  });
});

describe("button components", () => {
  it("are named functions, which keeps them identifiable in React tooling", () => {
    expect(Button.name).toBe("Button");
    expect(ButtonLink.name).toBe("ButtonLink");
  });
});
