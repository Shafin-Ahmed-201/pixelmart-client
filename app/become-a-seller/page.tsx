"use client";

// Become a seller — a logged-in buyer submits an application (pending → approved/rejected).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Loading } from "@/components/status";
import { StatusBadge } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPost, errorMessage } from "@/lib/api";

interface Application {
  id: string;
  storeName: string;
  status: string;
  rejectionReason: string;
  createdAt: string;
}

export default function BecomeASellerPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;

  const [application, setApplication] = useState<Application | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({ storeName: "", storeDescription: "", website: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isPending && !session) router.replace(`/login?next=${encodeURIComponent("/become-a-seller")}`);
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;
    let alive = true;
    apiGet<{ application: Application | null }>("/api/seller-applications/me")
      .then((d) => alive && setApplication(d.application))
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [session]);

  if (isPending || !session) return <Loading label="Checking your session…" />;
  if (!loaded) return <Loading label="Loading your application…" />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await apiPost<{ application: Application }>("/api/seller-applications", form);
      setApplication(res.application);
      setDone(true);
      toast.success("Application submitted — we'll review it soon!");
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const isSeller = user?.role === "seller" || user?.role === "admin";

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-14">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Become a seller</h1>
        <p className="mt-2 text-muted-foreground">
          Open your own store, upload digital products and keep 90% of every sale.
        </p>
      </div>

      {isSeller ? (
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="font-medium">You&apos;re already a seller 🎉</p>
          <Link href="/dashboard/seller" className="mt-3 inline-block text-primary hover:underline">
            Go to your seller dashboard →
          </Link>
        </div>
      ) : application && application.status === "pending" ? (
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="font-medium">Application under review</p>
          <div className="mt-3 flex justify-center"><StatusBadge status="pending" /></div>
          <p className="mt-3 text-sm text-muted-foreground">
            We&apos;ll review your store soon — check back here for the result.
          </p>
        </div>
      ) : application && application.status === "rejected" ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6">
          <p className="font-medium text-destructive">Application rejected</p>
          <p className="mt-2 text-sm">Reason: {application.rejectionReason}</p>
          <p className="mt-3 text-sm text-muted-foreground">You can apply again with an updated store.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-xl border bg-card p-6">
          <div className="space-y-2">
            <Label htmlFor="storeName">Store name</Label>
            <Input
              id="storeName"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              placeholder="Pixel Studio"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="storeDescription">Store description</Label>
            <Textarea
              id="storeDescription"
              required
              rows={4}
              value={form.storeDescription}
              onChange={(e) => setForm({ ...form, storeDescription: e.target.value })}
              placeholder="What will you sell?"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website / portfolio (optional)</Label>
            <Input
              id="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://…"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={busy} className="w-full">
            {busy || done ? "Submitting…" : "Submit application"}
          </Button>
        </form>
      )}
    </div>
  );
}
