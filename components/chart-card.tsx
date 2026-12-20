// ChartCard — the shared card every dashboard chart lives in, plus the small
// style helpers that keep charts readable in light AND dark mode.
// All colors are CSS variables from globals.css, so they follow the theme.
import type { CSSProperties, ReactNode } from "react";

// Donut slice colors (design tokens defined for both :root and .dark).
// Cycled when a chart has more slices than colors.
export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-5)",
  "var(--chart-4)",
];

// Tooltip box + label styling.
export const TOOLTIP_STYLE: CSSProperties = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: 8,
  fontSize: 12,
};

export const TOOLTIP_LABEL_STYLE: CSSProperties = {
  color: "var(--body)",
  fontSize: 12,
};

// Axis tick labels and grid lines.
export const AXIS_TICK = { fill: "var(--body)", fontSize: 12 };
export const AXIS_LINE = { stroke: "var(--line)" };
export const GRID_STROKE = "var(--line-soft)";

// Formats a chart number as money: 1234 → "$1,234".
export const money = (v: number) => `$${Number(v).toLocaleString("en-US")}`;

export default function ChartCard({
  title,
  subtitle,
  empty = false,
  children,
}: {
  title: string;
  subtitle?: string;
  empty?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-line bg-card p-6">
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-body">{subtitle}</p>}
      <div className="mt-6">
        {empty ? (
          <p className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-line bg-canvas text-sm text-body">
            No data yet
          </p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
