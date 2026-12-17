import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { NavigationFeedback } from "@/components/layout/navigation-feedback";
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
      {back && (
        <ButtonLink
          href={back}
          aria-label="Back to Work"
          variant="ghost"
          size="sm"
          className="-ml-3"
          icon={<Icon name="arrowLeft" className="size-5" />}
        >
          Work
          <NavigationFeedback label="work" />
        </ButtonLink>
      )}
      <div className="flex items-center gap-3">
        <p className="mono-label text-clay-ink">{label}</p>
        <SampleBadge shown={sample} />
      </div>
      <h1 className="font-serif text-3xl">{title}</h1>
      {children}
    </article>
  );
}
