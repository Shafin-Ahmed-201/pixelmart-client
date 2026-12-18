// Unauthorized — shown when a user lacks the role for a page.
import LinkButton from "@/components/ui/link-button";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <ShieldAlert className="mx-auto h-14 w-14 text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-bold">Unauthorized</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You don&apos;t have permission to view this page. If you think this is a mistake, contact support.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <LinkButton href="/">Go home</LinkButton>
        <LinkButton href="/contact" variant="outline">Contact support</LinkButton>
      </div>
    </div>
  );
}
