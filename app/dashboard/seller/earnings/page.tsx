"use client";

// Earnings — monthly revenue bars (data pre-aggregated by the server).
import { useEffect, useState } from "react";
import StatCard from "@/components/stat-card";
import { ErrorBox } from "@/components/status";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsGridSkeleton, ChartCardSkeleton } from "@/components/skeletons";
import { apiGet } from "@/lib/api";

interface Earnings {
  grossSales: number;
  commission: number;
  netEarnings: number;
  unitsSold: number;
  productCount: number;
  monthly: { label: string; revenue: number; orders: number }[];
}

export default function SellerEarningsPage() {
  const [data, setData] = useState<Earnings | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiGet<Earnings>("/api/dashboard/seller")
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!data)
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40 rounded-sm" />
          <Skeleton className="h-4 w-80 max-w-full rounded-sm" />
        </div>
        <StatsGridSkeleton count={3} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" />
        <ChartCardSkeleton />
      </div>
    );

  const max = Math.max(...data.monthly.map((m) => m.revenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Earnings</h1>
        <p className="mt-1 text-sm text-body">Net revenue after the 10% platform fee, month by month.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Net earnings (90%)" value={`$${data.netEarnings.toFixed(2)}`} />
        <StatCard label="Platform fee (10%)" value={`$${data.commission.toFixed(2)}`} />
        <StatCard label="Units sold" value={data.unitsSold} hint={`${data.productCount} products`} />
      </div>

      <section className="rounded-lg border border-line bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-ink">Last 6 months</h2>
          <span className="font-mono text-xs text-body">NET REVENUE</span>
        </div>
        <div className="mt-6 flex h-48 items-end gap-3">
          {data.monthly.map((m) => (
            <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
              <span className="font-mono text-xs text-body">${m.revenue.toFixed(0)}</span>
              <div
                className="w-full rounded-t-md bg-primary transition-all"
                style={{ height: `${Math.max((m.revenue / max) * 100, 4)}%` }}
                title={`${m.orders} orders`}
              />
              <span className="font-mono text-xs text-body">{m.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
