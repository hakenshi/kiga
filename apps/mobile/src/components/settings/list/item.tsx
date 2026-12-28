import type { ReactNode } from "react";
import { HStack } from "@/components/ui/hstack";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { ChevronRightIcon } from "lucide-react-native";

interface Props {
  borderVisible: boolean;
  title: string;
  subtitle?: string;
  leading?: ReactNode;
}
export default function SettingsItem({
  borderVisible,
  title,
  subtitle,
  leading,
}: Props) {
  const colors = useThemeColors();
  return (
    <HStack
      className={`w-full bg-card items-center ${borderVisible ? "border-t" : ""} border-border/85 ${subtitle ? "p-2" : "h-[52px] px-4"} justify-between`}
    >
      {leading}
      <VStack className="justify-center flex-1 pr-3">
        <Text
          numberOfLines={1}
          weight={subtitle ? "semibold" : "medium"}
          size="base"
        >
          {title}
        </Text>
        {subtitle ? (
          <Text size="xs" variant="subtitle">
            {subtitle}
          </Text>
        ) : null}
      </VStack>
      <ChevronRightIcon color={colors.mutedForeground} size={16} />
    </HStack>
  );
}
