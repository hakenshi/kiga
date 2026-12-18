import {
  monochromeDark,
  monochromeLight,
  type ThemeColors,
} from "@/lib/data/themes";
import type { ThemeVariant } from "@/lib/db/schema";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { useAuthStore } from "./auth-store";

export type ThemeColorField = keyof ThemeColors;

const TTL_MS = 15 * 60_000;

const initialThemes = (): Record<ThemeVariant, ThemeColors> => ({
  light: { ...monochromeLight },
  dark: { ...monochromeDark },
});

const syncThemeStorage: StateStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => {
    Storage.setItemSync(key, value);
  },
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};

interface NewThemeCacheState {
  name: string;
  variant: ThemeVariant;
  themes: Record<ThemeVariant, ThemeColors>;
  userId: number | null;
  expiresAt: number;
  setName: (name: string) => void;
  setVariant: (variant: ThemeVariant) => void;
  setColor: (
    variant: ThemeVariant,
    field: ThemeColorField,
    hex: string,
  ) => void;
  clear: () => void;
  revalidate: () => boolean;
}

export const useNewThemeCacheStore = create<NewThemeCacheState>()(
  persist(
    (set, get) => ({
      name: "",
      variant: "light",
      themes: initialThemes(),
      userId: null,
      expiresAt: 0,
      setName: (name) => {
        get().revalidate();
        set({
          name,
          userId: useAuthStore.getState().user?.id ?? null,
          expiresAt: Date.now() + TTL_MS,
        });
      },
      setVariant: (variant) => {
        get().revalidate();
        set({
          variant,
          userId: useAuthStore.getState().user?.id ?? null,
          expiresAt: Date.now() + TTL_MS,
        });
      },
      setColor: (variant, field, hex) => {
        get().revalidate();
        set((state) => ({
          themes: {
            ...state.themes,
            [variant]: {
              ...state.themes[variant],
              [field]: hex,
            },
          },
          userId: useAuthStore.getState().user?.id ?? null,
          expiresAt: Date.now() + TTL_MS,
        }));
      },
      clear: () =>
        set({
          name: "",
          variant: "light",
          themes: initialThemes(),
          userId: null,
          expiresAt: 0,
        }),
      revalidate: () => {
        const { expiresAt, userId } = get();
        if (expiresAt === 0) return false;
        if (
          expiresAt <= Date.now() ||
          userId !== useAuthStore.getState().user?.id
        ) {
          get().clear();
          return false;
        }
        return true;
      },
    }),
    {
      name: "newThemeDraft",
      storage: createJSONStorage(() => syncThemeStorage),
      partialize: ({ name, variant, themes, userId, expiresAt }) => ({
        name,
        variant,
        themes,
        userId,
        expiresAt,
      }),
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== "object") return current;
        const data = persisted as Partial<NewThemeCacheState>;
        if (!data.expiresAt || data.expiresAt <= Date.now()) return current;
        return {
          ...current,
          name: typeof data.name === "string" ? data.name : current.name,
          variant: data.variant === "dark" ? "dark" : "light",
          themes: {
            light: { ...monochromeLight, ...data.themes?.light },
            dark: { ...monochromeDark, ...data.themes?.dark },
          },
          userId: data.userId ?? null,
          expiresAt: data.expiresAt,
        };
      },
    },
  ),
);
