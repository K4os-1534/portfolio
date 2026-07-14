"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Flag, Trophy, Clock } from "lucide-react";
import { format } from "date-fns";

interface Hint {
  tier: number;
  content?: string; // only populated after reveal
}

interface Solve {
  id: string;
  username: string;
  solveTimeMs: number;
  solvedAt: Date;
}

interface MachineInteractiveProps {
  machineId: string;
  machineName: string;
  hintsCount: number;
  solves: Solve[];
}

function formatMs(ms: number): string {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function MachineInteractive({
  machineId,
  machineName,
  hintsCount,
  solves,
}: MachineInteractiveProps) {
  const [revealedHints, setRevealedHints] = useState<Record<number, string>>({});
  const [flag, setFlag] = useState("");
  const [flagResult, setFlagResult] = useState<"correct" | "wrong" | null>(null);
  const [isPending, startTransition] = useTransition();

  const revealHint = async (tier: number) => {
    if (revealedHints[tier]) return;
    try {
      const res = await fetch(`/api/hints?machineId=${machineId}&tier=${tier}`);
      if (res.ok) {
        const data = await res.json();
        setRevealedHints((prev) => ({ ...prev, [tier]: data.content }));
      }
    } catch {
      console.error("Failed to fetch hint");
    }
  };

  const submitFlag = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/flags", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ machineId, flag: flag.trim() }),
        });
        const data = await res.json();
        setFlagResult(data.correct ? "correct" : "wrong");
      } catch {
        setFlagResult("wrong");
      }
    });
  };

  const tiers = Array.from({ length: hintsCount }, (_, i) => i + 1);

  return (
    <div className="space-y-8">
      {/* Hints */}
      {tiers.length > 0 && (
        <div>
          <h2 className="text-[#EEEEEE] font-semibold mb-4 flex items-center gap-2">
            <EyeOff size={16} className="text-[#CB2957]" />
            Hints ({tiers.length} available)
          </h2>
          <div className="space-y-3">
            {tiers.map((tier) => (
              <div key={tier} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-[#DDDDDD]/50">
                    Hint #{tier}
                  </span>
                  {!revealedHints[tier] && (
                    <button
                      onClick={() => revealHint(tier)}
                      disabled={tier > 1 && !revealedHints[tier - 1]}
                      className="flex items-center gap-1.5 font-mono text-xs text-[#CB2957] hover:underline disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Eye size={11} />
                      Reveal
                    </button>
                  )}
                </div>
                {revealedHints[tier] ? (
                  <p className="text-sm text-[#DDDDDD]/80">
                    {revealedHints[tier]}
                  </p>
                ) : (
                  <div className="h-4 bg-[#1a1a1a] rounded blur-sm select-none">
                    ████████████████████████
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flag submission */}
      <div>
        <h2 className="text-[#EEEEEE] font-semibold mb-4 flex items-center gap-2">
          <Flag size={16} className="text-[#CB2957]" />
          Submit Root Flag
        </h2>
        <div className="card p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={flag}
              onChange={(e) => {
                setFlag(e.target.value);
                setFlagResult(null);
              }}
              placeholder="HTB{...} or FLAG{...}"
              className="flex-1 bg-black border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#DDDDDD] placeholder-[#DDDDDD]/30 focus:border-[#CB2957]/50 focus:outline-none transition-colors"
            />
            <button
              onClick={submitFlag}
              disabled={isPending || !flag}
              className="px-4 py-2 bg-[#CB2957] text-white font-mono text-sm rounded hover:bg-[#e0305f] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? "Checking..." : "Submit"}
            </button>
          </div>
          {flagResult && (
            <p
              className={`mt-3 font-mono text-sm ${
                flagResult === "correct"
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {flagResult === "correct"
                ? "✓ Correct! You're on the leaderboard."
                : "✗ Incorrect flag. Keep digging."}
            </p>
          )}
        </div>
      </div>

      {/* Leaderboard */}
      <div>
        <h2 className="text-[#EEEEEE] font-semibold mb-4 flex items-center gap-2">
          <Trophy size={16} className="text-[#CB2957]" />
          Solvers ({solves.length})
        </h2>
        {solves.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="font-mono text-sm text-[#DDDDDD]/40">
              No solves yet. Be the first!
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1a1a1a]">
                  <th className="font-mono text-xs text-[#DDDDDD]/40 px-4 py-3 text-left">#</th>
                  <th className="font-mono text-xs text-[#DDDDDD]/40 px-4 py-3 text-left">
                    Username
                  </th>
                  <th className="font-mono text-xs text-[#DDDDDD]/40 px-4 py-3 text-left">
                    <span className="flex items-center gap-1"><Clock size={10} />Time</span>
                  </th>
                  <th className="font-mono text-xs text-[#DDDDDD]/40 px-4 py-3 text-left">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {solves.map((solve, i) => (
                  <tr
                    key={solve.id}
                    className="border-b border-[#1a1a1a]/50 hover:bg-[#1a1a1a]/30 transition-colors"
                  >
                    <td className="font-mono text-xs text-[#DDDDDD]/40 px-4 py-3">
                      {i + 1 <= 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}
                    </td>
                    <td className="font-mono text-sm text-[#EEEEEE] px-4 py-3">
                      {solve.username}
                    </td>
                    <td className="font-mono text-sm text-[#CB2957] px-4 py-3">
                      {formatMs(solve.solveTimeMs)}
                    </td>
                    <td className="font-mono text-xs text-[#DDDDDD]/40 px-4 py-3">
                      {format(new Date(solve.solvedAt), "MMM d, yyyy")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
