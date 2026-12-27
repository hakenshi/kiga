import { HStack } from "@/components/ui/hstack";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { ChevronRightIcon } from "lucide-react-native";

interface Props {
  borderVisible: boolean;
  title: string;
  subtitle?: string;
}
export default function SettingsItem({
  borderVisible,
  title,
  subtitle,
}: Props) {
  const colors = useThemeColors();
  return (
    <HStack
      className={`w-full bg-card items-center ${borderVisible ? "border-t" : ""} border-border/85 ${subtitle ? "p-2" : "min-h-[52px] px-4 py-3"} justify-between`}
    >
      <VStack className="justify-center flex-1 pr-3">
        <Text weight={subtitle ? "semibold" : "medium"} size="base">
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
