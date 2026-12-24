// Seller overview — aggregation stats from /api/dashboard/seller.
// Server Component: the heading ships in the HTML; the data widget below stays client.
import SellerOverview from "@/components/dashboard/seller-overview";
import LinkButton from "@/components/ui/link-button";

export default function SellerOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">Seller overview</h1>
          <p className="mt-1 text-sm text-body">Sales, earnings and product performance at a glance.</p>
        </div>
        <LinkButton href="/dashboard/seller/products/new">Add product</LinkButton>
      </div>
      <SellerOverview />
    </div>
  );
}
