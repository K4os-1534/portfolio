"use client";

import { useId, useRef, type ReactNode } from "react";

import { Button } from "./button";
import { Icon } from "./icon";

export function Dialog({
  title,
  triggerLabel,
  triggerVariant = "secondary",
  children,
  onOpen,
  sparkle = false,
  className,
}: {
  title: string;
  triggerLabel: string;
  triggerVariant?: "primary" | "secondary";
  children: ReactNode;
  sparkle?: boolean;
  onOpen?: () => void;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  return (
    <>
      <Button
        variant={triggerVariant}
        data-needs-js
        data-motion-sparkle={sparkle || undefined}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          closeButton.current?.focus();
          onOpen?.();
        }}
      >
        {triggerLabel}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className={className ? "paper-dialog " + className : "paper-dialog"}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const stops = [
            ...event.currentTarget.querySelectorAll<HTMLElement>(
              'a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, [tabindex="0"]',
            ),
          ].filter((node) => node.tabIndex >= 0 && node.getClientRects().length);
          const first = stops[0];
          const last = stops.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 id={titleId} className="pt-1 font-serif text-xl text-ink">
            {title}
          </h3>
          <form method="dialog">
            <Button
              ref={closeButton}
              type="submit"
              variant="ghost"
              size="sm"
              aria-label="Close dialog"
            >
              <Icon name="close" className="size-5" />
            </Button>
          </form>
        </div>
        <div className="mt-3 text-ink-muted">{children}</div>
      </dialog>
    </>
  );
}
