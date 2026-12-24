// Sellers — review seller applications: approve (auto role seller) or reject with a reason.
//
// Server Component: the heading is static, so it ships in the HTML; only the
// application table (fetch, decision dialogs) stays a client widget below.
import AdminSellers from "@/components/dashboard/admin-sellers";

export default function AdminSellersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Seller applications</h1>
        <p className="mt-1 text-sm text-body">Approve new sellers or reject with a required reason.</p>
      </div>
      <AdminSellers />
    </div>
  );
}
