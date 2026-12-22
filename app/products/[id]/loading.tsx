// Instant loading state for /products/[id] while the route segment streams in.
import { ProductDetailSkeleton } from "@/components/skeletons";

export default function Loading() {
  return <ProductDetailSkeleton />;
}
