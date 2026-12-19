// Terms of service (static).
import Link from "next/link";

export const metadata = { title: "Terms — PixelMart" };

export default function TermsPage() {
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
            <Link
              href="/privacy"
              className="flex h-10 items-center rounded-md border border-line bg-card px-4 text-sm font-semibold text-ink transition hover:border-primary hover:text-primary"
            >
              Privacy Policy
            </Link>
            <span
              aria-current="page"
              className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Terms &amp; Conditions
            </span>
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
            <p className="font-mono text-xs font-medium text-primary">DOCUMENT 02</p>
            <h1 className="mt-3 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
              Terms &amp; Conditions
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-body">
              The rules that apply when you buy, sell, or publish digital products on PixelMart.
            </p>
          </div>

          <section className="border-b border-line py-6">
            <h2 className="text-xl font-bold text-ink">1. Accounts</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              You must provide accurate information and keep your password safe. One account per
              person.
            </p>
          </section>

          <section className="border-b border-line py-6">
            <h2 className="text-xl font-bold text-ink">2. Buying</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              All prices are set by sellers. Payments are final once Stripe confirms the
              transaction.
            </p>
          </section>

          <section className="border-b border-line py-6">
            <h2 className="text-xl font-bold text-ink">3. Selling</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Sellers keep 90% of each sale; PixelMart keeps a 10% platform fee. Products must be
              reviewed before they appear publicly, and sellers must own the rights to everything
              they upload.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-xl font-bold text-ink">4. Moderation</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              We may reject products or remove reviews that violate these terms, with a stated
              reason.
            </p>
          </section>
        </article>
      </div>
    </section>
  );
}
