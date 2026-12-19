// Footer — white design-system block: brand column, link columns, mono bottom bar.
import Link from "next/link";
import PixelMark from "@/components/pixel-mark";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-card text-body">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
        {/* Brand */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <PixelMark size={24} />
            <span className="font-heading text-xl font-bold text-ink">PixelMart</span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-body">
            Multi-vendor digital product marketplace for website templates, UI kits,
            source-code packages, illustrations, and creative assets.
          </p>
          {/* X logo */}
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PixelMart on X"
            className="mt-4 inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink transition hover:bg-mint"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">Marketplace</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-primary" href="/">Home</Link></li>
            <li><Link className="transition hover:text-primary" href="/explore">Explore Products</Link></li>
            <li><Link className="transition hover:text-primary" href="/become-a-seller">Become a Seller</Link></li>
            <li><Link className="transition hover:text-primary" href="/about">About &amp; Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">Legal &amp; Connect</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-primary" href="/terms">Terms &amp; Conditions</Link></li>
            <li><Link className="transition hover:text-primary" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="transition hover:text-primary" href="/contact">Help center</Link></li>
            <li>
              <a
                href="mailto:hello@pixelmart.studio"
                className="font-mono text-xs text-body transition hover:text-primary"
              >
                hello@pixelmart.studio
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">Account</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-primary" href="/login">Sign in</Link></li>
            <li><Link className="transition hover:text-primary" href="/register">Create account</Link></li>
            <li><Link className="transition hover:text-primary" href="/dashboard/buyer">My purchases</Link></li>
          </ul>
        </div>
      </div>

      {/* Mono bottom bar */}
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 font-mono text-xs text-body sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} PixelMart. All rights reserved.</span>
          <span>Built for independent creators</span>
        </div>
      </div>
    </footer>
  );
}
