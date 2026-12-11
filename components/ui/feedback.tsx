import { Icon } from "./icon";

export function Loader({ label }: { label: string }) {
  return (
    <p role="status" className="inline-flex items-center gap-3 text-sm text-ink-muted">
      <span className="size-5 paper-spinner" aria-hidden="true" />
      {label}
    </p>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-line bg-surface px-5 py-4">
      <Icon name="search" className="mb-1 text-ember-ink" />
      <p className="font-serif text-lg text-ink">{title}</p>
      <p className="text-sm text-ink-muted">{description}</p>
    </div>
  );
}
