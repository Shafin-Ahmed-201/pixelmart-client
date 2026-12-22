// Instant loading state for /checkout while the route segment streams in.
import { CartSkeleton, OrderSummarySkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="bg-canvas px-5 py-15 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <CartSkeleton rows={3} />
          <OrderSummarySkeleton />
        </div>
      </div>
    </div>
  );
}
