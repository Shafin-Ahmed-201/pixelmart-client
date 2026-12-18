// Footer — includes the X (formerly Twitter) logo, not the old bird.
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground text-sm">P</span>
            PixelMart
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            The marketplace for digital products — made by creators, for creators.
          </p>
          {/* X logo */}
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PixelMart on X"
            className="mt-3 inline-block text-foreground opacity-80 transition hover:opacity-100"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Marketplace</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link className="hover:text-primary" href="/explore">Explore products</Link></li>
            <li><Link className="hover:text-primary" href="/become-a-seller">Become a seller</Link></li>
            <li><Link className="hover:text-primary" href="/about">About us</Link></li>
            <li><Link className="hover:text-primary" href="/contact">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Support</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link className="hover:text-primary" href="/terms">Terms of service</Link></li>
            <li><Link className="hover:text-primary" href="/privacy">Privacy policy</Link></li>
            <li><Link className="hover:text-primary" href="/contact">Help center</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">For buyers</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link className="hover:text-primary" href="/login">Sign in</Link></li>
            <li><Link className="hover:text-primary" href="/register">Create account</Link></li>
            <li><Link className="hover:text-primary" href="/dashboard/buyer">My purchases</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PixelMart. All rights reserved.
      </div>
    </footer>
  );
}
