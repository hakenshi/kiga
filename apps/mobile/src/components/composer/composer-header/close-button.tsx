import { useThemeColors } from "@/components/theme/theme-provider";
import { X } from "lucide-react-native";
import { View, Pressable } from "react-native";

interface CloseButtonProps {
  close: VoidFunction;
}

export default function CloseButton({ close }: CloseButtonProps) {
  const colors = useThemeColors();
  return (
    <View className="min-w-10 items-start justify-center">
      <Pressable
        onPress={close}
        className="w-10 h-10 rounded-full items-center justify-center active:bg-secondary"
        hitSlop={8}
      >
        <X size={22} color={colors.foreground} />
      </Pressable>
    </View>
  );
}
