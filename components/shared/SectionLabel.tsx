interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export default function SectionLabel({ children, className = "" }: SectionLabelProps) {
  return (
    <span
      className={`font-mono text-xs font-medium tracking-widest uppercase text-[#CB2957] ${className}`}
    >
      // {children}
    </span>
  );
}
