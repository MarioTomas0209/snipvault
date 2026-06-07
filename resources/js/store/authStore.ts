import { create } from "zustand";
import type { User } from "../types";

interface AuthStore {
    user: User | null;
    setUser: (user: User) => void;
    clearUser: () => void;
    isAdmin: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
    user: null,
    setUser: (user) => set({ user }),
    clearUser: () => set({ user: null }),
    isAdmin: () => get().user?.role === "admin",
}));
