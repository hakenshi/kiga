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

      <HStack className="items-center justify-between flex-wrap gap-x-3 gap-y-1 px-2 py-3">
        <HStack space="xs" className="items-center">
          <Text weight="bold" size="xs">
            {stats.notesCount}
          </Text>
          <Text variant="muted" size="xs">
            Registros
          </Text>
        </HStack>
        <HStack space="xs" className="items-center">
          <Text weight="bold" size="xs">
            {stats.threadsCount}
          </Text>
          <Text variant="muted" size="xs">
            Reflexões
          </Text>
        </HStack>
        <HStack space="xs" className="items-center">
          <Text weight="bold" size="xs">
            {stats.likeCount}
          </Text>
          <Text variant="muted" size="xs">
            Guardados
          </Text>
        </HStack>
        <HStack space="xs" className="items-center">
          <Text weight="bold" size="xs">
            {stats.mediaCount}
          </Text>
          <Text variant="muted" size="xs">
            Mídia
          </Text>
        </HStack>
      </HStack>

      <ProfileTabs value={activeTab} onChange={onTabChange} />
    </ProfileShell>
  );
}
