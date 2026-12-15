import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { SampleBadge } from "@/components/ui/sample-badge";
export function RecordPage({
  label,
  title,
  sample = false,
  back,
  children,
}: {
  label: string;
  title: string;
  sample?: boolean;
  back?: string;
  children: ReactNode;
}) {
  return (
    <article className="flex max-w-[68ch] flex-col items-start gap-5 wrap-anywhere">
      <div className="flex items-center gap-3">
        <p className="mono-label text-clay-ink">{label}</p>
        <SampleBadge shown={sample} />
      </div>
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
