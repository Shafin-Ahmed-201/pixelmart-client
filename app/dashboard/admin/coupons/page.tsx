"use client";

// Coupons — admin CRUD (stored embedded in the settings document on the server).
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { TableWrap, Td, Th, StatusBadge } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiPost, apiPatch, apiDelete, errorMessage } from "@/lib/api";
import type { Coupon } from "@/lib/types";

const emptyForm = {
  code: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: "",
  expiresAt: "",
  usageLimit: "",
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Delete confirmation dialog state.
  const [deletingCode, setDeletingCode] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Ignore responses that land after the page has been left.
  const mounted = useRef(true);

  async function load() {
    try {
      const res = await apiGet<{ coupons: Coupon[] }>("/api/coupons");
      if (mounted.current) setCoupons(res.coupons);
    } catch (e) {
      if (mounted.current) setError((e as Error).message);
    }
  }

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await apiPost("/api/coupons", {
        code: form.code,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        expiresAt: form.expiresAt || null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      });
      setForm(emptyForm);
      setMessage("Coupon created.");
      toast.success(`Coupon ${form.code} created`);
      await load();
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(c: Coupon) {
    try {
      await apiPatch(`/api/coupons/${c.code}`, { isActive: !c.isActive });
      toast.success(c.isActive ? `Coupon ${c.code} disabled` : `Coupon ${c.code} enabled`);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function remove() {
    if (!deletingCode) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/coupons/${deletingCode}`);
      toast.success(`Coupon ${deletingCode} deleted`);
      setDeletingCode(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  if (!coupons && error) return <ErrorBox message={error} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Coupons</h1>
        <p className="mt-1 text-sm text-body">Create and manage discount codes for buyers.</p>
      </div>

      {/* Create form */}
      <form onSubmit={create} className="space-y-4 rounded-lg border border-line bg-card p-6">
        <h2 className="text-base font-bold text-ink">Create coupon</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <Label htmlFor="code" className="text-xs font-semibold text-ink">Code</Label>
            <Input
              id="code"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="SAVE20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type" className="text-xs font-semibold text-ink">Type</Label>
            <select
              id="type"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value as "percentage" | "fixed" })}
              className="h-9 w-full rounded-md border border-line bg-card px-3 text-sm text-ink"
            >
              <option value="percentage">Percentage %</option>
              <option value="fixed">Fixed $</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="value" className="text-xs font-semibold text-ink">Value</Label>
            <Input
              id="value"
              type="number"
              min={1}
              required
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expires" className="text-xs font-semibold text-ink">Expires</Label>
            <Input
              id="expires"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit" className="text-xs font-semibold text-ink">Usage limit</Label>
            <Input
              id="limit"
              type="number"
              min={1}
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              placeholder="∞"
            />
          </div>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {message && <p className="text-sm font-semibold text-primary">{message}</p>}
        <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create coupon"}</Button>
      </form>

      {/* List */}
      {!coupons ? (
        <TableSkeleton rows={6} columns={6} />
      ) : coupons.length === 0 ? (
        <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No coupons yet.</p>
      ) : (
        <TableWrap>
          <thead>
            <tr><Th>Code</Th><Th>Discount</Th><Th>Usage</Th><Th>Expires</Th><Th>Status</Th><Th>Actions</Th></tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.code} className="border-t">
                <Td className="font-mono text-xs font-semibold text-ink">{c.code}</Td>
                <Td className="font-mono text-xs text-ink">{c.discountType === "percentage" ? `${c.discountValue}%` : `$${c.discountValue}`}</Td>
                <Td className="font-mono text-xs">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</Td>
                <Td className="font-mono text-xs">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}</Td>
                <Td><StatusBadge status={c.isActive ? "active" : "blocked"} /></Td>
                <Td>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => void toggle(c)}>
                      {c.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => setDeletingCode(c.code)}>
                      Delete
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={deletingCode !== null}
        title="Delete this coupon?"
        message={`Coupon ${deletingCode ?? ""} will be removed permanently. Anyone using it will no longer get the discount.`}
        confirmText="Delete coupon"
        variant="danger"
        isLoading={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setDeletingCode(null)}
      />
    </div>
  );
}
