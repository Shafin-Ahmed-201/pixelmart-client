"use client";

// Payment success — asks the backend to verify the Stripe session before celebrating.
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiPost } from "@/lib/api";
import { useCart } from "@/components/cart-context";
import { Loading } from "@/components/status";
import LinkButton from "@/components/ui/link-button";
import type { Order } from "@/lib/types";

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const cart = useCart();

  const [state, setState] = useState<"verifying" | "done" | "failed">("verifying");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const ran = useRef(false); // React strict mode may run the effect twice

  useEffect(() => {
    if (!sessionId || ran.current) return;
    ran.current = true;

    apiPost<{ order: Order }>("/api/payments/verify-session", { sessionId })
      .then((res) => {
        setOrder(res.order);
        setState("done");
        cart.clear(); // the cart is paid — clear it (navbar badge drops to 0)
      })
      .catch((e) => {
        setMessage((e as Error).message);
        setState("failed");
      });
  }, [sessionId, cart]); // `ran.current` keeps this to a single run

  if (state === "verifying") return <Loading label="Verifying your payment with Stripe…" />;

  if (state === "failed") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
        <div className="rounded-lg border border-line bg-card p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-blush text-crimson">
            <XCircle className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-4 inline-block rounded-sm bg-blush px-2 py-1 font-mono text-xs text-crimson">
            PAYMENT NOT VERIFIED
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold text-ink">
            Payment not verified
          </h1>
          <p className="mt-2 text-sm text-body">{message}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <LinkButton
              href="/checkout"
              variant="outline"
              className="h-11 border-line bg-card text-ink hover:bg-canvas"
            >
              Back to checkout
            </LinkButton>
            <LinkButton href="/dashboard/buyer/orders" className="h-11">
              My orders
            </LinkButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas">
    <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
      <div className="rounded-lg border border-line bg-card p-12 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-mint text-primary">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 inline-block rounded-sm bg-mint px-2 py-1 font-mono text-xs text-primary">
          PAYMENT VERIFIED · STRIPE
        </p>
        <h1 className="mt-3 font-heading text-2xl font-bold text-ink">
          Payment successful!
        </h1>
        <p className="mt-2 text-sm text-body">
          Your order {order ? `(#${order.id.slice(-6)}) ` : ""}has been verified and your files are ready.
        </p>
        <p className="mt-4 rounded-md bg-canvas px-4 py-3 font-mono text-sm font-bold text-ink">
          Total paid: ${(order?.finalAmount ?? 0).toFixed(2)}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <LinkButton href="/dashboard/buyer/orders" className="h-11">
            View my purchases
          </LinkButton>
          <LinkButton
            href="/explore"
            variant="outline"
            className="h-11 border-line bg-card text-ink hover:bg-canvas"
          >
            Keep browsing
          </LinkButton>
        </div>
      </div>
    </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
