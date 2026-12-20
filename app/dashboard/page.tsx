"use client";

// /dashboard — the "where should I go?" route.
// Google sign-in lands here because the role is only known after the session
// exists, so this page reads the session and forwards to the right dashboard.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Loading } from "@/components/status";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as { role?: string } | undefined;
  const role = user?.role || "buyer";

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(`/login?next=${encodeURIComponent("/dashboard")}`);
      return;
    }

    router.replace(
      role === "admin"
        ? "/dashboard/admin"
        : role === "seller"
          ? "/dashboard/seller"
          : "/dashboard/buyer"
    );
  }, [isPending, session, role, router]);

  if (isPending || !session) return <Loading label="Checking your session…" />;
  return <Loading label="Taking you to your dashboard…" />;
}
