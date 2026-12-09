/**
 * Preference state and the DOM: reading storage, writing the `<html>`
 * attributes, and watching system preferences.
 *
 * Every function takes its dependencies (the element, the storage, the media
 * query list) as arguments, so each is testable in a DOM without globals.
 */

import {
  MOTION_ATTRIBUTE,
  MOTION_STORAGE_KEY,
  parseStoredMotion,
  resolveMotion,
  type MotionChoice,
} from "./motion";
import {
  DEFAULT_THEME_CHOICE,
  THEME_ATTRIBUTE,
  THEME_CHOICE_ATTRIBUTE,
  THEME_STORAGE_KEY,
  parseStoredTheme,
  resolveTheme,
  type ThemeChoice,
} from "./theme";

/** The part of `Storage` these helpers need. */
export interface PreferenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * A `MediaQueryList`, or anything shaped like one. Older Safari only offers
 * `addListener`/`removeListener`, so both spellings are accepted.
 */
export interface MediaQueryLike {
  readonly matches: boolean;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
  addListener?: (listener: () => void) => void;
  removeListener?: (listener: () => void) => void;
}

/** Read without throwing: blocked storage (private mode, policy) reads as empty. */
export function readStored(
  storage: PreferenceStorage | null | undefined,
  key: string,
): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Write without throwing. Returns false when the choice could not be persisted. */
export function writeStored(
  storage: PreferenceStorage | null | undefined,
  key: string,
  value: string,
): boolean {
  try {
    storage?.setItem(key, value);
    return storage !== null && storage !== undefined;
  } catch {
    return false;
  }
}

export function readThemeChoice(storage?: PreferenceStorage | null): ThemeChoice | null {
  return parseStoredTheme(readStored(storage, THEME_STORAGE_KEY));
}

export function readMotionChoice(storage?: PreferenceStorage | null): MotionChoice | null {
  return parseStoredMotion(readStored(storage, MOTION_STORAGE_KEY));
}

/** Put the choice and the resolved theme on an element (the `<html>` element). */
export function applyThemeToRoot(
  root: HTMLElement,
  choice: ThemeChoice | null,
  systemPrefersDark: boolean,
): void {
  root.setAttribute(THEME_CHOICE_ATTRIBUTE, choice ?? DEFAULT_THEME_CHOICE);
  root.setAttribute(THEME_ATTRIBUTE, resolveTheme(choice, systemPrefersDark));
}

export function applyMotionToRoot(
  root: HTMLElement,
  choice: MotionChoice | null,
  systemPrefersReducedMotion: boolean,
): void {
  root.setAttribute(MOTION_ATTRIBUTE, resolveMotion(choice, systemPrefersReducedMotion));
}

/** Call `onChange` whenever the media query result changes. Returns the stop function. */
export function watchMedia(query: MediaQueryLike, onChange: () => void): () => void {
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }
  if (typeof query.addListener === "function") {
    query.addListener(onChange);
    return () => query.removeListener?.(onChange);
  }
  return () => {};
}

/** Wrap the two system queries in an object that is easy to fake in tests. */
export function readSystemPreferences(dark: MediaQueryLike, reduced: MediaQueryLike) {
  return { dark: dark.matches, reduced: reduced.matches };
}
