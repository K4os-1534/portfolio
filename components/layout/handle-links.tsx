import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { HANDLE_LABELS, type Handle } from "@/lib/site/contact";

export function HandleLinks({
  handles,
  contact = false,
}: {
  handles: readonly Handle[];
  contact?: boolean;
}) {
  if (!handles.length) return null;
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Profile links">
      {handles.map(({ kind, url }) => (
        <li key={kind}>
          <ButtonLink
            href={url}
            size="sm"
            variant="secondary"
            icon={<Icon name={kind} className="size-4" />}
          >
            {HANDLE_LABELS[kind]}
            {contact && kind === "github" ? " profile" : ""}
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}
