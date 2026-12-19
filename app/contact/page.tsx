// Contact page (static).
import { AtSign, Clock3, Mail } from "lucide-react";

export const metadata = { title: "Contact — PixelMart" };

const channels = [
  {
    icon: Mail,
    title: "Email",
    href: "mailto:support@pixelmart.com",
    label: "support@pixelmart.com",
    external: false,
  },
  {
    icon: AtSign,
    title: "X (Twitter)",
    href: "https://x.com",
    label: "@pixelmart",
    external: true,
  },
];

export default function ContactPage() {
  return (
    <div>
      {/* Contact hero */}
      <section className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <span className="inline-flex items-center rounded-sm bg-mint px-3 py-1.5 font-mono text-xs font-medium text-primary">
            CONTACT
          </span>
          <h1 className="mt-5 max-w-3xl font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-[1.1] text-ink">
            Contact us
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-body">
            Questions about an order, a product or your seller application? We&apos;re here to
            help.
          </p>
        </div>
      </section>

      {/* Direct channels + quick help */}
      <section className="border-b border-line bg-card px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-2">
          {/* Direct channels */}
          <div className="rounded-lg border border-line bg-card p-6">
            <p className="font-mono text-xs font-medium text-primary">DIRECT CHANNELS</p>
            <h2 className="mt-3 text-xl font-bold text-ink">Get in touch</h2>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Questions about an order, a seller application, or enterprise licensing? Reach our
              team directly.
            </p>

            <ul className="mt-6 space-y-4">
              {channels.map((c) => (
                <li key={c.title} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-mint text-primary"
                  >
                    <c.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">{c.title}</p>
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="mt-0.5 block break-all font-mono text-xs text-primary hover:underline"
                    >
                      {c.label}
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-canvas px-4 py-3">
              <span className="flex items-center gap-2 text-sm text-ink">
                <Clock3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                Average response time
              </span>
              <span className="font-mono text-xs font-medium text-primary">&lt; 4 HOURS</span>
            </div>
          </div>

          {/* Quick help */}
          <div className="rounded-lg border border-line bg-card p-6">
            <p className="font-mono text-xs font-medium text-primary">SELF SERVICE</p>
            <h2 className="mt-3 text-xl font-bold text-ink">Quick help</h2>
            <ul className="mt-5 space-y-4">
              <li className="border-b border-line pb-4 text-sm leading-relaxed text-body">
                <span className="block text-xs font-semibold text-ink">Payment issues</span>
                Check your buyer dashboard → Purchases.
              </li>
              <li className="border-b border-line pb-4 text-sm leading-relaxed text-body">
                <span className="block text-xs font-semibold text-ink">
                  Product not as described
                </span>
                Contact us with your order id.
              </li>
              <li className="text-sm leading-relaxed text-body">
                <span className="block text-xs font-semibold text-ink">Seller applications</span>
                Usually reviewed within 2 business days.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
