"use client";

// Buyer overview — stats come from MongoDB aggregations (/api/dashboard/buyer).
import Link from "next/link";
import { useEffect, useState } from "react";
import StatCard from "@/components/stat-card";
import { Loading, ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

interface BuyerStats {
  totalSpent: number;
  orderCount: number;
  reviewCount: number;
  wishlistCount: number;
}

export default function BuyerOverviewPage() {
  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setError("");
    Promise.all([
      apiGet<BuyerStats>("/api/dashboard/buyer"),
      apiGet<{ orders: Order[]; totalPages: number }>(`/api/orders/me?page=${page}&limit=5`),
    ])
      .then(([s, o]) => {
        if (!alive) return;
        setStats(s);
        setOrders(o.orders);
        setTotalPages(o.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page]);

  if (error) return <ErrorBox message={error} />;
  if (!stats) return <Loading label="Loading your dashboard…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-body">Your purchases, downloads and reviews in one place.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total spent" value={`$${stats.totalSpent.toFixed(2)}`} />
        <StatCard label="Orders" value={stats.orderCount} />
        <StatCard label="Reviews written" value={stats.reviewCount} />
        <StatCard label="Wishlist items" value={stats.wishlistCount} />
      </div>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink">Recent purchases</h2>
            <p className="mt-1 text-sm text-body">Your latest verified orders.</p>
          </div>
          <Link href="/dashboard/buyer/orders" className="text-sm font-semibold text-primary hover:underline">
            View all →
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">
            No orders yet — <Link href="/explore" className="font-semibold text-primary hover:underline">start exploring</Link>.
          </p>
        ) : (
          <>
            <TableWrap>
              <thead>
                <tr><Th>Order</Th><Th>Items</Th><Th>Total</Th><Th>Status</Th><Th>Date</Th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t">
                    <Td className="font-mono text-xs text-ink">#{o.id.slice(-6)}</Td>
                    <Td>{o.items.map((i) => i.name).join(", ")}</Td>
                    <Td className="font-mono text-xs text-ink">${o.finalAmount.toFixed(2)}</Td>
                    <Td><StatusBadge status={o.status} /></Td>
                    <Td className="font-mono text-xs">{new Date(o.createdAt).toLocaleDateString()}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pager page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
