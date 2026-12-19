"use client";

// Add product — starts as `pending` until an admin approves it.
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiPost, errorMessage } from "@/lib/api";

const categories = ["Templates", "Icons", "Ebooks", "Presets", "Graphics", "Audio", "Software", "Courses"];
const fileTypes = ["PDF", "PNG", "SVG", "PSD", "ZIP", "MP3", "MP4", "EPUB"];

export default function AddProductPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: categories[0],
    fileType: fileTypes[0],
    tags: "",
    thumbnail: "",
    previewUrl: "",
    fileKey: "",
    discountPercent: "0",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await apiPost("/api/products", {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        fileType: form.fileType,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        thumbnail: form.thumbnail,
        previewUrl: form.previewUrl,
        fileKey: form.fileKey, // storage identifier only — files stay private
        discountPercent: Number(form.discountPercent) || 0,
      });
      toast.success("Product submitted for review!");
      router.push("/dashboard/seller/products");
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Add a product</h1>
        <p className="mt-1 text-sm text-body">
          New products are reviewed by an admin before going live (status: pending).
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-lg border border-line bg-card p-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs font-semibold text-ink">Name</Label>
          <Input id="name" required value={form.name} onChange={set("name")} placeholder="Minimalist Resume Template" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description" className="text-xs font-semibold text-ink">Description</Label>
          <Textarea id="description" required rows={5} value={form.description} onChange={set("description")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="price" className="text-xs font-semibold text-ink">Price (USD)</Label>
            <Input id="price" type="number" min={0} step="0.01" required value={form.price} onChange={set("price")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category" className="text-xs font-semibold text-ink">Category</Label>
            <select id="category" value={form.category} onChange={set("category")} className="h-9 w-full rounded-md border border-line bg-card px-3 text-sm text-ink">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fileType" className="text-xs font-semibold text-ink">File type</Label>
            <select id="fileType" value={form.fileType} onChange={set("fileType")} className="h-9 w-full rounded-md border border-line bg-card px-3 text-sm text-ink">
              {fileTypes.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tags" className="text-xs font-semibold text-ink">Tags (comma separated)</Label>
            <Input id="tags" value={form.tags} onChange={set("tags")} placeholder="resume, cv, minimal" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="discount" className="text-xs font-semibold text-ink">Discount %</Label>
            <Input id="discount" type="number" min={0} max={90} value={form.discountPercent} onChange={set("discountPercent")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="thumbnail" className="text-xs font-semibold text-ink">Thumbnail URL</Label>
            <Input id="thumbnail" value={form.thumbnail} onChange={set("thumbnail")} placeholder="https://…" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="preview" className="text-xs font-semibold text-ink">Preview URL</Label>
            <Input id="preview" value={form.previewUrl} onChange={set("previewUrl")} placeholder="https://…" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="fileKey" className="text-xs font-semibold text-ink">File storage key / identifier</Label>
          <Input id="fileKey" value={form.fileKey} onChange={set("fileKey")} placeholder="e.g. products/abc123.zip (file stays private)" />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit for review"}</Button>
          <Button type="button" variant="outline" className="border-line bg-card text-ink hover:bg-canvas" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
