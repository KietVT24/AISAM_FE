import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { label: "Profile", href: "/setup/onboarding" },
  { label: "Plan", href: "/setup/subscription" },
  { label: "Checkout", href: "/setup/checkout" },
  { label: "Return", href: "/subscription/success" },
];

export function SetupShell({
  children,
  currentStep,
  title,
  description,
}: {
  children: ReactNode;
  currentStep: number;
  title: string;
  description: string;
}) {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-30 border-b border-[var(--outline-variant)] bg-[rgba(246,250,244,0.88)] backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-16">
          <Link
            href="/dashboard"
            className="text-2xl font-bold text-[var(--color-primary)]"
          >
            AISAM
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)]"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]">
            Account setup
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)]">
            {description}
          </p>
        </div>

        <nav className="mx-auto mt-10 grid max-w-3xl grid-cols-4 gap-2">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isDone = stepNumber < currentStep;
            const isActive = stepNumber === currentStep;

            return (
              <div key={step.label} className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    "grid size-10 place-items-center rounded-full border text-sm font-bold",
                    isDone &&
                      "border-[var(--color-primary)] bg-[var(--color-primary)] text-white",
                    isActive &&
                      "border-[var(--color-primary)] bg-[var(--surface-container-low)] text-[var(--color-primary)]",
                    !isDone &&
                      !isActive &&
                      "border-[var(--outline-variant)] bg-white text-[var(--outline)]",
                  )}
                >
                  {isDone ? <Check className="size-4" /> : stepNumber}
                </div>
                <span
                  className={cn(
                    "text-center text-xs font-semibold",
                    isActive || isDone
                      ? "text-[var(--color-primary)]"
                      : "text-[var(--muted-foreground)]",
                  )}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </nav>

        <div className="mt-10">{children}</div>
      </section>
    </main>
  );
}
