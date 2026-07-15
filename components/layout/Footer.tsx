import { GitFork, Rss } from "lucide-react";
import { HTBIcon } from "@/components/icons/HTBIcon";
import { THMIcon } from "@/components/icons/THMIcon";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#1a1a1a] mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
          {/* Left: copyright */}
          <p className="font-mono text-xs text-[#DDDDDD]/30">
            Copyright &copy; {year} {process.env.NEXT_PUBLIC_OWNER_HANDLE ?? "K4os"}, All Rights Reserved.
          </p>

          {/* Right: social links */}
          <div className="flex items-center gap-3">
            <a
              href="https://profile.hackthebox.com/profile/019d3fda-c78a-727c-a3ad-7aaf95fcf908"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="HackTheBox Profile"
            >
              <HTBIcon className="w-4 h-4 fill-current" />
            </a>
            <a
              href="https://tryhackme.com/p/K4os"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="TryHackMe Profile"
            >
              <THMIcon className="w-4 h-4 fill-current" />
            </a>
            <a
              href="https://www.linkedin.com/in/ismail-shahzad-bb0520329/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="LinkedIn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href="https://github.com/K4os-1534"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded border border-[#1a1a1a] text-[#DDDDDD]/60 hover:text-[#EEEEEE] hover:border-[#CB2957]/30 transition-all"
              aria-label="GitHub"
            >
              <GitFork size={16} />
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
      </div>
    </footer>
  );
}
