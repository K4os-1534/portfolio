import Link from "next/link";
import { Lock, Cpu, Monitor } from "lucide-react";
import type { Machine } from "@prisma/client";
import TagBadge from "@/components/shared/TagBadge";

const DIFFICULTY_STYLES: Record<string, string> = {
  easy: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  medium: "text-amber-400 border-amber-400/30 bg-amber-400/10",
  hard: "text-red-400 border-red-400/30 bg-red-400/10",
  insane: "text-purple-400 border-purple-400/30 bg-purple-400/10",
};

const STATUS_STYLES: Record<string, string> = {
  active: "text-emerald-400",
  retired: "text-[#DDDDDD]/40",
  coming_soon: "text-amber-400",
};

function formatMs(ms: number | null): string {
  if (!ms) return "—";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

interface MachineCardProps {
  machine: Machine & { solves: { id: string }[] };
}

export default function MachineCard({ machine }: MachineCardProps) {
  const isComingSoon = machine.status === "coming_soon";

  const card = (
    <div
      className={`card p-5 relative overflow-hidden transition-all ${
        isComingSoon ? "opacity-50" : "hover:border-[#CB2957]/30 hover:-translate-y-0.5"
      }`}
    >
      {/* Coming soon overlay */}
      {isComingSoon && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2">
            <Lock size={20} className="text-[#DDDDDD]/40" />
            <span className="font-mono text-xs text-[#DDDDDD]/40">
              Coming Soon
            </span>
          </div>
        </div>
      )}

      {/* Status badge */}
      <div className="flex items-center justify-between mb-4">
        <span
          className={`font-mono text-xs ${STATUS_STYLES[machine.status] ?? "text-[#DDDDDD]/40"}`}
        >
          ● {machine.status.replace("_", " ")}
        </span>
        <span
          className={`font-mono text-xs px-2 py-0.5 rounded border ${
            DIFFICULTY_STYLES[machine.difficulty] ?? "text-[#DDDDDD]/40 border-[#1a1a1a]"
          }`}
        >
          {machine.difficulty}
        </span>
      </div>

      {/* OS icon + name */}
      <div className="flex items-center gap-2 mb-3">
        {machine.os === "linux" ? (
          <Cpu size={16} className="text-[#DDDDDD]/50" />
        ) : (
          <Monitor size={16} className="text-[#DDDDDD]/50" />
        )}
        <h3 className="text-[#EEEEEE] font-semibold">{machine.name}</h3>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-4">
        {machine.tags.map((tag) => (
          <TagBadge key={tag}>{tag}</TagBadge>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 font-mono text-xs text-[#DDDDDD]/40">
        <span>{machine.solves.length} solves</span>
        <span>avg {formatMs(machine.avgSolveMs)}</span>
      </div>
    </div>
  );

  if (isComingSoon) return card;

  return (
    <Link href={`/labs/${machine.slug}`} className="block">
      {card}
    </Link>
  );
}
