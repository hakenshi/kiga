import { HStack } from "@/components/ui/hstack";
import { useThemeColors } from "@/components/theme-provider";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { ChevronRightIcon } from "lucide-react-native";

interface Props {
  borderVisible: boolean
  title: string
  subtitle: string
}
export default function SettingsItem({ borderVisible, title, subtitle }: Props) {
  const colors = useThemeColors();
  return (
    <HStack className={`w-full bg-card items-center ${borderVisible ? "border-t" : ""} border-border/85 p-2 justify-between`}>
      <VStack className="justify-center">
        <Text weight="semibold" size="base">
          {title}
        </Text>
        <Text size="xs" variant="subtitle">
          {subtitle}
        </Text>
      </VStack>
      <ChevronRightIcon color={colors.mutedForeground} size={16} />
    </HStack>
  )
}
