import Link from "next/link";
import { TrendingUp, GitBranch, Trophy, BookOpen, Terminal, Zap } from "lucide-react";
import type { Stats } from "@/lib/stats";

interface LiveStatsWidgetProps {
  stats: Stats;
}

const STAT_ITEMS = (stats: Stats) => [
  {
    icon: Terminal,
    value: stats.htbRank,
    label: "HTB Rank",
    mono: true,
    href: "https://profile.hackthebox.com/profile/019d3fda-c78a-727c-a3ad-7aaf95fcf908",
    external: true,
  },
  {
    icon: TrendingUp,
    value: stats.htbAcademyRank,
    label: "HTB Academy Rank",
    mono: false,
    href: "https://profile.hackthebox.com/profile/019d3fda-c78a-727c-a3ad-7aaf95fcf908",
    external: true,
  },
  {
    icon: GitBranch,
    value: stats.thmRank,
    label: "THM Rank",
    mono: false,
    href: "https://tryhackme.com/p/K4os",
    external: true,
  },
  {
    icon: BookOpen,
    value: stats.totalBlogPosts,
    label: "Blog Posts",
    mono: false,
    href: "/blog",
    external: false,
  },
  {
    icon: Trophy,
    value: stats.totalWriteups,
    label: "CTF Writeups",
    mono: false,
    href: "/writeups",
    external: false,
  },
  {
    icon: Zap,
    value: stats.ctfAwards || 0,
    label: "CTF Awards",
    mono: false,
    href: "/hall-of-fame?tab=ctf",
    external: false,
  },
];

export default function LiveStatsWidget({ stats }: LiveStatsWidgetProps) {
  const items = STAT_ITEMS(stats);

  return (
    <section className="border-y border-[#1a1a1a] bg-[#0d0d0d]/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {items.map((item, index) => {
            const Icon = item.icon;
            const inner = (
              <>
                <div className="flex items-center gap-1.5 mb-2">
                  <Icon
                    size={14}
                    className="text-[#CB2957] group-hover:scale-110 transition-transform"
                  />
                </div>
                <span
                  className={`text-xl font-bold text-[#EEEEEE] ${item.mono ? "font-mono text-sm" : ""
                    }`}
                >
                  {item.value}
                </span>
                <span className="font-mono text-xs text-[#DDDDDD]/50 mt-0.5">
                  {item.label}
                </span>
              </>
            );

            const sharedClass =
              "flex flex-col items-center text-center p-3 rounded-lg hover:bg-[#1a1a1a] transition-colors group animate-slide-up opacity-0";

            return item.external ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ animationDelay: `${index * 100}ms` }}
                className={sharedClass}
              >
                {inner}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                style={{ animationDelay: `${index * 100}ms` }}
                className={sharedClass}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
