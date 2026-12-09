import { describe, expect, it } from "vitest";

import {
  MOTION_STATES,
  isMotionChoice,
  parseStoredMotion,
  resolveMotion,
  toggleMotion,
} from "@/lib/preferences/motion";
import {
  DEFAULT_THEME_CHOICE,
  THEMES,
  THEME_LABELS,
  isThemeChoice,
  nextTheme,
  parseStoredTheme,
  resolveTheme,
} from "@/lib/preferences/theme";

describe("theme preference", () => {
  it("defaults to following the system", () => {
    expect(DEFAULT_THEME_CHOICE).toBe("system");
    expect(parseStoredTheme(null)).toBeNull();
    expect(parseStoredTheme("")).toBeNull();
    expect(parseStoredTheme("nonsense")).toBeNull();
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });

  it("only accepts the three known choices", () => {
    for (const choice of THEMES) {
      expect(isThemeChoice(choice)).toBe(true);
      expect(parseStoredTheme(choice)).toBe(choice);
    }
    for (const bad of ["Light", "DARK", "auto", "system ", " on", "null", "undefined", "{}"]) {
      expect(isThemeChoice(bad), bad).toBe(false);
      expect(parseStoredTheme(bad), bad).toBeNull();
    }
    expect(isThemeChoice(undefined)).toBe(false);
    expect(isThemeChoice(1)).toBe(false);
  });

  it("system follows the OS, explicit choices ignore it", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("cycles light → dark → system → light", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("system");
    expect(nextTheme("system")).toBe("light");
    // With nothing stored the effective choice is "system", so the cycle
    // continues from there.
    expect(nextTheme(null)).toBe("light");
  });

  it("the cycle visits every choice exactly once before repeating", () => {
    let choice = nextTheme(null);
    const seen = new Set<string>();
    for (let i = 0; i < THEMES.length; i += 1) {
      seen.add(choice);
      choice = nextTheme(choice);
    }
    expect([...seen].sort()).toEqual([...THEMES].sort());
    expect(choice).toBe(nextTheme(null));
  });

  it("has a human label for every choice", () => {
    for (const choice of THEMES) {
      expect(THEME_LABELS[choice]).toMatch(/^[A-Z][a-z]+$/);
    }
  });
});

describe("motion preference", () => {
  it("defaults to the system preference", () => {
    expect(resolveMotion(null, true)).toBe("off");
    expect(resolveMotion(null, false)).toBe("on");
  });

  it("only accepts on and off", () => {
    for (const state of MOTION_STATES) {
      expect(isMotionChoice(state)).toBe(true);
      expect(parseStoredMotion(state)).toBe(state);
    }
    for (const bad of ["On", "OFF", "true", "false", "0", "", "system"]) {
      expect(isMotionChoice(bad), bad).toBe(false);
      expect(parseStoredMotion(bad), bad).toBeNull();
    }
  });

  it("an explicit choice wins over the system", () => {
    expect(resolveMotion("on", true)).toBe("on");
    expect(resolveMotion("off", false)).toBe("off");
  });

  it("toggles from the effective state, including when nothing is stored", () => {
    expect(toggleMotion("on", false)).toBe("off");
    expect(toggleMotion("off", false)).toBe("on");
    expect(toggleMotion(null, true)).toBe("on");
    expect(toggleMotion(null, false)).toBe("off");
  });
});
