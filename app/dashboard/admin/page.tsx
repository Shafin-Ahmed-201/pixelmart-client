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
        <section className="rounded-lg border border-line bg-card p-6">
          <h2 className="text-xl font-bold text-ink">Monthly Platform Revenue</h2>
          <p className="mt-1 text-sm text-body">Verified gross sales by month.</p>
          <div className="mt-6 flex h-44 items-end gap-3">
            {stats.monthly.map((m) => (
              <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="font-mono text-xs text-body">${m.revenue.toFixed(0)}</span>
                <div className="w-full rounded-t-md bg-primary" style={{ height: `${Math.max((m.revenue / max) * 100, 4)}%` }} />
                <span className="font-mono text-xs text-body">{m.label}</span>
              </div>
            ))}
          </div>
        </section>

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
