import Link from "next/link";
import { GitFork, Rss, ExternalLink } from "lucide-react";

const NAV_LINKS = [
  { href: "/about", label: "~/about" },
  { href: "/timeline", label: "~/timeline" },
  { href: "/hall-of-fame", label: "~/hall-of-fame" },
  { href: "/blog", label: "~/blog" },
  { href: "/uses", label: "~/uses" },
];

export default function Footer({ tagline }: { tagline?: string | null }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#1a1a1a] mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Tagline */}
          <div>
            <p className="font-mono text-sm text-[#CB2957] mb-2">
              {tagline || "// Breaking things systematically."}
            </p>
            <p className="text-sm text-[#DDDDDD]/50 leading-relaxed">
              Documenting the journey from student to red team operator — one
              shell at a time.
            </p>
          </div>

          {/* Nav links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 md:justify-center">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-mono text-sm text-[#DDDDDD]/60 hover:text-[#CB2957] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Social */}
          <div className="flex items-start gap-3 md:justify-end">
            <a
              href={process.env.NEXT_PUBLIC_GITHUB_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="GitHub"
            >
              <GitFork size={16} />
            </a>
            <a
              href={process.env.NEXT_PUBLIC_HTB_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="HackTheBox Profile"
            >
              <ExternalLink size={16} />
            </a>
            <a
              href={process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="LinkedIn"
            >
              <ExternalLink size={16} />
            </a>
            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="RSS Feed"
            >
              <Rss size={16} />
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono text-xs text-[#DDDDDD]/30">
            &copy; {year}{" "}
            {process.env.NEXT_PUBLIC_OWNER_HANDLE ?? "0xismxil"}. All rights
            reserved.
          </p>
          <p className="font-mono text-xs text-[#DDDDDD]/30">
            Built with Next.js · Hosted on Vercel
          </p>
        </div>
      </div>
    </footer>
  );
}
