"use client";

// ProfileForm — shared by the buyer and seller profile pages.
// Safe fields only; role/status can never be changed here (server also blocks it).
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Loading, ErrorBox } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPatch, errorMessage } from "@/lib/api";

export interface Me {
  id: string;
  name: string;
  email: string;
  image: string;
  bio: string;
  role: string;
  status: string;
}

export default function ProfileForm() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    apiGet<{ user: Me }>("/api/users/me")
      .then((d) => alive && setMe(d.user))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!me) return;
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      const res = await apiPatch<{ user: Me }>("/api/users/me", {
        name: me.name,
        image: me.image,
        bio: me.bio,
      });
      setMe(res.user);
      setSaved(true);
      toast.success("Profile saved!");
      void authClient.getSession(); // refresh the cached session so the navbar shows the new name
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!me && !error) return <Loading label="Loading profile…" />;
  if (!me) return <ErrorBox message={error} />;

  return (
    <div className="max-w-lg space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My profile</h1>
        <p className="mt-1 text-sm text-body">
          Signed in as <span className="font-mono text-xs text-ink">{me.email}</span> · role:{" "}
          <span className="font-mono text-xs text-primary">{me.role}</span> · status:{" "}
          <span className="font-mono text-xs text-ink">{me.status}</span>
        </p>
      </div>

      <form onSubmit={save} className="space-y-4 rounded-lg border border-line bg-card p-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs font-semibold text-ink">Name</Label>
          <Input id="name" value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="image" className="text-xs font-semibold text-ink">Profile photo URL</Label>
          <Input id="image" value={me.image || ""} onChange={(e) => setMe({ ...me, image: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bio" className="text-xs font-semibold text-ink">Bio</Label>
          <Textarea id="bio" rows={3} value={me.bio || ""} onChange={(e) => setMe({ ...me, bio: e.target.value })} />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {saved && <p className="text-sm font-semibold text-primary">Profile saved.</p>}

        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </div>
  );
}
