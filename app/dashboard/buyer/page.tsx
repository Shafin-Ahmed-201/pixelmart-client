// Buyer overview — stats come from MongoDB aggregations (/api/dashboard/buyer).
//
// Server Component: the heading ships in the HTML; the data widget below stays client.
import BuyerOverview from "@/components/dashboard/buyer-overview";

export default function BuyerOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-body">Your purchases, downloads and reviews in one place.</p>
      </div>
      <BuyerOverview />
    </div>
  );
}
