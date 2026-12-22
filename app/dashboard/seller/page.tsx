"use client";

// Seller overview — aggregation stats from /api/dashboard/seller.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "@/components/stat-card";
import ChartCard, {
  AXIS_LINE,
  AXIS_TICK,
  CHART_COLORS,
  GRID_STROKE,
  TOOLTIP_LABEL_STYLE,
  TOOLTIP_STYLE,
  money,
} from "@/components/chart-card";
import { ErrorBox } from "@/components/status";
import { DashboardSkeleton } from "@/components/skeletons";
import LinkButton from "@/components/ui/link-button";
import { apiGet } from "@/lib/api";

// Product status → display label + slice color (readable in light and dark mode).
const STATUS_META: Record<string, { label: string; color: string }> = {
  approved: { label: "Approved", color: "var(--chart-1)" },
  pending: { label: "Pending", color: "var(--chart-5)" },
  rejected: { label: "Rejected", color: "var(--crimson)" },
  suspended: { label: "Archived", color: "var(--muted-foreground)" },
};

interface SellerStats {
  grossSales: number;
  commission: number;
  netEarnings: number;
  unitsSold: number;
  productCount: number;
  pendingProducts: number;
  topProducts: { productId: string; name: string; sold: number; revenue: number }[];
  monthlySales: { label: string; gross: number; net: number }[];
  productStatuses: { status: string; count: number }[];
}

export default function SellerOverviewPage() {
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiGet<SellerStats>("/api/dashboard/seller")
      .then((d) => alive && setStats(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!stats) return <DashboardSkeleton />;

  // Slice data for the status donut, with friendly labels and theme colors.
  const statusData = stats.productStatuses.map((s) => ({
    name: STATUS_META[s.status]?.label ?? s.status,
    value: s.count,
    color: STATUS_META[s.status]?.color ?? CHART_COLORS[0],
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">Seller overview</h1>
          <p className="mt-1 text-sm text-body">Sales, earnings and product performance at a glance.</p>
        </div>
        <LinkButton href="/dashboard/seller/products/new">Add product</LinkButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Net earnings (90%)" value={`$${stats.netEarnings.toFixed(2)}`} hint={`Platform fee 10%: $${stats.commission.toFixed(2)}`} />
        <StatCard label="Gross sales" value={`$${stats.grossSales.toFixed(2)}`} hint={`${stats.unitsSold} units sold`} />
        <StatCard label="Products" value={stats.productCount} hint={`${stats.pendingProducts} awaiting approval`} />
        <StatCard label="Avg per sale" value={`$${stats.unitsSold ? (stats.grossSales / stats.unitsSold).toFixed(2) : "0.00"}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Monthly sales & earnings"
          subtitle="Gross sales vs. net earnings (90% after the platform fee), last 6 months."
          empty={!stats.monthlySales.some((m) => m.gross > 0)}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.monthlySales} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={AXIS_LINE} />
              <YAxis width={64} tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={money} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                cursor={{ fill: GRID_STROKE }}
                formatter={(value) => money(Number(value))}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} labelStyle={{ color: "var(--body)", fontSize: 12 }} />
              <Bar dataKey="gross" name="Gross sales" fill="var(--chart-5)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="net" name="Net earnings (90%)" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Product status breakdown"
          subtitle="How your products are doing across review states."
          empty={statusData.every((s) => s.value === 0)}
        >
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius="42%"
                outerRadius="72%"
                paddingAngle={2}
                stroke="var(--card)"
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={TOOLTIP_LABEL_STYLE} />
              <Legend
                itemSorter={null}
                wrapperStyle={{ fontSize: 12 }}
                labelStyle={{ color: "var(--body)", fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <section className="space-y-3">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink">Best-Selling Products</h2>
            <p className="mt-1 text-sm text-body">Top performers by verified sales and net revenue.</p>
          </div>
          <Link href="/dashboard/seller/products" className="text-sm font-semibold text-primary hover:underline">
            Manage products →
          </Link>
        </div>
        {stats.topProducts.length === 0 ? (
          <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">
            No sales yet — <Link href="/dashboard/seller/products/new" className="font-semibold text-primary hover:underline">add your first product</Link>.
          </p>
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-card">
            {stats.topProducts.map((p) => (
              <li key={p.productId} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="font-semibold text-ink">{p.name}</span>
                <span className="font-mono text-xs text-body">{p.sold} sold · ${p.revenue.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
