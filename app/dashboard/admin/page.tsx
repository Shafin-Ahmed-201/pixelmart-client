// Admin overview — platform stats from aggregation pipelines.
//
// Server Component: the heading is static, so it ships in the HTML; only the
// stats, charts and recent-orders table stay a client widget below.
import AdminOverview from "@/components/dashboard/admin-overview";

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Platform overview</h1>
        <p className="mt-1 text-sm text-body">Revenue, users, products and orders across PixelMart.</p>
      </div>
      <AdminOverview />
    </div>
  );
}
