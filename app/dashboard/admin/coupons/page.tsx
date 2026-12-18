"use client";

// Coupons — admin CRUD (stored embedded in the settings document on the server).
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loading, ErrorBox } from "@/components/status";
import { TableWrap, Td, Th, StatusBadge } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

  async function load() {
    try {
      const res = await apiGet<{ coupons: Coupon[] }>("/api/coupons");
      setCoupons(res.coupons);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    void load();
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

  async function remove(code: string) {
    if (!confirm(`Delete coupon ${code}?`)) return;
    try {
      await apiDelete(`/api/coupons/${code}`);
      toast.success(`Coupon ${code} deleted`);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (!coupons && !error) return <Loading label="Loading coupons…" />;
  if (!coupons) return <ErrorBox message={error} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Coupons</h1>

      {/* Create form */}
      <form onSubmit={create} className="space-y-4 rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Create coupon</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <Label htmlFor="code">Code</Label>
            <Input
              id="code"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="SAVE20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value as "percentage" | "fixed" })}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="percentage">Percentage %</option>
              <option value="fixed">Fixed $</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="value">Value</Label>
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
            <Label htmlFor="expires">Expires</Label>
            <Input
              id="expires"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit">Usage limit</Label>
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
        {message && <p className="text-sm text-green-600">{message}</p>}
        <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create coupon"}</Button>
      </form>

      {/* List */}
      {coupons.length === 0 ? (
        <p className="text-muted-foreground">No coupons yet.</p>
      ) : (
        <TableWrap>
          <thead className="bg-muted/50">
            <tr><Th>Code</Th><Th>Discount</Th><Th>Usage</Th><Th>Expires</Th><Th>Status</Th><Th>Actions</Th></tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.code} className="border-t">
                <Td className="font-mono font-medium">{c.code}</Td>
                <Td>{c.discountType === "percentage" ? `${c.discountValue}%` : `$${c.discountValue}`}</Td>
                <Td>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</Td>
                <Td>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}</Td>
                <Td><StatusBadge status={c.isActive ? "active" : "blocked"} /></Td>
                <Td>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => void toggle(c)}>
                      {c.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => void remove(c.code)}>
                      Delete
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}
