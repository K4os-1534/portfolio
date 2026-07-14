interface TagBadgeProps {
  children: React.ReactNode;
  variant?: "default" | "category" | "difficulty";
  difficulty?: "easy" | "medium" | "hard" | "insane";
}

const DIFFICULTY_STYLES = {
  easy: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  medium: "text-amber-400 border-amber-400/30 bg-amber-400/10",
  hard: "text-red-400 border-red-400/30 bg-red-400/10",
  insane: "text-purple-400 border-purple-400/30 bg-purple-400/10",
};

export default function TagBadge({
  children,
  variant = "default",
  difficulty,
}: TagBadgeProps) {
  if (variant === "difficulty" && difficulty) {
    return (
      <span
        className={`inline-flex items-center font-mono text-xs px-2 py-0.5 rounded border ${DIFFICULTY_STYLES[difficulty]}`}
      >
        {children}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center font-mono text-xs px-2 py-0.5 rounded border border-[#CB2957]/30 bg-[#CB2957]/10 text-[#CB2957]">
      {children}
    </span>
  );
}
