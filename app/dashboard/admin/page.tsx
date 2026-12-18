"use client";

// Admin overview — platform stats from aggregation pipelines.
import { useEffect, useState } from "react";
import StatCard from "@/components/stat-card";
import { Loading, ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th } from "@/components/table-parts";
import { apiGet } from "@/lib/api";

interface AdminStats {
  revenue: { gross: number; commission: number; sellerPayouts: number };
  users: { buyer: number; seller: number; admin: number };
  products: { pending: number; approved: number; rejected: number; suspended: number };
  applications: { pending: number; approved: number; rejected: number };
  orderCount: number;
  recentOrders: { id: string; buyerName: string; amount: number; status: string; createdAt: string }[];
  monthly: { label: string; revenue: number; orders: number }[];
  topProducts: { id: string; name: string; totalSales: number; price: number; averageRating: number }[];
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
  if (!stats) return <Loading label="Loading platform stats…" />;

  const max = Math.max(...stats.monthly.map((m) => m.revenue), 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Platform overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Gross revenue" value={`$${stats.revenue.gross.toFixed(2)}`} hint={`Commission: $${stats.revenue.commission.toFixed(2)}`} />
        <StatCard label="Seller payouts (90%)" value={`$${stats.revenue.sellerPayouts.toFixed(2)}`} />
        <StatCard label="Users" value={stats.users.buyer + stats.users.seller + stats.users.admin} hint={`${stats.users.seller} sellers · ${stats.users.admin} admins`} />
        <StatCard label="Orders" value={stats.orderCount} hint={`${stats.products.pending} products pending`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Revenue — last 6 months</h2>
          <div className="mt-6 flex h-44 items-end gap-3">
            {stats.monthly.map((m) => (
              <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs text-muted-foreground">${m.revenue.toFixed(0)}</span>
                <div className="w-full rounded-t-md bg-primary/80" style={{ height: `${Math.max((m.revenue / max) * 100, 4)}%` }} />
                <span className="text-xs text-muted-foreground">{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Top products</h2>
          <ul className="mt-3 divide-y">
            {stats.topProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                <span className="font-medium">{p.name}</span>
                <span className="text-muted-foreground">{p.totalSales} sales · ★ {p.averageRating?.toFixed(1)}</span>
              </li>
            ))}
            {stats.topProducts.length === 0 && <li className="py-2 text-sm text-muted-foreground">No sales yet.</li>}
          </ul>
        </section>
      </div>

      <section>
        <h2 className="mb-3 font-semibold">Recent orders</h2>
        {stats.recentOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <TableWrap>
            <thead className="bg-muted/50">
              <tr><Th>Order</Th><Th>Buyer</Th><Th>Amount</Th><Th>Status</Th><Th>Date</Th></tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o.id} className="border-t">
                  <Td>#{o.id.slice(-6)}</Td>
                  <Td>{o.buyerName || "Buyer"}</Td>
                  <Td>${Number(o.amount).toFixed(2)}</Td>
                  <Td><StatusBadge status={o.status} /></Td>
                  <Td>{new Date(o.createdAt).toLocaleDateString()}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </section>
    </div>
  );
}
