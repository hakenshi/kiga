import { PropsWithChildren } from "react";
import NoteContextProvider from "./note-context";
import Link from "next/link";

interface Props extends PropsWithChildren {
  note: Note;
}

export default function NoteLinkShell({ children, note }: Props) {
  return (
    <NoteContextProvider note={note}>
      <Link
        href={"/"}
      >
        <button className="border-b border-border/85 px-4 py-4 bg-card gap-2.5 active:bg-secondary/60">
          {children}
        </button>
      </Link>
    </NoteContextProvider>
  );
}
