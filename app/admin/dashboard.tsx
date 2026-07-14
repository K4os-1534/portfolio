"use client";

import { useState, useTransition } from "react";
import { signOut } from "next-auth/react";
import {
  LogOut,
  Clock,
  Award,
  BookOpen,
  Monitor,
  RefreshCw,
  Plus,
  Settings,
} from "lucide-react";

const SECTIONS = [
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "hof", label: "Hall of Fame", icon: Award },
  { id: "labs", label: "Labs", icon: Monitor },
  { id: "blog", label: "Blog/Writeups", icon: BookOpen },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboard() {
  const [active, setActive] = useState("settings");
  const [studying, setStudying] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  const saveStudying = () => {
    startTransition(async () => {
      await fetch("/api/studying", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: studying }),
      });
      setSavedMsg("Saved!");
      setTimeout(() => setSavedMsg(""), 2000);
    });
  };

  const refreshStats = () => {
    startTransition(async () => {
      await fetch("/api/stats", { method: "POST" });
      setSavedMsg("Stats cache cleared!");
      setTimeout(() => setSavedMsg(""), 2000);
    });
  };

  return (
    <div className="min-h-screen pt-16">
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <div className="w-56 border-r border-[#1a1a1a] bg-[#0d0d0d] p-4 flex flex-col">
          <div className="font-mono text-xs text-[#CB2957] mb-4 mt-2 tracking-widest uppercase">
            // Admin Panel
          </div>
          <nav className="flex-1 space-y-1">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActive(id)}
                className={`w-full flex items-center gap-2.5 font-mono text-xs px-3 py-2.5 rounded transition-all ${
                  active === id
                    ? "bg-[#CB2957]/15 text-[#CB2957] border border-[#CB2957]/30"
                    : "text-[#DDDDDD]/60 hover:text-[#DDDDDD] hover:bg-[#1a1a1a]"
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </nav>
          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="flex items-center gap-2 font-mono text-xs text-[#DDDDDD]/40 hover:text-red-400 transition-colors px-3 py-2"
          >
            <LogOut size={13} />
            Sign out
          </button>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-8">
          {savedMsg && (
            <div className="mb-4 px-4 py-2 rounded border border-emerald-400/30 bg-emerald-400/10 font-mono text-sm text-emerald-400 inline-block">
              ✓ {savedMsg}
            </div>
          )}

          {active === "settings" && (
            <div className="max-w-lg space-y-8">
              <h2 className="text-[#EEEEEE] font-bold text-xl">Settings</h2>

              {/* Currently studying */}
              <div>
                <h3 className="text-[#EEEEEE] font-semibold mb-3">
                  Currently Studying Widget
                </h3>
                <p className="font-mono text-xs text-[#DDDDDD]/50 mb-3">
                  Shown on the homepage. Keep it concise.
                </p>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={studying}
                    onChange={(e) => setStudying(e.target.value)}
                    placeholder="CPTS Labs — Module 14/28"
                    className="flex-1 bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2 font-mono text-sm text-[#DDDDDD] placeholder-[#DDDDDD]/30 focus:border-[#CB2957]/50 focus:outline-none transition-colors"
                  />
                  <button
                    onClick={saveStudying}
                    disabled={isPending}
                    className="px-4 py-2 bg-[#CB2957] text-white font-mono text-sm rounded hover:bg-[#e0305f] disabled:opacity-50 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>

              {/* Stats cache */}
              <div>
                <h3 className="text-[#EEEEEE] font-semibold mb-3">
                  Stats Cache
                </h3>
                <p className="font-mono text-xs text-[#DDDDDD]/50 mb-3">
                  Stats are cached for 24h. Force a refresh here.
                </p>
                <button
                  onClick={refreshStats}
                  disabled={isPending}
                  className="flex items-center gap-2 font-mono text-sm px-4 py-2 border border-[#1a1a1a] text-[#DDDDDD]/70 rounded hover:border-[#CB2957]/30 hover:text-[#DDDDDD] disabled:opacity-50 transition-all"
                >
                  <RefreshCw size={13} />
                  Refresh stats cache
                </button>
              </div>
            </div>
          )}

          {active === "timeline" && (
            <div className="max-w-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-[#EEEEEE] font-bold text-xl">Timeline</h2>
                <button className="flex items-center gap-2 font-mono text-sm px-4 py-2 bg-[#CB2957] text-white rounded hover:bg-[#e0305f] transition-colors">
                  <Plus size={13} />
                  Add Entry
                </button>
              </div>
              <div className="card p-8 text-center">
                <p className="font-mono text-sm text-[#DDDDDD]/40">
                  Timeline CRUD UI — connect to DB and manage entries directly
                  via Prisma Studio or add UI here.
                </p>
                <a
                  href="prisma studio"
                  className="mt-3 inline-block font-mono text-xs text-[#CB2957]"
                >
                  Run: npx prisma studio
                </a>
              </div>
            </div>
          )}

          {(active === "hof" ||
            active === "labs" ||
            active === "blog") && (
            <div className="max-w-2xl">
              <h2 className="text-[#EEEEEE] font-bold text-xl mb-6 capitalize">
                {SECTIONS.find((s) => s.id === active)?.label}
              </h2>
              <div className="card p-8 text-center">
                <p className="font-mono text-sm text-[#DDDDDD]/40">
                  Manage {active} entries via Prisma Studio while DB UI is
                  being built.
                </p>
                <p className="font-mono text-xs text-[#DDDDDD]/25 mt-2">
                  npx prisma studio
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
