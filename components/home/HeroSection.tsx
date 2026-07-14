"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, FileText, BookOpen, Shield, Target, Search } from "lucide-react";

const TERMINAL_LINES = [
  { type: "cmd", text: "$ whoami" },
  { type: "output", text: "ismail -- red team operator in training" },
  { type: "blank", text: "" },
  { type: "cmd", text: "$ cat skills.json" },
  { type: "output", text: '{ "focus": "Penetration Testing" ,' },
  { type: "output", text: '  "areas": ["Web Exploitation", "Active Directory",' },
  { type: "output", text: '            "Network Pentesting", "Malware Dev"] ,' },
  { type: "output", text: '  "learning": "CPTS → OSCP" }' },
  { type: "blank", text: "" },
  { type: "cmd", text: "$ ls certifications/" },
  { type: "output", text: "eJPT  HTB_CPTS_inprog  CEH_inprog" },
  { type: "blank", text: "" },
  { type: "cmd", text: "$ echo $STATUS" },
  { type: "output", text: "open_to_internships=true" },
];

const BADGES = [
  { icon: Shield, label: "Penetration Testing" },
  { icon: Target, label: "CTF Player" },
  { icon: Search, label: "Security Research" },
];

export default function HeroSection() {
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = terminalRef.current;
    if (!el) return;

    const lines = el.querySelectorAll(".term-line");
    lines.forEach((line, i) => {
      (line as HTMLElement).style.opacity = "0";
      setTimeout(() => {
        (line as HTMLElement).style.opacity = "1";
        (line as HTMLElement).style.transition = "opacity 0.2s ease";
      }, i * 120);
    });
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center pt-16 overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />
      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#CB2957]/5 blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center py-16">
          {/* Left column */}
          <div className="space-y-6 animate-fade-in">
            {/* Tagline */}
            <div className="font-mono text-sm text-[#CB2957] tracking-wide">
              // Red Team Operator in Training
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#EEEEEE] leading-tight">
              {process.env.NEXT_PUBLIC_OWNER_NAME ?? "Ismail"}
              <span className="block text-2xl sm:text-3xl lg:text-4xl font-mono font-semibold text-[#CB2957] mt-1">
                {process.env.NEXT_PUBLIC_OWNER_HANDLE ?? "0xismxil"}
              </span>
            </h1>

            {/* Role description */}
            <p className="text-[#DDDDDD] text-lg leading-relaxed max-w-md">
              Aspiring red teamer documenting the grind — from CTF boxes to
              enterprise assessments. Building proof-of-work in public.
            </p>

            {/* Skill badges */}
            <div className="flex flex-wrap gap-2">
              {BADGES.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded border border-[#CB2957]/40 text-[#CB2957] bg-[#CB2957]/10 hover:bg-[#CB2957]/15 transition-colors"
                >
                  <Icon size={11} />
                  {label}
                </span>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-mono text-sm px-5 py-2.5 bg-[#CB2957] text-white rounded hover:bg-[#e0305f] transition-all duration-200 glow-secondary-sm hover:glow-secondary group"
              >
                <FileText size={14} />
                $ view --resume
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </a>
              <Link
                href="/blog"
                className="flex items-center gap-2 font-mono text-sm px-5 py-2.5 rounded border border-[#CB2957] text-[#CB2957] hover:bg-[#CB2957]/10 transition-all duration-200"
              >
                <BookOpen size={14} />
                $ read --blog
              </Link>
            </div>

            {/* Open to opportunities */}
            <div className="flex items-center gap-2 pt-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-mono text-xs text-[#DDDDDD]/60">
                Open to internship opportunities
              </span>
            </div>
          </div>

          {/* Right column — terminal widget */}
          <div
            className="animate-fade-in animate-delay-200"
            ref={terminalRef}
          >
            <div className="card rounded-lg overflow-hidden">
              {/* Terminal header */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#1a1a1a] border-b border-[#0d0d0d]">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="font-mono text-xs text-[#DDDDDD]/40 ml-2">
                  bash — whoami
                </span>
              </div>

              {/* Terminal body */}
              <div className="p-5 font-mono text-sm space-y-0.5 min-h-[280px]">
                {TERMINAL_LINES.map((line, i) => (
                  <div
                    key={i}
                    className={`term-line leading-relaxed ${
                      line.type === "cmd"
                        ? "text-[#CB2957]"
                        : line.type === "output"
                        ? "text-[#DDDDDD]/80 pl-0"
                        : "h-3"
                    }`}
                  >
                    {line.text}
                  </div>
                ))}
                <div className="term-line text-[#CB2957] flex items-center gap-0">
                  <span>$ </span>
                  <span className="w-2 h-4 bg-[#CB2957] ml-0.5 animate-blink inline-block" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
