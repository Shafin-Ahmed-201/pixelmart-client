// About page (static).
export const metadata = { title: "About — PixelMart" };

const stats = [
  { value: "18,400+", label: "Verified Buyers", accent: false },
  { value: "87", label: "Curated Creators", accent: false },
  { value: "90%", label: "Creator Net Payout", accent: true },
  { value: "24h", label: "Review & Support SLA", accent: false },
];

const team = [
  {
    name: "Elena Vance",
    role: "Platform Lead & Trust",
    bio: "Oversees moderation, licensing, and creator payouts.",
  },
  {
    name: "Maya Lin",
    role: "Design Systems Curator",
    bio: "Reviews Figma kits, token specs, and accessibility.",
  },
  {
    name: "Marcus Cole",
    role: "Engineering Lead",
    bio: "Audits Next.js templates, Stripe webhooks, and AI search.",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* About hero — tinted band with eyebrow, headline and stat row */}
      <section className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <span className="inline-flex items-center rounded-sm bg-mint px-3 py-1.5 font-mono text-xs font-medium text-primary">
            ABOUT PIXELMART
          </span>

          <h1 className="mt-5 max-w-3xl font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-[1.1] text-ink">
            Built for independent creators and product teams.
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-body">
            PixelMart is a curated digital marketplace where designers and engineers publish
            production-ready UI kits, templates, and assets—keeping 90% of every verified sale.
          </p>

          {/* Stat row — white cards with mono numbers */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg border border-line bg-card p-5">
                <p
                  className={`font-mono text-2xl font-bold ${s.accent ? "text-primary" : "text-ink"}`}
                >
                  {s.value}
                </p>
                <p className="mt-1 text-xs font-semibold text-body">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For buyers / For sellers */}
      <section className="border-b border-line bg-card px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
            One marketplace, two sides
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-card p-6">
              <p className="font-mono text-xs font-medium text-primary">01</p>
              <h3 className="mt-2 text-base font-bold text-ink">For buyers</h3>
              <p className="mt-2 text-sm leading-relaxed text-body">
                Search, filter and discover products, pay securely with Stripe, and download
                instantly after checkout.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-card p-6">
              <p className="font-mono text-xs font-medium text-primary">02</p>
              <h3 className="mt-2 text-base font-bold text-ink">For sellers</h3>
              <p className="mt-2 text-sm leading-relaxed text-body">
                Apply to open a store, list products for review, and earn 90% of every verified
                sale.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-line bg-canvas p-6">
            <p className="text-sm leading-relaxed text-body">
              Every payment is verified server-side by Stripe, every product is moderated by our
              team, and every review comes from a real purchase.
            </p>
          </div>
        </div>
      </section>

      {/* People behind PixelMart */}
      <section className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs font-medium text-primary">CURATION &amp; TRUST</p>
          <h2 className="mt-3 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
            People Behind PixelMart
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="flex h-full items-start gap-4 rounded-lg border border-line bg-card p-6"
              >
                <span
                  aria-hidden="true"
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-md border border-line bg-mint font-mono text-lg font-bold text-primary"
                >
                  {member.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink">{member.name}</h3>
                  <p className="mt-1 font-mono text-xs font-medium text-primary">
                    {member.role}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-body">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
