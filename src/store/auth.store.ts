"use client";

import { create } from "zustand";
import type { User } from "@/types";

type AuthStatus = "idle" | "loading" | "authenticated" | "anonymous";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  setUser: (user: User | null) => void;
  setStatus: (status: AuthStatus) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  setUser: (user) =>
    set({
      user,
      status: user ? "authenticated" : "anonymous",
    }),
  setStatus: (status) => set({ status }),
  reset: () => set({ user: null, status: "anonymous" }),
}));
