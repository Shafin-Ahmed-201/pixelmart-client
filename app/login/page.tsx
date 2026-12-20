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

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await authClient.signIn.email({ email, password });

      if (res.error) throw new Error(res.error.message || "Login failed");

      toast.success("Welcome back!");

      const role = (res.data?.user as { role?: string } | undefined)?.role;

      router.push(
        next ||
          (role === "admin"
            ? "/dashboard/admin"
            : role === "seller"
              ? "/dashboard/seller"
              : "/dashboard/buyer")
      );

      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError("");
    setGoogleBusy(true);

    try {
      const res = await authClient.signIn.social({
        provider: "google",
        // "/dashboard" sends the user to their own buyer/seller/admin area
        // once we know their role; `next` keeps an intended page.
        callbackURL: next || "/dashboard",
      });

      if (res.error) throw new Error(res.error.message || "Google sign-in failed");

      // The browser is about to leave for Google, so the button stays disabled.
      toast.success("Redirecting to Google…");
    } catch (err) {
      setError((err as Error).message);
      toast.error(errorMessage(err));
      setGoogleBusy(false);
    }
  }

  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";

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
            SECURE SIGN IN
          </span>

          <h1 className="mt-4 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
            Welcome back!
          </h1>
          <p className="mt-2 text-sm text-body">
            Sign in to your PixelMart account and continue discovering
            amazing digital products.
          </p>

          {/* Form */}
          <form onSubmit={submit} className="mt-6 space-y-4">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
            </div>

            {error && (
              <div className="rounded-md bg-blush px-4 py-3 text-sm text-crimson">
                {error}
              </div>
            )}

            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy ? (
                "Signing in..."
              ) : (
                <span className="flex items-center gap-2">
                  Sign in to PixelMart
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          {/* Google login */}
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
                disabled={googleBusy}
              >
                {googleBusy ? (
                  "Redirecting to Google…"
                ) : (
                  <span className="flex items-center gap-2">
                    <svg viewBox="0 0 48 48" className="h-5 w-5">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.11 13.22l7.98 6.19C13 13.72 18.1 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.93 46.98 31.7 46.98 24.55z" />
                      <path fill="#FBBC05" d="M11.09 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.89 2.3-8.18 2.3-5.9 0-11-4.22-12.91-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    Continue with Google
                  </span>
                )}
              </Button>
            </>
          )}

          {/* Register link */}
          <p className="mt-6 text-center text-sm text-body">
            Don&apos;t have an account?{" "}
            <Link
              href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-semibold text-primary transition hover:underline"
            >
              Create an account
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

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
