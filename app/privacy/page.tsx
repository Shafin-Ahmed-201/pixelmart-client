// Privacy policy (static).
import Link from "next/link";

export const metadata = { title: "Privacy — PixelMart" };

export default function PrivacyPage() {
  return (
    <section className="border-b border-line bg-card px-5 py-16 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
        {/* Left sidebar — document switcher */}
        <aside className="h-fit rounded-lg border border-line bg-canvas p-6 lg:sticky lg:top-20">
          <p className="font-mono text-xs font-medium text-primary">LEGAL &amp; COMPLIANCE</p>
          <p className="mt-3 font-heading text-2xl font-bold text-ink">PixelMart Policies</p>
          <p className="mt-2 font-mono text-xs text-body">
            Last updated: {new Date().getFullYear()}
          </p>

          <div className="mt-5 space-y-2">
            <span
              aria-current="page"
              className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Privacy Policy
            </span>
            <Link
              href="/terms"
              className="flex h-10 items-center rounded-md border border-line bg-card px-4 text-sm font-semibold text-ink transition hover:border-primary hover:text-primary"
            >
              Terms &amp; Conditions
            </Link>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <p className="text-xs font-semibold text-ink">Compliance Contact</p>
            <a
              href="mailto:legal@pixelmart.studio"
              className="mt-1 block break-all font-mono text-xs text-primary hover:underline"
            >
              legal@pixelmart.studio
            </a>
          </div>
        </aside>

        {/* Document body */}
        <article className="lg:col-span-2">
          <div className="border-b border-line pb-6">
            <p className="font-mono text-xs font-medium text-primary">DOCUMENT 01</p>
            <h1 className="mt-3 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
              Privacy Policy
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-body">
              How PixelMart collects, secures, and processes account, purchase, and creator asset
              information.
            </p>
          </div>

          <section className="border-b border-line py-6">
            <h2 className="text-xl font-bold text-ink">1. Information We Collect</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              We collect your name, email address, profile photo URL, and any bio you add when you
              register. For Sellers, we store submitted product metadata and private storage keys
              for downloadable digital files. For orders we store the products you bought and
              Stripe transaction ids — we never store card numbers.
            </p>
          </section>

          <section className="border-b border-line py-6">
            <h2 className="text-xl font-bold text-ink">2. Payment &amp; Gateway Security</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              All checkout transactions are processed by Stripe or SSLCommerz. PixelMart only
              receives payment confirmation and amounts — we never store raw credit card numbers,
              CVVs, or banking credentials.
            </p>
          </section>

          <section className="border-b border-line py-6">
            <h2 className="text-xl font-bold text-ink">3. How We Use It</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              To run your account, deliver purchases, prevent fraud, and improve product
              recommendations. Protected routes and API endpoints verify signed session tokens on
              the backend.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-xl font-bold text-ink">4. Your Rights</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              You can update your profile at any time and ask us to delete your account via the
              contact page.
            </p>
          </section>
        </article>
      </div>
    </section>
  );
}
