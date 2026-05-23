"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelSubscription,
  createCheckoutLink,
  fetchPaymentHistory,
} from "@/services/payment/payment-service";
import { dashboardQueryKeys } from "@/features/dashboard/hooks/use-dashboard";
import type { CreateCheckoutLinkPayload } from "@/types";

export const subscriptionQueryKeys = {
  paymentHistory: ["subscription", "payment-history"] as const,
};

export function usePaymentHistory() {
  return useQuery({
    queryKey: subscriptionQueryKeys.paymentHistory,
    queryFn: fetchPaymentHistory,
    staleTime: 1000 * 60,
  });
}

export function useSubscriptionCheckout() {
  return useMutation({
    mutationFn: (payload: CreateCheckoutLinkPayload) => createCheckoutLink(payload),
    onSuccess: (paymentLink) => {
      window.location.href = paymentLink.checkoutUrl;
    },
  });
}

export function useCancelSubscription(profileId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subscriptionId: string) => cancelSubscription(subscriptionId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: dashboardQueryKeys.overview(profileId),
      });
      queryClient.invalidateQueries({
        queryKey: subscriptionQueryKeys.paymentHistory,
      });
    },
  });
}
