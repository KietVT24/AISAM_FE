"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Download,
  Loader2,
  Lock,
  Megaphone,
  MousePointerClick,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { useAdCampaigns, useAds, usePullAdReports } from "@/features/ads/hooks/use-ads";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useBrands } from "@/features/brand/hooks/use-brand";
import { useDashboardOverview, useProfiles } from "@/features/dashboard/hooks/use-dashboard";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { getCampaignMetrics } from "@/services/ads/ads-service";
import { useProfileStore } from "@/store/profile.store";
import type { AdCampaignResponse, SubscriptionResponseDto } from "@/types";

const statusOptions = ["", "Active", "Paused"];

export default function AdCampaignManagementPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const overview = useDashboardOverview(activeProfileId);
  const brands = useBrands(activeProfileId);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const effectiveBrandId = selectedBrandId || brands.data?.data[0]?.id || "";
  const campaigns = useAdCampaigns({
    profileId: activeProfileId,
    brandId: effectiveBrandId,
    pageSize: 20,
  });
  const ads = useAds({
    profileId: activeProfileId,
    brandId: effectiveBrandId,
  });
  const pullReports = usePullAdReports(activeProfileId);
  const locked = !hasAdsAccess(overview.data?.subscription);

  const visibleCampaigns = useMemo(() => {
    const items = campaigns.data?.data ?? [];
    const query = searchTerm.trim().toLowerCase();

    return items.filter((campaign) => {
      const matchesQuery =
        !query ||
        campaign.name.toLowerCase().includes(query) ||
        campaign.brandName?.toLowerCase().includes(query);
      const matchesStatus =
        !status ||
        (status === "Active" ? campaign.isActive : !campaign.isActive);

      return matchesQuery && matchesStatus;
    });
  }, [campaigns.data?.data, searchTerm, status]);

  const summary = useMemo(() => buildSummary(visibleCampaigns), [visibleCampaigns]);

  function handleProfileChange(profileId: string) {
    const nextProfile = profiles.data?.find((profile) => profile.id === profileId);
    setActiveProfile(nextProfile ?? null);
    setSelectedBrandId("");
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.92)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]"
          >
            <ArrowLeft className="size-4" />
            Dashboard
          </Link>
          <select
            value={activeProfileId ?? ""}
            onChange={(event) => handleProfileChange(event.target.value)}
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
              Growth workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold">Ad Campaign Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Monitor Facebook campaign spend, clicks, and CTR for{" "}
              {activeProfile?.name ?? "the active profile"}.
            </p>
          </div>
          {locked ? (
            <button
              type="button"
              disabled
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--surface-container-high)] px-5 text-sm font-bold text-[var(--outline)]"
            >
              <Lock className="size-4" />
              Ads locked
            </button>
          ) : (
            <Link
              href="/ad-campaigns/create"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
            >
              <Plus className="size-4" />
              Create Campaign
            </Link>
          )}
        </div>

        {overview.isLoading || profiles.isLoading ? (
          <LoadingBlock message="Loading subscription context..." />
        ) : locked ? (
          <LockedState />
        ) : (
          <>
            <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                icon={Megaphone}
                label="Total Campaigns"
                value={String(summary.totalCampaigns)}
                delta={summary.totalCampaigns ? "Live" : "No data recorded yet"}
              />
              <MetricCard
                icon={WalletCards}
                label="Total Spend"
                value={formatMoney(summary.totalSpend)}
                delta={summary.totalSpend ? "From Facebook reports" : "Awaiting statistics"}
              />
              <MetricCard
                icon={MousePointerClick}
                label="Total Clicks"
                value={formatCompact(summary.totalClicks)}
                delta={summary.totalClicks ? "Synced clicks" : "Awaiting statistics"}
              />
              <MetricCard
                icon={BarChart3}
                label="Avg. CTR"
                value={`${summary.averageCtr.toFixed(2)}%`}
                delta={summary.averageCtr ? "Live CTR" : "Awaiting statistics"}
                featured
              />
            </section>

            <div className="mt-6 grid gap-3 lg:grid-cols-[1.2fr_220px_180px_160px]">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--outline)]" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search campaigns..."
                  className="h-12 w-full rounded-full border border-[var(--outline)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
                />
              </div>
              <select
                value={effectiveBrandId}
                onChange={(event) => setSelectedBrandId(event.target.value)}
                className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
              >
                {brands.data?.data.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-12 rounded-full border border-[var(--outline)] bg-white px-4 text-sm font-semibold outline-none"
              >
                {statusOptions.map((item) => (
                  <option key={item || "all"} value={item}>
                    {item || "All statuses"}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  ads.data?.data.forEach((ad) => {
                    if (ad.id && !pullReports.isPending) {
                      pullReports.mutate(ad.id);
                    }
                  });
                }}
                disabled={!ads.data?.data.length || pullReports.isPending}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--color-primary)] px-4 text-sm font-bold text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pullReports.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                Sync
              </button>
            </div>

            {pullReports.isError ? (
              <ErrorBlock message={getApiErrorMessage(pullReports.error)} />
            ) : null}

            {campaigns.isLoading || brands.isLoading ? (
              <LoadingBlock message="Loading campaigns..." />
            ) : !effectiveBrandId ? (
              <EmptyState
                title="Create a brand first"
                description="Campaigns must be scoped to a brand with an active Facebook integration."
              />
            ) : visibleCampaigns.length ? (
              <CampaignTable campaigns={visibleCampaigns} />
            ) : (
              <EmptyState
                title="No data recorded yet"
                description="Create a campaign to start receiving Facebook performance statistics."
              />
            )}
          </>
        )}
      </section>
    </main>
  );
}

function CampaignTable({ campaigns }: { campaigns: AdCampaignResponse[] }) {
  return (
    <section className="mt-6 overflow-hidden rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--outline-variant)] px-5 py-4">
        <h2 className="text-lg font-bold">Campaign performance</h2>
        <button className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] px-4 text-sm font-bold text-[var(--color-primary)]">
          <Download className="size-4" />
          Export
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left">
          <thead className="bg-[var(--surface-container-low)]">
            <tr>
              <TableHead>Campaign</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Daily Budget</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Status</TableHead>
              <TableHead align="right">Imp.</TableHead>
              <TableHead align="right">Clicks</TableHead>
              <TableHead align="right">CTR</TableHead>
              <TableHead align="right">Spend</TableHead>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--outline-variant)]">
            {campaigns.map((campaign) => {
              const metrics = getCampaignMetrics(campaign);

              return (
                <tr key={campaign.id} className="transition hover:bg-[var(--surface-container-low)]">
                  <td className="px-5 py-4">
                    <p className="font-bold">{campaign.name}</p>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      {campaign.objective ?? "Objective not recorded"}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    {campaign.brandName ?? "Selected brand"}
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold">
                    {formatMoney(campaign.budget ?? 0)}
                  </td>
                  <td className="px-5 py-4 text-sm">
                    {formatPeriod(campaign.startDate, campaign.endDate)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge active={campaign.isActive} />
                  </td>
                  <td className="px-5 py-4 text-right text-sm">
                    {metrics.impressions ? formatCompact(metrics.impressions) : "Awaiting statistics"}
                  </td>
                  <td className="px-5 py-4 text-right text-sm">
                    {metrics.clicks ? formatCompact(metrics.clicks) : "Awaiting statistics"}
                  </td>
                  <td className="px-5 py-4 text-right text-sm font-bold text-[var(--color-primary)]">
                    {metrics.ctr ? `${metrics.ctr.toFixed(2)}%` : "Awaiting statistics"}
                  </td>
                  <td className="px-5 py-4 text-right text-sm font-semibold">
                    {metrics.spend ? formatMoney(metrics.spend) : "Awaiting statistics"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  delta,
  featured = false,
}: {
  icon: typeof Megaphone;
  label: string;
  value: string;
  delta: string;
  featured?: boolean;
}) {
  return (
    <article
      className={cn(
        "rounded-xl border p-5 shadow-sm",
        featured
          ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
          : "border-[var(--outline-variant)] bg-white",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={cn(
            "grid size-11 place-items-center rounded-lg",
            featured
              ? "bg-white/15 text-white"
              : "bg-[var(--surface-container-low)] text-[var(--color-primary)]",
          )}
        >
          <Icon className="size-5" />
        </span>
        <span
          className={cn(
            "rounded-full px-2 py-1 text-xs font-bold",
            featured
              ? "bg-white/15 text-white"
              : "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
          )}
        >
          Live
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold">{value}</p>
      <h2 className="mt-2 text-sm font-bold">{label}</h2>
      <p className={cn("mt-1 text-xs", featured ? "text-white/75" : "text-[var(--muted-foreground)]")}>
        {delta}
      </p>
    </article>
  );
}

function LockedState() {
  return (
    <section className="mt-6 rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
      <Lock className="mx-auto size-12 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-2xl font-bold">Ad Campaigns are locked</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--muted-foreground)]">
        Free profiles cannot enter the Ads module. Upgrade to unlock Facebook
        campaign creation, spend controls, and live reporting.
      </p>
      <Link
        href="/setup/subscription"
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
      >
        <Sparkles className="size-4" />
        View plans
      </Link>
    </section>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <section className="mt-6 rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
      <AlertCircle className="mx-auto size-10 text-[var(--color-primary)]" />
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted-foreground)]">
        {description}
      </p>
    </section>
  );
}

function LoadingBlock({ message }: { message: string }) {
  return (
    <div className="mt-6 rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        {message}
      </p>
    </div>
  );
}

function ErrorBlock({ message }: { message: string }) {
  return (
    <div className="mt-4 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
      {message}
    </div>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={cn(
        "px-5 py-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)]",
        align === "right" && "text-right",
      )}
    >
      {children}
    </th>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-bold",
        active
          ? "bg-[var(--color-secondary-container)] text-[var(--color-primary)]"
          : "bg-[var(--surface-container-high)] text-[var(--muted-foreground)]",
      )}
    >
      {active ? "Active" : "Paused"}
    </span>
  );
}

function buildSummary(campaigns: AdCampaignResponse[]) {
  const totals = campaigns.reduce(
    (acc, campaign) => {
      const metrics = getCampaignMetrics(campaign);
      acc.totalSpend += metrics.spend;
      acc.totalClicks += metrics.clicks;
      acc.totalImpressions += metrics.impressions;
      return acc;
    },
    { totalSpend: 0, totalClicks: 0, totalImpressions: 0 },
  );

  return {
    totalCampaigns: campaigns.length,
    totalSpend: totals.totalSpend,
    totalClicks: totals.totalClicks,
    averageCtr:
      totals.totalImpressions > 0
        ? (totals.totalClicks / totals.totalImpressions) * 100
        : 0,
  };
}

function hasAdsAccess(subscription?: SubscriptionResponseDto) {
  const plan = normalizePlan(subscription?.plan);
  return plan > 0;
}

function normalizePlan(plan: SubscriptionResponseDto["plan"] | undefined) {
  if (typeof plan === "number") return plan;
  if (!plan) return 0;
  const normalized = plan.toLowerCase();
  if (normalized === "premium") return 2;
  if (normalized === "plus" || normalized === "plustrial") return 1;
  return 0;
}

function formatPeriod(start?: string | null, end?: string | null) {
  if (!start && !end) return "Awaiting date";
  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
}

function formatShortDate(value?: string | null) {
  if (!value) return "Open";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Open";
  return new Intl.DateTimeFormat("en", {
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatCompact(value: number) {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}
