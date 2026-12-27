import { useThemeColors } from "@/components/theme/theme-provider";
import { PlusIcon } from "lucide-react-native";
import { Pressable, PressableProps } from "react-native";
export default function FloatingActionButton({ ...rest }: PressableProps) {
  const colors = useThemeColors();
  return (
    <Pressable
      className="absolute right-5 bottom-6 w-14 h-14 bg-primary rounded-full items-center justify-center shadow-lg active:scale-95"
      style={{
        elevation: 9999,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
      }}
      {...rest}
    >
      <PlusIcon size={24} color={colors.primaryForeground} strokeWidth={2.5} />
    </Pressable>
  );
}
