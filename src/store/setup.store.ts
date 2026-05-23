"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { SetupIntent, SetupPlan } from "@/types";

interface SetupState {
  profileId: string | null;
  profileName: string | null;
  intent: SetupIntent;
  selectedPlanId: SetupPlan["id"] | null;
  orderCode: number | null;
  setProfile: (profile: {
    profileId: string;
    profileName: string;
    intent: SetupIntent;
  }) => void;
  setSelectedPlanId: (selectedPlanId: SetupPlan["id"] | null) => void;
  setOrderCode: (orderCode: number | null) => void;
  resetSetup: () => void;
}

const initialState = {
  profileId: null,
  profileName: null,
  intent: "personal" as SetupIntent,
  selectedPlanId: null,
  orderCode: null,
};

export const useSetupStore = create<SetupState>()(
  persist(
    (set) => ({
      ...initialState,
      setProfile: ({ profileId, profileName, intent }) =>
        set({ profileId, profileName, intent }),
      setSelectedPlanId: (selectedPlanId) => set({ selectedPlanId }),
      setOrderCode: (orderCode) => set({ orderCode }),
      resetSetup: () => set(initialState),
    }),
    {
      name: "aisam-setup-flow",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
