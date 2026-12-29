import { PropsWithChildren } from "react";
import { HStack } from "../ui/hstack";
import { Link, usePathname } from "expo-router";
import { useThemeColors } from "../theme/theme-provider";
import { ArrowLeftIcon } from "lucide-react-native";

interface Props extends PropsWithChildren {
  justify?: "start" | "between";
}
export default function SettingsHeader({ justify, children }: Props) {
  const currentPath = usePathname()
  const colors = useThemeColors()
  return (
    <HStack
      className={`bg-card border-b border-border/90 px-4 py-2.5 items-center justify-${justify}`}
      space="md"
    >
      {currentPath !== "/settings" && (
        <Link href="/settings">
          <ArrowLeftIcon size={16} color={colors.mutedForeground} />
        </Link>
      )}
      {children}
    </HStack>
  );
}
