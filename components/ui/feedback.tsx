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
    <div className="flex w-full max-w-80 flex-col gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-md">
      <div role="status" className="flex items-center gap-3 font-medium text-ink">
        <Avatar pose="blink" className="size-9" />
        {label}
      </div>
      <div className="flex flex-col gap-2" aria-hidden="true">
        <div className="h-2 w-4/5 rounded-full bg-line" />
        <div className="h-2 w-3/5 rounded-full bg-line" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-empty-state
      className="flex w-full flex-wrap items-center gap-4 rounded-md border border-line bg-surface px-5 py-4"
    >
      <Avatar pose="shrug" className="size-16 shrink-0" />
      <div className="flex min-w-0 flex-col items-start gap-2">
        <p className="font-serif text-lg text-ink">{title}</p>
        <p className="text-sm text-ink-muted">{description}</p>
        {children}
      </div>
    </div>
  );
}
