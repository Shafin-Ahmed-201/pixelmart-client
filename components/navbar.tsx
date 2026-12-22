"use client";

// Navbar — responsive, session-aware (never forces a logged-in user to /login).
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTheme } from "next-themes";
import { Moon, ShoppingCart, Sun } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useCart } from "@/components/cart-context";
import { Button } from "@/components/ui/button";
import LinkButton from "@/components/ui/link-button";
import PixelMark from "@/components/pixel-mark";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Live item count on the cart icon (hidden entirely when the cart is empty).
function CartLink({ count, className = "" }: { count: number; className?: string }) {
  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${count} item${count === 1 ? "" : "s"}`}
      className={`relative rounded-md p-2.5 text-ink transition hover:bg-mint ${className}`}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-orange px-1 font-mono text-[10px] font-bold leading-4 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

// Sun/Moon switch. next-themes (already a dependency) saves the choice in
// localStorage and toggles the `dark` class on <html> — every colour token in
// globals.css is keyed off that class, so the whole app follows at once.
function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Only read the theme after mount so the server HTML and the first client
  // render match — no hydration warning, no icon flash.
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="rounded-md p-2.5 text-ink transition hover:bg-mint"
    >
      {isDark ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const { count } = useCart();

  const user = session?.user as
    | { name?: string; email?: string; image?: string; role?: string }
    | undefined;
  const role = user?.role || "buyer";
  const dashboardHref =
    role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/buyer";

  // Avatar + name (Google photo when there is one, first letter otherwise).
  // `nameClassName` lets each spot decide when the name has room to show.
  function identity(nameClassName = "") {
    if (!user) return null;
    return (
      <span className="flex min-w-0 items-center gap-2" title={user.name || user.email}>
        <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-canvas font-mono text-xs font-bold text-primary">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- Google avatar URL
            <img
              src={user.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            (user.name || user.email || "U").charAt(0).toUpperCase()
          )}
        </span>
        <span className={`min-w-0 truncate text-sm font-semibold text-ink ${nameClassName}`}>
          {user.name || user.email}
        </span>
      </span>
    );
  }

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out — see you soon!");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-shell">
      <div className="mx-auto flex h-16 max-w-360 items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <PixelMark size={28} />
          <span className="font-heading text-xl font-bold tracking-tight text-ink">
            PixelMart
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                pathname === l.href
                  ? "text-primary" // active link is teal
                  : "text-body hover:text-primary"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Theme toggle + cart + account actions + mobile toggle */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <CartLink count={count} />

          <div className="hidden items-center gap-2 md:flex">
            {isPending ? (
              <span className="text-sm text-body">…</span>
            ) : user ? (
              <>
                {identity("hidden max-w-[8rem] xl:block")}
                <LinkButton variant="ghost" href={dashboardHref} className="text-primary hover:bg-mint">
                  Dashboard
                </LinkButton>
                <Button variant="outline" onClick={handleLogout} className="border-line bg-card text-ink hover:bg-canvas">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <LinkButton
                  variant="outline"
                  href="/login"
                  className="border-line bg-card px-4 text-ink hover:bg-canvas"
                >
                  Login
                </LinkButton>
                <LinkButton href="/register" className="bg-primary px-4 text-primary-foreground hover:bg-primary-dark">
                  Register
                </LinkButton>
              </>
            )}
          </div>

          {/* Mobile toggle — ≥40px touch target */}
          <button
            className="rounded-md p-2.5 text-ink transition hover:bg-mint md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="space-y-1 border-t border-line bg-shell px-4 py-3 md:hidden">
          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between rounded-md px-3 py-3 text-sm font-semibold text-body hover:bg-canvas"
          >
            <span className="flex items-center gap-3">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              Cart
            </span>
            {count > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-orange px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block rounded-md px-3 py-3 text-sm font-semibold ${
                pathname === l.href ? "bg-mint text-primary" : "text-body hover:bg-canvas"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {user && <div className="flex items-center pt-2">{identity("flex-1")}</div>}
          <div className="flex gap-2 pt-2">
            {user ? (
              <>
                <LinkButton href={dashboardHref} size="sm" className="h-10 flex-1" onClick={() => setOpen(false)}>
                  Dashboard
                </LinkButton>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 flex-1 border-line bg-card text-ink"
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
                <LinkButton
                  href="/login"
                  size="sm"
                  variant="outline"
                  className="h-10 flex-1 border-line bg-card text-ink"
                  onClick={() => setOpen(false)}
                >
                  Login
                </LinkButton>
                <LinkButton href="/register" size="sm" className="h-10 flex-1 bg-primary text-primary-foreground" onClick={() => setOpen(false)}>
                  Register
                </LinkButton>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
