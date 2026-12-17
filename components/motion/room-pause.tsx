"use client";

import { usePreferences } from "@/components/providers/preferences-provider";

// A discreet pause action for the continuously moving scene, only on Home.
export function RoomPause() {
  const { resolvedMotion, setMotion } = usePreferences();
  const paused = resolvedMotion === "off";
  const label = paused ? "Resume room motion" : "Pause room motion";
  return (
    <button
      data-needs-js
      data-room-pause
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setMotion(paused ? "on" : "off")}
      className="absolute top-2 right-2 grid tab-target place-items-center rounded-full text-ink transition-colors duration-fast hover:bg-ember-wash"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M4 2 14 8 4 14Z" : "M4 3h3v10H4zm5 0h3v10H9z"} />
      </svg>
    </button>
  );
}
