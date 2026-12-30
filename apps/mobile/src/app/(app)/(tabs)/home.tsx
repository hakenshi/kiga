import { useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import NoteList from "@/components/note/note-list";
import FloatingActionButton from "@/components/common/floating-action-button";
import { View } from "react-native";
import HomeHeader from "@/components/home/header";
import { noteMutations } from "@/queries/notes/mutations";
import { useNoteStore } from "@/stores/note-store";

export default function HomePage() {
  const isDeleting = useNoteStore((s) => s.isDeleting);
  const clearDeleting = useNoteStore((s) => s.clearDeleting);
  const remove = useMutation(noteMutations.delete());
  const router = useRouter();

  const handleActionPress = () => {
    if (!isDeleting) {
      router.push("/home/new-note");
      return;
    }

    const ids = useNoteStore.getState().notesToDelete.map((n) => n.id);
    if (ids.length === 0) {
      clearDeleting();
      return;
    }

    remove.mutate(ids, {
      onSuccess: () => clearDeleting(),
    });
  };

  return (
    <View className={"bg-card flex-1"}>
      <HomeHeader />
      <View className="flex-1 bg-background">
        <NoteList />
        <FloatingActionButton onPress={handleActionPress} />
      </View>
    </View>
  );
}
