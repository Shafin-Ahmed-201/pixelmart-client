"use client";

// Seller overview — aggregation stats from /api/dashboard/seller.
import Link from "next/link";
import { useEffect, useState } from "react";
import StatCard from "@/components/stat-card";
import { Loading, ErrorBox } from "@/components/status";
import LinkButton from "@/components/ui/link-button";
import { apiGet } from "@/lib/api";

interface SellerStats {
  grossSales: number;
  commission: number;
  netEarnings: number;
  unitsSold: number;
  productCount: number;
  pendingProducts: number;
  topProducts: { productId: string; name: string; sold: number; revenue: number }[];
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
  if (!stats) return <Loading label="Loading your seller dashboard…" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Seller overview</h1>
        <LinkButton href="/dashboard/seller/products/new">Add product</LinkButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Net earnings (90%)" value={`$${stats.netEarnings.toFixed(2)}`} hint={`Platform fee 10%: $${stats.commission.toFixed(2)}`} />
        <StatCard label="Gross sales" value={`$${stats.grossSales.toFixed(2)}`} hint={`${stats.unitsSold} units sold`} />
        <StatCard label="Products" value={stats.productCount} hint={`${stats.pendingProducts} awaiting approval`} />
        <StatCard label="Avg per sale" value={`$${stats.unitsSold ? (stats.grossSales / stats.unitsSold).toFixed(2) : "0.00"}`} />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Top products</h2>
          <Link href="/dashboard/seller/products" className="text-sm text-primary hover:underline">
            Manage products →
          </Link>
        </div>
        {stats.topProducts.length === 0 ? (
          <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No sales yet — <Link href="/dashboard/seller/products/new" className="text-primary hover:underline">add your first product</Link>.
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {stats.topProducts.map((p) => (
              <li key={p.productId} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="font-medium">{p.name}</span>
                <span className="text-muted-foreground">{p.sold} sold · ${p.revenue.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
