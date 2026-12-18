import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import ComposerHeader from "@/components/composer/composer-header";
import MoodRow from "@/components/composer/mood-row";
import { noteMutations } from "@/queries/notes/mutations";
import { useRepostNoteCacheStore } from "@/stores/repost-note-cache-store";
import CloseButton from "./composer-header/close-button";
import SaveButton from "./composer-header/save-button";

export default function RepostNoteHeader() {
  const router = useRouter();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const moodId = useRepostNoteCacheStore((state) => state.note.moodId);
  const toggleMood = useRepostNoteCacheStore((state) => state.toggleMood);
  const save = useMutation(noteMutations.repostDraft(noteId));
  const submit = () =>
    save.mutate(undefined, { onSuccess: () => router.back() });
  const close = () => {
    router.back();
  };
  return (
    <>
      <ComposerHeader>
        <CloseButton close={close} />
        <SaveButton submit={submit} disabled={save.isPending} />
      </ComposerHeader>
      <MoodRow moodId={moodId} onSelect={toggleMood} />
    </>
  );
}
