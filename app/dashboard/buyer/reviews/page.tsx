// My reviews — edit or delete your own reviews.
//
// Server Component: the heading ships in the HTML; the data widget below stays client.
import BuyerReviews from "@/components/dashboard/buyer-reviews";

export default function BuyerReviewsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My reviews</h1>
        <p className="mt-1 text-sm text-body">Edit or remove the reviews you have written.</p>
      </div>
      <BuyerReviews />
    </div>
  );
}
