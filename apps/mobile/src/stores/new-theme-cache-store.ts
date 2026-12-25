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

function toThemeColors(theme: Theme): ThemeColors {
  return {
    background: theme.background,
    card: theme.card,
    border: theme.border,
    foreground: theme.foreground,
    mutedForeground: theme.mutedForeground,
    primary: theme.primary,
    primaryForeground: theme.primaryForeground,
    secondary: theme.secondary,
    secondaryForeground: theme.secondaryForeground,
    accent: theme.accent,
    accentForeground: theme.accentForeground,
    destructive: theme.destructive,
    destructiveForeground: theme.destructiveForeground,
  };
}

interface NewThemeCacheState {
  themeId: number | null;
  name: string;
  variant: ThemeVariant;
  themes: Record<ThemeVariant, ThemeColors>;
  userId: number | null;
  expiresAt: number;
  startNew: () => void;
  load: (theme: Theme) => void;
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
      themeId: null,
      name: "",
      variant: "light",
      themes: initialThemes(),
      userId: null,
      expiresAt: 0,
      startNew: () => {
        if (get().themeId !== null) get().clear();
      },
      load: (theme) =>
        set({
          themeId: theme.id,
          name: theme.name,
          variant: theme.variant,
          themes: { ...initialThemes(), [theme.variant]: toThemeColors(theme) },
          userId: useAuthStore.getState().user?.id ?? null,
          expiresAt: Date.now() + TTL_MS,
        }),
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
          themeId: null,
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
      partialize: ({ themeId, name, variant, themes, userId, expiresAt }) => ({
        themeId,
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
          themeId: data.themeId ?? null,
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
