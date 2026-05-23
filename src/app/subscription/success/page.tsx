"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { confirmPayment } from "@/services/payment/payment-service";
import { SetupShell } from "@/features/setup/setup-shell";
import { getApiErrorMessage } from "@/lib/api/error";
import { useSetupStore } from "@/store/setup.store";

export default function SubscriptionSuccessPage() {
  return (
    <Suspense fallback={<SubscriptionSuccessFallback />}>
      <SubscriptionSuccessContent />
    </Suspense>
  );
}

function SubscriptionSuccessContent() {
  const searchParams = useSearchParams();
  const storedOrderCode = useSetupStore((state) => state.orderCode);
  const resetSetup = useSetupStore((state) => state.resetSetup);
  const orderCode = searchParams.get("orderCode") ?? storedOrderCode?.toString();

  const confirm = useMutation({
    mutationFn: (code: string) => confirmPayment(code),
    onSuccess: () => resetSetup(),
  });

  useEffect(() => {
    if (orderCode && confirm.isIdle) {
      confirm.mutate(orderCode);
    }
  }, [confirm, orderCode]);

  const isMissingOrder = !orderCode;

  return (
    <SetupShell
      currentStep={4}
      title="Payment return"
      description="AISAM is confirming the PayOS order with the backend before sending you to the dashboard."
    >
      <section className="mx-auto max-w-2xl rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
        {confirm.isPending ? (
          <>
            <Loader2 className="mx-auto size-14 animate-spin text-[var(--color-primary)]" />
            <h2 className="mt-5 text-2xl font-bold">Confirming payment</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              Please wait while the backend verifies your PayOS order.
            </p>
          </>
        ) : null}

        {confirm.isSuccess ? (
          <>
            <CheckCircle2 className="mx-auto size-14 text-[var(--color-primary)]" />
            <h2 className="mt-5 text-2xl font-bold">
              Subscription activated
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              Your payment was confirmed and the subscription is now active.
            </p>
            <Link
              href="/dashboard"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white"
            >
              Go to dashboard
            </Link>
          </>
        ) : null}

        {confirm.isError || isMissingOrder ? (
          <>
            <XCircle className="mx-auto size-14 text-[var(--color-error)]" />
            <h2 className="mt-5 text-2xl font-bold">
              Payment confirmation failed
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              {isMissingOrder
                ? "The return URL did not include an order code."
                : getApiErrorMessage(confirm.error)}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/setup/checkout"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--outline)] px-6 text-sm font-bold text-[var(--color-primary)]"
              >
                Retry checkout
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white"
              >
                Dashboard
              </Link>
            </div>
          </>
        ) : null}
      </section>
    </SetupShell>
  );
}

function SubscriptionSuccessFallback() {
  return (
    <SetupShell
      currentStep={4}
      title="Payment return"
      description="AISAM is preparing the payment confirmation screen."
    >
      <section className="mx-auto max-w-2xl rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
        <Loader2 className="mx-auto size-14 animate-spin text-[var(--color-primary)]" />
        <h2 className="mt-5 text-2xl font-bold">Loading payment return</h2>
      </section>
    </SetupShell>
  );
}
