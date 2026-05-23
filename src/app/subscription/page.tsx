"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Download,
  Loader2,
  Sparkles,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useDashboardOverview,
  useProfiles,
} from "@/features/dashboard/hooks/use-dashboard";
import {
  useCancelSubscription,
  usePaymentHistory,
  useSubscriptionCheckout,
} from "@/features/subscription/hooks/use-subscription";
import {
  SETUP_PLANS,
  formatSubscriptionPrice,
} from "@/features/setup/plans";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/store/profile.store";
import type {
  DashboardOverview,
  PaymentResponseDto,
  SetupPlan,
  SubscriptionResponseDto,
} from "@/types";

const publicPlans = SETUP_PLANS.filter(
  (plan) => plan.id === "basic" || plan.id === "pro" || plan.id === "ultra",
);

export default function SubscriptionManagementPage() {
  const currentUser = useCurrentUser();
  const profiles = useProfiles(currentUser.data?.id);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  const overview = useDashboardOverview(activeProfileId);
  const paymentHistory = usePaymentHistory();
  const checkout = useSubscriptionCheckout();
  const cancelSubscription = useCancelSubscription(activeProfileId);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const subscription = overview.data?.subscription;
  const activePlanId = getMarketingPlanId(subscription);

  function handlePlanSelect(plan: SetupPlan) {
    if (!activeProfileId || plan.backendPlan === null) return;

    if (plan.backendPlan === 0) {
      return;
    }

    checkout.mutate({
      profileId: activeProfileId,
      amount: plan.price ?? 0,
      currency: "VND",
      subscriptionPlanId: plan.backendPlan,
      description: `${plan.label} monthly subscription`,
    });
  }

  function handleScheduleCancel() {
    if (!subscription) return;
    cancelSubscription.mutate(subscription.id, {
      onSuccess: () => setCancelConfirmOpen(false),
    });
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
              Subscription
            </p>
            <h1 className="mt-2 text-3xl font-bold">Subscription Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Manage the active plan, PayOS billing history, and monthly workspace
              quota usage for {activeProfile?.name ?? "this profile"}.
            </p>
          </div>
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] bg-white px-4 text-sm font-bold text-[var(--color-primary)]">
            <WalletCards className="size-4" />
            PayOS only
          </span>
        </div>

        {overview.isLoading ? (
          <LoadingBlock message="Loading subscription context..." />
        ) : subscription && overview.data ? (
          <>
            <CurrentPlanPanel
              overview={overview.data}
              subscription={subscription}
              onCancelClick={() => setCancelConfirmOpen(true)}
              cancelPending={cancelSubscription.isPending}
            />

            <section className="mt-8">
              <div className="flex flex-col gap-2 text-center">
                <h2 className="text-2xl font-bold">Choose the right plan</h2>
                <p className="text-sm text-[var(--muted-foreground)]">
                  Monthly VND pricing is used for this release.
                </p>
              </div>
              <div className="mt-6 grid gap-5 lg:grid-cols-3">
                {publicPlans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    active={activePlanId === plan.id}
                    disabled={!activeProfileId || checkout.isPending}
                    onSelect={() => handlePlanSelect(plan)}
                  />
                ))}
              </div>
            </section>

            <BillingHistory
              payments={paymentHistory.data ?? []}
              loading={paymentHistory.isLoading}
            />
          </>
        ) : (
          <section className="mt-6 rounded-xl border border-dashed border-[var(--outline-variant)] bg-white p-8 text-center">
            <h2 className="text-xl font-bold">No active subscription found</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted-foreground)]">
              Select a profile with an active billing context before managing
              subscription details.
            </p>
          </section>
        )}

        {checkout.isError ? (
          <ErrorBanner message={getApiErrorMessage(checkout.error)} />
        ) : null}
        {cancelSubscription.isError ? (
          <ErrorBanner message={getApiErrorMessage(cancelSubscription.error)} />
        ) : null}
      </section>

      {cancelConfirmOpen && subscription ? (
        <CancelDialog
          subscription={subscription}
          loading={cancelSubscription.isPending}
          onClose={() => setCancelConfirmOpen(false)}
          onConfirm={handleScheduleCancel}
        />
      ) : null}
    </main>
  );
}

function CurrentPlanPanel({
  overview,
  subscription,
  onCancelClick,
  cancelPending,
}: {
  overview: DashboardOverview;
  subscription: SubscriptionResponseDto;
  onCancelClick: () => void;
  cancelPending: boolean;
}) {
  const quotaRows = buildQuotaRows(overview, subscription);
  const planLabel = getMarketingPlanLabel(subscription);

  return (
    <section className="mt-6 rounded-xl border-2 border-[var(--color-primary)] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[var(--color-primary)] px-4 py-1 text-xs font-bold uppercase text-white">
              {planLabel}
            </span>
            <h2 className="text-2xl font-bold">Monthly {planLabel} Plan</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-[var(--muted-foreground)]">
            <span>Start: {formatDate(subscription.startDate)}</span>
            <span>Renewal: {formatDate(subscription.endDate)}</span>
            <span>{subscription.isActive ? "Active" : "Pending payment"}</span>
          </div>
        </div>
        {getMarketingPlanId(subscription) !== "basic" ? (
          <button
            type="button"
            onClick={onCancelClick}
            disabled={cancelPending}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--color-error)] px-5 text-sm font-bold text-[var(--color-error)] disabled:opacity-60"
          >
            {cancelPending ? "Scheduling..." : "Schedule cancellation"}
          </button>
        ) : null}
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {quotaRows.map((row) => (
          <QuotaMetric key={row.label} {...row} />
        ))}
      </div>
    </section>
  );
}

function PlanCard({
  plan,
  active,
  disabled,
  onSelect,
}: {
  plan: SetupPlan;
  active: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const paid = plan.backendPlan !== 0;

  return (
    <article
      className={cn(
        "relative flex min-h-[440px] flex-col rounded-xl border bg-white p-6 shadow-sm",
        plan.isPopular
          ? "border-2 border-[var(--color-primary)] shadow-md"
          : "border-[var(--outline-variant)]",
        active && "bg-[var(--surface-container-low)]",
      )}
    >
      {plan.isPopular ? (
        <div className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-1 text-xs font-bold uppercase text-white">
          <Sparkles className="size-3.5" />
          Popular
        </div>
      ) : null}

      <div>
        <h3 className="text-2xl font-bold">{plan.label}</h3>
        <p className="mt-2 min-h-12 text-sm leading-6 text-[var(--muted-foreground)]">
          {plan.description}
        </p>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="text-3xl font-bold text-[var(--color-primary)]">
            {formatPlanPrice(plan.price)}
          </span>
          {paid ? (
            <span className="text-sm text-[var(--muted-foreground)]">/month</span>
          ) : null}
        </div>
      </div>

      <ul className="mt-6 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm leading-6">
            <Check className="mt-1 size-4 shrink-0 text-[var(--color-primary)]" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={active || disabled || plan.backendPlan === 0}
        onClick={onSelect}
        className={cn(
          "mt-7 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-bold transition",
          active || plan.backendPlan === 0
            ? "cursor-not-allowed border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-[var(--muted-foreground)]"
            : "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-container)]",
        )}
      >
        {active ? "Current plan" : plan.backendPlan === 0 ? "Included" : `Upgrade to ${plan.label}`}
      </button>
    </article>
  );
}

function BillingHistory({
  payments,
  loading,
}: {
  payments: PaymentResponseDto[];
  loading: boolean;
}) {
  return (
    <section className="mt-8 rounded-xl border border-[var(--outline-variant)] bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-[var(--outline-variant)] p-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">Billing History</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            View previous PayOS transactions and invoice links when available.
          </p>
        </div>
        <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outline-variant)] px-4 text-sm font-bold text-[var(--muted-foreground)]">
          <CreditCard className="size-4" />
          PayOS
        </span>
      </div>

      {loading ? (
        <div className="grid place-items-center p-10">
          <Loader2 className="size-8 animate-spin text-[var(--color-primary)]" />
        </div>
      ) : payments.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[var(--surface-container-low)] text-xs uppercase text-[var(--muted-foreground)]">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Transaction</th>
                <th className="px-5 py-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-t border-[var(--outline-variant)]"
                >
                  <td className="px-5 py-4">{formatDate(payment.createdAt)}</td>
                  <td className="px-5 py-4 font-semibold">
                    {formatSubscriptionPrice(payment.amount, payment.currency || "VND")}
                  </td>
                  <td className="px-5 py-4">
                    <PaymentStatusBadge status={payment.status} />
                  </td>
                  <td className="px-5 py-4 text-[var(--muted-foreground)]">
                    {payment.paymentMethod || "payos"}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">
                    {payment.transactionId || payment.id}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {payment.invoiceUrl ? (
                      <a
                        href={payment.invoiceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-end gap-2 font-bold text-[var(--color-primary)]"
                      >
                        <Download className="size-4" />
                        Invoice
                      </a>
                    ) : (
                      <span className="text-[var(--muted-foreground)]">Unavailable</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-10 text-center text-sm text-[var(--muted-foreground)]">
          No payments recorded yet
        </div>
      )}
    </section>
  );
}

function QuotaMetric({
  label,
  used,
  total,
  helper,
  currency,
}: {
  label: string;
  used: number;
  total: number;
  helper?: string;
  currency?: string;
}) {
  const unlimited = total < 0;
  const unavailable = total === 0 && used === 0;
  const percent = unlimited || unavailable ? 100 : Math.min((used / total) * 100, 100);
  const tone =
    !unavailable && !unlimited && percent >= 90
      ? "bg-[var(--color-error)]"
      : !unavailable && !unlimited && percent >= 75
        ? "bg-yellow-500"
        : "bg-[var(--color-primary)]";

  return (
    <div className="rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4">
      <div className="mb-3 flex items-start justify-between gap-4">
        <span className="text-sm font-bold">{label}</span>
        <span className="text-xs font-semibold text-[var(--muted-foreground)]">
          {formatQuotaValue(used, total, currency)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${percent}%` }} />
      </div>
      {helper ? (
        <p className="mt-2 text-xs leading-5 text-[var(--muted-foreground)]">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

function CancelDialog({
  subscription,
  loading,
  onClose,
  onConfirm,
}: {
  subscription: SubscriptionResponseDto;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 px-4 backdrop-blur-sm">
      <section className="w-full max-w-md rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-xl">
        <h2 className="text-xl font-bold">Schedule cancellation</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
          Your paid plan should remain active until{" "}
          <span className="font-bold text-[var(--foreground)]">
            {formatDate(subscription.endDate)}
          </span>
          , then downgrade to Basic automatically.
        </p>
        <p className="mt-3 rounded-lg bg-[var(--surface-container-low)] p-3 text-xs leading-5 text-[var(--muted-foreground)]">
          Backend support for period-end cancellation is required before this action
          can be fully enforced server-side.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)]"
          >
            Keep plan
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--color-error)] px-5 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? "Scheduling..." : "Confirm cancellation"}
          </button>
        </div>
      </section>
    </div>
  );
}

function PaymentStatusBadge({ status }: { status: PaymentResponseDto["status"] }) {
  const normalized = typeof status === "number" ? status : status.toLowerCase();
  const paid = normalized === 1 || normalized === "success" || normalized === "completed";
  const failed = normalized === 2 || normalized === "failed";

  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-bold",
        paid && "bg-[var(--color-secondary-container)] text-[var(--color-primary)]",
        failed && "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
        !paid && !failed && "bg-[var(--surface-container-low)] text-[var(--muted-foreground)]",
      )}
    >
      {paid ? "Paid" : failed ? "Failed" : "Pending"}
    </span>
  );
}

function LoadingBlock({ message }: { message: string }) {
  return (
    <section className="mt-6 rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center">
      <Loader2 className="mx-auto size-8 animate-spin text-[var(--color-primary)]" />
      <p className="mt-3 text-sm font-semibold text-[var(--muted-foreground)]">
        {message}
      </p>
    </section>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="mt-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
      {message}
    </div>
  );
}

function buildQuotaRows(
  overview: DashboardOverview,
  subscription: SubscriptionResponseDto,
) {
  const totalAdSpend = overview.campaigns.data.reduce(
    (sum, campaign) => sum + (campaign.totalSpend ?? 0),
    0,
  );
  const uniquePlatforms = new Set(
    overview.socialConnections.flatMap(({ targets, socialAccount }) => [
      socialAccount.provider,
      ...targets.map((target) => target.type),
    ]),
  );

  return [
    {
      label: "Posts this month",
      used: Math.min(
        overview.stats.totalContents,
        positiveQuota(subscription.quotaPostsPerMonth),
      ),
      total: subscription.quotaPostsPerMonth,
    },
    {
      label: "AI content per day",
      used: 0,
      total: subscription.quotaAIContentPerDay,
      helper: "Backend usage counters are not exposed yet.",
    },
    {
      label: "AI images per day",
      used: 0,
      total: subscription.quotaAIImagesPerDay,
      helper: "Backend usage counters are not exposed yet.",
    },
    {
      label: "Connected accounts",
      used: overview.socialConnections.length,
      total: subscription.quotaAccounts,
    },
    {
      label: "Connected platforms",
      used: uniquePlatforms.size,
      total: subscription.quotaPlatforms,
    },
    {
      label: "Ad campaigns",
      used: overview.campaigns.totalCount,
      total: subscription.quotaAdCampaigns,
      helper:
        subscription.quotaAdCampaigns === 0
          ? "Campaign quota is not configured by the backend yet."
          : undefined,
    },
    {
      label: "Ad spend",
      used: totalAdSpend,
      total: subscription.quotaAdBudgetMonthly,
      currency: "VND",
      helper:
        subscription.quotaAdBudgetMonthly === 0
          ? "Budget quota is not configured by the backend yet."
          : undefined,
    },
    {
      label: "Team seats",
      used: overview.stats.membersCount,
      total: -1,
      helper: "No team seat cap is currently returned by the subscription API.",
    },
  ];
}

function getMarketingPlanId(subscription?: SubscriptionResponseDto): SetupPlan["id"] {
  const plan = normalizePlan(subscription?.plan);
  if (plan >= 2) return "ultra";
  if (plan === 1 || plan === 3) return "pro";
  return "basic";
}

function getMarketingPlanLabel(subscription?: SubscriptionResponseDto) {
  return getMarketingPlanId(subscription).replace(/^\w/, (value) =>
    value.toUpperCase(),
  );
}

function normalizePlan(plan: SubscriptionResponseDto["plan"] | undefined) {
  if (typeof plan === "number") return plan;
  if (!plan) return 0;
  const normalized = plan.toLowerCase();
  if (normalized === "premium") return 2;
  if (normalized === "plus" || normalized === "plustrial") return 1;
  return 0;
}

function formatPlanPrice(amount: number | null) {
  if (amount === null) return "Contact";
  return formatSubscriptionPrice(amount);
}

function formatQuotaValue(used: number, total: number, currency?: string) {
  if (total < 0) return "Unlimited";
  if (currency) {
    return `${formatSubscriptionPrice(used, currency)} / ${formatSubscriptionPrice(total, currency)}`;
  }
  if (total === 0) return "Not configured";
  return `${used}/${total}`;
}

function positiveQuota(value: number) {
  return value < 0 ? Number.MAX_SAFE_INTEGER : value;
}

function formatDate(value?: string | null) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
