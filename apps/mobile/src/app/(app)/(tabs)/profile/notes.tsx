import { useProfile } from "@/queries/notes/hooks";
import ProfileNoteList from "@/components/profile/note-list";

export default function ProfilePage() {
  const { notes } = useProfile();
  return (
    <ProfileNoteList
      emptyHint="Toque em + no Feed para escrever sua primeira nota."
      emptyMessage="Nenhum registro ainda"
      data={notes}
    />
  );
}
