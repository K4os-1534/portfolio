import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
export function RecordPage({
  label,
  title,
  back,
  children,
}: {
  label: string;
  title: string;
  back?: string;
  children: ReactNode;
}) {
  return (
    <article className="flex max-w-[68ch] flex-col items-start gap-5 wrap-anywhere">
      <p className="mono-label text-clay-ink">{label}</p>
      <h1 className="font-serif text-3xl">{title}</h1>
      {children}
      {back && (
        <ButtonLink href={back} variant="secondary">
          Back to Work
        </ButtonLink>
      )}
    </article>
  );
}
