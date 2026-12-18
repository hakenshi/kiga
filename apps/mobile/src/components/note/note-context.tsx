import { createContext, PropsWithChildren, useContext } from "react";

interface NoteContextValue {
  note: Note | NoteReply;
  preview: boolean;
  onPreviewUpdate: (data: Partial<Note>) => void;
}

interface NoteContextProps extends PropsWithChildren {
  note: Note | NoteReply;
  preview?: boolean;
  onPreviewUpdate?: (data: Partial<Note>) => void;
}
const NoteContext = createContext<NoteContextValue | null>(null);

export function useNote() {
  const context = useContext(NoteContext);
  if (!context) {
    throw new Error("hook context was use ouside of the hook context.");
  }

  return context;
}
export default function NoteContextProvider({
  note,
  preview = false,
  onPreviewUpdate = () => {},
  children,
}: NoteContextProps) {
  return (
    <NoteContext value={{ note, preview, onPreviewUpdate }}>
      {children}
    </NoteContext>
  );
}
