import { create } from "zustand";
import { queryClient } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";

export const BANNER_TONE_GRADIENTS: Record<
  BannerColor,
  readonly [string, string, string]
> = {
  "#18181B": ["#09090B", "#18181B", "#2E2E36"],
  "#1E3A5F": ["#0F2138", "#1E3A5F", "#2B5282"],
  "#14532D": ["#0A2E18", "#14532D", "#1E6F3E"],
  "#4C1D95": ["#2A0E57", "#4C1D95", "#6B2DC7"],
  "#7C2D12": ["#451607", "#7C2D12", "#A33E1B"],
};

export function selectAvatarUrl(
  state: Pick<SessionState, "user">,
): string | undefined {
  return state.user?.profileImages?.find(
    (img) => img.type === "avatar" && img.active,
  )?.url;
}

export function selectBannerUrl(
  state: Pick<SessionState, "user">,
): string | undefined {
  return state.user?.profileImages?.find(
    (img) => img.type === "banner" && img.active,
  )?.url;
}

export function selectBannerColor(
  state: Pick<SessionState, "user">,
): BannerColor {
  return state.user?.bannerColor ?? "#18181B";
}

export function selectGenders(state: Pick<SessionState, "user">): Gender[] {
  return state.user?.genders?.map(({ name }) => name) ?? [];
}

export function selectPronouns(state: Pick<SessionState, "user">): Pronoun[] {
  return state.user?.pronouns?.map(({ name }) => name) ?? [];
}

export type SessionState = {
  user: User | null;
  isAuthenticated: boolean;
};

export type SessionActions = {
  restoreSession: () => void;
  reloadSession: () => void;
  setUser: ({ user, isAuthenticated }: SessionState) => void;
  updateUser: (data: Partial<User>) => void;
  logout: () => void;
};

export const useAuthStore = create<
  SessionState & SessionActions & { isReady: boolean }
>()((set, get) => ({
  isReady: false,
  isAuthenticated: false,
  user: null,
  restoreSession: () => {
    if (get().isReady) return;
    const user = AuthRepository.restoreSession();
    set({ user, isAuthenticated: user !== null, isReady: true });
  },
  reloadSession: () => {
    const user = AuthRepository.restoreSession();
    queryClient.clear();
    set({ user, isAuthenticated: user !== null, isReady: true });
  },
  setUser: ({ user, isAuthenticated }) => {
    let sessionUser: User | null = null;
    if (isAuthenticated && user) {
      sessionUser = AuthRepository.setSession(user);
    } else {
      AuthRepository.clearSession();
    }
    const changedUser = get().user?.id !== sessionUser?.id;
    if (changedUser) queryClient.clear();
    set({
      user: sessionUser,
      isAuthenticated: sessionUser !== null,
      isReady: true,
    });
  },
  updateUser: (data) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updatedUser = AuthRepository.setSession({ ...currentUser, ...data });
    set({ user: updatedUser });
  },
  logout: () => {
    AuthRepository.clearSession();
    queryClient.clear();
    set({ user: null, isAuthenticated: false, isReady: true });
  },
}));
