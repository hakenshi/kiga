import { create } from "zustand";
import { queryClient } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";

export type SessionState = {
  user: User | null;
  isAuthenticated: boolean;
};

export type SessionActions = {
  restoreSession: () => void;
  setUser: ({ user, isAuthenticated }: SessionState) => void;
  updateUser: (data: Partial<User>) => void;
  logout: () => void;
};

export const useAuthStore = create<SessionState & SessionActions & { isReady: boolean }>()(
  (set, get) => ({
    isReady: false,
    isAuthenticated: false,
    user: null,
    restoreSession: () => {
      if (get().isReady) return;
      const user = AuthRepository.restoreSession();
      set({ user, isAuthenticated: user !== null, isReady: true });
    },
    setUser: ({ user, isAuthenticated }) => {
      if (isAuthenticated && user) {
        AuthRepository.setSession(user);
      } else {
        AuthRepository.clearSession();
      }
      const changedUser = get().user?.id !== user?.id;
      if (changedUser) queryClient.clear();
      set({ user: AuthRepository.user, isAuthenticated: AuthRepository.user !== null, isReady: true });
    },
    updateUser: data => {
      if (!AuthRepository.user) return;
      AuthRepository.user = { ...AuthRepository.user, ...data };
      set({ user: AuthRepository.user });
    },
    logout: () => {
      AuthRepository.clearSession();
      queryClient.clear();
      set({ user: null, isAuthenticated: false, isReady: true });
    },
  })
);
