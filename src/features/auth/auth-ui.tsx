"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, BarChart3, Bot, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="grid min-h-screen lg:grid-cols-[1fr_520px]">
        <section className="flex items-center px-5 py-10 sm:px-8 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-lg font-bold text-[var(--color-primary)]"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-[var(--color-primary)] text-white">
                AI
              </span>
              AISAM
            </Link>
            <div className="mt-10">
              <p className="text-sm font-semibold text-[var(--color-secondary)]">
                {eyebrow}
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight text-[var(--foreground)] sm:text-4xl">
                {title}
              </h1>
              <p className="mt-4 text-base leading-7 text-[var(--muted-foreground)]">
                {description}
              </p>
            </div>
            <div className="mt-8">{children}</div>
          </div>
        </section>

        <aside className="hidden bg-[var(--surface-container)] p-8 lg:block">
          <div className="flex h-full flex-col justify-between rounded-xl border border-[var(--outline-variant)] bg-white/70 p-8 shadow-sm">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-sm font-semibold text-white">
                <Bot className="size-4" />
                AI social command
              </div>
              <h2 className="mt-8 max-w-sm text-4xl font-bold leading-tight text-[var(--foreground)]">
                Workflows for brands, content, approvals and campaigns.
              </h2>
            </div>

            <div className="space-y-3">
              <PreviewRow
                icon={BadgeCheck}
                title="Brand profile ready"
                value="Active"
              />
              <PreviewRow
                icon={BarChart3}
                title="Campaign health"
                value="+24%"
              />
              <PreviewRow
                icon={ShieldCheck}
                title="Secure auth"
                value="JWT"
              />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function FormField({
  id,
  label,
  type = "text",
  autoComplete,
  value,
  onChange,
  placeholder,
  required = true,
}: FormFieldProps) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-semibold text-[var(--foreground)]">
        {label}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-lg border border-[var(--outline-variant)] bg-white px-4 text-base text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted-foreground)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[rgba(0,106,67,0.12)]"
      />
    </label>
  );
}

export function AuthSubmitButton({
  children,
  isLoading,
}: {
  children: ReactNode;
  isLoading?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="flex h-12 w-full items-center justify-center rounded-lg bg-[var(--color-primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--color-primary-container)] focus:outline-none focus:ring-4 focus:ring-[rgba(0,106,67,0.18)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? "Đang xử lý..." : children}
    </button>
  );
}

export function AuthNotice({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "success";
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 text-sm leading-6",
        tone === "error"
          ? "border-[var(--color-error)] bg-[var(--color-error-container)] text-[var(--color-on-error-container)]"
          : "border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-[var(--color-secondary)]",
      )}
    >
      {children}
    </div>
  );
}

function PreviewRow({
  icon: Icon,
  title,
  value,
}: {
  icon: typeof BadgeCheck;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-[var(--outline-variant)] bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-[var(--surface-container-low)] text-[var(--color-primary)]">
          <Icon className="size-5" />
        </span>
        <p className="text-sm font-semibold text-[var(--foreground)]">{title}</p>
      </div>
      <span className="text-sm font-bold text-[var(--color-secondary)]">
        {value}
      </span>
    </div>
  );
}
