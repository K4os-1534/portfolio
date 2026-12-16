import { MOTION_ATTRIBUTE, MOTION_STORAGE_KEY, MOTION_STATES } from "./motion";
import { THEME_ATTRIBUTE, THEME_CHOICE_ATTRIBUTE, THEME_STORAGE_KEY, THEMES } from "./theme";

/**
 * The script that runs before the first paint.
 *
 * It is rendered inline (with the CSP nonce) in the root layout, so the right
 * theme is already on `<html>` when the browser paints. Without it, a visitor
 * who chose dark mode would see a flash of the light theme on every load.
 *
 * Only constants from this repository are interpolated into the script —
 * never anything from a request, a cookie or the database. A test executes the
 * real script in a DOM and compares the outcome with the pure functions in
 * `theme.ts` and `motion.ts`, so the two cannot drift apart.
 */
export function buildPreferencesInitScript(): string {
  return `(function () {
  var root = document.documentElement;
  var themes = ${JSON.stringify(THEMES)};
  var motionStates = ${JSON.stringify(MOTION_STATES)};
  var themeKey = ${JSON.stringify(THEME_STORAGE_KEY)};
  var motionKey = ${JSON.stringify(MOTION_STORAGE_KEY)};
  var storedTheme = null;
  var storedMotion = null;
  try {
    storedTheme = window.localStorage.getItem(themeKey);
    storedMotion = window.localStorage.getItem(motionKey);
  } catch (error) {
    /* Storage is blocked (private mode, a policy, a quota):
       follow the system preference instead of failing. */
  }
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  var systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Only a value this build understands counts as a choice. Anything else
     (nothing stored yet, or a value left by an older version) means
     "follow the system". */
  var themeChoice = themes.indexOf(storedTheme) !== -1 ? storedTheme : "system";
  var dark = themeChoice === "dark" || (themeChoice === "system" && systemDark);
  var motionChoice =
    motionStates.indexOf(storedMotion) !== -1 ? storedMotion : systemReduced ? "off" : "on";
  root.setAttribute(${JSON.stringify(THEME_CHOICE_ATTRIBUTE)}, themeChoice);
  root.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)}, dark ? "dark" : "light");
  root.setAttribute(${JSON.stringify(MOTION_ATTRIBUTE)}, motionChoice);
  /* Marks that scripts run, so controls that need JavaScript stay hidden for
     everyone else (see the rule for html:not(.js) [data-needs-js]). */
  root.classList.add("js");
})();`;
}
