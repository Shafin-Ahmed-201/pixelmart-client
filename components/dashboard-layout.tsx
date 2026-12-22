"use client";

// DashboardLayout — shared shell for buyer/seller/admin dashboards.
// Guards: must be logged in (session persists across reloads) and have the right role.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LogOut, Menu, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Loading } from "@/components/status";
import PixelMark from "@/components/pixel-mark";

export interface DashboardLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const roleLabels: Record<string, string> = {
  seller: "SELLER STUDIO",
  buyer: "BUYER PORTAL",
  admin: "ADMIN CONSOLE",
};

const roleTitles: Record<string, string> = {
  seller: "Verified Seller",
  buyer: "Verified Buyer",
  admin: "Administrator",
};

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
  const user = session?.user as
    | { name?: string; email?: string; image?: string; role?: string }
    | undefined;
  const userRole = user?.role || "buyer";
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setMenuOpen(false), [pathname]);

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out — see you soon!");
    router.push("/");
    router.refresh();
  }

  if (isPending || !session) return <Loading label="Checking your session…" />;
  if (userRole !== role && userRole !== "admin") return <Loading label="Redirecting…" />;

  const activeLabel = links.find((l) => l.href === pathname)?.label || title;
  const roleLabel = roleLabels[userRole] || "BUYER PORTAL";

  const navItems = links.map((l) => {
    const active = pathname === l.href;
    return (
      <Link
        key={l.href}
        href={l.href}
        className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors [&>svg]:h-5 [&>svg]:w-5 ${
          active
            ? "bg-mint text-primary"
            : "text-body hover:bg-canvas hover:text-ink"
        }`}
      >
        {l.icon}
        {l.label}
      </Link>
    );
  });

  const profile = (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-canvas font-mono text-sm font-bold text-primary">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            (user?.name || user?.email || "U").charAt(0).toUpperCase()
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{user?.name || "Account"}</p>
          <p className="truncate font-mono text-xs text-primary">
            {roleTitles[userRole] || "Verified Buyer"}
          </p>
        </div>
      </div>
      <button
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink transition hover:bg-mint"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Logout
      </button>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full bg-card">
      {/* Desktop sidebar — 256px, hairline border */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r border-line bg-card lg:flex">
        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
          <PixelMark size={26} />
          <div className="min-w-0">
            <p className="font-heading text-base font-bold leading-none text-ink">PixelMart</p>
            <p className="mt-1 font-mono text-xs text-primary">{roleLabel}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">{navItems}</nav>
        <div className="border-t border-line p-4">{profile}</div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top dashboard header */}
        <header className="sticky top-16 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-shell px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-md p-2 text-ink transition hover:bg-mint lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="lg:hidden">
              <PixelMark size={24} />
            </span>
            <p className="truncate font-heading text-xl font-bold text-ink">{activeLabel}</p>
          </div>
          <span className="hidden shrink-0 rounded-sm bg-mint px-2 py-1 font-mono text-xs text-primary sm:inline-block">
            {roleLabel}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-card">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-4">
              <div className="flex items-center gap-2.5">
                <PixelMark size={26} />
                <div>
                  <p className="font-heading text-base font-bold leading-none text-ink">PixelMart</p>
                  <p className="mt-1 font-mono text-xs text-primary">{roleLabel}</p>
                </div>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close dashboard menu"
                className="rounded-md p-2 text-ink transition hover:bg-mint"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">{navItems}</nav>
            <div className="border-t border-line p-4">{profile}</div>
          </div>
        </div>
      )}
    </div>
  );
}
