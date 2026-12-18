// Terms of service (static).
export const metadata = { title: "Terms — PixelMart" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-14">
      <h1 className="text-3xl font-bold">Terms of service</h1>
      <p className="text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>

      <section className="space-y-2">
        <h2 className="font-semibold">Accounts</h2>
        <p className="text-sm text-muted-foreground">
          You must provide accurate information and keep your password safe. One account per person.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Buying</h2>
        <p className="text-sm text-muted-foreground">
          All prices are set by sellers. Payments are final once Stripe confirms the transaction.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Selling</h2>
        <p className="text-sm text-muted-foreground">
          Sellers keep 90% of each sale; PixelMart keeps a 10% platform fee. Products must be reviewed
          before they appear publicly, and sellers must own the rights to everything they upload.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Moderation</h2>
        <p className="text-sm text-muted-foreground">
          We may reject products or remove reviews that violate these terms, with a stated reason.
        </p>
      </section>
    </div>
  );
}
