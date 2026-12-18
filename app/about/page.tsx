// About page (static).
export const metadata = { title: "About — PixelMart" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14">
      <h1 className="text-3xl font-bold">About PixelMart</h1>
      <p className="text-muted-foreground">
        PixelMart is a multi-vendor marketplace where creators sell digital products directly to buyers —
        templates, icons, ebooks, presets, graphics, audio and more.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">For buyers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Search, filter and discover products, pay securely with Stripe, and download instantly after checkout.
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">For sellers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Apply to open a store, list products for review, and earn 90% of every verified sale.
          </p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Every payment is verified server-side by Stripe, every product is moderated by our team, and every
        review comes from a real purchase.
      </p>
    </div>
  );
}
