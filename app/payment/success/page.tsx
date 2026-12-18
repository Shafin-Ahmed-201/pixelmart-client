"use client";

// Payment success — asks the backend to verify the Stripe session before celebrating.
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiPost } from "@/lib/api";
import { Loading } from "@/components/status";
import LinkButton from "@/components/ui/link-button";
import type { Order } from "@/lib/types";

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";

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
        localStorage.removeItem("cart"); // the cart is paid — clear it
      })
      .catch((e) => {
        setMessage((e as Error).message);
        setState("failed");
      });
  }, [sessionId]);

  if (state === "verifying") return <Loading label="Verifying your payment with Stripe…" />;

  if (state === "failed") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <XCircle className="mx-auto h-14 w-14 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold">Payment not verified</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/checkout" variant="outline">
            Back to checkout
          </LinkButton>
          <LinkButton href="/dashboard/buyer/orders">My orders</LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
      <h1 className="mt-4 text-2xl font-bold">Payment successful!</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your order {order ? `(#${order.id.slice(-6)}) ` : ""}has been verified and your files are ready.
      </p>
      <p className="mt-1 text-sm font-medium">Total paid: ${(order?.finalAmount ?? 0).toFixed(2)}</p>
      <div className="mt-6 flex justify-center gap-3">
        <LinkButton href="/dashboard/buyer/orders">View my purchases</LinkButton>
        <LinkButton href="/explore" variant="outline">
          Keep browsing
        </LinkButton>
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
