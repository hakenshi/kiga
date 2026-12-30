import { useThemeColors } from "@/components/theme/theme-provider";
import { useNoteStore } from "@/stores/note-store";
import { PlusIcon, TrashIcon } from "lucide-react-native";
import { Pressable, PressableProps } from "react-native";
export default function FloatingActionButton({ ...rest }: PressableProps) {
  const colors = useThemeColors();
  const isDeleting = useNoteStore(n => n.isDeleting)
  return (
    <Pressable
      className={`absolute transition-colors right-5 bottom-6 w-14 h-14 ${isDeleting ? "bg-destructive" : "bg-primary"} rounded-full items-center justify-center shadow-lg active:scale-95`}
      style={{
        elevation: 9999,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
      }}
      {...rest}
    >
      {
        isDeleting
          ? <TrashIcon size={24} color={colors.primaryForeground} strokeWidth={2.5} />
          : <PlusIcon size={24} color={colors.primaryForeground} strokeWidth={2.5} />
      }

    </Pressable>
  );
}
