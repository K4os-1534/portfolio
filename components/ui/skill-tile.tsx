import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";
import { Tooltip } from "./tooltip";

const LEVEL_LABELS = ["Learning", "Practicing", "Independent", "Advanced"] as const;

export function SkillTile({
  icon,
  name,
  art,
  level,
  evidence,
}: {
  icon: IconName;
  art?: ReactNode;
  name: string;
  level: 1 | 2 | 3 | 4;
  evidence: string;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border border-line bg-surface px-5 py-4">
      {art ?? <Icon name={icon} className="text-sage-ink" />}
      <p className="font-serif text-lg text-ink">{name}</p>
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <span aria-hidden="true" className="flex gap-1">
          {LEVEL_LABELS.map((label, index) => (
            <span
              key={label}
              className={
                index < level
                  ? "size-2 rounded-full bg-sage-ink"
                  : "size-2 rounded-full border border-line-strong"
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
