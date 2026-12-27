import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Appearance, AppState } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { VariableContextProvider } from "nativewind";
import { resolveBannerGradient } from "@/lib/data/colors";
import {
  monochromeDark,
  monochromeLight,
  type ThemeColors,
} from "@/lib/data/themes";
import type { ThemeVariant } from "@/lib/db/schema";
import { useThemes } from "@/queries/themes/hooks";
import {
  useThemeSwitcher,
  type ThemeMode,
} from "@/stores/theme-switcher-store";

const ThemeColorsContext = createContext<ThemeColors>(monochromeLight);
const ThemeVariantContext = createContext<ThemeVariant>("light");

function readSystemVariant(): ThemeVariant {
  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

export function themeToCssVars(
  colors: ThemeColors,
): Record<`--${string}`, string> {
  const [bannerFrom, bannerVia, bannerTo] = resolveBannerGradient(
    colors.primary,
  );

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
  const cssVars = useMemo(() => themeToCssVars(colors), [colors]);

  return (
    <ThemeColorsContext value={colors}>
      <VariableContextProvider value={cssVars}>
        {children}
      </VariableContextProvider>
    </ThemeColorsContext>
  );
}

export function useResolvedThemeVariant(): ThemeVariant {
  return useContext(ThemeVariantContext);
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const mode = useThemeSwitcher((s) => s.mode);
  const [systemVariant, setSystemVariant] =
    useState<ThemeVariant>(readSystemVariant);
  const previousModeRef = useRef<ThemeMode>("system");

  useEffect(() => {
    const syncSystemVariant = () => {
      setSystemVariant(readSystemVariant());
    };

    const appearanceSub = Appearance.addChangeListener(({ colorScheme }) => {
      if (colorScheme === "dark" || colorScheme === "light") {
        setSystemVariant(colorScheme);
      }
    });

    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        syncSystemVariant();
      }
    });

    return () => {
      appearanceSub.remove();
      appStateSub.remove();
    };
  }, []);

  useEffect(() => {
    const previousMode = previousModeRef.current;
    previousModeRef.current = mode;

    if (mode !== "system") {
      Appearance.setColorScheme(mode);
      return;
    }

    if (previousMode !== "system") {
      Appearance.setColorScheme("unspecified");
      const timer = setTimeout(() => {
        setSystemVariant(readSystemVariant());
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [mode]);

  const variant: ThemeVariant = mode === "system" ? systemVariant : mode;
  const [activeTheme] = useThemes(variant);
  const colors: ThemeColors =
    activeTheme ?? (variant === "dark" ? monochromeDark : monochromeLight);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  return (
    <ThemeVariantContext value={variant}>
      <ThemeScope colors={colors}>
        <StatusBar style={variant === "dark" ? "light" : "dark"} />
        {children}
      </ThemeScope>
    </ThemeVariantContext>
  );
}
