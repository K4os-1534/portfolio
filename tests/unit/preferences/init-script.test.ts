// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildPreferencesInitScript } from "@/lib/preferences/init-script";
import {
  MOTION_ATTRIBUTE,
  MOTION_STORAGE_KEY,
  parseStoredMotion,
  resolveMotion,
} from "@/lib/preferences/motion";
import {
  THEME_ATTRIBUTE,
  THEME_CHOICE_ATTRIBUTE,
  THEME_STORAGE_KEY,
  parseStoredTheme,
  resolveTheme,
} from "@/lib/preferences/theme";

const script = buildPreferencesInitScript();
const root = document.documentElement;

const STORED_VALUES = [null, "", "light", "dark", "system", "on", "off", "DARK", "nonsense", "1"];

function mockMedia(prefersDark: boolean, prefersReduced: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes("prefers-color-scheme")
        ? prefersDark
        : query.includes("prefers-reduced-motion")
          ? prefersReduced
          : false,
      media: query,
    })),
  });
}

function run() {
  window.eval(script);
}

function resetRoot() {
  root.removeAttribute(THEME_ATTRIBUTE);
  root.removeAttribute(THEME_CHOICE_ATTRIBUTE);
  root.removeAttribute(MOTION_ATTRIBUTE);
  root.classList.remove("js");
}

describe("preferences init script", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRoot();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("agrees with the pure decision functions for every combination", () => {
    for (const storedTheme of STORED_VALUES) {
      for (const storedMotion of STORED_VALUES) {
        for (const systemDark of [false, true]) {
          for (const systemReduced of [false, true]) {
            window.localStorage.clear();
            resetRoot();
            if (storedTheme !== null) window.localStorage.setItem(THEME_STORAGE_KEY, storedTheme);
            if (storedMotion !== null)
              window.localStorage.setItem(MOTION_STORAGE_KEY, storedMotion);
            mockMedia(systemDark, systemReduced);

            run();

            const themeChoice = parseStoredTheme(storedTheme) ?? "system";
            const label = JSON.stringify({ storedTheme, storedMotion, systemDark, systemReduced });
            expect(root.getAttribute(THEME_CHOICE_ATTRIBUTE), label).toBe(themeChoice);
            expect(root.getAttribute(THEME_ATTRIBUTE), label).toBe(
              resolveTheme(parseStoredTheme(storedTheme), systemDark),
            );
            expect(root.getAttribute(MOTION_ATTRIBUTE), label).toBe(
              resolveMotion(parseStoredMotion(storedMotion), systemReduced),
            );
          }
        }
      }
    }
  });

  it("marks the document as script-enabled", () => {
    mockMedia(false, false);
    run();
    expect(root.classList.contains("js")).toBe(true);
  });

  it("follows the system when storage is blocked, instead of throwing", () => {
    mockMedia(true, true);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Access is denied for this document");
    });
    expect(() => run()).not.toThrow();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    expect(root.getAttribute(THEME_CHOICE_ATTRIBUTE)).toBe("system");
    expect(root.getAttribute(MOTION_ATTRIBUTE)).toBe("off");
  });

  it("follows the system when nothing has been stored yet", () => {
    mockMedia(false, false);
    run();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    expect(root.getAttribute(THEME_CHOICE_ATTRIBUTE)).toBe("system");
    expect(root.getAttribute(MOTION_ATTRIBUTE)).toBe("on");
  });

  it("honours an explicit choice over the system preference, in both directions", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    window.localStorage.setItem(MOTION_STORAGE_KEY, "on");
    mockMedia(true, true);
    run();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("light");
    expect(root.getAttribute(MOTION_ATTRIBUTE)).toBe("on");

    resetRoot();
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    mockMedia(false, false);
    run();
    expect(root.getAttribute(THEME_ATTRIBUTE)).toBe("dark");
    expect(root.getAttribute(MOTION_ATTRIBUTE)).toBe("off");
  });

  it("contains nothing that could break out of a <script> element", () => {
    expect(script).not.toMatch(/<\/script/i);
    expect(script).not.toMatch(/<!--/);
    // Only our own constants are interpolated; there is no template hole left.
    expect(script).not.toContain("${");
    expect(script).not.toMatch(/<\/|\/>/);
  });

  it("is deterministic and interpolates exactly the exported constants", () => {
    expect(buildPreferencesInitScript()).toBe(script);
    for (const constant of [
      THEME_STORAGE_KEY,
      MOTION_STORAGE_KEY,
      THEME_ATTRIBUTE,
      THEME_CHOICE_ATTRIBUTE,
      MOTION_ATTRIBUTE,
    ]) {
      expect(script).toContain(JSON.stringify(constant));
    }
  });
});
