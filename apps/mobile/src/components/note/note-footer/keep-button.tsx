import { useMutation } from "@tanstack/react-query";
import { noteMutations } from "@/queries/notes/mutations";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HeartIcon } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Pressable, type PressableProps } from "react-native";
import { useNote } from "../note-context";

export default function KeepButton(rest: PressableProps) {
  const {
    note: { id: noteId, liked },
    preview,
    onPreviewUpdate,
  } = useNote();
  const colors = useThemeColors();
  const update = useMutation(noteMutations.update());
  const likeNote = () => {
    if (preview) {
      onPreviewUpdate({ liked: !liked });
      return;
    }
    update.mutate({ noteId, data: { liked: !liked } });
  };

  return (
    <Pressable
      hitSlop={8}
      onPress={likeNote}
      accessibilityLabel={liked ? "Remover dos guardados" : "Guardar"}
      className="flex-row items-center bg-secondary py-2 px-3 rounded-full gap-1.5 active:opacity-60"
      {...rest}
    >
      <HeartIcon
        fill={liked ? colors.destructive : "none"}
        strokeWidth={liked ? 0 : 2}
        size={12}
        color={liked ? colors.destructive : colors.mutedForeground}
      />
      <Text className="text-secondary-foreground" size="xs" weight="semibold">
        {liked ? "Guardada" : "Guardar"}
      </Text>
    </Pressable>
  );
}
