import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import ComposerHeader from "@/components/composer/composer-header";
import MoodRow from "@/components/composer/mood-row";
import { noteMutations } from "@/queries/notes/mutations";
import { useReplyNoteCacheStore } from "@/stores/reply-note-cache-store";
import CloseButton from "./composer-header/close-button";
import SaveButton from "./composer-header/save-button";

export default function ReplyNoteHeader() {
  const router = useRouter();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const moodId = useReplyNoteCacheStore(state => state.note.moodId);
  const toggleMood = useReplyNoteCacheStore(state => state.toggleMood);
  const save = useMutation(noteMutations.replyDraft(noteId));
  const submit = () => save.mutate(undefined, {
    onSuccess: () =>
      router.push({ pathname: "/home/view-note", params: { noteId } })
  });
  const close = () => {
  }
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
