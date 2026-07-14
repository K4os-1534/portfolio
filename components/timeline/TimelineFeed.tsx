"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ExternalLink, Calendar } from "lucide-react";
import type { TimelineEntry } from "@prisma/client";

const CATEGORIES = ["all", "cert", "blog", "ctf", "internship", "machine", "milestone"];

const CATEGORY_STYLES: Record<string, { dot: string; tag: string; label: string }> = {
  cert: {
    dot: "bg-[#CB2957]",
    tag: "text-[#CB2957] border-[#CB2957]/30 bg-[#CB2957]/10",
    label: "Certification",
  },
  blog: {
    dot: "bg-blue-500",
    tag: "text-blue-400 border-blue-400/30 bg-blue-400/10",
    label: "Blog Post",
  },
  ctf: {
    dot: "bg-orange-500",
    tag: "text-orange-400 border-orange-400/30 bg-orange-400/10",
    label: "CTF",
  },
  internship: {
    dot: "bg-amber-400",
    tag: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    label: "Internship",
  },
  machine: {
    dot: "bg-purple-500",
    tag: "text-purple-400 border-purple-400/30 bg-purple-400/10",
    label: "Machine",
  },
  milestone: {
    dot: "bg-[#EEEEEE]",
    tag: "text-[#EEEEEE] border-[#EEEEEE]/30 bg-[#EEEEEE]/10",
    label: "Milestone",
  },
};

interface TimelineFeedProps {
  entries: TimelineEntry[];
}

export default function TimelineFeed({ entries }: TimelineFeedProps) {
  const [active, setActive] = useState("all");

  const filtered =
    active === "all" ? entries : entries.filter((e) => e.category === active);

  return (
    <div>
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 mb-12">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={`font-mono text-xs px-3 py-1.5 rounded border transition-all duration-150 ${
              active === cat
                ? "border-[#CB2957] bg-[#CB2957]/15 text-[#CB2957]"
                : "border-[#1a1a1a] text-[#DDDDDD]/50 hover:border-[#CB2957]/30 hover:text-[#DDDDDD]"
            }`}
          >
            [{cat}]
          </button>
        ))}
        <span className="font-mono text-xs text-[#DDDDDD]/30 self-center ml-auto">
          {filtered.length} entries
        </span>
      </div>

      {/* Timeline */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-mono text-sm text-[#DDDDDD]/40">
            No {active} entries yet.
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-[#CB2957]/60 via-[#1a1a1a] to-transparent" />

          <div className="space-y-6 pl-12">
            {filtered.map((entry, i) => {
              const style = CATEGORY_STYLES[entry.category] ?? CATEGORY_STYLES.milestone;
              return (
                <div
                  key={entry.id}
                  className="relative group animate-fade-in"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  {/* Dot */}
                  <div
                    className={`absolute -left-[2.35rem] top-3 w-3 h-3 rounded-full border-2 border-black ${style.dot} group-hover:scale-125 transition-transform`}
                  />

                  <div className="card p-5 hover:translate-x-1 transition-transform">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`font-mono text-xs px-2 py-0.5 rounded border ${style.tag}`}
                      >
                        {entry.category}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/40">
                        <Calendar size={10} />
                        {format(new Date(entry.date), "MMMM yyyy")}
                      </span>
                      {entry.issuer && (
                        <span className="font-mono text-xs text-[#DDDDDD]/40">
                          · {entry.issuer}
                        </span>
                      )}
                      {entry.company && (
                        <span className="font-mono text-xs text-[#DDDDDD]/40">
                          · {entry.company}
                          {entry.duration ? ` (${entry.duration})` : ""}
                        </span>
                      )}
                    </div>

                    <h3 className="text-[#EEEEEE] font-semibold">{entry.title}</h3>

                    <p className="text-[#DDDDDD]/60 text-sm mt-1.5 leading-relaxed">
                      {entry.description}
                    </p>

                    {entry.placement && (
                      <div className="mt-2">
                        <span className="font-mono text-xs text-amber-400">
                          🏆 {entry.placement}
                        </span>
                      </div>
                    )}

                    {entry.link && (
                      <a
                        href={entry.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-[#CB2957] hover:underline"
                      >
                        <ExternalLink size={11} />
                        View details
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
