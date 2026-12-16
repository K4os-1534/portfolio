"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { resolveMotion, type MotionChoice } from "@/lib/preferences/motion";
import {
  createPreferencesStore,
  SERVER_PREFERENCES,
  type PreferencesSnapshot,
} from "@/lib/preferences/store";
import { resolveTheme, type ResolvedTheme, type ThemeChoice } from "@/lib/preferences/theme";

export interface Preferences {
  /** The visitor's stored theme choice, or null when none is stored. */
  readonly themeChoice: ThemeChoice | null;
  /** The theme actually applied. */
  readonly resolvedTheme: ResolvedTheme;
  readonly setTheme: (choice: ThemeChoice) => void;
  /** The visitor's stored animation choice, or null when none is stored. */
  readonly motionChoice: MotionChoice | null;
  /** The animation state actually applied. */
  readonly resolvedMotion: MotionChoice;
  readonly setMotion: (choice: MotionChoice) => void;
}

/**
 * One store per browser page. Created when this module first runs in the
 * browser; on the server the provider falls back to the server snapshot, so
 * server markup and the first client render are identical.
 */
const store =
  typeof window === "undefined"
    ? null
    : createPreferencesStore({
        root: document.documentElement,
        storage: safeStorage(),
        darkQuery: window.matchMedia("(prefers-color-scheme: dark)"),
        reducedQuery: window.matchMedia("(prefers-reduced-motion: reduce)"),
        otherTabs: window,
      });

/** Accessing `localStorage` itself can throw under some privacy settings. */
function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const subscribe = (listener: () => void): (() => void) => store?.subscribe(listener) ?? (() => {});
const getSnapshot = (): PreferencesSnapshot => (store ? store.getSnapshot() : SERVER_PREFERENCES);
const getServerSnapshot = (): PreferencesSnapshot => SERVER_PREFERENCES;

const PreferencesContext = createContext<Preferences | null>(null);

export function PreferencesProvider({ children }: { readonly children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Safety net: whenever React sees a new snapshot, the <html> attributes
  // follow, even if the change arrived through a path with no event.
  const { themeChoice, motionChoice, systemDark, systemReduced } = snapshot;
  useEffect(() => {
    store?.syncDom();
  }, [themeChoice, motionChoice, systemDark, systemReduced]);

  const setTheme = useCallback((choice: ThemeChoice) => store?.setTheme(choice), []);
  const setMotion = useCallback((choice: MotionChoice) => store?.setMotion(choice), []);

  const value = useMemo<Preferences>(
    () => ({
      themeChoice,
      resolvedTheme: resolveTheme(themeChoice, systemDark),
      setTheme,
      motionChoice,
      resolvedMotion: resolveMotion(motionChoice, systemReduced),
      setMotion,
    }),
    [themeChoice, motionChoice, systemDark, systemReduced, setTheme, setMotion],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

/** Access and change the visitor's theme and animation preferences. */
export function usePreferences(): Preferences {
  const preferences = useContext(PreferencesContext);
  if (preferences === null) {
    throw new Error("usePreferences must be used inside <PreferencesProvider>");
  }
  return preferences;
}
