import { CornerDownRight } from "lucide-react-native";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { Pressable, PressableProps } from "react-native";
import { useNote } from "../note-context";

export default function ContinueButton({ ...rest }: PressableProps) {
  const { note } = useNote();
  const colors = useThemeColors();
  const count = "thread" in note ? note.thread.length : 0;

  return (
    <Pressable
      hitSlop={8}
      className="flex-row items-center bg-secondary py-2 px-3 rounded-full gap-1.5 active:opacity-60"
      {...rest}
    >
      <CornerDownRight size={12} color={colors.secondaryForeground} />
      <Text className="text-secondary-foreground" size="xs" weight="semibold">
        Continuar
      </Text>
      {count > 0 && (
        <Text variant="muted" size="xs" weight="semibold">
          {count}
        </Text>
      )}
    </Pressable>
  );
}
