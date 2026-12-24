// Wishlist — saved approved products ($addToSet / $pull on the user document).
//
// Server Component: the heading ships in the HTML; the data widget below stays client.
import BuyerWishlist from "@/components/dashboard/buyer-wishlist";

export default function WishlistPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My wishlist</h1>
        <p className="mt-1 text-sm text-body">Saved products you can come back to any time.</p>
      </div>
      <BuyerWishlist />
    </div>
  );
}
