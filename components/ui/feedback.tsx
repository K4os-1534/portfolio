import type { ReactNode } from "react";
import { Avatar } from "@/components/brand/avatar";

function Orbit({ small = false }: { small?: boolean }) {
  return (
    <svg
      viewBox="0 0 56 56"
      width={small ? 22 : 56}
      height={small ? 22 : 56}
      aria-hidden="true"
      className="shrink-0 text-ember-ink"
      fill="none"
      stroke="currentColor"
      strokeWidth={small ? 3 : 1.6}
    >
      <circle cx="28" cy="28" r="19" opacity=".44" />
      <g
        className="origin-center animate-spin [animation-duration:3s] [animation-play-state:var(--motion-allowed)]"
        strokeLinecap="round"
      >
        <path d="M36 6a23.5 23.5 0 0 1 14 14M50 36a23.5 23.5 0 0 1-14 14M20 50A23.5 23.5 0 0 1 6 36M6 20A23.5 23.5 0 0 1 20 6" />
        {!small && (
          <path
            d="M28 1l3 5-3 5-3-5ZM28 45l3 5-3 5-3-5ZM1 28l5-3 5 3-5 3Zm44 0 5-3 5 3-5 3Z"
            fill="var(--surface)"
          />
        )}
      </g>
      <path
        stroke="none"
        fill="currentColor"
        d="M28 14Q30 26 40 28 30 30 28 42 26 30 16 28 26 26 28 14Z"
      />
    </svg>
  );
}

export function Loader({ label }: { label: string }) {
  return (
    <p role="status" className="inline-flex items-center gap-3 text-sm text-ink-muted">
      <Orbit small />
      {label}
    </p>
  );
}

export function PageLoading({ label }: { label: string }) {
  return (
    <div role="status" className="inline-grid place-items-center">
      <Orbit />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({
  art,
  title,
  description,
  children,
}: {
  art?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-empty-state
      className={
        art
          ? "flex flex-col overflow-hidden rounded-lg bg-surface sm:flex-row sm:items-center"
          : "flex w-full items-center gap-3 rounded-md bg-surface px-4 py-3"
      }
    >
      {art ? (
        <div className="w-full shrink-0 sm:w-2/5 sm:max-w-80">{art}</div>
      ) : (
        <Avatar pose="shrug" className="size-12 shrink-0" />
      )}
      <div className={`flex min-w-0 flex-col items-start gap-2 ${art ? "p-5" : ""}`}>
        <p className="font-serif text-lg text-ink">{title}</p>
        {description && <p className="text-sm text-ink-muted">{description}</p>}
        {children}
      </div>
    </div>
  );
}
