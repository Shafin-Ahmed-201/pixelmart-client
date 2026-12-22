"use client";

// Sellers — review seller applications: approve (auto role seller) or reject with a reason.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiPatch, errorMessage } from "@/lib/api";

interface Application {
  id: string;
  name: string;
  email: string;
  storeName: string;
  storeDescription: string;
  status: string;
  rejectionReason: string;
  createdAt: string;
}

export default function AdminSellersPage() {
  const [apps, setApps] = useState<Application[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Decision dialogs — reject collects its required reason inside the modal.
  const [approving, setApproving] = useState<Application | null>(null);
  const [rejecting, setRejecting] = useState<Application | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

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

  function askReject(a: Application) {
    setReason("");
    setRejecting(a);
  }

  async function approve() {
    if (!approving) return;
    setBusy(true);
    try {
      await apiPatch(`/api/seller-applications/${approving.id}`, {
        status: "approved",
        rejectionReason: "",
      });
      toast.success("Seller approved — role updated to seller");
      setApproving(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Reject — the reason is typed in the modal and the confirm button stays
  // disabled until it is filled in, so it can never be submitted empty.
  async function confirmReject() {
    const trimmed = reason.trim();
    if (!rejecting || !trimmed) return toast.error("A rejection reason is required");
    setBusy(true);
    try {
      await apiPatch(`/api/seller-applications/${rejecting.id}`, {
        status: "rejected",
        rejectionReason: trimmed,
      });
      toast.success("Application rejected");
      setRejecting(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
  // `null` means "still fetching" — never flash the empty state before the first response.
  if (apps === null) return <TableSkeleton rows={6} columns={5} />;
  if (apps.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No seller applications.</p>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Seller applications</h1>
        <p className="mt-1 text-sm text-body">Approve new sellers or reject with a required reason.</p>
      </div>
      <TableWrap>
        <thead>
          <tr><Th>Applicant</Th><Th>Store</Th><Th>Status</Th><Th>Applied</Th><Th>Decision</Th></tr>
        </thead>
        <tbody>
          {apps.map((a) => (
            <tr key={a.id} className="border-t">
              <Td>
                <span className="font-semibold text-ink">{a.name}</span>
                <span className="block font-mono text-xs text-body">{a.email}</span>
              </Td>
              <Td>
                <span className="font-semibold text-ink">{a.storeName}</span>
                <span className="block max-w-[240px] text-xs text-body">{a.storeDescription}</span>
                {a.status === "rejected" && a.rejectionReason && (
                  <span className="mt-1 block text-xs text-destructive">Rejected: {a.rejectionReason}</span>
                )}
              </Td>
              <Td><StatusBadge status={a.status} /></Td>
              <Td className="font-mono text-xs">{new Date(a.createdAt).toLocaleDateString()}</Td>
              <Td>
                {a.status === "pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setApproving(a)}>Approve</Button>
                    <Button size="sm" variant="destructive" onClick={() => askReject(a)}>
                      Reject
                    </Button>
                  </div>
                ) : (
                  <span className="font-mono text-xs text-body">Decided</span>
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />

      {/* Approve — grants the seller role */}
      <ConfirmModal
        isOpen={approving !== null}
        title={`Approve ${approving?.name ?? ""}?`}
        message="They become a verified seller and can start publishing products straight away."
        confirmText="Approve"
        isLoading={busy}
        onConfirm={() => void approve()}
        onCancel={() => setApproving(null)}
      />

      {/* Reject — required reason lives inside the modal */}
      <ConfirmModal
        isOpen={rejecting !== null}
        title="Reject this application?"
        message={`“${rejecting?.storeName ?? ""}” will be declined and the applicant sees your reason.`}
        confirmText="Reject application"
        variant="danger"
        isLoading={busy}
        confirmDisabled={!reason.trim()}
        onConfirm={() => void confirmReject()}
        onCancel={() => setRejecting(null)}
      >
        <label htmlFor="application-reason" className="mb-2 block text-xs font-semibold text-ink">
          Rejection reason (required)
        </label>
        <Textarea
          id="application-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Why is this application being rejected?"
        />
        {!reason.trim() && (
          <p className="mt-1.5 text-xs text-body">Type a reason to enable the button.</p>
        )}
      </ConfirmModal>
    </div>
  );
}
