// Shared tiny table styling for dashboard tables.
export function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      className={`border-b border-border bg-muted/50 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-2 align-top text-sm ${className}`}>{children}</td>;
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
      <table className="w-full min-w-[560px] border-collapse [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-secondary/60">
        {children}
      </table>
    </div>
  );
}

// Pagination controls — same page/limit shape the API returns everywhere.
export function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm transition hover:bg-secondary disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm transition hover:bg-secondary disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "paid" || status === "approved" || status === "active"
      ? "bg-green-100 text-green-700"
      : status === "pending"
        ? "bg-amber-100 text-amber-700"
        : status === "blocked" || status === "rejected"
          ? "bg-red-100 text-red-700"
          : "bg-muted text-muted-foreground";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{status}</span>;
}
