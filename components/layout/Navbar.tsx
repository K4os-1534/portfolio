"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Terminal } from "lucide-react";

const NAV_LINKS = [
  { href: "/about", label: "~/about" },
  { href: "/timeline", label: "~/timeline" },
  { href: "/hall-of-fame", label: "~/hall-of-fame" },
  { href: "/blog", label: "~/blog" },
  { href: "/uses", label: "~/uses" },
];

export default function Navbar({ openToWork = true }: { openToWork?: boolean }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [operatorMode, setOperatorMode] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("operatorMode") === "true";
    setOperatorMode(stored);
    if (stored) document.documentElement.classList.add("operator-mode");

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleOperatorMode = () => {
    const next = !operatorMode;
    setOperatorMode(next);
    localStorage.setItem("operatorMode", String(next));
    document.documentElement.classList.toggle("operator-mode", next);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-black/90 backdrop-blur-sm border-b border-[#1a1a1a]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-0.5 group">
              <span className="font-mono text-[#CB2957] text-lg font-semibold transition-all group-hover:text-glow">
                [0x
              </span>
              <span className="font-mono text-[#EEEEEE] text-lg font-semibold">
                {process.env.NEXT_PUBLIC_OWNER_HANDLE?.replace("0x", "") ??
                  "ismxil"}
              </span>
              <span className="font-mono text-[#CB2957] text-lg font-semibold transition-all group-hover:text-glow">
                ]
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-mono text-sm transition-colors duration-150 ${
                    pathname.startsWith(link.href)
                      ? "text-[#CB2957]"
                      : "text-[#DDDDDD] hover:text-[#EEEEEE]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="hidden md:flex items-center gap-4">
              {/* Status indicator */}
              {openToWork && (
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="font-mono text-xs text-[#DDDDDD]/60">
                    open to opportunities
                  </span>
                </div>
              )}

              {/* Operator mode toggle */}
              <button
                onClick={toggleOperatorMode}
                aria-label="Toggle operator mode"
                className={`p-2 rounded border transition-all duration-200 ${
                  operatorMode
                    ? "border-[#CB2957] text-[#CB2957] bg-[#CB2957]/10"
                    : "border-[#1a1a1a] text-[#DDDDDD]/40 hover:border-[#CB2957]/40 hover:text-[#DDDDDD]"
                }`}
              >
                <Terminal size={14} />
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-[#DDDDDD] hover:text-[#EEEEEE] transition-colors"
              aria-label="Toggle mobile menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/95 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
        />
        <div
          className={`absolute top-16 left-0 right-0 bg-[#0d0d0d] border-b border-[#1a1a1a] transition-transform duration-300 ${
            menuOpen ? "translate-y-0" : "-translate-y-full"
          }`}
        >
          <div className="flex flex-col p-4 gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`font-mono text-sm py-3 px-4 rounded transition-colors ${
                  pathname.startsWith(link.href)
                    ? "text-[#CB2957] bg-[#CB2957]/10"
                    : "text-[#DDDDDD] hover:text-[#EEEEEE] hover:bg-[#1a1a1a]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {openToWork && (
              <div className="flex items-center gap-2 px-4 py-3 mt-2 border-t border-[#1a1a1a]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="font-mono text-xs text-[#DDDDDD]/60">
                  open to opportunities
                </span>
              </div>
            )}
            <button
              onClick={toggleOperatorMode}
              className={`flex items-center gap-2 font-mono text-sm py-3 px-4 rounded transition-colors ${
                operatorMode ? "text-[#CB2957]" : "text-[#DDDDDD]/60"
              }`}
            >
              <Terminal size={14} />
              {operatorMode ? "Operator Mode: ON" : "Operator Mode: OFF"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
