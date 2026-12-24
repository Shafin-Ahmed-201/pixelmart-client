// Coupons — admin CRUD (stored embedded in the settings document on the server).
//
// Server Component: the heading is static, so it ships in the HTML; only the
// create form, coupon list and delete dialog stay a client widget below.
import AdminCoupons from "@/components/dashboard/admin-coupons";

export default function AdminCouponsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Coupons</h1>
        <p className="mt-1 text-sm text-body">Create and manage discount codes for buyers.</p>
      </div>
      <AdminCoupons />
    </div>
  );
}
