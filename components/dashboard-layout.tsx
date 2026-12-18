"use client";

// DashboardLayout — shared shell for buyer/seller/admin dashboards.
// Guards: must be logged in (session persists across reloads) and have the right role.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { Loading } from "@/components/status";

export interface DashboardLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export default function DashboardLayout({
  role,
  links,
  title,
  children,
}: {
  role: "buyer" | "seller" | "admin";
  links: DashboardLink[];
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  const userRole = user?.role || "buyer";

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`); // session persists → comes back here
      return;
    }
    // Admins may open every dashboard; otherwise the role must match.
    if (userRole !== role && userRole !== "admin") {
      router.replace("/unauthorized");
    }
  }, [isPending, session, userRole, role, pathname, router]);

  if (isPending || !session) return <Loading label="Checking your session…" />;
  if (userRole !== role && userRole !== "admin") return <Loading label="Redirecting…" />;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-60">
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {title}
          </p>
          <nav className="flex flex-row flex-wrap gap-1 lg:flex-col">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-sm shadow-indigo-500/30"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {l.icon}
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
