// Root loading UI — shown while the home page (and any other route without its
// own loading.tsx) streams in from the server. Mirrors the real hero + first
// content bands so the switch to real content is seamless.
import { HomeSkeleton } from "@/components/skeletons";

export default function Loading() {
  return <HomeSkeleton />;
}
