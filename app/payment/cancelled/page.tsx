// Payment cancelled — user came back from Stripe without paying.
import { XCircle } from "lucide-react";
import LinkButton from "@/components/ui/link-button";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
      <div className="rounded-lg border border-line bg-card p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-ash text-rust">
          <XCircle className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 inline-block rounded-sm bg-ash px-2 py-1 font-mono text-xs text-rust">
          CHECKOUT CANCELLED
        </p>
        <h1 className="mt-3 font-heading text-2xl font-bold text-ink">
          Checkout cancelled
        </h1>
        <p className="mt-2 text-sm text-body">
          No charge was made — your cart and coupon code remain saved, so you
          can retry whenever you&apos;re ready.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <LinkButton href="/checkout" className="h-11">
            Try again
          </LinkButton>
          <LinkButton
            href="/explore"
            variant="outline"
            className="h-11 border-line bg-card text-ink hover:bg-canvas"
          >
            Back to explore
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
