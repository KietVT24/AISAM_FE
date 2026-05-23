"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Globe2,
  ImagePlus,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import { useBrands, useCreateBrand } from "@/features/brand/hooks/use-brand";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profile.store";
import type { SubscriptionResponseDto } from "@/types";

const steps = ["Identity", "Audience", "Review"];
const inputClass =
  "h-12 w-full rounded-lg border border-[var(--outline)] bg-white px-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";
const textareaClass =
  "w-full rounded-lg border border-[var(--outline)] bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]";

export default function CreateBrandPage() {
  const currentUser = useCurrentUser();
  useProfiles(currentUser.data?.id);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const overview = useDashboardOverview(activeProfileId);
  const brands = useBrands(activeProfileId);
  const createBrand = useCreateBrand();
  const [step, setStep] = useState(1);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [slogan, setSlogan] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [usp, setUsp] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const logoPreview = useMemo(
    () => (logoFile ? URL.createObjectURL(logoFile) : null),
    [logoFile],
  );
  const limitReached =
    isFreePlan(overview.data?.subscription) && (brands.data?.totalCount ?? 0) >= 5;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeProfileId || limitReached) {
      return;
    }

    createBrand.mutate({
      logoFile,
      payload: {
        profileId: activeProfileId,
        name,
        description,
        slogan,
        targetAudience,
        usp,
        websiteUrl,
        industry,
      },
    });
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/brands"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Brands
          </Link>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--muted-foreground)]">
            <Sparkles className="size-4 text-[var(--color-primary)]" />
            {activeProfile?.name ?? "Active profile"}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--color-secondary)]">
            Brand setup
          </p>
          <h1 className="mt-3 text-3xl font-bold">Define Brand Identity</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
            This information powers brand context for content, products, social
            connections, and future analytics.
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-2">
          {steps.map((label, index) => {
            const current = index + 1;
            const done = current < step;
            const active = current === step;

            return (
              <div key={label} className="flex flex-col items-center gap-2">
                <span
                  className={cn(
                    "grid size-10 place-items-center rounded-full border text-sm font-bold",
                    done && "border-[var(--color-primary)] bg-[var(--color-primary)] text-white",
                    active && "border-[var(--color-primary)] bg-white text-[var(--color-primary)]",
                    !done && !active && "border-[var(--outline-variant)] bg-white text-[var(--outline)]",
                  )}
                >
                  {done ? <Check className="size-4" /> : current}
                </span>
                <span className="text-xs font-bold text-[var(--muted-foreground)]">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {limitReached ? (
          <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-[var(--outline-variant)] bg-white p-6 text-center shadow-sm">
            <h2 className="text-xl font-bold">Free brand limit reached</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Free plan supports 5 brands. Upgrade to create another brand.
            </p>
            <Link
              href="/setup/subscription"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
            >
              View plans
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 max-w-3xl rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm sm:p-8"
          >
            {createBrand.isError ? (
              <div className="mb-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
                {getApiErrorMessage(createBrand.error)}
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <label
                    htmlFor="brand-logo"
                    className="grid size-28 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-[var(--outline)] bg-[var(--surface-container-low)] text-[var(--color-primary)]"
                  >
                    {logoPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoPreview} alt="" className="size-full object-cover" />
                    ) : (
                      <ImagePlus className="size-8" />
                    )}
                  </label>
                  <div>
                    <input
                      id="brand-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml"
                      className="sr-only"
                      onChange={(event) =>
                        setLogoFile(event.target.files?.[0] ?? null)
                      }
                    />
                    <p className="text-sm font-bold">Brand logo</p>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                      PNG, JPG, or SVG. Recommended square logo.
                    </p>
                  </div>
                </div>

                <Field label="Brand Name *">
                  <input
                    required
                    maxLength={255}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={inputClass}
                    placeholder="EcoVibe Solutions"
                  />
                </Field>
                <Field label="Brand Description">
                  <textarea
                    maxLength={2000}
                    rows={5}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className={textareaClass}
                    placeholder="Describe your brand, products, market, and voice..."
                  />
                </Field>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-6">
                <Field label="Slogan">
                  <input
                    maxLength={255}
                    value={slogan}
                    onChange={(event) => setSlogan(event.target.value)}
                    className={inputClass}
                    placeholder="Sustainable tech for a green future"
                  />
                </Field>
                <Field label="Target Audience">
                  <textarea
                    rows={4}
                    value={targetAudience}
                    onChange={(event) => setTargetAudience(event.target.value)}
                    className={textareaClass}
                    placeholder="Who is this brand for?"
                  />
                </Field>
                <Field label="Unique Selling Points">
                  <textarea
                    rows={4}
                    value={usp}
                    onChange={(event) => setUsp(event.target.value)}
                    className={textareaClass}
                    placeholder="What makes this brand distinct?"
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Website URL">
                    <input
                      value={websiteUrl}
                      onChange={(event) => setWebsiteUrl(event.target.value)}
                      className={inputClass}
                      placeholder="https://example.com"
                    />
                  </Field>
                  <Field label="Industry">
                    <input
                      value={industry}
                      onChange={(event) => setIndustry(event.target.value)}
                      className={inputClass}
                      placeholder="Technology"
                    />
                  </Field>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <ReviewCard icon={<Building2 />} label="Brand" value={name || "Not set"} />
                <ReviewCard icon={<Target />} label="Audience" value={targetAudience || "Not set"} />
                <ReviewCard icon={<Globe2 />} label="Website" value={websiteUrl || "Not set"} />
              </div>
            ) : null}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep((value) => Math.max(value - 1, 1))}
                disabled={step === 1 || createBrand.isPending}
                className="h-11 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Back
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((value) => Math.min(value + 1, 3))}
                  disabled={step === 1 && !name.trim()}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Continue
                  <ArrowRight className="size-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={createBrand.isPending || !activeProfileId}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createBrand.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Brand"
                  )}
                </button>
              )}
            </div>
          </form>
        )}
      </section>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function ReviewCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
      <span className="text-[var(--color-primary)] [&>svg]:size-5">{icon}</span>
      <p className="mt-3 text-xs font-bold uppercase tracking-[0.08em] text-[var(--outline)]">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-bold">{value}</p>
    </div>
  );
}

function isFreePlan(subscription?: SubscriptionResponseDto) {
  const plan = subscription?.plan;
  return plan === 0 || plan === "Free" || !plan;
}
