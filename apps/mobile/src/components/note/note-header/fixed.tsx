import { HStack } from "@/components/ui/hstack";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Pin } from "lucide-react-native";
import { Text } from "@/components/ui/text";

export default function Fixed() {
  const colors = useThemeColors();
  return (
    <HStack className="justify-end" space="xs">
      <Pin size={14} color={colors.mutedForeground} />
      <Text variant="caption" weight="semibold">
        Fixado
      </Text>
    </HStack>
  );
}
