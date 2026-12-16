"use client";

import { usePreferences } from "@/components/providers/preferences-provider";
import { cn } from "@/lib/cn";

/**
 * Animations on/off, as a switch.
 *
 * Like the theme toggle, its visual state follows `<html data-motion>` so it
 * is correct on the very first paint.
 */
export function MotionToggle({ className }: { readonly className?: string }) {
  const { resolvedMotion, setMotion } = usePreferences();
  const on = resolvedMotion === "on";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Animations"
      data-needs-js
      onClick={() => setMotion(on ? "off" : "on")}
      className={cn(
        "inline-flex tab-target cursor-pointer items-center gap-3 rounded-sm",
        className,
      )}
    >
      <span
        aria-hidden="true"
        data-motion-track
        className="relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border border-line-strong"
      >
        <span data-motion-knob className="absolute left-0.5 size-4.5 rounded-full" />
      </span>
      <span aria-hidden="true" className="text-sm font-medium text-ink">
        Animations: <span data-motion-state="on">on</span>
        <span data-motion-state="off">off</span>
      </span>
    </button>
  );
}
