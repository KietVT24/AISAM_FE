"use client";

import { ArrowRight, Check, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SETUP_PLANS, formatVnd } from "@/features/setup/plans";
import { useActivateFreePlan } from "@/features/setup/hooks/use-setup";
import { SetupShell } from "@/features/setup/setup-shell";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { useSetupStore } from "@/store/setup.store";
import type { SetupPlan } from "@/types";

export default function SubscriptionSelectionPage() {
  const router = useRouter();
  const profileId = useSetupStore((state) => state.profileId);
  const profileName = useSetupStore((state) => state.profileName);
  const selectedPlanId = useSetupStore((state) => state.selectedPlanId);
  const setSelectedPlanId = useSetupStore((state) => state.setSelectedPlanId);
  const activateFreePlan = useActivateFreePlan();

  function handleSelectPlan(plan: SetupPlan) {
    if (plan.isDisabled || plan.backendPlan === null) {
      return;
    }

    if (plan.backendPlan === 0) {
      activateFreePlan.mutate(plan.id);
      return;
    }

    setSelectedPlanId(plan.id);
    router.push("/setup/checkout");
  }

  return (
    <SetupShell
      currentStep={2}
      title="Choose a subscription"
      description="Select the plan that defines your workspace limits. Backend pricing and plan IDs are used as the source of truth."
    >
      {!profileId ? (
        <div className="mx-auto max-w-2xl rounded-xl border border-[var(--outline-variant)] bg-white p-6 text-center shadow-sm">
          <p className="text-lg font-bold">Create a profile first</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            A backend profile ID is required before a subscription can be
            activated.
          </p>
          <Link
            href="/setup/onboarding"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
          >
            Go to profile setup
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--muted-foreground)]">
                Workspace
              </p>
              <p className="text-xl font-bold">{profileName}</p>
            </div>
            <p className="text-sm text-[var(--muted-foreground)]">
              Basic activates immediately. Pro and Ultra continue to PayOS.
            </p>
          </div>

          {activateFreePlan.isError ? (
            <div className="mb-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
              {getApiErrorMessage(activateFreePlan.error)}
            </div>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-4">
            {SETUP_PLANS.map((plan) => {
              const isSelected = selectedPlanId === plan.id;
              const isProcessing =
                activateFreePlan.isPending && plan.backendPlan === 0;

              return (
                <article
                  key={plan.id}
                  className={cn(
                    "relative flex min-h-[460px] flex-col rounded-xl border bg-white p-5 shadow-sm",
                    plan.isPopular
                      ? "border-[var(--color-primary)] ring-2 ring-[rgba(0,106,67,0.16)]"
                      : "border-[var(--outline-variant)]",
                    isSelected && "bg-[var(--surface-container-low)]",
                    plan.isDisabled && "opacity-70",
                  )}
                >
                  {plan.isPopular ? (
                    <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-primary)] px-3 py-1 text-xs font-bold text-white">
                      <Sparkles className="size-3.5" />
                      Popular
                    </div>
                  ) : null}

                  <div>
                    <h2 className="text-2xl font-bold">{plan.label}</h2>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-[var(--muted-foreground)]">
                      {plan.description}
                    </p>
                    <div className="mt-5">
                      <span className="text-3xl font-bold text-[var(--color-primary)]">
                        {formatVnd(plan.price)}
                      </span>
                      {plan.price && plan.price > 0 ? (
                        <span className="ml-1 text-sm text-[var(--muted-foreground)]">
                          /month
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-3 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={plan.isDisabled || isProcessing}
                    onClick={() => handleSelectPlan(plan)}
                    className={cn(
                      "mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition",
                      plan.isDisabled
                        ? "cursor-not-allowed border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-[var(--muted-foreground)]"
                        : "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-container)]",
                    )}
                  >
                    {plan.isDisabled ? (
                      <>
                        <Lock className="size-4" />
                        Contact Sales
                      </>
                    ) : (
                      <>
                        {isProcessing ? "Activating..." : "Select plan"}
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </SetupShell>
  );
}
