"use client";

import { useState } from "react";
import { Award, BookOpen, Trophy } from "lucide-react";
import { CertCard } from "./CertCard";

type Certificate = any;

const TABS = [
  { id: "professional", label: "Professional Certs", icon: Award },
  { id: "course", label: "Course Completions", icon: BookOpen },
  { id: "ctf", label: "CTF Awards", icon: Trophy },
];

interface CertTabsProps {
  certs: Certificate[];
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((cert) => (
            <CertCard key={cert.id} cert={cert} />
          ))}
        </div>
      )}
    </div>
  );
}
