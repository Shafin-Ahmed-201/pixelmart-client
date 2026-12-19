// Shared tiny table styling for dashboard tables.
export function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      className={`border-b border-line bg-canvas px-4 py-3 text-left text-xs font-semibold text-body ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-top text-sm text-body ${className}`}>{children}</td>;
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full min-w-[640px] border-collapse [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-canvas/70">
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
        className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
      >
        Previous
      </button>
      <span className="font-mono text-xs text-body">
        Page {page} of {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

// Status pill palette straight from the design system.
export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "paid" || status === "approved" || status === "active"
      ? "bg-mint text-primary"
      : status === "pending"
        ? "bg-ash text-rust"
        : status === "blocked" || status === "rejected"
          ? "bg-blush text-crimson"
          : "bg-canvas text-body";
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 font-mono text-xs font-medium ${tone}`}>
      {status}
    </span>
  );
}
