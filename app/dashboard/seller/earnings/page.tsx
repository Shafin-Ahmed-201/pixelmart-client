// Earnings — monthly revenue bars (data pre-aggregated by the server).
// Server Component: the heading ships in the HTML; the data widget below stays client.
import SellerEarnings from "@/components/dashboard/seller-earnings";

export default function SellerEarningsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Earnings</h1>
        <p className="mt-1 text-sm text-body">Net revenue after the 10% platform fee, month by month.</p>
      </div>
      <SellerEarnings />
    </div>
  );
}
