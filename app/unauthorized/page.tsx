// Unauthorized — shown when a user lacks the role for a page.
import LinkButton from "@/components/ui/link-button";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <section className="border-b border-line bg-card px-5 py-23 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-sm bg-blush px-3 py-1.5 font-mono text-xs font-medium text-crimson">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          403 · UNAUTHORIZED ACCESS
        </span>

        <h1 className="mt-5 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
          You do not have permission to access this route.
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-body sm:text-base">
          This section requires an Admin or Approved Seller role, or your account has been
          temporarily restricted by an administrator. If you think this is a mistake, contact
          support.
        </p>

        <div className="mt-6 rounded-lg border border-line bg-canvas p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-ink">Protected by role-based access</p>
            <span className="rounded-sm bg-mint px-2 py-1 font-mono text-xs font-medium text-primary">
              RBAC ENFORCED
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-body">
            Sign in with an account that holds the required role, or ask an administrator to
            update your access.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton
            href="/"
            className="h-11 rounded-md px-6 text-sm font-semibold text-primary-foreground"
          >
            Go home
          </LinkButton>
          <LinkButton
            href="/contact"
            variant="outline"
            className="h-11 rounded-md border-line bg-card px-6 text-sm font-semibold text-ink hover:bg-canvas"
          >
            Contact support
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
