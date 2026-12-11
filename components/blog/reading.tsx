"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Heading = { id: string; title: string; level: number };

export function ReadingTools({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState("");
  const progress = useRef<HTMLProgressElement>(null);
  useEffect(() => {
    const article = document.getElementById("report-body");
    if (!article) return;
    const elements = headings.map(({ id }) => document.getElementById(id));
    const offset =
      Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const margin = elements[0]
      ? Number.parseFloat(getComputedStyle(elements[0]).scrollMarginTop) || 0
      : 0;
    let frame = 0;
    function measure() {
      const rect = article!.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight * 0.65);
      if (progress.current)
        progress.current.value = Math.max(0, Math.min(100, (-rect.top / distance) * 100));
      let current = "";
      for (const node of elements) {
        if (node && node.getBoundingClientRect().top <= offset + margin + 16) current = node.id;
      }
      setActive(current || headings[0]?.id || "");
    }
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    function followHeadingAnchor() {
      const target = elements.find((node) => node && "#" + node.id === location.hash);
      if (!target) return;
      // Keyboard focus can start a competing smooth scroll as a link activates.
      // Place the new fragment before the outline measures the reading position.
      target.scrollIntoView({ behavior: "instant" });
      update();
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", followHeadingAnchor);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", followHeadingAnchor);
      cancelAnimationFrame(frame);
    };
  }, [headings]);
  return (
    <>
      <progress
        ref={progress}
        aria-label="Reading progress"
        value={0}
        max={100}
        data-reading-progress=""
      />
      {headings.length > 0 && (
        <nav
          aria-label="On this page"
          data-report-outline=""
          className="rounded-md border border-line p-4"
        >
          <h2 className="font-serif text-xl">On this page</h2>
          <ul className="mt-2">
            {headings.map(({ id, title, level }) => (
              <li key={id} style={{ paddingInlineStart: (level - 2) * 12 }}>
                <a
                  href={"#" + id}
                  aria-current={id === active ? "location" : undefined}
                  className="inline-flex tab-target items-center underline"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}

export function CopyCode({ code }: { code: string }) {
  const [status, setStatus] = useState("");
  return (
    <>
      <Button
        size="sm"
        variant="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setStatus("Code copied.");
          } catch {
            setStatus("Could not copy. Select the code to copy it.");
          }
        }}
      >
        Copy code
      </Button>
      <span role="status" className={status.startsWith("Could") ? "text-sm" : "sr-only"}>
        {status}
      </span>
    </>
  );
}

export function ReportImage({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  return (
    <span className="my-4 block">
      <button
        type="button"
        ref={opener}
        aria-label={"Enlarge image: " + alt}
        aria-haspopup="dialog"
        className="block max-w-full cursor-zoom-in overflow-hidden rounded-md border border-line"
        onClick={() => setOpen(true)}
      >
        <Image
          src={src}
          alt={alt}
          width={1000}
          height={600}
          unoptimized
          className="h-auto w-auto max-w-full"
        />
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            aria-label={alt}
            onClose={() => {
              setOpen(false);
              opener.current?.focus();
            }}
            className="m-auto max-h-[90svh] w-[min(90vw,65rem)] rounded-md border border-line bg-surface p-4 text-ink backdrop:bg-overlay"
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current?.close();
            }}
          >
            <div className="flex flex-col items-start gap-3">
              <Button size="sm" variant="secondary" onClick={() => dialog.current?.close()}>
                Close image
              </Button>
              <Image
                src={src}
                alt={alt}
                width={1400}
                height={840}
                unoptimized
                className="h-auto w-auto max-w-full"
              />
            </div>
          </dialog>,
          document.body,
        )}
    </span>
  );
}
