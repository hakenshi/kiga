import { createContext, PropsWithChildren, useContext, useEffect } from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { VariableContextProvider } from "nativewind";
import { resolveBannerGradient } from "@/lib/data/colors";
import { monochromeDark, monochromeLight, type ThemeColors } from "@/lib/data/themes";
import type { ThemeVariant } from "@/lib/db/schema";
import { useThemes } from "@/queries/themes/hooks";
import { useThemeSwitcher } from "@/stores/theme-switcher-store";

const ThemeColorsContext = createContext<ThemeColors>(monochromeLight);

export function themeToCssVars(colors: ThemeColors): Record<`--${string}`, string> {
  const [bannerFrom, bannerVia, bannerTo] = resolveBannerGradient(colors.primary);

  return {
    "--background": colors.background,
    "--foreground": colors.foreground,
    "--card": colors.card,
    "--card-foreground": colors.foreground,
    "--primary": colors.primary,
    "--primary-foreground": colors.primaryForeground,
    "--secondary": colors.secondary,
    "--secondary-foreground": colors.secondaryForeground,
    "--tertiary": colors.secondary,
    "--tertiary-foreground": colors.secondaryForeground,
    "--muted": colors.secondary,
    "--muted-foreground": colors.mutedForeground,
    "--accent": colors.accent,
    "--accent-foreground": colors.accentForeground,
    "--destructive": colors.destructive,
    "--destructive-foreground": colors.destructiveForeground,
    "--border": colors.border,
    "--input": colors.border,
    "--ring": colors.primary,
    "--indicator-primary": colors.primary,
    "--banner-from": bannerFrom,
    "--banner-via": bannerVia,
    "--banner-to": bannerTo,
  };
}

export function useThemeColors(): ThemeColors {
  return useContext(ThemeColorsContext);
}

interface ThemeScopeProps extends PropsWithChildren {
  colors: ThemeColors;
}

export function ThemeScope({ colors, children }: ThemeScopeProps) {
  return (
    <ThemeColorsContext value={colors}>
      <VariableContextProvider value={themeToCssVars(colors)}>
        {children}
      </VariableContextProvider>
    </ThemeColorsContext>
  );
}

export function useResolvedThemeVariant(): ThemeVariant {
  const mode = useThemeSwitcher((s) => s.mode);
  const colorScheme = useColorScheme();

  if (mode === "system") {
    return colorScheme === "dark" ? "dark" : "light";
  }

  return mode;
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const variant = useResolvedThemeVariant();
  const [activeTheme] = useThemes(variant);
  const colors: ThemeColors = activeTheme ?? (variant === "dark" ? monochromeDark : monochromeLight);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  return (
    <ThemeScope colors={colors}>
      <StatusBar style={variant === "dark" ? "light" : "dark"} />
      {children}
    </ThemeScope>
  );
}
