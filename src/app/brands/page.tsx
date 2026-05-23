"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  FileText,
  ImageIcon,
  Loader2,
  Lock,
  Plus,
  Search,
  Sparkles,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import { useBrands } from "@/features/brand/hooks/use-brand";
import { useProfileStore } from "@/store/profile.store";
import type { BrandResponseDto, SubscriptionResponseDto } from "@/types";

export default function BrandManagementPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const [searchTerm, setSearchTerm] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const brands = useBrands(activeProfileId, searchTerm);
  const overview = useDashboardOverview(activeProfileId);
  const isFreeLimitReached =
    isFreePlan(overview.data?.subscription) && (brands.data?.totalCount ?? 0) >= 5;

  function handleCreateClick() {
    if (isFreeLimitReached) {
      setShowUpgrade(true);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-[var(--color-primary)] text-white">
              <Sparkles className="size-5" />
            </span>
            <span className="text-xl font-bold text-[var(--color-primary)]">
              AISAM
            </span>
          </Link>
          <select
            value={activeProfileId ?? ""}
            onChange={(event) => {
              const nextProfile = profiles.data?.find(
                (profile) => profile.id === event.target.value,
              );
              setActiveProfile(nextProfile ?? null);
            }}
            className="h-10 max-w-[220px] rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-semibold outline-none"
          >
            {profiles.data?.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold text-[var(--color-secondary)]">
              Brand workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold">My Brands</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Manage brand identity, products, content context, and connected
              channels for {activeProfile?.name ?? "your active profile"}.
            </p>
          </div>
          {isFreeLimitReached ? (
            <button
              type="button"
              onClick={handleCreateClick}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--outline-variant)] bg-[var(--surface-container-low)] px-5 text-sm font-bold text-[var(--muted-foreground)]"
            >
              <Lock className="size-4" />
              Create Brand
            </button>
          ) : (
            <Link
              href="/brands/create"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
            >
              <Plus className="size-4" />
              Create Brand
            </Link>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by brand name..."
              className="h-12 w-full rounded-full border border-[var(--outline)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
            />
          </div>
          <div className="rounded-full border border-[var(--outline-variant)] bg-white px-4 py-2 text-sm font-bold text-[var(--color-primary)]">
            {brands.data?.totalCount ?? 0} brands
          </div>
        </div>

        {isFreeLimitReached ? (
          <div className="mt-5 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 text-sm text-[var(--muted-foreground)]">
            Free plan allows up to 5 brands. Upgrade to create more brand
            workspaces.
          </div>
        ) : null}

        {brands.isLoading || profiles.isLoading ? (
          <LoadingBlock />
        ) : brands.data?.data.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {brands.data.data.map((brand) => (
              <BrandCard key={brand.id} brand={brand} />
            ))}
          </div>
        ) : (
          <EmptyBrands />
        )}
      </section>

      {showUpgrade ? <UpgradeModal onClose={() => setShowUpgrade(false)} /> : null}
    </main>
  );
}

function BrandCard({ brand }: { brand: BrandResponseDto }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm transition hover:border-[var(--color-primary)]">
      <div className="flex items-start gap-4 p-5">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--surface-container-low)] text-[var(--color-primary)]">
          {brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt="" className="size-full object-cover" />
          ) : (
            <ImageIcon className="size-7" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="truncate text-lg font-bold">{brand.name}</h2>
            <span className="rounded-full bg-[var(--color-secondary-container)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
              Active
            </span>
          </div>
          <p className="mt-1 line-clamp-1 text-sm font-semibold text-[var(--color-secondary)]">
            {brand.slogan || "Brand identity workspace"}
          </p>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--muted-foreground)]">
            {brand.description || "No description recorded yet."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 border-y border-[var(--outline-variant)] bg-[var(--surface-container-low)]">
        <Metric icon={<Tags className="size-4" />} label="Products" value={brand.productsCount} />
        <Metric icon={<FileText className="size-4" />} label="Content" value={brand.contentsCount} />
      </div>

      <div className="flex items-center justify-between gap-4 p-5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)]">
          <CalendarDays className="size-4" />
          {formatDate(brand.updatedAt || brand.createdAt)}
        </span>
        <Link
          href={`/brands/${brand.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
        >
          View details
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3 border-r border-[var(--outline-variant)] p-4 last:border-r-0">
      <span className="text-[var(--color-primary)]">{icon}</span>
      <div>
        <p className="text-sm font-bold">{value}</p>
        <p className="text-xs text-[var(--muted-foreground)]">{label}</p>
      </div>
    </div>
  );
}

function EmptyBrands() {
  return (
    <section className="mt-6 rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
      <AlertCircle className="mx-auto size-10 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-xl font-bold">No brands recorded yet</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted-foreground)]">
        Create your first brand to unlock product context, content planning, and
        social channel setup.
      </p>
    </section>
  );
}

function LoadingBlock() {
  return (
    <div className="mt-6 rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        Loading brands...
      </p>
    </div>
  );
}

function UpgradeModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/35 px-5">
      <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <Lock className="size-10 text-[var(--color-primary)]" />
        <h2 className="mt-4 text-2xl font-bold">Brand limit reached</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
          Free plan supports 5 brands. Upgrade to Pro or Ultra to continue
          scaling your brand portfolio.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="h-11 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)]"
          >
            Not now
          </button>
          <Link
            href="/setup/subscription"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
          >
            View plans
          </Link>
        </div>
      </section>
    </div>
  );
}

function isFreePlan(subscription?: SubscriptionResponseDto) {
  const plan = subscription?.plan;
  return plan === 0 || plan === "Free" || !plan;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}
