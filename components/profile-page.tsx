"use client";

// ProfilePage — the one profile screen shared by the buyer, seller and admin
// dashboards. Photos are uploaded to imgBB; everything else is saved through
// PATCH /api/users/me (safe fields only — role and status can never change here).
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Image as ImageIcon, Save, Upload, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ErrorBox } from "@/components/status";
import { ProfileSkeleton } from "@/components/skeletons";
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
  phone: string;
  area: string;
  role: string;
  status: string;
}

// Avatar rules before anything is sent to imgBB.
const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const AVATAR_MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export default function ProfilePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false); // saving the form
  const [uploading, setUploading] = useState(false); // uploading a photo
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    apiGet<{ user: Me }>("/api/users/me")
      .then((d) => alive && setMe(d.user))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  // Pick a photo → validate it → upload to imgBB → store data.url on the profile.
  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again later
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WebP image");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("That image is bigger than 8 MB");
      return;
    }

    const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!key) {
      toast.error("Image upload is not configured on this server");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error?.message || "Upload failed");
      }

      const url = data.data.url as string;
      // Save the new photo straight away so it is stored even if the form is never submitted.
      const saved = await apiPatch<{ user: Me }>("/api/users/me", { image: url });
      setMe(saved.user);
      toast.success("Profile photo updated");
      void authClient.getSession(); // refresh the cached session → navbar avatar
    } catch (err) {
      toast.error(`Couldn't upload the photo: ${errorMessage(err)}`);
    } finally {
      setUploading(false);
    }
  }

  // The × button on the preview — the removal is applied when you save changes.
  function clearPhoto() {
    setMe((m) => (m ? { ...m, image: "" } : m));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!me) return;
    if (!me.name.trim()) {
      toast.error("Full name is required");
      return;
    }

    setBusy(true);
    try {
      const res = await apiPatch<{ user: Me }>("/api/users/me", {
        name: me.name.trim(),
        image: me.image,
        bio: me.bio,
        phone: me.phone,
        area: me.area,
      });
      setMe(res.user);
      toast.success("Profile saved!");
      void authClient.getSession(); // refresh the cached session → navbar name/avatar
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!me && !error) return <ProfileSkeleton />;
  if (!me) return <ErrorBox message={error} />;

  const roleLabel = me.role.charAt(0).toUpperCase() + me.role.slice(1); // Buyer / Seller / Admin
  const initial = (me.name || me.email || "U").charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Profile</h1>
        <p className="mt-1 text-sm text-body">How you appear across PixelMart.</p>
      </div>

      {/* Summary card */}
      <section className="flex flex-col gap-4 rounded-lg border border-line bg-card p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-canvas font-mono text-2xl font-bold text-primary">
          {me.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- user uploaded avatar
            <img
              src={me.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            initial
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              {me.name || "Your name"}
            </h2>
            <span className="rounded-sm bg-mint px-2 py-1 font-mono text-xs font-semibold text-primary">
              {roleLabel}
            </span>
          </div>
          <p className="mt-1 truncate text-sm text-body">{me.email}</p>
          <p className="mt-2 text-xs text-placeholder">
            Role: {me.role} · email changes are not possible here
          </p>
        </div>
      </section>

      {/* Personal details */}
      <form onSubmit={save} className="rounded-lg border border-line bg-card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-ink">Personal details</h2>

        <div className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs font-semibold text-ink">
              Full name *
            </Label>
            <Input
              id="name"
              required
              value={me.name}
              onChange={(e) => setMe({ ...me, name: e.target.value })}
              placeholder="Jane Doe"
            />
          </div>

          {/* Phone + area: side by side on desktop, stacked on mobile */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-xs font-semibold text-ink">
                Phone
              </Label>
              <Input
                id="phone"
                value={me.phone || ""}
                onChange={(e) => setMe({ ...me, phone: e.target.value })}
                placeholder="+1 555 000 1234"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="area" className="text-xs font-semibold text-ink">
                Area / city
              </Label>
              <Input
                id="area"
                value={me.area || ""}
                onChange={(e) => setMe({ ...me, area: e.target.value })}
                placeholder="Lisbon, Portugal"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio" className="text-xs font-semibold text-ink">
              Bio
            </Label>
            <Textarea
              id="bio"
              rows={3}
              value={me.bio || ""}
              onChange={(e) => setMe({ ...me, bio: e.target.value })}
              placeholder="A short line about you"
            />
          </div>
        </div>

        {/* Avatar upload (imgBB) */}
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-xs font-semibold text-ink">Profile photo</p>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            {/* Square preview with a small × to clear the image */}
            <div className="relative">
              <span className="grid h-24 w-24 place-items-center overflow-hidden rounded-lg border border-line bg-canvas text-placeholder">
                {me.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- user uploaded avatar
                  <img
                    src={me.image}
                    alt="Profile photo preview"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-7 w-7" aria-hidden="true" />
                )}
              </span>

              {me.image && (
                <button
                  type="button"
                  onClick={clearPhoto}
                  aria-label="Remove profile photo"
                  className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-card text-ink shadow-sm transition hover:bg-blush hover:text-crimson"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Hidden file input behind the button */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={onFileChange}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="border-line bg-card font-semibold text-ink hover:bg-canvas"
              >
                {uploading ? (
                  <span className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                      aria-hidden="true"
                    />
                    Uploading…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Upload avatar
                  </span>
                )}
              </Button>
              <span className="text-xs text-body">JPG/PNG up to 8 MB</span>
            </div>
          </div>
        </div>

        {/* Save — bottom right */}
        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={busy || uploading}>
            {busy ? (
              "Saving…"
            ) : (
              <span className="flex items-center gap-2">
                <Save className="h-4 w-4" aria-hidden="true" />
                Save changes
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
