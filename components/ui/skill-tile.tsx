import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";
import { SampleBadge } from "./sample-badge";
import { Tooltip } from "./tooltip";

const LEVEL_LABELS = ["Learning", "Practicing", "Independent", "Advanced", "Proficient"] as const;

export function SkillTile({
  icon,
  name,
  art,
  level,
  evidence,
  sample = false,
}: {
  icon: IconName;
  art?: ReactNode;
  name: string;
  level: 1 | 2 | 3 | 4 | 5;
  evidence: string;
  sample?: boolean;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-line bg-surface px-5 py-4">
      {art ?? <Icon name={icon} className="text-sage-ink" />}
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-serif text-lg text-ink">{name}</p>
        <SampleBadge shown={sample} />
      </div>
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <span className="sr-only">{level} out of 5</span>
        <span data-confidence={level} aria-hidden="true" className="flex gap-1.5">
          {LEVEL_LABELS.map((label, index) => (
            <span
              key={label}
              className={
                index < level
                  ? "size-2.5 rounded-full bg-sage-ink"
                  : "size-2.5 rounded-full border border-line-strong"
              }
            />
          ))}
        </span>
        {LEVEL_LABELS[level - 1]}
      </p>
      <Tooltip label="Evidence" description={evidence} />
    </div>
  );
}
