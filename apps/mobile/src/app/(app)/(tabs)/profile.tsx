import ProfileHeader from "@/components/profile/header";
import ProfileMediaGrid from "@/components/profile/media-grid";
import ProfileNoteList from "@/components/profile/note-list";
import ProfileTabs from "@/components/profile/tabs";
import { useThemeColors } from "@/components/theme/theme-provider";
import { useProfile } from "@/queries/notes/hooks";
import { Tabs, type TabBarProps } from "react-native-collapsible-tab-view";

export default function ProfilePage() {

  const colors = useThemeColors();
  const { notes, threads, liked } = useProfile();

  return (
    <Tabs.Container
      renderHeader={() => <ProfileHeader />}
      renderTabBar={(props: TabBarProps<string>) => <ProfileTabs {...props} />}
      containerStyle={{ flex: 1, backgroundColor: colors.background }}
      headerContainerStyle={{
        elevation: 0,
        shadowOpacity: 0,
        backgroundColor: colors.card,
      }}
      lazy
    >
      <Tabs.Tab name="notes" label="Registros">
        <ProfileNoteList
          emptyHint="Toque em + no Feed para escrever sua primeira nota."
          emptyMessage="Nenhum registro ainda"
          data={notes}
        />
      </Tabs.Tab>

      <Tabs.Tab name="threads" label="Reflexões">
        <ProfileNoteList
          emptyHint="Toque em Continuar no Feed para escrever uma reflexão."
          emptyMessage="Nenhuma reflexão ainda"
          data={threads}
        />
      </Tabs.Tab>

      <Tabs.Tab name="liked" label="Guardados">
        <ProfileNoteList
          emptyHint="Toque no coração de uma nota para encontrá-la aqui"
          emptyMessage="Nenhuma nota guardada"
          data={liked}
        />
      </Tabs.Tab>

      <Tabs.Tab name="media" label="Mídia">
        <ProfileMediaGrid />
      </Tabs.Tab>
    </Tabs.Container>
  );
}
