// Payment failed — payment did not complete.
import { XCircle } from "lucide-react";
import LinkButton from "@/components/ui/link-button";

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <XCircle className="mx-auto h-14 w-14 text-destructive" />
      <h1 className="mt-4 text-2xl font-bold">Payment failed</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Something went wrong while paying. Nothing was charged — please try again.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <LinkButton href="/checkout">Retry payment</LinkButton>
        <LinkButton href="/contact" variant="outline">
          Contact support
        </LinkButton>
      </div>
    </div>
  );
}
