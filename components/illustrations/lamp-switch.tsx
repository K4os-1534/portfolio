"use client";

import { useState } from "react";
import { usePreferences } from "@/components/providers/preferences-provider";

export function LampSwitch() {
  const { themeChoice, resolvedTheme } = usePreferences();
  // Reset the temporary override on a theme change, including system changes.
  return (
    <LampControl
      key={`${themeChoice ?? "system"}-${resolvedTheme}`}
      dusk={resolvedTheme === "dark"}
    />
  );
}

function LampControl({ dusk }: { dusk: boolean }) {
  const [override, setOverride] = useState<boolean | null>(null);
  const on = override ?? dusk;
  return (
    <button
      type="button"
      data-needs-js
      data-lamp-switch
      data-manual={override !== null || undefined}
      aria-label="Desk lamp"
      aria-pressed={on}
      title={on ? "Turn off desk lamp" : "Turn on desk lamp"}
      onClick={() => setOverride(!on)}
    />
  );
}
