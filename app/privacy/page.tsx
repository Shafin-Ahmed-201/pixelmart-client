// Privacy policy (static).
export const metadata = { title: "Privacy — PixelMart" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-14">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <p className="text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>

      <section className="space-y-2">
        <h2 className="font-semibold">What we collect</h2>
        <p className="text-sm text-muted-foreground">
          Your name, email, profile photo URL and any bio you add. For orders we store the products you
          bought and Stripe transaction ids — we never store card numbers.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">How we use it</h2>
        <p className="text-sm text-muted-foreground">
          To run your account, deliver purchases, prevent fraud and improve product recommendations.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Payments</h2>
        <p className="text-sm text-muted-foreground">
          Payments are processed by Stripe. PixelMart only receives payment confirmation and amounts.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Your rights</h2>
        <p className="text-sm text-muted-foreground">
          You can update your profile at any time and ask us to delete your account via the contact page.
        </p>
      </section>
    </div>
  );
}
