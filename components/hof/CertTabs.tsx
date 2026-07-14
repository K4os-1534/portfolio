"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, Award, BookOpen, Trophy } from "lucide-react";
import { format } from "date-fns";
import type { Certificate } from "@prisma/client";

const TABS = [
  { id: "professional", label: "Professional Certs", icon: Award },
  { id: "course", label: "Course Completions", icon: BookOpen },
  { id: "ctf", label: "CTF Awards", icon: Trophy },
];

interface CertTabsProps {
  certs: Certificate[];
}

function ProfessionalCard({ cert }: { cert: Certificate }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="relative cursor-pointer"
      style={{ perspective: "1000px" }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
    >
      <div
        className="relative w-full transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          minHeight: "200px",
        }}
      >
        {/* Front */}
        <div
          className={`absolute inset-0 card p-6 flex flex-col justify-between ${
            cert.goldBorder
              ? "border-amber-400/40 shadow-[0_0_20px_rgba(251,191,36,0.1)]"
              : ""
          }`}
          style={{ backfaceVisibility: "hidden" }}
        >
          {cert.goldBorder && (
            <div className="absolute top-0 right-0 bg-amber-400/20 px-2 py-0.5 rounded-bl rounded-tr font-mono text-xs text-amber-400">
              ★ Elite
            </div>
          )}
          <div className="flex items-start gap-4">
            {cert.imagePath ? (
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[#1a1a1a]">
                <Image
                  src={cert.imagePath}
                  alt={cert.name}
                  width={64}
                  height={64}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-lg bg-[#1a1a1a] flex items-center justify-center flex-shrink-0">
                <Award size={24} className="text-[#CB2957]" />
              </div>
            )}
            <div>
              <h3 className="text-[#EEEEEE] font-semibold leading-snug">{cert.name}</h3>
              <p className="font-mono text-xs text-[#DDDDDD]/50 mt-1">{cert.issuer}</p>
              <p className="font-mono text-xs text-[#DDDDDD]/40 mt-0.5">
                {format(new Date(cert.dateEarned), "MMM yyyy")}
              </p>
            </div>
          </div>
          {cert.verifyUrl && (
            <a
              href={cert.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#CB2957] hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={11} />
              Verify credential
            </a>
          )}
          <p className="font-mono text-xs text-[#DDDDDD]/20 mt-2 text-right">
            Hover to flip →
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 card p-6 flex flex-col justify-center bg-[#0d0d0d]"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <p className="font-mono text-xs text-[#CB2957] mb-2">
            // What I learned
          </p>
          <p className="text-[#DDDDDD]/80 text-sm leading-relaxed">
            {cert.whatLearned ??
              "Deep dive into offensive security concepts and methodologies. Hands-on lab experience with real-world attack scenarios."}
          </p>
        </div>
      </div>
    </div>
  );
}

function CourseCard({ cert }: { cert: Certificate }) {
  return (
    <div className="card p-4 hover:border-[#CB2957]/20 transition-all">
      <div className="flex items-start gap-3">
        {cert.imagePath ? (
          <div className="w-10 h-10 rounded bg-[#1a1a1a] flex-shrink-0 overflow-hidden">
            <Image
              src={cert.imagePath}
              alt={cert.name}
              width={40}
              height={40}
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="w-10 h-10 rounded bg-[#1a1a1a] flex items-center justify-center flex-shrink-0">
            <BookOpen size={16} className="text-[#CB2957]" />
          </div>
        )}
        <div>
          <h3 className="text-[#EEEEEE] text-sm font-semibold leading-snug">
            {cert.name}
          </h3>
          <p className="font-mono text-xs text-[#DDDDDD]/40 mt-0.5">
            {cert.issuer} · {format(new Date(cert.dateEarned), "MMM yyyy")}
          </p>
        </div>
      </div>
      {cert.verifyUrl && (
        <a
          href={cert.verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-[#CB2957] hover:underline"
        >
          <ExternalLink size={10} />
          Certificate
        </a>
      )}
    </div>
  );
}

function CTFCard({ cert }: { cert: Certificate }) {
  return (
    <div className="card p-5 hover:border-[#CB2957]/20 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-[#EEEEEE] font-semibold">{cert.eventName ?? cert.name}</h3>
          <p className="font-mono text-xs text-[#DDDDDD]/40 mt-0.5">
            {format(new Date(cert.dateEarned), "MMM yyyy")}
            {cert.teamName ? ` · Team: ${cert.teamName}` : ""}
          </p>
        </div>
        {cert.placement && (
          <span className="font-mono text-xs text-amber-400 border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 rounded">
            {cert.placement}
          </span>
        )}
      </div>
      {cert.categories && cert.categories.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {cert.categories.map((cat) => (
            <span
              key={cat}
              className="font-mono text-xs px-1.5 py-0.5 rounded border border-[#1a1a1a] text-[#DDDDDD]/50"
            >
              {cat}
            </span>
          ))}
        </div>
      )}
      {cert.verifyUrl && (
        <a
          href={cert.verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-xs text-[#CB2957] hover:underline"
        >
          <ExternalLink size={10} />
          CTFtime event
        </a>
      )}
    </div>
  );
}

export default function CertTabs({ certs }: CertTabsProps) {
  const [activeTab, setActiveTab] = useState("professional");

  const filtered = certs.filter((c) => c.tab === activeTab);

  return (
    <div>
      {/* Tab buttons */}
      <div className="flex flex-wrap gap-2 mb-10 border-b border-[#1a1a1a] pb-4">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 font-mono text-sm px-4 py-2 rounded transition-all duration-150 ${
              activeTab === id
                ? "bg-[#CB2957] text-white"
                : "border border-[#1a1a1a] text-[#DDDDDD]/60 hover:border-[#CB2957]/30 hover:text-[#DDDDDD]"
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-mono text-sm text-[#DDDDDD]/40">
            No {activeTab} credentials yet. Check back soon.
          </p>
        </div>
      ) : activeTab === "professional" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((cert) => (
            <ProfessionalCard key={cert.id} cert={cert} />
          ))}
        </div>
      ) : activeTab === "course" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cert) => (
            <CourseCard key={cert.id} cert={cert} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((cert) => (
            <CTFCard key={cert.id} cert={cert} />
          ))}
        </div>
      )}
    </div>
  );
}
