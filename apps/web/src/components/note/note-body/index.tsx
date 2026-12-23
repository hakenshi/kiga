import { VStack } from "@/components/ui/vstack";
import { PropsWithChildren } from "react";
import { selectRepost } from "@/queries/notes/repost";
import { useNote } from "../note-context";
import OriginalNote from "./original-note";

export default function NoteBodyShell({ children }: PropsWithChildren) {
  const { note } = useNote();
  const repost = selectRepost(note);
  return (
    <VStack className="pt-0.5 pb-1" space="md">
      {(!repost || repost.showComment) && children}
      {repost && <OriginalNote note={repost.original} />}
    </VStack>
  );
}
