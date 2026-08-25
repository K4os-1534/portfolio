"use client";

import { useState, useEffect, useRef } from "react";
import { Award, BookOpen, Trophy } from "lucide-react";
import { CertCard } from "./CertCard";
import { useSearchParams } from "next/navigation";

type Certificate = any;

const TABS = [
  { id: "professional", label: "Professional Certs", icon: Award },
  { id: "course", label: "Course Completions", icon: BookOpen },
  { id: "ctf", label: "CTF Awards", icon: Trophy },
];

// Map cert.tab values to URL query param names
const TAB_MAP: Record<string, string> = {
  professional: "professional",
  course: "course",
  ctf: "ctf",
};

interface CertTabsProps {
  certs: Certificate[];
}

export default function CertTabs({ certs }: CertTabsProps) {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("professional");
  const highlightedRef = useRef<string | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && TAB_MAP[tabParam]) {
      setActiveTab(tabParam);
    }
    // After tab switches, scroll to hash and trigger blink
    const hash = window.location.hash.slice(1);
    if (hash) {
      highlightedRef.current = hash;
      // Give the DOM time to render the new tab's cards
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("cert-highlight");
          setTimeout(() => el.classList.remove("cert-highlight"), 2000);
        }
      }, 150);
    }
  }, [searchParams]);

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
