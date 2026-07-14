import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export const metadata: Metadata = {
  title: "Uses",
  description:
    "Hardware, OS, pentesting tools, wordlists, and development setup. The complete toolkit for red teaming and security research.",
};

interface Tool {
  name: string;
  description: string;
  link?: string;
}

interface Section {
  title: string;
  comment: string;
  items: Tool[];
}

const USES_DATA: Section[] = [
  {
    title: "Hardware",
    comment: "// The physical layer",
    items: [
      {
        name: "Lenovo ThinkPad X1 Carbon",
        description:
          "Main machine. 12th Gen i7, 32GB RAM, 1TB NVMe. Light, reliable, great Linux support.",
      },
      {
        name: "Raspberry Pi 4 (8GB)",
        description:
          "Home lab node. Runs Pi-hole + small services. Future target machine host.",
        link: "https://raspberrypi.com",
      },
    ],
  },
  {
    title: "Operating System",
    comment: "// The environment",
    items: [
      {
        name: "Kali Linux (primary)",
        description:
          "Daily driver for pentesting work. Rolling release keeps tools current.",
        link: "https://kali.org",
      },
      {
        name: "ParrotOS (secondary VM)",
        description: "Used for OSCP prep and specific tool compatibility.",
        link: "https://parrotsec.org",
      },
      {
        name: "VMware Workstation Pro",
        description:
          "Hypervisor for isolated lab environments and target machine testing.",
      },
    ],
  },
  {
    title: "Pentesting Tools",
    comment: "// The arsenal",
    items: [
      {
        name: "nmap",
        description: "Primary network scanner. Host discovery, service version detection, NSE scripts.",
        link: "https://nmap.org",
      },
      {
        name: "Burp Suite Pro",
        description: "Web application testing. Intercepting proxy, scanner, active testing.",
        link: "https://portswigger.net/burp",
      },
      {
        name: "Metasploit Framework",
        description: "Exploitation framework. Primarily for post-exploitation modules.",
        link: "https://metasploit.com",
      },
      {
        name: "impacket",
        description: "Python library for Windows/AD protocol exploitation. Essential for AD attacks.",
        link: "https://github.com/fortra/impacket",
      },
      {
        name: "BloodHound",
        description: "Active Directory attack path visualization. Graph-based AD analysis.",
        link: "https://github.com/BloodHoundAD/BloodHound",
      },
      {
        name: "Chisel + Ligolo-ng",
        description: "Tunneling and pivoting for internal network access during engagements.",
      },
      {
        name: "CrackMapExec / NetExec",
        description: "Swiss army knife for Active Directory environments.",
        link: "https://github.com/Pennyw0rth/NetExec",
      },
      {
        name: "nuclei",
        description: "Template-based vulnerability scanner. Fast, extensible.",
        link: "https://github.com/projectdiscovery/nuclei",
      },
    ],
  },
  {
    title: "Wordlists & Resources",
    comment: "// The ammunition",
    items: [
      {
        name: "SecLists",
        description:
          "go-to for wordlists. /usr/share/seclists always mounted. rockyou.txt as baseline.",
        link: "https://github.com/danielmiessler/SecLists",
      },
      {
        name: "PayloadsAllTheThings",
        description: "Reference for payloads during web and AD testing.",
        link: "https://github.com/swisskyrepo/PayloadsAllTheThings",
      },
      {
        name: "HackTricks",
        description: "Methodology reference. The pentesting bible.",
        link: "https://book.hacktricks.xyz",
      },
      {
        name: "LOLBAS / GTFOBins",
        description: "Living-off-the-land techniques for Windows and Linux post-exploitation.",
      },
    ],
  },
  {
    title: "Development",
    comment: "// The workbench",
    items: [
      {
        name: "Neovim",
        description:
          "Primary editor. LazyVim config. Treesitter + LSP + Telescope.",
        link: "https://neovim.io",
      },
      {
        name: "WezTerm",
        description:
          "Terminal emulator. GPU-accelerated, multiplexing built-in.",
        link: "https://wezfurlong.org/wezterm",
      },
      {
        name: "Zsh + Oh My Zsh",
        description: "Shell with powerlevel10k prompt. Fast directory navigation.",
      },
      {
        name: "tmux",
        description: "Terminal multiplexer for managing multiple shells during engagements.",
      },
    ],
  },
  {
    title: "Learning Resources",
    comment: "// The curriculum",
    items: [
      {
        name: "HackTheBox Academy",
        description:
          "Primary learning platform. Structured paths, CPTS prep.",
        link: "https://academy.hackthebox.com",
      },
      {
        name: "TryHackMe",
        description: "Supplementary practice. Good for specific topic deep dives.",
        link: "https://tryhackme.com",
      },
      {
        name: "PortSwigger Web Security Academy",
        description: "The definitive resource for web application security.",
        link: "https://portswigger.net/web-security",
      },
      {
        name: "ippsec YouTube",
        description: "HTB machine walkthroughs. Best source for methodology internalization.",
        link: "https://youtube.com/@ippsec",
      },
      {
        name: "The Hacker Playbook series",
        description: "Peter Kim's books. Strong foundation for red team methodology.",
      },
    ],
  },
];

export default function UsesPage() {
  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // The Setup
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">Uses</h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 leading-relaxed">
            Tools, hardware, and resources that are part of the daily workflow.
            Updated periodically as the setup evolves.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-12">
          {USES_DATA.map((section) => (
            <section key={section.title}>
              <div className="flex items-center gap-3 mb-6">
                <span className="font-mono text-xs text-[#CB2957]">
                  {section.comment}
                </span>
                <div className="flex-1 h-px bg-[#1a1a1a]" />
              </div>
              <h2 className="text-xl font-bold text-[#EEEEEE] mb-4">
                {section.title}
              </h2>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <div key={item.name} className="card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-[#EEEEEE] font-semibold text-sm">
                          {item.name}
                        </h3>
                        <p className="text-[#DDDDDD]/60 text-sm mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0 p-1.5 rounded border border-[#1a1a1a] text-[#DDDDDD]/40 hover:text-[#CB2957] hover:border-[#CB2957]/30 transition-all"
                          aria-label={`${item.name} link`}
                        >
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
