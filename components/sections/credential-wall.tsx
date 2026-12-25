"use client";

import { BorderSprig, CptsArt, WaxSeal } from "@/components/illustrations/academy";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { channels } from "@/lib/content/sample-data";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardMeta, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { SampleBadge } from "@/components/ui/sample-badge";
import { ChipButton } from "@/components/ui/chip";
import {
  featuredCpts,
  filterCredentials,
  filterFields,
  isCpts,
  type Credential,
} from "@/lib/site/credentials";

type Field = (typeof filterFields)[number];
const filterLabels: Record<Field, string> = {
  year: "Year",
  platform: "Platform",
  event: "Event",
  rank: "Rank",
};
const blankFilters = { year: "", platform: "", event: "", rank: "" };
const emptyImage =
  "data:image/gif;base64,R0lGODlhAQABAIABANrSvv///yH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

function subscribe(fn: () => void) {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
}
function currentId() {
  const hash = window.location.hash;
  return hash.startsWith("#certificate-") ? hash.slice("#certificate-".length) : "";
}

export function CredentialWall({ rows, badges = true }: { rows: Credential[]; badges?: boolean }) {
  const [filters, setFilters] = useState(blankFilters);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"recent" | "oldest" | "rank">("recent");
  const active = useSyncExternalStore(subscribe, currentId, () => null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const galleryHeading = useRef<HTMLHeadingElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const cpts = featuredCpts(rows);
  const professional = rows.filter((row) => row.kind === "professional" && !isCpts(row));
  if (cpts) professional.unshift(cpts);
  const ctf = rows.filter((row) => row.kind === "ctf");
  const result = filterCredentials(ctf, filters, query, sort);
  const gallery = result.filter((row) => row.image);
  const current = rows.find((row) => row.id === active && row.image);
  const view = current && !gallery.some((row) => row.id === current.id) ? [current] : gallery;
  const fields = filterFields.map(
    (field) =>
      [
        field,
        [...new Set(ctf.flatMap((row) => (row[field] === null ? [] : [String(row[field])])))].sort(
          (a, b) => a.localeCompare(b, undefined, { numeric: true }),
        ),
      ] as const,
  );
  const shown = Boolean(current);

  useEffect(() => {
    const element = dialog.current;
    if (shown && element && !element.open) {
      element.showModal();
      closeButton.current?.focus();
    } else if (!shown && element?.open) {
      element.close();
      (opener.current ?? galleryHeading.current)?.focus();
      opener.current = null;
    }
  }, [shown]);

  function choose(id: string) {
    window.history.replaceState(
      null,
      "",
      id ? "#certificate-" + id : window.location.pathname + window.location.search,
    );
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  function move(change: number) {
    const position = view.findIndex((row) => row.id === active);
    if (view.length > 1) choose(view[(position + view.length + change) % view.length]!.id);
  }

  if (!rows.length) return <EmptyState title="No credentials added yet." />;
  return (
    <div className="flex w-full flex-col gap-6">
      {professional.map((row) => (
        <Card key={row.id} className="academy-page">
          {isCpts(row) && (
            <div data-credential-art className="flex justify-center pt-4">
              <BorderSprig />
              <CptsArt />
            </div>
          )}
          <Card.Header>
            <div className="flex flex-wrap items-center gap-2">
              <CardMeta>{row.issuer}</CardMeta>
              <SampleBadge shown={row.sample && badges} />
              {!isCpts(row) && <WaxSeal />}
            </div>
            <CardTitle as="h2">{row.name}</CardTitle>
          </Card.Header>
          <Card.Footer>
            <VerifyCredential row={row} />
          </Card.Footer>
        </Card>
      ))}
      <dl className="flex flex-wrap gap-6 text-sm">
        <div>
          <dt>CTF certificates</dt>
          <dd className="font-serif text-2xl">{ctf.length}</dd>
        </div>
        <div>
          <dt>Platforms</dt>
          <dd className="font-serif text-2xl">
            {fields.find(([field]) => field === "platform")![1].length}
          </dd>
        </div>
        <div>
          <dt>Featured credentials</dt>
          <dd className="font-serif text-2xl">{professional.length}</dd>
        </div>
      </dl>
      <h2 ref={galleryHeading} tabIndex={-1} className="font-serif text-2xl">
        CTF certificates
      </h2>
      <fieldset
        data-needs-js
        data-credentials-controls
        disabled={active === null}
        aria-label="Certificate filters"
        className="flex min-w-0 flex-col gap-4"
      >
        <div className="flex flex-wrap gap-4">
          <label className="flex min-w-0 flex-1 basis-48 flex-col gap-1 text-sm">
            Search certificates
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              maxLength={160}
              className="tab-target rounded-sm border border-line-strong bg-surface px-3"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Sort by
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as typeof sort)}
              className="tab-target rounded-sm border border-line-strong bg-surface px-3"
            >
              <option value="recent">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="rank">Best rank</option>
            </select>
          </label>
        </div>
        {fields.map(
          ([field, values]) =>
            values.length > 0 && (
              <fieldset key={field}>
                <legend className="mb-2 text-sm">{filterLabels[field]}</legend>
                <div className="flex flex-wrap gap-3">
                  {values.map((value) => (
                    <ChipButton
                      key={value}
                      pressed={filters[field] === value}
                      onClick={() =>
                        setFilters({ ...filters, [field]: filters[field] === value ? "" : value })
                      }
                    >
                      {value}
                    </ChipButton>
                  ))}
                </div>
              </fieldset>
            ),
        )}
        {(query || Object.values(filters).some(Boolean)) && (
          <div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery("");
                setFilters(blankFilters);
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </fieldset>
      <p role="status" data-credentials-count className="text-sm text-ink-muted">
        {result.length} {result.length === 1 ? "certificate" : "certificates"} shown
      </p>
      {result.length ? (
        <ul data-scroll-reveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((row) => (
            <Card key={row.id} as="li" className="academy-page min-w-0">
              <Card.Header>
                <div className="flex flex-wrap items-center gap-2">
                  <CardMeta>{row.issuer}</CardMeta>
                  <SampleBadge shown={row.sample && badges} />
                  {!isCpts(row) && <WaxSeal />}
                </div>
                <CardTitle>{row.name}</CardTitle>
              </Card.Header>
              <Card.Body>
                {row.image && row.alt ? (
                  <a
                    href={row.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={"View certificate " + row.name}
                    onClick={(event) => {
                      event.preventDefault();
                      opener.current = event.currentTarget;
                      choose(row.id);
                    }}
                    className="block rounded-sm"
                  >
                    <Image
                      src={row.image}
                      alt={row.alt}
                      width={480}
                      height={320}
                      loading="lazy"
                      unoptimized
                      placeholder="blur"
                      blurDataURL={emptyImage}
                      className="aspect-3/2 w-full rounded-sm bg-surface object-contain"
                    />
                  </a>
                ) : (
                  <p className="text-sm">Certificate image pending.</p>
                )}
                <p className="text-sm">
                  {[row.year, row.platform, row.event, row.rank && "Rank " + row.rank]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </Card.Body>
              <Card.Footer>
                <VerifyCredential row={row} />
              </Card.Footer>
            </Card>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={
            ctf.length ? "No certificates match those filters." : "No CTF certificates added yet."
          }
          description={ctf.length ? "Try a different search or clear the filters." : undefined}
        />
      )}
      <dialog
        ref={dialog}
        aria-labelledby="certificate-caption"
        className="m-auto max-h-[90svh] w-[min(90vw,48rem)] max-w-full overflow-y-auto rounded-lg border border-line-strong bg-surface p-4 text-ink shadow-lg backdrop:bg-overlay sm:p-6"
        onCancel={(event) => {
          event.preventDefault();
          choose("");
        }}
        onKeyDown={(event) => {
          if (event.key === "Tab") {
            const buttons =
              event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
            const first = buttons[0];
            const last = buttons[buttons.length - 1];
            if (event.shiftKey ? event.target === first : event.target === last) {
              event.preventDefault();
              (event.shiftKey ? last : first)?.focus();
            }
          }
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current = point ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const origin = touch.current,
            point = event.changedTouches[0];
          touch.current = null;
          if (origin && point) {
            const distance = point.clientX - origin.x;
            if (Math.abs(distance) >= 45 && Math.abs(distance) > Math.abs(point.clientY - origin.y))
              move(distance < 0 ? 1 : -1);
          }
        }}
      >
        <div className="flex justify-end">
          <Button ref={closeButton} variant="secondary" size="sm" onClick={() => choose("")}>
            Close certificate
          </Button>
        </div>
        {current?.image && (
          <figure className="mt-4">
            <Image
              src={current.image}
              alt={current.alt ?? current.name}
              width={960}
              height={640}
              unoptimized
              className="max-h-[57svh] w-full object-contain"
            />
            <figcaption id="certificate-caption" aria-live="polite" className="mt-2 text-center">
              {current.name} · {current.issuer}
            </figcaption>
          </figure>
        )}
        {view.length > 1 && (
          <div className="mt-3 flex justify-between gap-2">
            <Button size="sm" variant="secondary" onClick={() => move(-1)}>
              Previous
            </Button>
            <Button size="sm" variant="secondary" onClick={() => move(1)}>
              Next
            </Button>
          </div>
        )}
      </dialog>
    </div>
  );
}

function VerifyCredential({ row }: { row: Credential }) {
  const label = `Verify ${row.name}`;
  if (row.verify)
    return (
      <ButtonLink href={row.verify} variant="secondary" size="sm">
        {label}
      </ButtonLink>
    );
  return (
    <>
      <Dialog title="Verification link pending" triggerLabel={label}>
        <p>I’ll add the individual verification link once it’s ready.</p>
        {isCpts(row) && (
          <ButtonLink href={channels.verifier} variant="secondary" size="sm" className="mt-3">
            Open HTB verifier
          </ButtonLink>
        )}
      </Dialog>
      <noscript>
        <p className="text-sm text-ink-muted">Verification link pending.</p>
      </noscript>
    </>
  );
}
