"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, BadgeCheck, CreditCard, QrCode, Wallet } from "lucide-react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { createCheckoutLink } from "@/services/payment/payment-service";
import { getSetupPlan, formatVnd } from "@/features/setup/plans";
import { SetupShell } from "@/features/setup/setup-shell";
import { getApiErrorMessage } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { useSetupStore } from "@/store/setup.store";

const methods = [
  { id: "qr", label: "QR", icon: QrCode },
  { id: "atm", label: "ATM", icon: CreditCard },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

export default function PaymentCheckoutPage() {
  const profileId = useSetupStore((state) => state.profileId);
  const profileName = useSetupStore((state) => state.profileName);
  const selectedPlanId = useSetupStore((state) => state.selectedPlanId);
  const setOrderCode = useSetupStore((state) => state.setOrderCode);
  const [method, setMethod] = useState("qr");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const selectedPlan = useMemo(
    () => (selectedPlanId ? getSetupPlan(selectedPlanId) : undefined),
    [selectedPlanId],
  );

  const checkout = useMutation({
    mutationFn: async () => {
      if (
        !profileId ||
        !selectedPlan ||
        selectedPlan.backendPlan === null ||
        selectedPlan.backendPlan === 0 ||
        selectedPlan.price === null
      ) {
        throw new Error("A paid subscription plan is required for checkout.");
      }

      return createCheckoutLink({
        profileId,
        amount: selectedPlan.price,
        currency: "VND",
        subscriptionPlanId: selectedPlan.backendPlan,
        description: `${selectedPlan.label} monthly subscription`,
      });
    },
    onSuccess: (paymentLink) => {
      setOrderCode(paymentLink.orderCode);
      window.location.href = paymentLink.checkoutUrl;
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    checkout.mutate();
  }

  const cannotCheckout =
    !profileId ||
    !selectedPlan ||
    selectedPlan.backendPlan === 0 ||
    selectedPlan.backendPlan === null;

  return (
    <SetupShell
      currentStep={3}
      title="Confirm payment"
      description="Review the order and continue to PayOS. The backend will validate the plan and create the checkout link."
    >
      {cannotCheckout ? (
        <div className="mx-auto max-w-2xl rounded-xl border border-[var(--outline-variant)] bg-white p-6 text-center shadow-sm">
          <p className="text-lg font-bold">Choose a paid plan first</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            Checkout is only used for Pro and Ultra. Basic activates without
            PayOS.
          </p>
          <Link
            href="/setup/subscription"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-bold text-white"
          >
            Back to plans
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_380px]"
        >
          <section className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm">
            {checkout.isError ? (
              <div className="mb-5 rounded-lg border border-[var(--color-error)] bg-[var(--color-error-container)] px-4 py-3 text-sm text-[var(--color-on-error-container)]">
                {getApiErrorMessage(checkout.error)}
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-4 border-b border-[var(--outline-variant)] pb-5">
              <div>
                <p className="text-sm font-semibold text-[var(--muted-foreground)]">
                  Payment method
                </p>
                <h2 className="mt-1 text-2xl font-bold">PayOS checkout</h2>
              </div>
              <BadgeCheck className="size-8 text-[var(--color-primary)]" />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {methods.map((item) => {
                const Icon = item.icon;
                const active = method === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={cn(
                      "flex h-28 flex-col items-center justify-center gap-3 rounded-lg border text-sm font-bold transition",
                      active
                        ? "border-[var(--color-primary)] bg-[var(--surface-container-low)] text-[var(--color-primary)]"
                        : "border-[var(--outline-variant)] bg-white hover:border-[var(--color-primary)]",
                    )}
                  >
                    <Icon className="size-7" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <label className="mt-8 flex items-start gap-3 rounded-lg border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 text-sm leading-6">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                className="mt-1 size-4 accent-[var(--color-primary)]"
              />
              <span>
                I agree that AISAM will create a PayOS payment link for this
                subscription and activate the plan after the backend confirms
                the order.
              </span>
            </label>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <Link
                href="/setup/subscription"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--outline)] px-5 text-sm font-bold text-[var(--color-primary)]"
              >
                <ArrowLeft className="size-4" />
                Plans
              </Link>
              <button
                type="submit"
                disabled={!acceptedTerms || checkout.isPending}
                className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white transition hover:bg-[var(--color-primary-container)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkout.isPending ? "Creating link..." : "Proceed to PayOS"}
              </button>
            </div>
          </section>

          <aside className="rounded-xl border border-[var(--outline-variant)] bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-[var(--muted-foreground)]">
              Order summary
            </p>
            <h2 className="mt-2 text-2xl font-bold">{selectedPlan.label}</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              {profileName}
            </p>

            <div className="mt-6 space-y-4 border-y border-[var(--outline-variant)] py-5">
              <div className="flex justify-between gap-4 text-sm">
                <span>Subscription</span>
                <span className="font-semibold">
                  {formatVnd(selectedPlan.price)}
                </span>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <span>Billing</span>
                <span className="font-semibold">Monthly</span>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <span>Currency</span>
                <span className="font-semibold">VND</span>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-4">
              <span className="text-sm font-semibold">Total</span>
              <span className="text-2xl font-bold text-[var(--color-primary)]">
                {formatVnd(selectedPlan.price)}
              </span>
            </div>
          </aside>
        </form>
      )}
    </SetupShell>
  );
}
