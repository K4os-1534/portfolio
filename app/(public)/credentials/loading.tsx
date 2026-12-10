export default function Loading() {
  return (
    <div
      role="status"
      className="flex max-w-120 flex-col gap-4 rounded-md border border-line bg-surface p-6"
    >
      <p className="font-serif text-xl">Opening the dossier…</p>
      <div aria-hidden="true" className="h-3 w-2/3 rounded-full bg-sage-subtle" />
      <div aria-hidden="true" className="h-3 w-1/2 rounded-full bg-sage-subtle" />
    </div>
  );
}
