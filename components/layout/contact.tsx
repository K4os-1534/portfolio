"use client";

import { useRef, useState } from "react";
import { HandleLinks } from "@/components/layout/handle-links";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { contactEmail, publicHandles, type Handle } from "@/lib/site/contact";

const fallback = publicHandles([]);

export function ContactPanel() {
  const [handles, setHandles] = useState<Handle[]>(fallback);
  const [fragments, setFragments] = useState<string[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [address, setAddress] = useState<string>();
  const emailLink = useRef<HTMLAnchorElement>(null);

  async function load() {
    if (status === "loading" || status === "ready") return;
    setStatus("loading");
    try {
      const response = await fetch("/api/contact", { cache: "no-store" });
      if (!response.ok) throw new Error("Contact unavailable.");
      const details = (await response.json()) as { handles: Handle[]; fragments: string[] | null };
      setHandles(details.handles);
      setFragments(details.fragments);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  return (
    <Dialog
      title="Contact K4os"
      triggerLabel="Contact"
      sparkle
      triggerVariant="primary"
      onOpen={load}
      className="contact-letter"
    >
      <div className="flex flex-col items-start gap-4">
        <p>
          Want to talk about a red team role, a CTF, or a tool I’m building? I’d like to hear from
          you.
        </p>
        {status === "loading" && (
          <p role="status" className="text-sm">
            Checking contact details…
          </p>
        )}
        {status === "error" && (
          <Button size="sm" variant="ghost" onClick={load}>
            Retry contact details
          </Button>
        )}
        {status === "ready" && !fragments && (
          <p className="text-sm">GitHub is the best way to reach me right now.</p>
        )}
        {fragments &&
          (address ? (
            <a
              ref={emailLink}
              href={"mailto:" + address.replaceAll("%", "%25")}
              className="inline-flex tab-target items-center wrap-anywhere text-ember-ink underline"
            >
              {address}
            </a>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              icon={<Icon name="mail" className="size-4" />}
              onClick={() => {
                setAddress(contactEmail(fragments));
                requestAnimationFrame(() => emailLink.current?.focus());
              }}
            >
              Show email address
            </Button>
          ))}
        <HandleLinks handles={handles} contact />
      </div>
    </Dialog>
  );
}

export function ContactFallback() {
  return (
    <noscript>
      <ButtonLink href="/about#collaborate" size="sm" variant="secondary">
        Contact
      </ButtonLink>
    </noscript>
  );
}
