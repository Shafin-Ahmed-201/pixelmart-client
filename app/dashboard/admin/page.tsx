"use client";

// Admin overview — platform stats from aggregation pipelines.
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import { StatusBadge, TableWrap, Td, Th } from "@/components/table-parts";
import { apiGet } from "@/lib/api";

const count = (v: number) => Number(v).toLocaleString("en-US");

interface AdminStats {
  revenue: { gross: number; commission: number; sellerPayouts: number };
  users: { buyer: number; seller: number; admin: number };
  products: { pending: number; approved: number; rejected: number; suspended: number };
  applications: { pending: number; approved: number; rejected: number };
  orderCount: number;
  recentOrders: { id: string; buyerName: string; amount: number; status: string; createdAt: string }[];
  monthly: { label: string; revenue: number; orders: number }[];
  topProducts: { id: string; name: string; totalSales: number; price: number; averageRating: number }[];
  monthlySignups: { label: string; count: number }[];
  categoryDistribution: { name: string; value: number }[];
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiGet<AdminStats>("/api/dashboard/admin")
      .then((d) => alive && setStats(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!stats) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Platform overview</h1>
        <p className="mt-1 text-sm text-body">Revenue, users, products and orders across PixelMart.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Gross revenue" value={`$${stats.revenue.gross.toFixed(2)}`} hint={`Commission: $${stats.revenue.commission.toFixed(2)}`} />
        <StatCard label="Seller payouts (90%)" value={`$${stats.revenue.sellerPayouts.toFixed(2)}`} />
        <StatCard label="Users" value={stats.users.buyer + stats.users.seller + stats.users.admin} hint={`${stats.users.seller} sellers · ${stats.users.admin} admins`} />
        <StatCard label="Orders" value={stats.orderCount} hint={`${stats.products.pending} products pending`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Monthly sales & revenue"
          subtitle="Verified gross revenue and order count, last 6 months."
          empty={!stats.monthly.some((m) => m.revenue > 0 || m.orders > 0)}
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={stats.monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={AXIS_LINE} />
              <YAxis yAxisId="left" width={64} tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={money} />
              <YAxis yAxisId="right" orientation="right" width={40} tick={AXIS_TICK} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                cursor={{ stroke: GRID_STROKE }}
                formatter={(value, name) => (name === "Revenue" ? money(Number(value)) : count(Number(value)))}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="var(--primary)"
                fillOpacity={0.18}
              />
              <Line yAxisId="right" type="monotone" dataKey="orders" name="Orders" stroke="var(--chart-5)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <section className="rounded-lg border border-line bg-card p-6">
          <h2 className="text-xl font-bold text-ink">Best-Selling Products</h2>
          <ul className="mt-3 divide-y divide-line">
            {stats.topProducts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-semibold text-ink">{p.name}</span>
                <span className="font-mono text-xs text-body">{p.totalSales} sales · ★ {p.averageRating?.toFixed(1)}</span>
              </li>
            ))}
            {stats.topProducts.length === 0 && <li className="py-2 text-sm text-body">No sales yet.</li>}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="User registrations"
          subtitle="New accounts created per month, last 6 months."
          empty={!stats.monthlySignups.some((m) => m.count > 0)}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.monthlySignups} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={AXIS_LINE} />
              <YAxis width={40} tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={TOOLTIP_LABEL_STYLE} cursor={{ fill: GRID_STROKE }} />
              <Bar dataKey="count" name="New users" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Product category distribution"
          subtitle="How the whole catalog is spread across categories."
          empty={stats.categoryDistribution.length === 0}
        >
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stats.categoryDistribution}
                dataKey="value"
                nameKey="name"
                innerRadius="42%"
                outerRadius="72%"
                paddingAngle={2}
                stroke="var(--card)"
              >
                {stats.categoryDistribution.map((entry, i) => (
                  <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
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

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink">Recent Orders &amp; Payment Audit</h2>
            <p className="mt-1 text-sm text-body">The latest verified orders on the platform.</p>
          </div>
          <span className="font-mono text-xs text-body">SERVER-VERIFIED ONLY</span>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No orders yet.</p>
        ) : (
          <TableWrap>
            <thead>
              <tr><Th>Order</Th><Th>Buyer</Th><Th>Amount</Th><Th>Status</Th><Th>Date</Th></tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o.id} className="border-t">
                  <Td className="font-mono text-xs text-ink">#{o.id.slice(-6)}</Td>
                  <Td>{o.buyerName || "Buyer"}</Td>
                  <Td className="font-mono text-xs text-ink">${Number(o.amount).toFixed(2)}</Td>
                  <Td><StatusBadge status={o.status} /></Td>
                  <Td className="font-mono text-xs">{new Date(o.createdAt).toLocaleDateString()}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </section>
    </div>
  );
}
