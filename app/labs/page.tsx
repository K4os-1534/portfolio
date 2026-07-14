import type { Metadata } from "next";
import MachineCard from "@/components/labs/MachineCard";
import type { Machine, Solve } from "@prisma/client";

export const metadata: Metadata = {
  title: "Labs",
  description:
    "Self-hosted vulnerable machines for the community to practice on. Built by a red teamer, for red teamers.",
};

type MachineWithSolves = Machine & { solves: Solve[] };

async function getMachines(): Promise<MachineWithSolves[]> {
  try {
    const { db } = await import("@/lib/db");
    return await db.machine.findMany({
      include: { solves: true },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export default async function LabsPage() {
  const machines = await getMachines();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Community Labs
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">Labs</h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 leading-relaxed max-w-xl">
            Self-hosted vulnerable machines designed for practicing penetration
            testing techniques. Built with real-world scenarios in mind. Submit
            the root flag to get on the leaderboard.
          </p>
        </div>

        {/* Machine grid */}
        {machines.length === 0 ? (
          <div className="text-center py-32 border border-dashed border-[#1a1a1a] rounded-lg">
            <div className="text-4xl mb-4">🔒</div>
            <p className="font-mono text-sm text-[#DDDDDD]/40 mb-2">
              No machines released yet.
            </p>
            <p className="text-xs text-[#DDDDDD]/25">
              Check back soon — the first machine is in progress.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {machines.map((machine) => (
              <MachineCard key={machine.id} machine={machine} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
