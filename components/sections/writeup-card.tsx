import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { SampleBadge } from "@/components/ui/sample-badge";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { WriteupMotif } from "@/components/illustrations/catalog-art";
import type { WriteupCard as Writeup } from "@/lib/content/sample-writeups";

export function WriteupCard({
  title,
  description,
  cover,
  motif,
  tag,
  url,
  sample,
  preview = false,
}: Pick<Writeup, "title" | "description" | "motif" | "tag"> & {
  cover?: string | null;
  url?: string;
  sample: boolean;
  preview?: boolean;
}) {
  return (
    <Card interactive={Boolean(url) && !preview} className="h-full wrap-anywhere">
      {cover ? (
        <Image
          src={cover}
          alt=""
          width={400}
          height={180}
          unoptimized
          className="aspect-16/7 w-full object-cover"
        />
      ) : (
        <WriteupMotif tag={tag} motif={motif} />
      )}
      <Card.Header className="pt-2 sm:pt-2">
        <CardTitle as={preview ? "h3" : "h2"}>{title}</CardTitle>
        {(tag || sample) && (
          <div className="flex flex-wrap gap-2">
            {tag && <Chip>{tag}</Chip>}
            <SampleBadge shown={sample} />
          </div>
        )}
      </Card.Header>
      <Card.Body>
        <p className="line-clamp-2">{description}</p>
      </Card.Body>
      <Card.Footer>
        {url && (
          <ButtonLink
            data-card-link
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            aria-label={`Read on blog: ${title} (opens in a new tab)`}
            iconAfter={<Icon name="external" className="size-4" />}
          >
            Read on blog
          </ButtonLink>
        )}
      </Card.Footer>
    </Card>
  );
}
