/**
 * A tiny external store for the visitor's preferences.
 *
 * React reads it with `useSyncExternalStore`, which is the supported way to
 * render browser-only state during hydration: the server and the first client
 * render use a fixed server snapshot, and if the browser's real state differs
 * React re-renders synchronously, before anything is painted.
 *
 * The store is also the single writer of the `<html>` preference attributes
 * after the pre-paint script has run. All dependencies are injected, so the
 * whole thing is testable without a browser.
 */

import {
  applyMotionToRoot,
  applyThemeToRoot,
  readMotionChoice,
  readThemeChoice,
  watchMedia,
  writeStored,
  type MediaQueryLike,
  type PreferenceStorage,
} from "./dom";
import { MOTION_STORAGE_KEY, type MotionChoice } from "./motion";
import { THEME_STORAGE_KEY, type ThemeChoice } from "./theme";

export interface PreferencesSnapshot {
  /** The stored theme choice, or null when the visitor has not made one. */
  readonly themeChoice: ThemeChoice | null;
  /** The stored animation choice, or null when the visitor has not made one. */
  readonly motionChoice: MotionChoice | null;
  readonly systemDark: boolean;
  readonly systemReduced: boolean;
}

/** What the server renders with, and what hydration starts from. */
export const SERVER_PREFERENCES: PreferencesSnapshot = {
  themeChoice: null,
  motionChoice: null,
  systemDark: false,
  systemReduced: false,
};

export interface PreferencesStore {
  /** Re-reads every input. Returns the same object until something changed. */
  readonly getSnapshot: () => PreferencesSnapshot;
  readonly subscribe: (listener: () => void) => () => void;
  /** Put the current snapshot on the root element. Safe to call any time. */
  readonly syncDom: () => void;
  readonly setTheme: (choice: ThemeChoice) => void;
  readonly setMotion: (choice: MotionChoice) => void;
}

export interface PreferencesStoreDependencies {
  /** The element that carries the preference attributes (`<html>`). */
  readonly root: HTMLElement;
  /** Storage to read and write; null when storage is unavailable. */
  readonly storage: PreferenceStorage | null;
  readonly darkQuery: MediaQueryLike;
  readonly reducedQuery: MediaQueryLike;
  /** Notified when another tab changes a preference. Usually `window`. */
  readonly otherTabs?: {
    addEventListener(type: "storage", listener: (event: { key: string | null }) => void): void;
  } | null;
}

function sameSnapshot(a: PreferencesSnapshot, b: PreferencesSnapshot): boolean {
  return (
    a.themeChoice === b.themeChoice &&
    a.motionChoice === b.motionChoice &&
    a.systemDark === b.systemDark &&
    a.systemReduced === b.systemReduced
  );
}

export function createPreferencesStore(deps: PreferencesStoreDependencies): PreferencesStore {
  const listeners = new Set<() => void>();
  let snapshot: PreferencesSnapshot = SERVER_PREFERENCES;
  let listening = false;

  /** Read every input; replace the snapshot object only if something changed. */
  function read(): PreferencesSnapshot {
    const next: PreferencesSnapshot = {
      themeChoice: readThemeChoice(deps.storage),
      motionChoice: readMotionChoice(deps.storage),
      systemDark: deps.darkQuery.matches,
      systemReduced: deps.reducedQuery.matches,
    };
    if (!sameSnapshot(snapshot, next)) snapshot = next;
    return snapshot;
  }

  function syncDom(): void {
    applyThemeToRoot(deps.root, snapshot.themeChoice, snapshot.systemDark);
    applyMotionToRoot(deps.root, snapshot.motionChoice, snapshot.systemReduced);
  }

  /** Read, apply and tell React. Called whenever an input may have changed. */
  function refresh(): void {
    const before = snapshot;
    read();
    if (before === snapshot) return;
    syncDom();
    for (const listener of listeners) listener();
  }

  function startListening(): void {
    if (listening) return;
    listening = true;
    // These live as long as the page, so their stop functions are not kept.
    watchMedia(deps.darkQuery, refresh);
    watchMedia(deps.reducedQuery, refresh);
    deps.otherTabs?.addEventListener("storage", (event) => {
      // A null key means the other tab cleared storage entirely.
      if (
        event.key === THEME_STORAGE_KEY ||
        event.key === MOTION_STORAGE_KEY ||
        event.key === null
      ) {
        refresh();
      }
    });
  }

  // Agree with whatever the pre-paint script already applied.
  read();
  syncDom();

  return {
    getSnapshot: read,
    subscribe(listener) {
      listeners.add(listener);
      startListening();
      return () => {
        listeners.delete(listener);
      };
    },
    syncDom,
    setTheme(choice) {
      // If storage is blocked the choice still applies to this page view.
      writeStored(deps.storage, THEME_STORAGE_KEY, choice);
      refresh();
    },
    setMotion(choice) {
      writeStored(deps.storage, MOTION_STORAGE_KEY, choice);
      refresh();
    },
  };
}
