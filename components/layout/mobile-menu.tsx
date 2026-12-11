"use client";

import { CvLink } from "@/components/layout/cv-link";

import { Icon } from "@/components/ui/icon";
import { useEffect, useRef, useState } from "react";

import { MotionToggle } from "@/components/ui/motion-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ContactPanel } from "@/components/layout/contact";
import { SiteNav } from "@/components/layout/site-nav";

/**
 * The compact top bar's menu button and the slide-in panel it opens.
 *
 * The panel is a native modal `<dialog>`, which gives the hard parts for free
 * and correctly: focus is trapped inside, everything behind it is inert,
 * Escape closes it, and focus returns to the button on close. The slide and
 * fade are progressive: where `@starting-style` is unsupported it simply
 * opens and closes instantly, and with animations off the durations are 0.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        data-needs-js
        aria-expanded={open}
        aria-controls={MOBILE_MENU_ID}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="inline-flex tab-target cursor-pointer items-center justify-center gap-2 rounded-sm px-2 text-sm font-medium text-ink transition-colors duration-fast ease-gentle hover:bg-ember-wash active:translate-y-px"
      >
        <Icon name="menu" className="size-5" />
        <span>Menu</span>
      </button>

      <dialog
        id={MOBILE_MENU_ID}
        ref={dialogRef}
        data-sheet
        aria-label="Menu"
        onClose={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        // A click whose target is the dialog itself landed on the backdrop.
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <div className="flex h-full flex-col gap-6 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <p className="mono-label text-clay-ink">Menu</p>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex tab-target cursor-pointer items-center justify-center gap-2 rounded-sm px-2 text-sm font-medium text-ink transition-colors duration-fast ease-gentle hover:bg-ember-wash active:translate-y-px"
            >
              <span>Close</span>
              <Icon name="close" className="size-5" />
            </button>
          </div>

          <SiteNav onNavigate={() => setOpen(false)} />
          <div className="flex flex-wrap gap-3">
            <CvLink />
            <ContactPanel />
          </div>

          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-5">
            <ThemeToggle className="self-start" />
            <MotionToggle />
          </div>
        </div>
      </dialog>
    </>
  );
}

const MOBILE_MENU_ID = "mobile-menu";
