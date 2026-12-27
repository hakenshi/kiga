import { RefreshCcw } from "lucide-react-native";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { Pressable, PressableProps } from "react-native";

export default function RevisitButton({ onPress, ...rest }: PressableProps) {
  const colors = useThemeColors();

  return (
    <Pressable
      hitSlop={8}
      onPress={onPress}
      className="flex-row items-center bg-secondary py-2 px-3 rounded-full gap-1.5 active:opacity-60"
      {...rest}
    >
      <RefreshCcw size={12} color={colors.secondaryForeground} />
      <Text className="text-secondary-foreground" size="xs" weight="semibold">
        Revisitar
      </Text>
    </Pressable>
  );
}
