// StatCard — small KPI tile used on all three dashboards.
// Label + icon on top, a big mono value, then a mono hint underneath.
import type { LucideIcon } from "lucide-react";
import { TrendingUp } from "lucide-react";

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon = TrendingUp,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-line bg-card p-6 transition-colors hover:border-primary">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-body">{label}</p>
        <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      </div>
      <p className="mt-3 font-mono text-2xl font-bold leading-none text-ink">{value}</p>
      {hint && <p className="mt-2 font-mono text-xs leading-snug text-body">{hint}</p>}
    </div>
  );
}
