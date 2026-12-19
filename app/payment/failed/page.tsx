// Payment failed — payment did not complete.
import { XCircle } from "lucide-react";
import LinkButton from "@/components/ui/link-button";

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
      <div className="rounded-lg border border-line bg-card p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-blush text-crimson">
          <XCircle className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 inline-block rounded-sm bg-blush px-2 py-1 font-mono text-xs text-crimson">
          PAYMENT FAILED
        </p>
        <h1 className="mt-3 font-heading text-2xl font-bold text-ink">
          Payment failed
        </h1>
        <p className="mt-2 text-sm text-body">
          Something went wrong while paying. Nothing was charged — please try
          again.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <LinkButton href="/checkout" className="h-11">
            Retry payment
          </LinkButton>
          <LinkButton
            href="/contact"
            variant="outline"
            className="h-11 border-line bg-card text-ink hover:bg-canvas"
          >
            Contact support
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
