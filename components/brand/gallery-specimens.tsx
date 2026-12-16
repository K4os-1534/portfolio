"use client";

import { useState } from "react";

import { Button, type ButtonVariant } from "@/components/ui/button";
import { ChipButton } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";

const VARIANTS: readonly ButtonVariant[] = ["primary", "secondary", "ghost", "link"];
const FILTERS = ["All", "Tools", "Writeups"] as const;

export function ButtonSpecimens() {
  const [selection, setSelection] = useState<string>();
  return (
    <div className="rounded-lg border border-line bg-surface p-5 sm:p-7">
      <div className="grid grid-cols-2 justify-items-start gap-4 sm:flex sm:flex-wrap sm:items-center">
        {VARIANTS.map((variant) => (
          <Button
            key={variant}
            variant={variant}
            className="capitalize"
            onClick={() => setSelection(variant)}
          >
            {variant}
          </Button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <Button size="sm" variant="secondary" onClick={() => setSelection("small")}>
          Small
        </Button>
        <Button size="lg" variant="ghost" onClick={() => setSelection("large")}>
          Large <Icon name="arrowRight" className="size-4" />
        </Button>
        <Button variant="secondary" disabled>
          Disabled
        </Button>
        <Button variant="secondary" loading>
          Loading
        </Button>
      </div>
      <p role="status" className="mt-3 min-h-6 text-sm text-ink-muted">
        {selection ? `Selected ${selection}.` : "Try a button to see its response."}
      </p>
    </div>
  );
}

export function FilterSpecimen() {
  const [selected, setSelected] = useState<(typeof FILTERS)[number]>("All");
  return (
    <div>
      <div role="group" aria-label="Example filters" className="flex flex-wrap gap-3">
        {FILTERS.map((filter) => (
          <ChipButton
            key={filter}
            pressed={filter === selected}
            tone="ember"
            onClick={() => setSelected(filter)}
          >
            {filter}
          </ChipButton>
        ))}
      </div>
      <p role="status" className="mt-3 text-sm text-ink-muted">
        {selected === "All"
          ? "Showing all examples."
          : `Showing ${selected.toLowerCase()} examples.`}
      </p>
    </div>
  );
}
