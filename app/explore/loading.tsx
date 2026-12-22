// Instant loading state for /explore while the route segment streams in.
import { ExploreSkeleton } from "@/components/skeletons";

export default function Loading() {
  return <ExploreSkeleton />;
}
