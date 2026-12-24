// Sales — paid orders containing my products, with the earnings split.
// Server Component: the heading ships in the HTML; the data widget below stays client.
import SellerSales from "@/components/dashboard/seller-sales";

export default function SellerSalesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Sales</h1>
        <p className="mt-1 text-sm text-body">Paid orders containing your items, with the earnings split.</p>
      </div>
      <SellerSales />
    </div>
  );
}
