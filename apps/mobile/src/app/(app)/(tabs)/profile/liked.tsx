import ProfileNoteList from "@/components/profile/note-list";
import { useProfile } from "@/queries/notes/hooks";

export default function LikedPage() {

  const { liked } = useProfile()

  return (
    <ProfileNoteList
      emptyHint="Toque no coração de uma nota para encontrá-la aqui"
      emptyMessage="Nenhuma nota guardada"
      data={liked}
    />
  )
}
