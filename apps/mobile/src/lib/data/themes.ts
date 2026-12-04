import type { themes } from "../db/schema";

type ThemePreset = Omit<typeof themes.$inferInsert, "id" | "userId" | "uiFont" | "noteFont">;

type ThemePair = {
  name: string;
  light: Omit<ThemePreset, "name" | "variant">;
  dark: Omit<ThemePreset, "name" | "variant">;
};

const monochromeLight = {
  background: "#FAFAFA",
  foreground: "#FFFFFF",
  textPrimary: "#15151B",
  textSecondary: "#62626F",
  button: "#15151B",
  buttonText: "#FFFFFF",
};

const monochromeDark = {
  background: "#18181B",
  foreground: "#27272A",
  textPrimary: "#FAFAFA",
  textSecondary: "#A1A1AA",
  button: "#FAFAFA",
  buttonText: "#18181B",
};

// Tons 500 do Tailwind 4.2, convertidos para sRGB com texto contrastante.
const accents = [
  ["Vermelho", "#FB2C36", "#000000"],
  ["Laranja", "#FF6900", "#000000"],
  ["Âmbar", "#FE9A00", "#000000"],
  ["Amarelo", "#F0B100", "#000000"],
  ["Lima", "#7CCF00", "#000000"],
  ["Verde", "#00C950", "#000000"],
  ["Esmeralda", "#00BC7D", "#000000"],
  ["Petróleo", "#00BBA7", "#000000"],
  ["Ciano", "#00B8DB", "#000000"],
  ["Azul-céu", "#00A6F4", "#000000"],
  ["Azul", "#2B7FFF", "#000000"],
  ["Índigo", "#615FFF", "#000000"],
  ["Violeta", "#8E51FF", "#000000"],
  ["Roxo", "#AD46FF", "#000000"],
  ["Fúcsia", "#E12AFB", "#000000"],
  ["Rosa", "#F6339A", "#000000"],
  ["Carmim", "#FF2056", "#000000"],
  ["Ardósia", "#62748E", "#FFFFFF"],
  ["Cinza", "#6A7282", "#FFFFFF"],
  ["Pedra", "#79716B", "#FFFFFF"],
] as const;

const themePairs: ThemePair[] = [
  {
    name: "Padrão",
    light: monochromeLight,
    dark: monochromeDark,
  },
  ...accents.map(([name, button, buttonText]) => ({
    name,
    light: { ...monochromeLight, button, buttonText },
    dark: { ...monochromeDark, button, buttonText },
  })),
  {
    name: "Kanagawa",
    light: {
      background: "#F2ECBC",
      foreground: "#E7DBA0",
      textPrimary: "#545464",
      textSecondary: "#615B55",
      button: "#4D699B",
      buttonText: "#FFFFFF",
    },
    dark: {
      background: "#1F1F28",
      foreground: "#2A2A37",
      textPrimary: "#DCD7BA",
      textSecondary: "#A6A69C",
      button: "#7E9CD8",
      buttonText: "#16161D",
    },
  },
  {
    name: "Catppuccin",
    light: {
      background: "#EFF1F5",
      foreground: "#E6E9EF",
      textPrimary: "#4C4F69",
      textSecondary: "#5C5F77",
      button: "#8839EF",
      buttonText: "#FFFFFF",
    },
    dark: {
      background: "#1E1E2E",
      foreground: "#313244",
      textPrimary: "#CDD6F4",
      textSecondary: "#A6ADC8",
      button: "#CBA6F7",
      buttonText: "#11111B",
    },
  },
];

export const defaultThemes: ThemePreset[] = themePairs.flatMap(({ name, light, dark }) => [
  { name, variant: "light", ...light },
  { name, variant: "dark", ...dark },
]);
