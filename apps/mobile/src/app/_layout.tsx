import "../../global.css";

import { SplashScreen, Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Suspense } from "react";
import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { useFonts } from "expo-font";

import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { ThemeProvider, useThemeColors } from "@/components/theme/theme-provider";
import { ToastBanner } from "@/components/toast-banner";
import { bundledFontFamilies, defaultFontName } from "@/lib/data/fonts";
import { initApp } from "@/lib/init-app";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useThemeSwitcher } from "@/stores/theme-switcher-store";
import { SQLiteProvider } from "expo-sqlite";

export { default as ErrorBoundary } from "@/components/error-boundry";

SplashScreen.preventAutoHideAsync().catch(() => {});

function ThemedStack() {
  const colors = useThemeColors();

  return (
    <Stack
      screenOptions={{
        animation: "none",
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}

export default function RootLayout() {
  const themeMode = useThemeSwitcher((s) => s.mode);

  const [fontsLoaded, fontError] = useFonts({
    [bundledFontFamilies[defaultFontName]]: PlusJakartaSans_400Regular,
    [bundledFontFamilies.Newsreader]: Newsreader_400Regular,
    [bundledFontFamilies["JetBrains Mono"]]: JetBrainsMono_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    "PlusJakartaSans-Regular": PlusJakartaSans_400Regular,
    "PlusJakartaSans-Medium": PlusJakartaSans_500Medium,
    "PlusJakartaSans-SemiBold": PlusJakartaSans_600SemiBold,
    "PlusJakartaSans-Bold": PlusJakartaSans_700Bold,
    "PlusJakartaSans-ExtraBold": PlusJakartaSans_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Suspense fallback={null}>
        <SQLiteProvider
          databaseName="kiga.db"
          onInit={initApp}
          assetSource={{ assetId: require("../../assets/seed.db") }}
          useSuspense
        >
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <GluestackUIProvider mode={themeMode}>
                <KeyboardProvider>
                  <ThemedStack />
                  <ToastBanner />
                </KeyboardProvider>
              </GluestackUIProvider>
            </ThemeProvider>
          </QueryClientProvider>

        </SQLiteProvider>
      </Suspense>
    </GestureHandlerRootView>
  );
}
