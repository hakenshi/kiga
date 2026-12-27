import { HStack } from "@/components/ui/hstack";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { ChevronRightIcon } from "lucide-react-native";
import { View } from "react-native";

interface Props {
  title: string;
  color: string;
}
export default function ThemeColorSelector({ title, color }: Props) {
  const colors = useThemeColors();
  return (
    <HStack
      className="w-full bg-card border rounded-lg border-border/85 p-2.5 items-center justify-between"
      space="sm"
    >
      <HStack className="items-center flex-1" space="sm">
        <View
          style={{ backgroundColor: color }}
          className="w-4 h-4 rounded-full border border-border/85 shrink-0"
        />
        <Text weight="semibold" size="sm" numberOfLines={1} className="flex-1">
          {title}
        </Text>
      </HStack>
      <ChevronRightIcon color={colors.mutedForeground} size={16} />
    </HStack>
  );
}
