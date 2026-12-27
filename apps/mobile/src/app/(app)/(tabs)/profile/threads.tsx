import ProfileNoteList from "@/components/profile/note-list";
import { useProfile } from "@/queries/notes/hooks";

export default function ThoughtsPage() {
  const { threads } = useProfile()
  return (
    <ProfileNoteList
      emptyHint="Toque em Continuar no Feed para escrever uma reflexão."
      emptyMessage="Nenhuma reflexão ainda"
      data={threads}
    />
  )
}
