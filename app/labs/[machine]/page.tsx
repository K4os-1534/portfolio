import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download, Cpu, Monitor } from "lucide-react";
import TagBadge from "@/components/shared/TagBadge";
import MachineInteractive from "@/components/labs/MachineInteractive";

interface Props {
  params: Promise<{ machine: string }>;
}

async function getMachine(slug: string) {
  try {
    const { db } = await import("@/lib/db");
    return await db.machine.findUnique({
      where: { slug },
      include: {
        hints: { orderBy: { tier: "asc" } },
        solves: { orderBy: { solveTimeMs: "asc" } },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { machine: slug } = await params;
  const machine = await getMachine(slug);
  if (!machine) return {};
  return {
    title: `${machine.name} — Labs`,
    description: machine.description,
  };
}

const DIFFICULTY_STYLES: Record<string, string> = {
  easy: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  medium: "text-amber-400 border-amber-400/30 bg-amber-400/10",
  hard: "text-red-400 border-red-400/30 bg-red-400/10",
  insane: "text-purple-400 border-purple-400/30 bg-purple-400/10",
};

export default async function MachinePage({ params }: Props) {
  const { machine: slug } = await params;
  const machine = await getMachine(slug);

  if (!machine || machine.status === "coming_soon") notFound();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Machine header */}
        <div className="mb-10 pb-8 border-b border-[#1a1a1a]">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {machine.os === "linux" ? (
              <Cpu size={16} className="text-[#DDDDDD]/50" />
            ) : (
              <Monitor size={16} className="text-[#DDDDDD]/50" />
            )}
            <span className="font-mono text-xs text-[#DDDDDD]/50 capitalize">
              {machine.os}
            </span>
            <span
              className={`font-mono text-xs px-2 py-0.5 rounded border ${
                DIFFICULTY_STYLES[machine.difficulty] ?? ""
              }`}
            >
              {machine.difficulty}
            </span>
            <span className="font-mono text-xs text-emerald-400">● active</span>
          </div>

          <h1 className="text-3xl font-bold text-[#EEEEEE] mb-4">
            {machine.name}
          </h1>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {machine.tags.map((tag: string) => (
              <TagBadge key={tag}>{tag}</TagBadge>
            ))}
          </div>

          <p className="text-[#DDDDDD]/70 leading-relaxed">{machine.description}</p>

          {machine.creatorNotes && (
            <div className="mt-4 p-4 rounded border border-[#1a1a1a] bg-[#0d0d0d]">
              <p className="font-mono text-xs text-[#CB2957] mb-2">
                // Creator Notes
              </p>
              <p className="text-sm text-[#DDDDDD]/60 leading-relaxed">
                {machine.creatorNotes}
              </p>
            </div>
          )}

          {machine.downloadUrl ? (
            <a
              href={machine.downloadUrl}
              className="mt-6 inline-flex items-center gap-2 font-mono text-sm px-4 py-2.5 bg-[#CB2957] text-white rounded hover:bg-[#e0305f] transition-colors"
            >
              <Download size={14} />
              Download VM
            </a>
          ) : (
            <div className="mt-6 inline-flex items-center gap-2 font-mono text-sm px-4 py-2.5 border border-[#1a1a1a] text-[#DDDDDD]/40 rounded cursor-not-allowed">
              <Download size={14} />
              VM download coming soon
            </div>
          )}
        </div>

        {/* Interactive section */}
        <MachineInteractive
          machineId={machine.id}
          machineName={machine.name}
          hintsCount={machine.hints.length}
          solves={machine.solves}
        />
      </div>
    </div>
  );
}
