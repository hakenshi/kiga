import { useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import ComposerHeader from "@/components/composer/composer-header";
import MoodRow from "@/components/composer/mood-row";
import { noteMutations } from "@/queries/notes/mutations";
import CloseButton from "./composer-header/close-button";
import SaveButton from "./composer-header/save-button";

interface Props {
  moodId: NoteUpdate["moodId"];
  toggleMood: (moodId: number) => void;
  prepare: () => void;
}

export default function EditNoteHeader({ moodId, toggleMood, prepare }: Props) {
  const router = useRouter();
  const save = useMutation(noteMutations.updateDraft());
  const submit = () => {
    prepare();
    save.mutate(undefined, { onSuccess: () => router.back() });
  };
  const close = () => {
    router.push("/home")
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
