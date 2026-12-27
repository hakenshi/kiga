import { HStack } from "@/components/ui/hstack";
import { useThemeColors } from "@/components/theme/theme-provider";
import { RefreshCcw } from "lucide-react-native";
import { Text } from "@/components/ui/text";

export default function Repost() {
  const colors = useThemeColors();
  return (
    <HStack className="items-center gap-1.5 pb-0.5">
      <RefreshCcw size={12} color={colors.mutedForeground} />
      <Text variant="muted" weight="medium">
        Revisitou uma nota
      </Text>
    </HStack>
  );
}
