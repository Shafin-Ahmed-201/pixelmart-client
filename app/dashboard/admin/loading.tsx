// Instant loading state for the admin dashboard segment while its route chunk loads.
import { DashboardSkeleton } from "@/components/skeletons";

export default function Loading() {
  return <DashboardSkeleton />;
}
