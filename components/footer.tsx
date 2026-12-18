// Footer — dark slate contrast block, includes the X (formerly Twitter) logo.
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg text-white">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-500 text-sm text-white">
              P
            </span>
            PixelMart
          </div>
          <p className="mt-2 text-sm text-slate-400">
            The marketplace for digital products — made by creators, for creators.
          </p>
          {/* X logo */}
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PixelMart on X"
            className="mt-3 inline-block text-slate-300 transition hover:text-white"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Marketplace</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-white" href="/explore">Explore products</Link></li>
            <li><Link className="transition hover:text-white" href="/become-a-seller">Become a seller</Link></li>
            <li><Link className="transition hover:text-white" href="/about">About us</Link></li>
            <li><Link className="transition hover:text-white" href="/contact">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Support</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-white" href="/terms">Terms of service</Link></li>
            <li><Link className="transition hover:text-white" href="/privacy">Privacy policy</Link></li>
            <li><Link className="transition hover:text-white" href="/contact">Help center</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">For buyers</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-white" href="/login">Sign in</Link></li>
            <li><Link className="transition hover:text-white" href="/register">Create account</Link></li>
            <li><Link className="transition hover:text-white" href="/dashboard/buyer">My purchases</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PixelMart. All rights reserved.
      </div>
    </footer>
  );
}
