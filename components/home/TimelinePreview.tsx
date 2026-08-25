"use client";

import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
type TimelineEntry = any;
import { format } from "date-fns";

const CATEGORY_STYLES: Record<string, string> = {
  cert: "bg-[#CB2957]",
  blog: "bg-blue-500",
  ctf: "bg-orange-500",
  internship: "bg-amber-400",
  machine: "bg-purple-500",
  milestone: "bg-[#EEEEEE]",
};

interface TimelinePreviewProps {
  entries: TimelineEntry[];
}

function getEntryUrl(entry: any): string {
  const hash = entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  if (entry.category === 'cert') {
    const tab = entry.certTab ?? 'professional';
    return `/hall-of-fame?tab=${tab}#${hash}`;
  } else if (entry.category === 'ctf') {
    return `/hall-of-fame?tab=ctf#${hash}`;
  } else if (entry.category === 'blog') {
    if (entry.linkLabel === 'Read Writeup') return `/writeups#${hash}`;
    return `/blog#${hash}`;
  }
  return '/timeline';
}

export default function TimelinePreview({ entries }: TimelinePreviewProps) {
  const router = useRouter();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Recent Activity
          </span>
          <h2 className="text-2xl font-bold text-[#EEEEEE] mt-2">
            Progress Timeline
          </h2>
        </div>
        <Link
          href="/timeline"
          className="flex items-center gap-1.5 font-mono text-sm text-[#CB2957] hover:text-[#e0305f] transition-colors group"
        >
          View full timeline
          <ArrowRight
            size={14}
            className="group-hover:translate-x-1 transition-transform"
          />
        </Link>
      </div>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-0 bottom-0 w-px bg-[#CB2957]/40" />

        <div className="space-y-6 pl-12">
          {entries.length === 0 ? (
            <p className="font-mono text-sm text-[#DDDDDD]/40">
              No entries yet. Add some from the admin panel.
            </p>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="relative group cursor-pointer"
                onClick={() => router.push(getEntryUrl(entry))}
              >
                {/* Dot */}
                <div
                  className={`absolute -left-[2.35rem] top-1.5 w-3 h-3 rounded-full border-2 border-black ${
                    CATEGORY_STYLES[entry.category] ?? "bg-gray-500"
                  } group-hover:scale-125 transition-transform`}
                />

                <div className="card p-4 hover:translate-x-1 transition-transform">
                  <div className="flex items-center gap-3 mb-1">
                    <span
                      className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                        CATEGORY_STYLES[entry.category] ?? "bg-gray-500"
                      } text-black font-semibold`}
                    >
                      {entry.category}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/40">
                      <Calendar size={10} />
                      {format(new Date(entry.date), "MMM yyyy")}
                    </span>
                  </div>
                  <h3 className="text-[#EEEEEE] font-semibold text-sm">
                    {entry.title}
                  </h3>
                  <p className="text-[#DDDDDD]/60 text-xs mt-1 line-clamp-2">
                    {entry.description}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
