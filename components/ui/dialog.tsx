"use client";

import { useId, useRef, type ReactNode } from "react";

import { Button } from "./button";
import { Icon } from "./icon";

export function Dialog({
  title,
  triggerLabel,
  children,
}: {
  title: string;
  triggerLabel: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <Button
        variant="secondary"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {triggerLabel}
      </Button>
      <dialog ref={dialog} aria-labelledby={titleId} className="paper-dialog">
        <div className="flex items-start justify-between gap-4">
          <h3 id={titleId} className="pt-1 font-serif text-xl text-ink">
            {title}
          </h3>
          <form method="dialog">
            <Button type="submit" variant="ghost" size="sm" aria-label="Close dialog">
              <Icon name="close" className="size-5" />
            </Button>
          </form>
        </div>
        <div className="mt-3 text-ink-muted">{children}</div>
      </dialog>
    </>
  );
}
