import type { ReactNode } from "react";
import { Avatar } from "@/components/brand/avatar";

export function Loader({ label }: { label: string }) {
  return (
    <p role="status" className="inline-flex items-center gap-3 text-sm text-ink-muted">
      <span className="size-5 paper-spinner" aria-hidden="true" />
      {label}
    </p>
  );
}

export function PageLoading({ label }: { label: string }) {
  return (
    <div role="status" className="inline-grid place-items-center">
      <svg
        viewBox="0 0 48 48"
        width="48"
        height="48"
        aria-hidden="true"
        className="animate-spin text-ember-ink [animation-play-state:var(--motion-allowed)]"
      >
        <circle
          cx="24"
          cy="24"
          r="19"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          opacity=".18"
        />
        <path
          fill="currentColor"
          d="M24 4a20 20 0 1 0 20 20c-1 10-9 17-19 17a16 16 0 1 1-1-32 2.5 2.5 0 0 0 0-5Z"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-empty-state
      className="flex w-full items-center gap-3 rounded-md bg-surface px-4 py-3"
    >
      <Avatar pose="shrug" className="size-12 shrink-0" />
      <div className="flex min-w-0 flex-col items-start gap-2">
        <p className="font-serif text-lg text-ink">{title}</p>
        {description && <p className="text-sm text-ink-muted">{description}</p>}
        {children}
      </div>
    </div>
  );
}
