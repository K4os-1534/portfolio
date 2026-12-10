export function Flowchart({ value }: { value: string }) {
  const [header, ...lines] = value.trim().split(/\n+/);
  if (!/^(?:flowchart|graph) (?:TD|TB|LR)$/.test(header ?? "") || lines.length > 24) return null;
  const labels = new Map<string, string>();
  const edges: [string, string][] = [];
  for (const line of lines) {
    const match =
      /^\s*([\w-]+)(?:\["?([^"\[\]]+)"?\])?\s*-->\s*([\w-]+)(?:\["?([^"\[\]]+)"?\])?\s*;?\s*$/.exec(
        line,
      );
    if (!match) return null;
    const [, from, left, to, right] = match;
    if (!from || !to) return null;
    if (left || !labels.has(from)) labels.set(from, left ?? from);
    if (right || !labels.has(to)) labels.set(to, right ?? to);
    edges.push([from, to]);
  }
  if (!edges.length) return null;
  return (
    <figure className="my-4 rounded-md border border-line bg-surface p-4">
      <figcaption className="font-medium">Flowchart</figcaption>
      <ul className="my-2 space-y-2">
        {edges.map(([from, to], index) => (
          <li key={index} className="flex flex-wrap items-center gap-2">
            <span className="rounded-sm border border-line-strong px-2 py-1">
              {labels.get(from)}
            </span>
            <span aria-hidden="true">→</span>
            <span className="sr-only">leads to</span>
            <span className="rounded-sm border border-line-strong px-2 py-1">{labels.get(to)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
