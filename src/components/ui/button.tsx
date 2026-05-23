import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-container)] focus-visible:outline-[var(--color-primary)]",
  secondary:
    "border border-[var(--outline-variant)] bg-white text-[var(--foreground)] hover:border-[var(--color-primary)]",
  ghost:
    "bg-transparent text-[var(--foreground)] hover:bg-[var(--surface-container-low)]",
};

export function Button({
  className,
  disabled,
  isLoading = false,
  variant = "primary",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {isLoading ? "Đang xử lý..." : children}
    </button>
  );
}
