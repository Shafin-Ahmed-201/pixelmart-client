// Purchases — order history with the digital products the buyer owns.
//
// Server Component: the heading is static, so it ships in the HTML; only the
// table (session data + pagination) stays a client widget below.
import BuyerOrders from "@/components/dashboard/buyer-orders";

export default function BuyerOrdersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My purchases</h1>
        <p className="mt-1 text-sm text-body">Complete order history, payment verification, and instant download links</p>
      </div>
      <BuyerOrders />
    </div>
  );
}
