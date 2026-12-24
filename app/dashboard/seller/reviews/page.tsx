// Reviews on my products — read-only (only admins can remove with a reason).
// Server Component: the heading ships in the HTML; the data widget below stays client.
import SellerReviews from "@/components/dashboard/seller-reviews";

export default function SellerReviewsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Reviews on my products</h1>
        <p className="mt-1 text-sm text-body">What buyers are saying about your listings.</p>
      </div>
      <SellerReviews />
    </div>
  );
}
