// My products — status, rejection reasons, delete.
// Server Component: the heading ships in the HTML; the data widget below stays client.
import SellerProducts from "@/components/dashboard/seller-products";
import LinkButton from "@/components/ui/link-button";

export default function SellerProductsPage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">My products</h1>
          <p className="mt-1 text-sm text-body">Track approval status, sales, and Admin moderation feedback.</p>
        </div>
        <LinkButton href="/dashboard/seller/products/new">Add product</LinkButton>
      </div>
      <SellerProducts />
    </div>
  );
}
