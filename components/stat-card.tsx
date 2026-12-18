// StatCard — small KPI tile used on all three dashboards.
// The icon sits in a soft indigo tint box so every stat card looks the same.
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
    <div className="rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-indigo-500/10">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent">
          <Icon className="h-5 w-5 text-primary" />
        </span>
        <div className="min-w-0">
          <p className="text-sm leading-snug text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-2xl font-bold tracking-tight">{value}</p>
        </div>
      </div>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
