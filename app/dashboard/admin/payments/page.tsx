// Payments — verified Stripe transactions with the 10/90 split.
//
// Server Component: the heading is static, so it ships in the HTML; only the
// totals, transaction table and pager stay a client widget below.
import AdminPayments from "@/components/dashboard/admin-payments";

export default function AdminPaymentsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Payments</h1>
        <p className="mt-1 text-sm text-body">Read-only gateway validation logs (Stripe &amp; SSLCommerz)</p>
      </div>
      <AdminPayments />
    </div>
  );
}
