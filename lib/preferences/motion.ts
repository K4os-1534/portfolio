/**
 * Animation preference: on / off.
 *
 * Pure logic, shared by the pre-paint script, the React runtime and the tests.
 * The default is whatever the visitor's system asks for: if the system
 * requests reduced motion, animations start switched off.
 */

export const MOTION_STATES = ["on", "off"] as const;

export type MotionChoice = (typeof MOTION_STATES)[number];

/** `localStorage` key that holds the visitor's choice. */
export const MOTION_STORAGE_KEY = "k4os-motion";

/** `<html>` attribute holding the effective state (`on` or `off`). */
export const MOTION_ATTRIBUTE = "data-motion";

export function isMotionChoice(value: unknown): value is MotionChoice {
  return typeof value === "string" && (MOTION_STATES as readonly string[]).includes(value);
}

/** Read a stored value. Anything unknown, including an empty string, means "no choice". */
export function parseStoredMotion(raw: string | null | undefined): MotionChoice | null {
  return isMotionChoice(raw) ? raw : null;
}

/** The effective state: the visitor's choice, or the system preference. */
export function resolveMotion(
  choice: MotionChoice | null,
  systemPrefersReducedMotion: boolean,
): MotionChoice {
  if (choice !== null) return choice;
  return systemPrefersReducedMotion ? "off" : "on";
}

export function toggleMotion(
  choice: MotionChoice | null,
  systemPrefersReducedMotion: boolean,
): MotionChoice {
  return resolveMotion(choice, systemPrefersReducedMotion) === "on" ? "off" : "on";
}
