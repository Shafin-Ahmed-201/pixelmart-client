"use client";

// Shared loading spinner + error box used across pages (spec: proper loading/error states).
import { useRouter } from "next/navigation";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-body">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-center">
      <p className="font-medium text-destructive">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 text-sm underline text-destructive">
          Try again
        </button>
      )}
    </div>
  );
}

// Server Components cannot pass callbacks across the server/client boundary,
// so this variant retries by re-rendering the server tree (which re-runs the
// page's fetch). Same look, same behaviour as ErrorBox + onRetry.
export function ErrorRetry({ message }: { message: string }) {
  const router = useRouter();
  return <ErrorBox message={message} onRetry={() => router.refresh()} />;
}
