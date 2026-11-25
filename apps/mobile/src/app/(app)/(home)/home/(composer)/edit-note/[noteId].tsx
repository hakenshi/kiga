import ComposerTextArea from "@/components/composer/author-row";
import { useEditNoteCacheStore, useEditNoteDraft } from "@/stores/edit-note-cache-store";
import ComposerShell from "@/components/composer/composer-shell";
import EditNoteHeader from "@/components/composer/edit-note-header";
import { noteQueries } from "@/queries/notes/queries";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { Text } from "@/components/ui/text";
import { View } from "react-native";

export default function EditNotePage() {
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const { data: note } = useQuery(noteQueries.findOne(noteId));

  if (note === undefined) return null;
  if (note === null) {
    return (
      <View className="py-12 items-center justify-center">
        <Text className="text-sm font-normal text-zinc-500">
          Nota não encontrada
        </Text>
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
      header={<EditNoteHeader moodId={draft.note.moodId} toggleMood={draft.toggleMood} prepare={draft.prepare} />}
    >
      <ComposerTextArea
        content={draft.note.content ?? ""}
        onChange={(content) => draft.update({ content })}
        images={draft.note.noteImages ?? []}
        onRemoveImage={draft.removeImage}
        onReplaceImage={draft.replaceImage}
      />
    </ComposerShell>
  );
}
