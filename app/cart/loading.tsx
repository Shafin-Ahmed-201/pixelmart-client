// Instant loading state for /cart while the route segment streams in.
import { CartSkeleton, OrderSummarySkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="bg-canvas px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <CartSkeleton rows={3} />
          <OrderSummarySkeleton />
        </div>
      </div>
    </div>
  );
}
