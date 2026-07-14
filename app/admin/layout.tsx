"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Toaster } from "sonner";
import {
  FileText,
  BookOpen,
  Trophy,
  Calendar,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const SIDEBAR_LINKS = [
  { href: "/admin/blog", icon: FileText, label: "Blog Posts" },
  { href: "/admin/writeups", icon: BookOpen, label: "Writeups" },
  { href: "/admin/hall-of-fame", icon: Trophy, label: "Hall of Fame" },
  { href: "/admin/timeline", icon: Calendar, label: "Timeline" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === "/admin/login") return <>{children}</>;

  const handleSignOut = async () => {
    const { signOut } = await import("next-auth/react");
    await signOut({ callbackUrl: "/admin/login" });
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-[#1a1a1a]">
        <Link href="/admin/blog" className="flex items-center gap-2">
          <span className="font-mono text-[#CB2957] font-bold text-lg">[admin]</span>
        </Link>
        <p className="font-mono text-xs text-[#DDDDDD]/40 mt-1">Content Management</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {SIDEBAR_LINKS.map((link) => {
          const Icon = link.icon;
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded font-mono text-sm transition-all ${
                active
                  ? "bg-[#CB2957]/15 text-[#CB2957] border border-[#CB2957]/30"
                  : "text-[#DDDDDD]/70 hover:text-[#EEEEEE] hover:bg-[#1a1a1a]"
              }`}
            >
              <Icon size={15} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-[#1a1a1a] space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2 rounded font-mono text-xs text-[#DDDDDD]/40 hover:text-[#DDDDDD]/70 transition-colors"
        >
          View public site ↗
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded font-mono text-sm text-[#DDDDDD]/50 hover:text-red-400 transition-colors"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black flex">
      <Toaster theme="dark" position="top-right" />

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-[#0a0a0a] border-r border-[#1a1a1a] fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/80" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-[#0a0a0a] border-r border-[#1a1a1a]">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-4 p-4 border-b border-[#1a1a1a] bg-[#0a0a0a]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1 text-[#DDDDDD]/60 hover:text-[#EEEEEE]"
          >
            <Menu size={20} />
          </button>
          <span className="font-mono text-[#CB2957] font-bold">[admin]</span>
        </div>

        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
