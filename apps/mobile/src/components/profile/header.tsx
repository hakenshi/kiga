import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { useNoteStats } from "@/queries/notes/hooks";
import ProfileShell from "./index";
import ProfileTabs, { type ProfileTab } from "./tabs";
import ProfileUserShell from "./user";
import ProfileUser from "./user/profile";

interface ProfileHeaderProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
}

export default function ProfileHeader({
  activeTab,
  onTabChange,
}: ProfileHeaderProps) {
  const stats = useNoteStats();

  return (
    <ProfileShell>
      <ProfileUserShell>
        <ProfileUser />
      </ProfileUserShell>

      <HStack space="md" className="items-center justify-evenly py-4">
        <HStack space="xs">
          <Text weight="bold">{stats.notesCount}</Text>
          <Text zinc="500">Notas</Text>
        </HStack>
        <HStack space="xs">
          <Text weight="bold">{stats.threadsCount}</Text>
          <Text zinc="500">Threads</Text>
        </HStack>
        <HStack space="xs">
          <Text weight="bold">{stats.likeCount}</Text>
          <Text zinc="500">Guardados</Text>
        </HStack>
        <HStack space="xs">
          <Text weight="bold">{stats.mediaCount}</Text>
          <Text zinc="500">Mídias</Text>
        </HStack>
      </HStack>

      <ProfileTabs value={activeTab} onChange={onTabChange} />
    </ProfileShell>
  );
}
