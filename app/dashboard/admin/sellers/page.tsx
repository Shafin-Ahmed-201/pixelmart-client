"use client";

// Sellers — review seller applications: approve (auto role seller) or reject with a reason.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiGet, apiPatch, errorMessage } from "@/lib/api";

interface Application {
  id: string;
  name: string;
  email: string;
  storeName: string;
  storeDescription: string;
  website: string;
  status: string;
  rejectionReason: string;
  createdAt: string;
}

export default function AdminSellersPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ applications: Application[]; totalPages: number }>(
      `/api/seller-applications?page=${page}&limit=10`
    )
      .then((d) => {
        if (!alive) return;
        setApps(d.applications);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, reload]);

  async function decide(id: string, status: "approved" | "rejected") {
    if (status === "rejected" && !reasons[id]?.trim()) {
      return toast.error("A rejection reason is required");
    }
    try {
      await apiPatch(`/api/seller-applications/${id}`, {
        status,
        rejectionReason: status === "rejected" ? reasons[id] || "" : "",
      });
      toast.success(status === "approved" ? "Seller approved — role updated to seller" : "Application rejected");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e)); // e.g. "A rejection reason is required"
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
  if (apps.length === 0) return <p className="text-muted-foreground">No seller applications.</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Seller applications</h1>
      <TableWrap>
        <thead className="bg-muted/50">
          <tr><Th>Applicant</Th><Th>Store</Th><Th>Status</Th><Th>Applied</Th><Th>Decision</Th></tr>
        </thead>
        <tbody>
          {apps.map((a) => (
            <tr key={a.id} className="border-t">
              <Td>
                <span className="font-medium">{a.name}</span>
                <span className="block text-xs text-muted-foreground">{a.email}</span>
              </Td>
              <Td>
                <span className="font-medium">{a.storeName}</span>
                <span className="block max-w-[240px] text-xs text-muted-foreground">{a.storeDescription}</span>
                {a.status === "rejected" && a.rejectionReason && (
                  <span className="mt-1 block text-xs text-destructive">Rejected: {a.rejectionReason}</span>
                )}
              </Td>
              <Td><StatusBadge status={a.status} /></Td>
              <Td>{new Date(a.createdAt).toLocaleDateString()}</Td>
              <Td>
                {a.status === "pending" ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => decide(a.id, "approved")}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => decide(a.id, "rejected")}>
                        Reject
                      </Button>
                    </div>
                    <Input
                      placeholder="Rejection reason (required)"
                      value={reasons[a.id] || ""}
                      onChange={(e) => setReasons((r) => ({ ...r, [a.id]: e.target.value }))}
                      className="h-8"
                    />
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">Decided</span>
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
