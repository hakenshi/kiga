import { Stack } from "expo-router";
import { useThemeColors } from "./theme-provider";

export default function ThemedStack() {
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
