export type ThemeVariant = "light" | "dark";

export interface ThemeColors {
  background: string;
  card: string;
  border: string;
  foreground: string;
  mutedForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
}

export interface Theme {
  name: string;
  light: ThemeColors;
  dark: ThemeColors;
}

/** Copiados de apps/mobile/src/lib/data/themes.ts. */
export const THEMES: Theme[] = [
  {
    name: "Padrão",
    light: {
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
    },
    dark: {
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
    },
  },
  {
    name: "Tempestade",
    light: {
      background: "#EEF4FC",
      card: "#F8FBFF",
      border: "#C5D7F2",
      foreground: "#0E1A33",
      mutedForeground: "#475D82",
      primary: "#1D4ED8",
      primaryForeground: "#FFFFFF",
      secondary: "#DBEAFE",
      secondaryForeground: "#0E1A33",
      accent: "#0284C7",
      accentForeground: "#FFFFFF",
    },
    dark: {
      background: "#0B1324",
      card: "#121F3A",
      border: "#243A66",
      foreground: "#E6F1FF",
      mutedForeground: "#8BA7D4",
      primary: "#38BDF8",
      primaryForeground: "#081020",
      secondary: "#1A2D54",
      secondaryForeground: "#E6F1FF",
      accent: "#818CF8",
      accentForeground: "#0B1324",
    },
  },
  {
    name: "Ocaso",
    light: {
      background: "#FAF2E8",
      card: "#FFF9F2",
      border: "#E4CCB4",
      foreground: "#261812",
      mutedForeground: "#785A49",
      primary: "#C94A1A",
      primaryForeground: "#FFFFFF",
      secondary: "#EFE0CE",
      secondaryForeground: "#261812",
      accent: "#B87D1E",
      accentForeground: "#FFFFFF",
    },
    dark: {
      background: "#181210",
      card: "#241B17",
      border: "#42312A",
      foreground: "#EFE6D8",
      mutedForeground: "#AE9888",
      primary: "#E86A24",
      primaryForeground: "#181210",
      secondary: "#33251F",
      secondaryForeground: "#EFE6D8",
      accent: "#E5A93C",
      accentForeground: "#181210",
    },
  },
  {
    name: "Gruvbox",
    light: {
      background: "#FBF1C7",
      card: "#F2E5BC",
      border: "#D5C4A1",
      foreground: "#3C3836",
      mutedForeground: "#7C6F64",
      primary: "#AF3A03",
      primaryForeground: "#FBF1C7",
      secondary: "#EBDBB2",
      secondaryForeground: "#3C3836",
      accent: "#427B58",
      accentForeground: "#FBF1C7",
    },
    dark: {
      background: "#282828",
      card: "#3C3836",
      border: "#504945",
      foreground: "#EBDBB2",
      mutedForeground: "#A89984",
      primary: "#FE8019",
      primaryForeground: "#1D2021",
      secondary: "#504945",
      secondaryForeground: "#EBDBB2",
      accent: "#8EC07C",
      accentForeground: "#1D2021",
    },
  },
  {
    name: "Alabastro",
    light: {
      background: "#ECEAE4",
      card: "#F6F5F0",
      border: "#CFCBC0",
      foreground: "#1E1F22",
      mutedForeground: "#66645C",
      primary: "#7A6A48",
      primaryForeground: "#FFFFFF",
      secondary: "#DFDCD3",
      secondaryForeground: "#1E1F22",
      accent: "#526058",
      accentForeground: "#FFFFFF",
    },
    dark: {
      background: "#17181A",
      card: "#222427",
      border: "#3A3D42",
      foreground: "#E5E3DC",
      mutedForeground: "#9A988E",
      primary: "#C2AE7E",
      primaryForeground: "#17181A",
      secondary: "#2D3035",
      secondaryForeground: "#E5E3DC",
      accent: "#8A9B90",
      accentForeground: "#17181A",
    },
  },
  {
    name: "Nord",
    light: {
      background: "#ECEFF4",
      card: "#E5E9F0",
      border: "#D8DEE9",
      foreground: "#2E3440",
      mutedForeground: "#4C566A",
      primary: "#5E81AC",
      primaryForeground: "#ECEFF4",
      secondary: "#D8DEE9",
      secondaryForeground: "#2E3440",
      accent: "#88C0D0",
      accentForeground: "#2E3440",
    },
    dark: {
      background: "#2E3440",
      card: "#3B4252",
      border: "#4C566A",
      foreground: "#ECEFF4",
      mutedForeground: "#D8DEE9",
      primary: "#88C0D0",
      primaryForeground: "#2E3440",
      secondary: "#434C5E",
      secondaryForeground: "#ECEFF4",
      accent: "#81A1C1",
      accentForeground: "#2E3440",
    },
  },
];
