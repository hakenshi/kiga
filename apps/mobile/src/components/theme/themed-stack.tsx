import { Stack } from "expo-router";
import type { ComponentProps } from "react";
import { useThemeColors } from "./theme-provider";

type StackScreenOptions = Exclude<
  ComponentProps<typeof Stack>["screenOptions"],
  ((...args: never[]) => unknown) | undefined
>;

interface ThemedStackProps {
  animation?: StackScreenOptions["animation"];
}

export default function ThemedStack({
  animation = "slide_from_bottom",
}: ThemedStackProps) {
  const colors = useThemeColors();

  return (
    <Stack
      screenOptions={{
        animation,
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
