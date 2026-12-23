import type { themes } from "../db/schema";

type ThemePreset = Omit<
  typeof themes.$inferInsert,
  "id" | "userId" | "uiFont" | "noteFont" | "uiFontSize" | "noteFontSize"
>;
export type ThemeColors = Omit<ThemePreset, "name" | "variant" | "active">;
export const monochromeLight: ThemeColors = {
  background: "#FAFAFA",
  card: "#FFFFFF",
  border: "#E4E4E7",
  foreground: "#09090B",
  mutedForeground: "#71717A",
  primary: "#18181B",
  primaryForeground: "#FAFAFA",
  secondary: "#F4F4F5",
  secondaryForeground: "#18181B",
  accent: "#E4E4E7",
  accentForeground: "#18181B",
  destructive: "#EF4444",
  destructiveForeground: "#FAFAFA",
};

export const monochromeDark: ThemeColors = {
  background: "#09090B",
  card: "#18181B",
  border: "#27272A",
  foreground: "#FAFAFA",
  mutedForeground: "#A1A1AA",
  primary: "#FAFAFA",
  primaryForeground: "#18181B",
  secondary: "#27272A",
  secondaryForeground: "#FAFAFA",
  accent: "#3F3F46",
  accentForeground: "#FAFAFA",
  destructive: "#DC2626",
  destructiveForeground: "#FAFAFA",
};

