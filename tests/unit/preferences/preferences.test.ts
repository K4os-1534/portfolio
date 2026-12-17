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

  it("alternates between just the two displayed themes", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("light");
  });

  it.each([true, false])("starts from the current system appearance (dark=%s)", (dark) => {
    const initial = resolveTheme(null, dark);
    expect(nextTheme(initial)).not.toBe(initial);
    expect(nextTheme(nextTheme(initial))).toBe(initial);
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

  it("system reduction and an explicit pause both stop motion", () => {
    expect(resolveMotion("on", true)).toBe("off");
    expect(resolveMotion("off", false)).toBe("off");
  });

  it("toggles from the effective state, including when nothing is stored", () => {
    expect(toggleMotion("on", false)).toBe("off");
    expect(toggleMotion("off", false)).toBe("on");
    expect(toggleMotion(null, true)).toBe("on");
    expect(toggleMotion(null, false)).toBe("off");
  });
});
