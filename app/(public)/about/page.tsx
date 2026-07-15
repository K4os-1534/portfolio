import type { Metadata } from "next";
import Link from "next/link";
import { GitFork, Mail, ExternalLink, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Origin story, goals, security philosophy, and contact information for K4os — red team operator in training.",
};

const PGP_KEY = `-----BEGIN PGP PUBLIC KEY BLOCK-----

[Add your PGP public key here]

-----END PGP PUBLIC KEY BLOCK-----`;

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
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
              href="mailto:your@email.com"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <Mail size={16} className="text-[#CB2957]" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                your@email.com
              </span>
              <span className="font-mono text-xs text-[#DDDDDD]/30 ml-auto">
                PGP preferred
              </span>
            </a>
            <a
              href={process.env.NEXT_PUBLIC_GITHUB_URL ?? "#"}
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
              href={process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <ExternalLink size={16} className="text-[#CB2957]" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                LinkedIn
              </span>
              <ExternalLink size={12} className="text-[#DDDDDD]/30 ml-auto" />
            </a>
            <a
              href={process.env.NEXT_PUBLIC_HTB_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded border border-[#1a1a1a] hover:border-[#CB2957]/30 transition-all group"
            >
              <ExternalLink size={16} className="text-[#CB2957]" />
              <span className="font-mono text-sm text-[#DDDDDD]/80 group-hover:text-[#EEEEEE]">
                HackTheBox Profile
              </span>
              <ExternalLink size={12} className="text-[#DDDDDD]/30 ml-auto" />
            </a>
          </div>
        </section>

        {/* PGP key */}
        <section>
          <h2 className="text-xl font-bold text-[#EEEEEE] mb-4">
            PGP Public Key
          </h2>
          <pre className="card p-4 font-mono text-xs text-[#DDDDDD]/60 overflow-x-auto whitespace-pre leading-relaxed">
            {PGP_KEY}
          </pre>
          <a
            href="/pgp.asc"
            download
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-sm text-[#CB2957] hover:underline"
          >
            Download PGP key
          </a>
        </section>
      </div>
    </div>
  );
}
