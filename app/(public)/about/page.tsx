import type { Metadata } from "next";
import Link from "next/link";
import { GitFork, Mail, ExternalLink, ArrowRight } from "lucide-react";
import { HTBIcon } from "@/components/icons/HTBIcon";
import { THMIcon } from "@/components/icons/THMIcon";

export const metadata: Metadata = {
  title: "About",
  description:
    "Origin story, goals, security philosophy, and contact information for K4os.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Who is this
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">About me</h1>
        </div>

        {/* Origin story */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-[#EEEEEE] mb-4">
            How I got here
          </h2>
          <div className="space-y-4 text-[#DDDDDD]/80 leading-relaxed">
            <p>
              Security didn&apos;t start as a career plan. It started as
              curiosity — the kind that gets triggered when something breaks
              unexpectedly and you need to understand <em>why</em>. The first
              time I ran a scan on my own network and saw what was actually
              exposed, something clicked.
            </p>
            <p>
              University gave me a structured foundation in computer science, but
              the real learning happened in labs: HackTheBox, TryHackMe,
              midnight CTF sessions, and methodically breaking down machines
              that refused to give up their flags. Every box is a problem-solving
              exercise disguised as a game.
            </p>
            <p>
              The pivot to red teaming specifically came from realizing that
              offensive security isn&apos;t just about finding vulnerabilities —
              it&apos;s about thinking like an adversary, understanding systems
              deeply enough to subvert them, and communicating those findings
              clearly enough that they actually get fixed.
            </p>
            <p>
              This site is the public record of that journey. Not a finished
              product — a work in progress with version history.
            </p>
          </div>
        </section>

        {/* Goals */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-[#EEEEEE] mb-4">
            What I&apos;m building toward
          </h2>
          <div className="space-y-4 text-[#DDDDDD]/80 leading-relaxed">
            <p>
              The short term: finish CPTS, then OSCP. Build a solid foundation
              in Active Directory attacks, web application exploitation, and
              post-exploitation tradecraft before moving to more advanced
              certifications.
            </p>
            <p>
              The medium term: a position on a red team or in an adversary
              simulation role — somewhere doing assumed-breach exercises, purple
              team operations, or full-scope engagements. Not a SOC analyst who
              occasionally does pentesting — an operator.
            </p>
            <p>
              The long term: contribute back. Custom tooling, open-source
              offensive security projects, and eventually running machines like
              the ones in the Labs section of this site for others to cut their
              teeth on.
            </p>
          </div>
        </section>

        {/* Philosophy */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-[#EEEEEE] mb-4">
            Approach &amp; Philosophy
          </h2>
          <div className="space-y-4 text-[#DDDDDD]/80 leading-relaxed">
            <p>
              Methodology over tool-chaining. Any script kiddie can run
              nuclei against a scope — the skill is understanding what the
              output means, when to go deeper, and when to pivot. I write notes
              obsessively during engagements and practice machines specifically
              to build that reasoning process.
            </p>
            <p>
              Ethics are non-negotiable. All testing is scoped, authorized, and
              intentional. The offensive mindset is a tool for improving
              defenses — not a justification for harm.
            </p>
            <p>
              Documentation is part of the skill. A finding that can&apos;t be
              communicated clearly doesn&apos;t exist. That&apos;s why this
              blog exists and why writeups are detailed rather than abbreviated.
            </p>
          </div>
        </section>

        {/* Timeline CTA */}
        <div className="mb-12 p-5 card border-[#CB2957]/20">
          <p className="text-sm text-[#DDDDDD]/70 mb-3">
            Want to see the full record of what I&apos;ve done and when?
          </p>
          <Link
            href="/timeline"
            className="inline-flex items-center gap-1.5 font-mono text-sm text-[#CB2957] hover:underline group"
          >
            See my full progress timeline
            <ArrowRight
              size={14}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        {/* Contact */}
        <section id="contact" className="mb-12">
          <h2 className="text-xl font-bold text-[#EEEEEE] mb-4">Contact</h2>
          <div className="space-y-3">
            <a
              href="mailto:k4os1534@gmail.com"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <Mail size={16} className="text-[#CB2957]" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                k4os1534@gmail.com
              </span>
            </a>
            <a
              href="https://profile.hackthebox.com/profile/019d3fda-c78a-727c-a3ad-7aaf95fcf908"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <HTBIcon className="w-4 h-4 text-[#CB2957] fill-current" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                HackTheBox Profile
              </span>
              <ExternalLink size={12} className="text-[#DDDDDD]/30 ml-auto" />
            </a>
            <a
              href="https://tryhackme.com/p/K4os"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <THMIcon className="w-4 h-4 text-[#CB2957] fill-current" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                TryHackMe Profile
              </span>
              <ExternalLink size={12} className="text-[#DDDDDD]/30 ml-auto" />
            </a>
            <a
              href="https://github.com/K4os-1534"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <GitFork size={16} className="text-[#CB2957]" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                GitHub
              </span>
              <ExternalLink size={12} className="text-[#DDDDDD]/30 ml-auto" />
            </a>
            <a
              href="https://www.linkedin.com/in/ismail-shahzad-bb0520329/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-[#CB2957] fill-current">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                LinkedIn
              </span>
              <ExternalLink size={12} className="text-[#DDDDDD]/30 ml-auto" />
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}
