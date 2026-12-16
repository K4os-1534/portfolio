/**
 * Colour-theme preference: light / dark / system.
 *
 * Pure logic, shared by the pre-paint script, the React runtime and the tests.
 */

export const THEMES = ["light", "dark", "system"] as const;

export type ThemeChoice = (typeof THEMES)[number];

export type ResolvedTheme = "light" | "dark";

/** `localStorage` key that holds the visitor's choice. */
export const THEME_STORAGE_KEY = "k4os-theme";

/** `<html>` attribute holding the stored choice (`light`, `dark` or `system`). */
export const THEME_CHOICE_ATTRIBUTE = "data-theme-choice";

/** `<html>` attribute holding the resolved theme (`light` or `dark`). */
export const THEME_ATTRIBUTE = "data-theme";

/** What a visitor with no stored choice gets: follow the system. */
export const DEFAULT_THEME_CHOICE: ThemeChoice = "system";

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/** Read a stored value. Anything unknown, including an empty string, means "no choice". */
export function parseStoredTheme(raw: string | null | undefined): ThemeChoice | null {
  return isThemeChoice(raw) ? raw : null;
}

/** Which theme actually renders. */
export function resolveTheme(
  choice: ThemeChoice | null,
  systemPrefersDark: boolean,
): ResolvedTheme {
  const effective = choice ?? DEFAULT_THEME_CHOICE;
  if (effective === "system") return systemPrefersDark ? "dark" : "light";
  return effective;
}

/** The order the toggle cycles through: light → dark → system → light. */
export function nextTheme(choice: ThemeChoice | null): ThemeChoice {
  const effective = choice ?? DEFAULT_THEME_CHOICE;
  const index = THEMES.indexOf(effective);
  return THEMES[(index + 1) % THEMES.length] as ThemeChoice;
}

export const THEME_LABELS: Record<ThemeChoice, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};
