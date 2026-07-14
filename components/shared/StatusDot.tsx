const STATUS_COLORS = {
  active: "bg-emerald-500",
  retired: "bg-[#DDDDDD]/40",
  coming_soon: "bg-amber-500",
  online: "bg-emerald-500",
  offline: "bg-red-500",
};

interface StatusDotProps {
  status: keyof typeof STATUS_COLORS;
  pulse?: boolean;
  label?: string;
}

export default function StatusDot({ status, pulse = false, label }: StatusDotProps) {
  const color = STATUS_COLORS[status] ?? "bg-gray-500";

  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${color}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${color}`} />
      </span>
      {label && (
        <span className="font-mono text-xs text-[#DDDDDD]/60">{label}</span>
      )}
    </div>
  );
}
