"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ProfileResponseDto } from "@/types";

interface ProfileState {
  activeProfileId: string | null;
  activeProfile: ProfileResponseDto | null;
  setActiveProfile: (profile: ProfileResponseDto | null) => void;
  setActiveProfileId: (profileId: string | null) => void;
  resetProfile: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      activeProfileId: null,
      activeProfile: null,
      setActiveProfile: (profile) =>
        set({
          activeProfile: profile,
          activeProfileId: profile?.id ?? null,
        }),
      setActiveProfileId: (activeProfileId) => set({ activeProfileId }),
      resetProfile: () => set({ activeProfile: null, activeProfileId: null }),
    }),
    {
      name: "aisam-active-profile",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
