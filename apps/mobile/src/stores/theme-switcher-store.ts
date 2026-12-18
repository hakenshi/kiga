import type { ThemeVariant } from "@/lib/db/schema";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

export type ThemeMode = ThemeVariant | "system";

const VALID_MODES: readonly ThemeMode[] = ["light", "dark", "system"];

const syncThemeModeStorage: StateStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => {
    Storage.setItemSync(key, value);
  },
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};

interface State {
  modes: readonly ThemeMode[];
  mode: ThemeMode;
}

interface Actions {
  setMode: (mode: ThemeMode) => void;
}

export const useThemeSwitcher = create<State & Actions>()(
  persist(
    (set) => ({
      modes: VALID_MODES,
      mode: "system",
      setMode: (mode) => set({ mode }),
    }),
    {
      name: "themeMode",
      storage: createJSONStorage(() => syncThemeModeStorage),
      partialize: ({ mode }) => ({ mode }),
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== "object") return current;
        const data = persisted as Partial<State>;
        if (!data.mode || !VALID_MODES.includes(data.mode)) return current;
        return { ...current, mode: data.mode };
      },
    },
  ),
);
