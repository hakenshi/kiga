import "../../global.css";

import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Text } from "@/components/ui/text";
import { ActivityIndicator, View } from "react-native";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { useEffect, useState } from "react";
import * as SplashScreen from "expo-splash-screen";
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
import { ThemeProvider, useThemeColors } from "@/components/theme-provider";
import { ToastBanner } from "@/components/toast-banner";
import migrations from "../../drizzle/migrations";
import { bundledFontFamilies, defaultFontName } from "@/lib/data/fonts";
import db from "@/lib/db";
import { seedDatabase } from "@/lib/db/seed";
import { DatabaseExceptionFilter } from "@/lib/exceptions/database/filter.exception";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useAuthStore } from "@/stores/auth-store";
import { useThemeSwitcher } from "@/stores/theme-switcher-store";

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

  const { success, error } = useMigrations(db, migrations);
  const sessionReady = useAuthStore((s) => s.isReady);
  const [seedError, setSeedError] = useState("");

  useEffect(() => {
    if (!success) return;

    Promise.resolve()
      .then(seedDatabase)
      .then(() => useAuthStore.getState().restoreSession())
      .catch((err) => setSeedError(DatabaseExceptionFilter.from(err).message));
  }, [success]);

  useEffect(() => {
    async function prepare() {
      if (
        (fontsLoaded || fontError) &&
        ((success && sessionReady) || seedError || error)
      ) {
        await SplashScreen.hideAsync().catch(() => {});
      }
    }
    prepare();
  }, [fontsLoaded, fontError, success, sessionReady, seedError, error]);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Erro na migração do banco: {error.message}</Text>
      </View>
    );
  }

  if (seedError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Erro ao preparar o banco: {seedError}</Text>
      </View>
    );
  }

  if (!fontsLoaded && !fontError) {
    return null;
  }

  if (!success || !sessionReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
    </GestureHandlerRootView>
  );
}
