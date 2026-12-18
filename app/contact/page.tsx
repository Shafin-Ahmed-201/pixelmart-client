// Contact page (static).
export const metadata = { title: "Contact — PixelMart" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-14">
      <h1 className="text-3xl font-bold">Contact us</h1>
      <p className="text-muted-foreground">
        Questions about an order, a product or your seller application? We&apos;re here to help.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Email</h2>
          <a href="mailto:support@pixelmart.com" className="mt-1 block text-sm text-primary hover:underline">
            support@pixelmart.com
          </a>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">X (Twitter)</h2>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-primary hover:underline">
            @pixelmart
          </a>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Quick help</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>Payment issues: check your buyer dashboard → Purchases.</li>
          <li>Product not as described: contact us with your order id.</li>
          <li>Seller applications: usually reviewed within 2 business days.</li>
        </ul>
      </div>
    </div>
  );
}
