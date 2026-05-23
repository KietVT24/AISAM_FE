import type { SetupPlan } from "@/types";

export const SETUP_PLANS: SetupPlan[] = [
  {
    id: "basic",
    label: "Basic",
    backendPlan: 0,
    price: 0,
    description: "Start with a free individual workspace.",
    features: [
      "5 posts per month",
      "1 connected platform",
      "1 social account",
      "Basic workspace setup",
    ],
  },
  {
    id: "pro",
    label: "Pro",
    backendPlan: 1,
    price: 159000,
    description: "For creators and small teams building momentum.",
    features: [
      "30 posts per month",
      "2 AI content generations per day",
      "7 AI images per day",
      "2 platforms and 3 accounts",
    ],
    isPopular: true,
  },
  {
    id: "ultra",
    label: "Ultra",
    backendPlan: 2,
    price: 299000,
    description: "Premium scale for advanced campaigns.",
    features: [
      "Unlimited posts",
      "4 AI content generations per day",
      "10 AI images per day",
      "3 platforms and 5 accounts",
    ],
  },
  {
    id: "enterprise",
    label: "Enterprise",
    backendPlan: null,
    price: null,
    description: "Custom support and limits for larger teams.",
    features: [
      "Custom quotas",
      "Dedicated onboarding",
      "Priority support",
      "Tailored social workflows",
    ],
    isDisabled: true,
  },
];

export function formatSubscriptionPrice(
  amount: number,
  currency = "VND",
): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "VND" ? 0 : undefined,
  }).format(amount);
}

export function formatVnd(amount: number | null): string {
  if (amount === null) {
    return "Contact";
  }

  return formatSubscriptionPrice(amount);
}

export function getSetupPlan(planId: SetupPlan["id"]): SetupPlan | undefined {
  return SETUP_PLANS.find((plan) => plan.id === planId);
}
