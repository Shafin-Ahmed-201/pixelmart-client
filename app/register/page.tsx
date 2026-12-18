"use client";

// Register — name, email, photo URL, password (min 6, upper + lower) per spec.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "";

  const [form, setForm] = useState({ name: "", email: "", image: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Password rules: min 6 chars, at least 1 uppercase + 1 lowercase letter.
    if (form.password.length < 6) {
      const msg = "Password must be at least 6 characters";
      setError(msg);
      return toast.error(msg);
    }
    if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password)) {
      const msg = "Password needs at least 1 uppercase and 1 lowercase letter";
      setError(msg);
      return toast.error(msg);
    }
    if (form.password !== form.confirm) {
      const msg = "Passwords do not match";
      setError(msg);
      return toast.error(msg);
    }

    setBusy(true);
    try {
      const res = await authClient.signUp.email({
        name: form.name,
        email: form.email,
        password: form.password,
        image: form.image || undefined, // profile photo URL
      });
      if (res.error) throw new Error(res.error.message || "Registration failed");
      toast.success("Account created — welcome to PixelMart!");
      router.push(next || "/dashboard/buyer");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";

  async function google() {
    setError("");
    try {
      const res = await authClient.signIn.social({ provider: "google", callbackURL: next || "/dashboard/buyer" });
      if (res.error) throw new Error(res.error.message || "Google sign-up failed");
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Join PixelMart as a buyer — sell later any time.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" required value={form.name} onChange={set("name")} placeholder="Jane Doe" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="image">Profile photo URL (optional)</Label>
            <Input id="image" value={form.image} onChange={set("image")} placeholder="https://…" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={form.password} onChange={set("password")} placeholder="Min 6 chars, upper + lower" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirm password</Label>
            <Input id="confirm" type="password" required value={form.confirm} onChange={set("confirm")} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Creating account…" : "Sign up"}
          </Button>
        </form>

        {googleEnabled && (
          <>
            <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
            </div>
            <Button variant="outline" className="w-full" onClick={google}>
              Continue with Google
            </Button>
          </>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
