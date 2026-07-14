import { ReactNode } from "react";
import { AlertTriangle, Info, Lightbulb, Shield } from "lucide-react";

// Custom callout blocks
const CALLOUT_STYLES = {
  warning: {
    icon: AlertTriangle,
    border: "border-amber-500/30",
    bg: "bg-amber-500/5",
    label: "bg-amber-500/15 text-amber-400",
    labelText: "Warning",
  },
  tip: {
    icon: Lightbulb,
    border: "border-blue-500/30",
    bg: "bg-blue-500/5",
    label: "bg-blue-500/15 text-blue-400",
    labelText: "Tip",
  },
  danger: {
    icon: Shield,
    border: "border-[#CB2957]/30",
    bg: "bg-[#CB2957]/5",
    label: "bg-[#CB2957]/15 text-[#CB2957]",
    labelText: "Danger",
  },
  info: {
    icon: Info,
    border: "border-purple-500/30",
    bg: "bg-purple-500/5",
    label: "bg-purple-500/15 text-purple-400",
    labelText: "Info",
  },
};

export function Callout({
  type = "info",
  children,
}: {
  type?: keyof typeof CALLOUT_STYLES;
  children: ReactNode;
}) {
  const style = CALLOUT_STYLES[type];
  const Icon = style.icon;

  return (
    <div
      className={`my-6 rounded-lg border p-4 ${style.border} ${style.bg}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className={`inline-flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 rounded ${style.label}`}>
          <Icon size={10} />
          {style.labelText}
        </span>
      </div>
      <div className="text-sm text-[#DDDDDD]/80 leading-relaxed">{children}</div>
    </div>
  );
}

export function TerminalOutput({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 rounded-lg border border-[#1a1a1a] overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 bg-[#1a1a1a]">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
        <span className="font-mono text-xs text-[#DDDDDD]/40 ml-2">terminal</span>
      </div>
      <pre className="p-4 bg-[#0d0d0d] font-mono text-sm text-[#DDDDDD]/80 overflow-x-auto whitespace-pre-wrap">
        {children}
      </pre>
    </div>
  );
}

export function MitreTechnique({ id }: { id: string }) {
  return (
    <a
      href={`https://attack.mitre.org/techniques/${id}/`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded border border-[#CB2957]/40 bg-[#CB2957]/10 text-[#CB2957] hover:bg-[#CB2957]/20 transition-colors no-underline"
    >
      ATT&CK: {id}
    </a>
  );
}

export function Spoiler({
  label = "Show answer",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <details className="my-4 rounded-lg border border-[#1a1a1a] overflow-hidden group">
      <summary className="flex items-center gap-2 px-4 py-3 bg-[#0d0d0d] cursor-pointer font-mono text-sm text-[#DDDDDD]/60 hover:text-[#EEEEEE] transition-colors select-none list-none">
        <span className="text-[#CB2957] group-open:rotate-90 transition-transform inline-block">▶</span>
        {label}
      </summary>
      <div className="p-4 bg-[#0a0a0a] text-sm text-[#DDDDDD]/80 leading-relaxed">
        {children}
      </div>
    </details>
  );
}

// MDX component overrides
export const MDXComponents = {
  Callout,
  TerminalOutput,
  MitreTechnique,
  Spoiler,
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 {...props} className="text-2xl font-bold text-[#EEEEEE] mt-8 mb-4" />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 {...props} className="text-xl font-bold text-[#EEEEEE] mt-7 mb-3" />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 {...props} className="text-lg font-semibold text-[#EEEEEE] mt-6 mb-3" />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      {...props}
      className="font-mono text-xs bg-[#CB2957]/10 text-[#CB2957] px-1.5 py-0.5 rounded"
    />
  ),
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
    <pre
      {...props}
      className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-lg p-4 overflow-x-auto my-4 font-mono text-sm text-[#DDDDDD]/80"
    />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      {...props}
      className="border-l-2 border-[#CB2957] pl-4 my-4 text-[#DDDDDD]/60 italic"
    />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props} className="text-[#CB2957] hover:underline" target={props.href?.startsWith("http") ? "_blank" : undefined} rel={props.href?.startsWith("http") ? "noopener noreferrer" : undefined} />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="overflow-x-auto my-4">
      <table {...props} className="w-full font-mono text-sm border-collapse" />
    </div>
  ),
  th: (props: React.ThHTMLAttributes<HTMLTableHeaderCellElement>) => (
    <th {...props} className="border border-[#1a1a1a] px-4 py-2 text-[#EEEEEE] bg-[#0d0d0d] text-left" />
  ),
  td: (props: React.TdHTMLAttributes<HTMLTableDataCellElement>) => (
    <td {...props} className="border border-[#1a1a1a] px-4 py-2 text-[#DDDDDD]/80" />
  ),
};
