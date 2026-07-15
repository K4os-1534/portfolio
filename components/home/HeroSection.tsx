"use client";

import { ArrowRight, FileText, BookOpen, Shield, Target, Sword, SwordIcon } from "lucide-react";



const BADGES = [
  { icon: Shield, label: "Penetration Tester" },
  { icon: SwordIcon, label: "Red Teamer" },
  { icon: Target, label: "CTF Player" },
];

export default function HeroSection() {

  return (
    <section className="relative min-h-[90vh] flex items-center pt-16 overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />
      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#CB2957]/5 blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center py-16">
          {/* Left column */}
          <div className="space-y-6 animate-fade-in lg:col-span-7">
            {/* Tagline */}
            <div className="font-mono text-sm text-[#CB2957] tracking-wide">
              // Red Team Operator in Training
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#EEEEEE] leading-tight">
              {process.env.NEXT_PUBLIC_OWNER_NAME ?? "Ismail"}
              <span className="block text-2xl sm:text-3xl lg:text-4xl font-mono font-semibold text-[#CB2957] mt-1">
                {process.env.NEXT_PUBLIC_OWNER_HANDLE ?? "K4os"}
              </span>
            </h1>

            {/* Role description */}
            <p className="text-[#DDDDDD] text-lg leading-relaxed max-w-lg">
              Aspiring red teamer documenting the journey from CTFs to enterprise networks. Showing my work and building skills out in the open.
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
              <a
                href="https://medium.com/@k4os1534"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-mono text-sm px-5 py-2.5 rounded border border-[#CB2957] text-[#CB2957] hover:bg-[#CB2957]/10 transition-all duration-200"
              >
                <BookOpen size={14} />
                $ read --blog
              </a>
            </div>
          </div>

          {/* Right column — profile picture */}
          <div className="animate-fade-in animate-delay-200 flex justify-center lg:justify-end lg:col-span-5">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full overflow-hidden border-4 border-[#1a1a1a] shadow-[0_0_40px_rgba(203,41,87,0.15)] group">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#CB2957]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />
              <img
                src="/profile-placeholder.jpg"
                alt="Profile Picture"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
