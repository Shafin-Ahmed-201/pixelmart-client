"use client";

// Navbar — responsive, session-aware (never forces a logged-in user to /login).
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import LinkButton from "@/components/ui/link-button";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);

  const user = session?.user as { name?: string; image?: string; role?: string } | undefined;
  const role = user?.role || "buyer";
  const dashboardHref =
    role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/buyer";

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out — see you soon!");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-500 text-sm font-black text-white shadow-sm shadow-indigo-500/30">
            P
          </span>
          Pixel<span className="text-primary">Mart</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === l.href
                  ? "bg-primary/10 text-primary" // indigo active state
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span className="text-sm text-muted-foreground">…</span>
          ) : user ? (
            <>
              <LinkButton variant="ghost" href={dashboardHref} className="text-primary hover:bg-secondary">
                Dashboard
              </LinkButton>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <LinkButton variant="ghost" href="/login">
                Login
              </LinkButton>
              <LinkButton href="/register">Sign up</LinkButton>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="rounded-md p-2 md:hidden" aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="space-y-1 border-t px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-2 py-2 text-sm font-medium ${
                pathname === l.href ? "bg-primary/10 text-primary" : "hover:bg-secondary"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            {user ? (
              <>
                <LinkButton href={dashboardHref} size="sm" className="flex-1" onClick={() => setOpen(false)}>
                  Dashboard
                </LinkButton>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setOpen(false);
                    handleLogout();
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <LinkButton href="/login" size="sm" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                  Login
                </LinkButton>
                <LinkButton href="/register" size="sm" className="flex-1" onClick={() => setOpen(false)}>
                  Sign up
                </LinkButton>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
