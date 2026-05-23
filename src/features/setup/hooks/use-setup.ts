"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { CreateProfilePayload, SetupIntent, SetupPlan } from "@/types";
import { createFreeSubscription } from "@/services/payment/payment-service";
import { createProfile } from "@/services/profile/profile-service";
import { useSetupStore } from "@/store/setup.store";

export function useCreateSetupProfile() {
  const router = useRouter();
  const setProfile = useSetupStore((state) => state.setProfile);

  return useMutation({
    mutationFn: (payload: CreateProfilePayload & { intent: SetupIntent }) =>
      createProfile(payload),
    onSuccess: (profile, payload) => {
      setProfile({
        profileId: profile.id,
        profileName: profile.name,
        intent: payload.intent,
      });
      router.push("/setup/subscription");
    },
  });
}

export function useActivateFreePlan() {
  const router = useRouter();
  const profileId = useSetupStore((state) => state.profileId);
  const setSelectedPlanId = useSetupStore((state) => state.setSelectedPlanId);

  return useMutation({
    mutationFn: async (planId: SetupPlan["id"]) => {
      if (!profileId) {
        throw new Error("Profile is required before selecting a plan.");
      }

      return createFreeSubscription({
        profileId,
        plan: 0,
        isRecurring: true,
      }).then((subscription) => ({ subscription, planId }));
    },
    onSuccess: ({ planId }) => {
      setSelectedPlanId(planId);
      router.push("/dashboard");
    },
  });
}
