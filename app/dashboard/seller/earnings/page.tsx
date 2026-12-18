"use client";

// Earnings — monthly revenue bars (data pre-aggregated by the server).
import { useEffect, useState } from "react";
import StatCard from "@/components/stat-card";
import { Loading, ErrorBox } from "@/components/status";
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
  if (!data) return <Loading label="Loading earnings…" />;

  const max = Math.max(...data.monthly.map((m) => m.revenue), 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Earnings</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Net earnings (90%)" value={`$${data.netEarnings.toFixed(2)}`} />
        <StatCard label="Platform fee (10%)" value={`$${data.commission.toFixed(2)}`} />
        <StatCard label="Units sold" value={data.unitsSold} hint={`${data.productCount} products`} />
      </div>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Last 6 months</h2>
        <div className="mt-6 flex h-48 items-end gap-3">
          {data.monthly.map((m) => (
            <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground">${m.revenue.toFixed(0)}</span>
              <div
                className="w-full rounded-t-md bg-primary/80 transition-all"
                style={{ height: `${Math.max((m.revenue / max) * 100, 4)}%` }}
                title={`${m.orders} orders`}
              />
              <span className="text-xs text-muted-foreground">{m.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
