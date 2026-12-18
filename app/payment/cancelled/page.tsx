// Payment cancelled — user came back from Stripe without paying.
import { XCircle } from "lucide-react";
import LinkButton from "@/components/ui/link-button";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <XCircle className="mx-auto h-14 w-14 text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-bold">Checkout cancelled</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        No charge was made — your cart is still waiting for you.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <LinkButton href="/checkout">Try again</LinkButton>
        <LinkButton href="/explore" variant="outline">
          Back to explore
        </LinkButton>
      </div>
    </div>
  );
}
