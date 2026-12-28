import ComposerTextArea from "@/components/composer/author-row";
import {
  useEditNoteCacheStore,
  useEditNoteDraft,
} from "@/stores/edit-note-cache-store";
import ComposerShell from "@/components/composer/composer-shell";
import EditNoteHeader from "@/components/composer/edit-note-header";
import { noteQueries } from "@/queries/notes/queries";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ActivityIndicator, View } from "react-native";

export default function EditNotePage() {
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const router = useRouter();
  const { data: note, isPending } = useQuery(noteQueries.findOne(noteId));

  if (isPending) return <ActivityIndicator className="flex-1 bg-background" />;
  if (!note) {
    return (
      <View className="flex-1 bg-background gap-4 items-center justify-center">
        <Text variant="muted" size="sm">
          {note === null
            ? "Nota não encontrada."
            : "Não foi possível carregar a nota."}
        </Text>
        <Button
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/home")
          }
        >
          <ButtonText>Voltar</ButtonText>
        </Button>
      </View>
    );
  }

  return <EditNoteForm source={note} />;
}

function EditNoteForm({ source }: { source: Note }) {
  const draft = useEditNoteDraft(source);

  return (
    <ComposerShell
      draftStore={useEditNoteCacheStore}
      draft={draft}
      header={
        <EditNoteHeader
          moodId={draft.note.moodId}
          toggleMood={draft.toggleMood}
          prepare={draft.prepare}
        />
      }
    >
      <ComposerTextArea
        content={draft.note.content ?? ""}
        onChange={(content) => draft.update({ content })}
        images={draft.note.noteImages ?? []}
        onRemoveImage={draft.removeImage}
        onReplaceImage={draft.replaceImage}
        onReorderImages={draft.reorderImages}
      />
    </ComposerShell>
  );
}
