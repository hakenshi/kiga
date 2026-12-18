import {
  Angry,
  Frown,
  Laugh,
  Meh,
  Smile,
  type LucideIcon,
} from "lucide-react-native";
import type { ThemeVariant } from "@/lib/db/schema";

export type MoodLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface MoodStyleConfig {
  label: string;
  Icon: LucideIcon;
  bg: string;
  border: string;
  color: string;
}

export const HEATMAP_MOOD_COLORS: Record<
  ThemeVariant,
  Record<Exclude<MoodLevel, 0>, string>
> = {
  light: {
    1: "#EF4444",
    2: "#F97316",
    3: "#A1A1AA",
    4: "#4ADE80",
    5: "#059669",
  },
  dark: {
    1: "#EF4444",
    2: "#F97316",
    3: "#71717A",
    4: "#4ADE80",
    5: "#10B981",
  },
};

export const MOOD_DARK_BADGE_STYLES: Record<
  Exclude<MoodLevel, 0>,
  { bg: string; border: string; color: string }
> = {
  1: { bg: "#450A0A", border: "#991B1B", color: "#FCA5A5" },
  2: { bg: "#431407", border: "#9A3412", color: "#FDBA74" },
  3: { bg: "#27272A", border: "#3F3F46", color: "#D4D4D8" },
  4: { bg: "#052E16", border: "#166534", color: "#4ADE80" },
  5: { bg: "#022C22", border: "#065F46", color: "#34D399" },
};

export const HEATMAP_LEGEND_LEVELS: readonly {
  level: MoodLevel;
  label: string;
}[] = [
  { level: 0, label: "Vazio" },
  { level: 1, label: "Muito mal" },
  { level: 2, label: "Mal" },
  { level: 3, label: "Neutro" },
  { level: 4, label: "Bem" },
  { level: 5, label: "Muito bem" },
];

export const MOOD_BY_ID: Record<number, MoodStyleConfig> = {
  1: {
    label: "Muito Mal",
    Icon: Angry,
    bg: "#FEF2F2",
    border: "#FECACA",
    color: "#B91C1C",
  },
  2: {
    label: "Mal",
    Icon: Frown,
    bg: "#FFF7ED",
    border: "#FED7AA",
    color: "#C2410C",
  },
  3: {
    label: "Neutro",
    Icon: Meh,
    bg: "#F4F4F5",
    border: "#E4E4E7",
    color: "#52525B",
  },
  4: {
    label: "Bem",
    Icon: Smile,
    bg: "#F0FDF4",
    border: "#BBF7D0",
    color: "#15803D",
  },
  5: {
    label: "Muito Bem",
    Icon: Laugh,
    bg: "#ECFDF5",
    border: "#A7F3D0",
    color: "#047857",
  },
};

export function resolveMoodConfig(note?: {
  moodId?: number | null;
  mood?: { id?: number; name?: string } | null;
}): MoodStyleConfig | null {
  const moodId = note?.moodId ?? note?.mood?.id;
  const moodName = note?.mood?.name?.trim();

  if (moodId && MOOD_BY_ID[moodId]) {
    const base = MOOD_BY_ID[moodId];
    return {
      ...base,
      label: moodName || base.label,
    };
  }

  if (moodName) {
    const lower = moodName.toLowerCase();
    if (lower.includes("muito mal"))
      return { ...MOOD_BY_ID[1], label: moodName };
    if (lower.includes("mal")) return { ...MOOD_BY_ID[2], label: moodName };
    if (lower.includes("muito bem"))
      return { ...MOOD_BY_ID[5], label: moodName };
    if (lower.includes("bem")) return { ...MOOD_BY_ID[4], label: moodName };
    return { ...MOOD_BY_ID[3], label: moodName };
  }

  return null;
}

export function resolveMoodLevel(mood?: {
  moodId?: number | null;
  name?: string | null;
}): MoodLevel {
  const moodName = mood?.name?.trim().toLowerCase();
  if (moodName) {
    if (moodName.includes("muito mal") || moodName.includes("péssimo"))
      return 1;
    if (moodName.includes("mal")) return 2;
    if (moodName.includes("muito bem") || moodName.includes("ótimo")) return 5;
    if (moodName.includes("bem")) return 4;
    if (moodName.includes("neutro")) return 3;
  }

  const moodId = mood?.moodId;
  if (moodId && moodId >= 1 && moodId <= 5) {
    return moodId as MoodLevel;
  }

  return 0;
}
