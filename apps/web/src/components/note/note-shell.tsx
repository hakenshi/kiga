import { PropsWithChildren } from "react";
import NoteContextProvider from "./note-context";
import { VStack } from "../ui/vstack";

interface Props extends PropsWithChildren {
  note: Note;
  preview?: boolean;
  onPreviewUpdate?: (data: Partial<Note>) => void;
}
export default function NoteShell({
  note,
  preview = false,
  onPreviewUpdate,
  children,
}: Props) {
  return (
    <NoteContextProvider
      note={note}
      preview={preview}
      onPreviewUpdate={onPreviewUpdate}
    >
      <VStack
        space="md"
        className={`${preview ? "" : "border-b border-border/85 active:bg-secondary/60 px-4 py-4"} bg-card`}
      >
        {children}
      </VStack>
    </NoteContextProvider>
  );
}
