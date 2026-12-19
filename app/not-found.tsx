// 404 — Next.js convention file.
import LinkButton from "@/components/ui/link-button";

export default function NotFound() {
  return (
    <section className="border-b border-line bg-shell px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[clamp(3rem,10vw,5rem)] font-bold leading-none text-primary">
          404
        </p>
        <h1 className="mt-5 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">
          The page you&apos;re looking for doesn&apos;t exist or was moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton href="/" className="h-11 rounded-md px-6 text-sm font-semibold text-primary-foreground">
            Go home
          </LinkButton>
          <LinkButton
            href="/explore"
            variant="outline"
            className="h-11 rounded-md border-line bg-card px-6 text-sm font-semibold text-ink hover:bg-canvas"
          >
            Browse products
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
