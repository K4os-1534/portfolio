"use client";

import { Icon, type IconName } from "@/components/ui/icon";

import { usePreferences } from "@/components/providers/preferences-provider";
import { cn } from "@/lib/cn";
import { DEFAULT_THEME_CHOICE, THEME_LABELS, type ThemeChoice } from "@/lib/preferences/theme";

const OPTIONS: readonly { readonly choice: ThemeChoice; readonly icon: IconName }[] = [
  { choice: "light", icon: "sun" },
  { choice: "dark", icon: "moon" },
  { choice: "system", icon: "monitor" },
];

/**
 * Light / dark / system, as a three-way segmented control.
 *
 * The selected option is styled from the `<html data-theme-choice>` attribute
 * (see `[data-theme-option]` in globals.css), which the pre-paint script already
 * set, so the right option is highlighted on the very first paint.
 */
export function ThemeToggle({ className }: { readonly className?: string }) {
  const { themeChoice, setTheme } = usePreferences();
  const effective = themeChoice ?? DEFAULT_THEME_CHOICE;

  return (
    <div
      role="group"
      aria-label="Colour theme"
      data-theme-selector
      data-needs-js
      className={cn(
        "inline-flex items-center gap-0.5 rounded-sm border border-line bg-surface p-0.5",
        className,
      )}
    >
      {OPTIONS.map(({ choice, icon }) => (
        <button
          key={choice}
          type="button"
          data-theme-option={choice}
          aria-pressed={effective === choice}
          aria-label={`${THEME_LABELS[choice]} theme`}
          title={THEME_LABELS[choice]}
          onClick={() => setTheme(choice)}
          className="inline-flex tab-target cursor-pointer items-center justify-center rounded-[calc(var(--radius-sm)-2px)]"
        >
          <Icon name={icon} className="size-4" />
        </button>
      ))}
    </div>
  );
}
