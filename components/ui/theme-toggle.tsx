"use client";

import { usePreferences } from "@/components/providers/preferences-provider";
import { nextTheme } from "@/lib/preferences/theme";
import { Icon } from "./icon";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = usePreferences();
  const next = nextTheme(resolvedTheme);
  const label = "Switch to " + next + " theme";
  return (
    <button
      type="button"
      data-theme-switch
      data-needs-js
      aria-label={label}
      title={label}
      onClick={() => setTheme(next)}
      className="relative inline-grid tab-target place-items-center rounded-full text-ink transition-colors duration-fast hover:bg-ember-wash"
    >
      <Icon name="sun" className="absolute size-5" />
      <Icon name="moon" className="absolute size-5" />
    </button>
  );
}
