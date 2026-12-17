"use client";

import { useId, useState } from "react";

export function Tooltip({ label, description }: { label: string; description: string }) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onPointerLeave={() => setDismissed(false)}
      onBlur={() => setDismissed(false)}
    >
      <button
        type="button"
        aria-describedby={id}
        className="tab-target cursor-pointer rounded-sm text-ember-ink underline decoration-dotted underline-offset-4"
        onKeyDown={(event) => {
          if (event.key === "Escape") setDismissed(true);
        }}
        onClick={() => setDismissed(false)}
      >
        {label}
      </button>
      <span
        id={id}
        role="tooltip"
        className="paper-tooltip text-sm"
        data-dismissed={dismissed ? "" : undefined}
      >
        {description}
      </span>
    </span>
  );
}
