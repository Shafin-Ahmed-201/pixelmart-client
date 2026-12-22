"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Globe2,
  Palette,
  Rocket,
  Sparkles,
  Upload,
  Wallet,
  XCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Loading } from "@/components/status";
import { FormSkeleton } from "@/components/skeletons";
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

type SellerForm = {
  storeName: string;
  storeDescription: string;
  website: string;
};

export default function BecomeASellerPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;

  const [application, setApplication] = useState<Application | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState<SellerForm>({
    storeName: "",
    storeDescription: "",
    website: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace(
        `/login?next=${encodeURIComponent("/become-a-seller")}`
      );
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;

    let alive = true;

    apiGet<{ application: Application | null }>(
      "/api/seller-applications/me"
    )
      .then((d) => alive && setApplication(d.application))
      .catch(() => {})
      .finally(() => alive && setLoaded(true));

    return () => {
      alive = false;
    };
  }, [session]);

  if (isPending || !session) {
    return <Loading label="Checking your session…" />;
  }

  if (!loaded) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <FormSkeleton fields={5} />
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await apiPost<{ application: Application }>(
        "/api/seller-applications",
        form
      );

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

  const isSeller =
    user?.role === "seller" || user?.role === "admin";

  return (
    <div>
      {/* Hero — pitch on the left, payout breakdown card on the right */}
      <section className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-sm bg-mint px-3 py-1.5 font-mono text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              90% NET REVENUE SHARE
            </span>

            <h1 className="mt-5 max-w-xl font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-[1.1] text-ink">
              Sell your digital craft to teams worldwide.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-body">
              Join independent UI designers, template engineers, and illustrators on PixelMart.
              Keep 90% of every verified sale with zero monthly fees.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#apply"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark"
              >
                Apply as a Seller
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
              <a
                href="#payouts"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-card px-6 text-sm font-semibold text-ink transition hover:bg-canvas"
              >
                How Payouts Work
              </a>
            </div>
          </div>

          {/* Payout breakdown — white card with mono numbers */}
          <div className="rounded-lg border border-line bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink">Creator payouts</h2>
              <span className="rounded-sm bg-mint px-2 py-1 font-mono text-xs font-medium text-primary">
                90 / 10 SPLIT
              </span>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-mint text-primary"
              >
                <Wallet className="h-6 w-6" />
              </span>
              <div>
                <p className="font-mono text-3xl font-bold text-primary">90%</p>
                <p className="text-sm text-body">Revenue goes to you</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sm text-body">Platform commission</dt>
                <dd className="font-mono text-xs font-bold text-ink">10%</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sm text-body">Monthly fees</dt>
                <dd className="font-mono text-xs font-bold text-ink">$0</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-sm text-body">Listing fees</dt>
                <dd className="font-mono text-xs font-bold text-ink">$0</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Value pillars */}
      <section id="payouts" className="border-b border-line bg-card px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Wallet,
                title: "90% Creator Payout",
                text: "Flat 10% platform fee on verified orders. No listing fees, no hidden hosting charges.",
              },
              {
                icon: Palette,
                title: "Curated Marketplace",
                text: "Every submission is reviewed by our editorial team so high-craft products stand out.",
              },
              {
                icon: Upload,
                title: "Automated Delivery",
                text: "Private file storage, Stripe & SSLCommerz verification, and instant buyer downloads.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="h-full rounded-lg border border-line bg-card p-6"
              >
                <span aria-hidden="true" className="text-primary">
                  <item.icon className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-body">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seller application */}
      <section id="apply" className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-2 lg:gap-14">
          {/* Left column — application pitch */}
          <div>
            <p className="font-mono text-xs font-medium text-primary">CREATOR APPLICATION</p>

            <h2 className="mt-3 max-w-md font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
              Submit Your Seller Application
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-body">
              Applications are reviewed by a PixelMart Admin within 24–48 hours. Once approved,
              your account unlocks the Seller Studio.
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-lg border border-line bg-card p-6">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-body">
                Every application is reviewed by the PixelMart team. You can return to this page
                anytime to check your status.
              </p>
            </div>
          </div>

          {/* Right column — application state / form panel */}
          <div className="rounded-lg border border-line bg-card p-6">
            {isSeller ? (
              <div className="py-6 text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-mint text-primary"
                >
                  <BadgeCheck className="h-8 w-8" />
                </span>

                <h3 className="mt-4 text-xl font-bold text-ink">
                  You&apos;re already a seller!
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  Your store is ready. Continue managing your business.
                </p>

                <Button
                  className="mt-5 h-11 rounded-md px-6 text-sm font-semibold text-primary-foreground"
                  onClick={() => router.push("/dashboard/seller")}
                >
                  Go to seller dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            ) : application && application.status === "pending" ? (
              <div className="py-6 text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-ash text-rust"
                >
                  <Clock3 className="h-8 w-8" />
                </span>

                <h3 className="mt-4 text-xl font-bold text-ink">
                  Your application is under review
                </h3>

                <div className="mt-3 flex justify-center">
                  <StatusBadge status="pending" />
                </div>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-body">
                  Thanks for your interest in selling on PixelMart.
                  Our team will review your store and update your
                  application status soon.
                </p>

                <div className="mx-auto mt-5 max-w-sm rounded-lg border border-line bg-canvas p-4 text-left">
                  <div className="flex items-center gap-3">
                    <Clock3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <p className="text-xs font-semibold text-ink">
                      Application received
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-body">
                    Return to this page anytime to check your status.
                  </p>
                </div>
              </div>
            ) : application && application.status === "rejected" ? (
              <div>
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-md bg-blush text-crimson"
                >
                  <XCircle className="h-6 w-6" />
                </span>

                <h3 className="mt-4 text-xl font-bold text-ink">
                  Let&apos;s try again.
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-body">
                  Your previous application wasn&apos;t approved. Update
                  your store details and submit a new application.
                </p>

                <div className="mt-4 rounded-lg border border-line bg-blush p-4">
                  <p className="font-mono text-xs font-semibold text-crimson">
                    Application rejected
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-crimson">
                    Reason: {application.rejectionReason}
                  </p>
                </div>

                <p className="mt-4 text-sm font-semibold text-ink">
                  Submit an updated application below.
                </p>

                <ApplicationForm
                  form={form}
                  setForm={setForm}
                  submit={submit}
                  busy={busy}
                  done={done}
                  error={error}
                />
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-md bg-mint text-primary"
                  >
                    <Rocket className="h-5 w-5" />
                  </span>

                  <h3 className="mt-4 text-xl font-bold text-ink sm:text-2xl">
                    Create your seller application
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-body">
                    Tell us about your store. We&apos;ll review your
                    details before approving your seller account.
                  </p>
                </div>

                <ApplicationForm
                  form={form}
                  setForm={setForm}
                  submit={submit}
                  busy={busy}
                  done={done}
                  error={error}
                />
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* Reusable application form */
function ApplicationForm({
  form,
  setForm,
  submit,
  busy,
  done,
  error,
}: {
  form: SellerForm;
  setForm: React.Dispatch<React.SetStateAction<SellerForm>>;
  submit: (e: React.FormEvent) => Promise<void>;
  busy: boolean;
  done: boolean;
  error: string;
}) {
  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="storeName" className="mb-2 block text-xs font-semibold text-ink">
          Store name <span className="text-crimson">*</span>
        </Label>
        <Input
          id="storeName"
          required
          value={form.storeName}
          onChange={(e) =>
            setForm({ ...form, storeName: e.target.value })
          }
          placeholder="e.g. Pixel Studio"
          className="h-10 rounded-md border border-line text-sm text-ink placeholder:text-placeholder focus:border-primary"
        />
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="storeDescription"
          className="mb-2 block text-xs font-semibold text-ink"
        >
          Store description <span className="text-crimson">*</span>
        </Label>
        <Textarea
          id="storeDescription"
          required
          rows={3}
          value={form.storeDescription}
          onChange={(e) =>
            setForm({ ...form, storeDescription: e.target.value })
          }
          placeholder="Describe your store and the digital products you plan to sell..."
          className="resize-none rounded-md border border-line text-sm leading-relaxed text-ink placeholder:text-placeholder focus:border-primary"
        />
        <p className="text-right font-mono text-xs text-placeholder">
          Tell us what makes your store special.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="website" className="mb-2 block text-xs font-semibold text-ink">
          Website / portfolio{" "}
          <span className="font-normal text-placeholder">(optional)</span>
        </Label>

        <div className="relative">
          <Globe2
            aria-hidden="true"
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-placeholder"
          />
          <Input
            id="website"
            value={form.website}
            onChange={(e) =>
              setForm({ ...form, website: e.target.value })
            }
            placeholder="https://yourportfolio.com"
            className="h-10 rounded-md border border-line pl-10 text-sm text-ink placeholder:text-placeholder focus:border-primary"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-line bg-blush p-3 text-xs leading-relaxed text-crimson">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={busy}
        className="h-11 w-full rounded-md px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark"
      >
        {busy || done ? (
          "Submitting…"
        ) : (
          <>
            Submit application
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>

      <p className="text-center font-mono text-xs leading-relaxed text-placeholder">
        By submitting, you agree to have your seller application
        reviewed by the PixelMart team.
      </p>
    </form>
  );
}
