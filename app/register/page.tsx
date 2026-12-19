"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PixelMark from "@/components/pixel-mark";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "";

  const [form, setForm] = useState({
    name: "",
    email: "",
    image: "",
    password: "",
    confirm: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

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
        image: form.image || undefined,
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

  const googleEnabled =
    process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";

  async function google() {
    setError("");

    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: next || "/dashboard/buyer",
      });

      if (res.error) throw new Error(res.error.message || "Google sign-up failed");
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    }
  }

  const inputClass =
    "h-10 w-full rounded-md border border-line bg-card px-3 text-sm text-ink outline-none placeholder:text-placeholder focus:border-primary";

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        {/* Logo lockup */}
        <Link href="/" className="mb-6 flex items-center gap-2.5">
          <PixelMark size={28} />
          <span className="font-heading text-xl font-bold tracking-tight text-ink">
            PixelMart
          </span>
        </Link>

        {/* Auth card */}
        <div className="rounded-lg border border-line bg-card p-6 sm:p-8">
          <span className="inline-flex items-center rounded-sm bg-mint px-2 py-1 font-mono text-xs text-primary">
            CREATE ACCOUNT
          </span>

          <h1 className="mt-4 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-body">
            Join PixelMart and discover amazing digital products created by
            independent creators.
          </p>

          {/* Registration form */}
          <form onSubmit={submit} className="mt-6 space-y-4">
            {/* Name */}
            <div>
              <Label
                htmlFor="name"
                className="mb-2 block text-xs font-semibold text-ink"
              >
                Full name
              </Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={set("name")}
                placeholder="Jane Doe"
                className={inputClass}
              />
            </div>

            {/* Email */}
            <div>
              <Label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold text-ink"
              >
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            {/* Profile image */}
            <div>
              <Label
                htmlFor="image"
                className="mb-2 block text-xs font-semibold text-ink"
              >
                Profile photo URL
                <span className="font-normal text-placeholder"> (Optional)</span>
              </Label>

              <Input
                id="image"
                type="url"
                value={form.image}
                onChange={set("image")}
                placeholder="https://example.com/photo.jpg"
                className={inputClass}
              />

              {form.image && (
                <div className="mt-2 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- user-supplied avatar URL preview */}
                  <img
                    src={form.image}
                    alt="Profile preview"
                    className="h-10 w-10 rounded-full border border-line object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <span className="text-xs text-body">
                    Profile image preview
                  </span>
                </div>
              )}
            </div>

            {/* Password */}
            <div>
              <Label
                htmlFor="password"
                className="mb-2 block text-xs font-semibold text-ink"
              >
                Password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={set("password")}
                  placeholder="Min 6 characters, upper + lower"
                  className={`${inputClass} pr-11`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-0 grid h-10 w-10 place-items-center text-body transition hover:text-primary"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <p className="mt-1.5 text-xs text-body">
                At least 6 characters with uppercase and lowercase letters.
              </p>
            </div>

            {/* Confirm password */}
            <div>
              <Label
                htmlFor="confirm"
                className="mb-2 block text-xs font-semibold text-ink"
              >
                Confirm password
              </Label>

              <div className="relative">
                <Input
                  id="confirm"
                  type={showConfirm ? "text" : "password"}
                  required
                  value={form.confirm}
                  onChange={set("confirm")}
                  placeholder="Re-enter your password"
                  className={`${inputClass} pr-11`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-0 top-0 grid h-10 w-10 place-items-center text-body transition hover:text-primary"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-md bg-blush px-4 py-3 text-sm text-crimson">
                {error}
              </div>
            )}

            {/* Submit */}
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy ? (
                "Creating account..."
              ) : (
                <span className="flex items-center gap-2">
                  Create my account
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          {/* Google signup */}
          {googleEnabled && (
            <>
              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-line" />
                <span className="font-mono text-xs text-body">
                  OR CONTINUE WITH
                </span>
                <div className="h-px flex-1 bg-line" />
              </div>

              <Button
                variant="outline"
                className="h-11 w-full border-line bg-card font-semibold text-ink hover:bg-canvas"
                onClick={google}
              >
                <svg viewBox="0 0 48 48" className="mr-2 h-5 w-5">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.11 13.22l7.98 6.19C13 13.72 18.1 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.93 46.98 31.7 46.98 24.55z" />
                  <path fill="#FBBC05" d="M11.09 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.89 2.3-8.18 2.3-5.9 0-11-4.22-12.91-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                Continue with Google
              </Button>
            </>
          )}

          {/* Login link */}
          <p className="mt-6 text-center text-sm text-body">
            Already have an account?{" "}
            <Link
              href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-semibold text-primary transition hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="mt-6 border-t border-line pt-5 text-center text-xs text-placeholder">
          © {new Date().getFullYear()} PixelMart. All rights reserved.
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
