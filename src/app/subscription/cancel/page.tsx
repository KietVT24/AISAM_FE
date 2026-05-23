"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";
import { SetupShell } from "@/features/setup/setup-shell";
import { useSetupStore } from "@/store/setup.store";

export default function SubscriptionCancelPage() {
  const hasCheckoutContext = useSetupStore(
    (state) => Boolean(state.profileId && state.selectedPlanId),
  );

  return (
    <SetupShell
      currentStep={4}
      title="Payment cancelled"
      description="The PayOS checkout was cancelled. Your profile setup is still saved, and you can retry checkout or return to the dashboard."
    >
      <section className="mx-auto max-w-2xl rounded-xl border border-[var(--outline-variant)] bg-white p-8 text-center shadow-sm">
        <XCircle className="mx-auto size-14 text-[var(--color-error)]" />
        <h2 className="mt-5 text-2xl font-bold">Checkout was cancelled</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
          No paid subscription was activated from this checkout session.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={hasCheckoutContext ? "/setup/checkout" : "/setup/subscription"}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--outline)] px-6 text-sm font-bold text-[var(--color-primary)]"
          >
            Try again
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-bold text-white"
          >
            Dashboard
          </Link>
        </div>
      </section>
    </SetupShell>
  );
}
