import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import { type ReactElement, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { ImageViewerModal } from "@/components/image-viewer-modal";
import { Text } from "@/components/ui/text";
import { ImageCarousel } from "@/components/image-carousel";
import NoteBodyShell from "@/components/note/note-body";
import { BehaviorReportBlock } from "@/components/note/note-body/behavior-report-block";
import Content from "@/components/note/note-body/content";
import NoteTagsShell from "@/components/note/note-body/note-tags";
import BehaviorTags from "@/components/note/note-body/note-tags/behavior-tags";
import EmotionTags from "@/components/note/note-body/note-tags/emotion-tags";
import MoodTags from "@/components/note/note-body/note-tags/mood-tags";
import ReactionTags from "@/components/note/note-body/note-tags/reaction-tags";
import ThoughtTags from "@/components/note/note-body/note-tags/thought-tags";
import NoteFooterShell from "@/components/note/note-footer";
import ContinueButton from "@/components/note/note-footer/continue-button";
import KeepButton from "@/components/note/note-footer/keep-button";
import NoteHeader from "@/components/note/note-header";
import Actions from "@/components/note/note-header/actions";
import Author from "@/components/note/note-header/author";
import Fixed from "@/components/note/note-header/fixed";
import Repost from "@/components/note/note-header/repost";
import NoteLinkShell from "@/components/note/note-link-shell";
import { RepostDrawer } from "@/components/note/repost-drawer";
import ProfileHeader from "@/components/profile/header";
import type { ProfileTab } from "@/components/profile/tabs";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { useProfile } from "@/queries/notes/hooks";

const emptyTabs = {
  notes: [
    "Nenhum registro ainda",
    "Toque em + no Feed para escrever sua primeira nota.",
  ],
  threads: [
    "Nenhuma reflexão ainda",
    "Toque em Continuar em uma nota para escrever uma reflexão.",
  ],
  liked: [
    "Nenhuma nota guardada",
    "Toque no coração de uma nota para encontrá-la aqui.",
  ],
  media: [
    "Nenhuma imagem ainda",
    "As fotos das suas notas e do seu perfil aparecerão aqui.",
  ],
};

function EmptyTab({ tab }: { tab: ProfileTab }) {
  const [title, hint] = emptyTabs[tab];
  return (
    <VStack className="items-center px-8 py-12" space="sm">
      <Text variant="heading" size="base">
        {title}
      </Text>
      <Text variant="muted" className="text-center">
        {hint}
      </Text>
    </VStack>
  );
}

function MasonryItem({ uri, onPress }: { uri: string; onPress: () => void }) {
  const [ratio, setRatio] = useState(1);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ampliar imagem"
      onPress={onPress}
      className="w-full overflow-hidden rounded-xl border border-border/85 active:opacity-75"
    >
      <Image
        source={{ uri }}
        recyclingKey={uri}
        cachePolicy="memory-disk"
        transition={0}
        contentFit="cover"
        style={{
          width: "100%",
          aspectRatio: ratio,
        }}
        onLoad={(e) => {
          if (e.source.width && e.source.height) {
            setRatio(e.source.width / e.source.height);
          }
        }}
      />
    </Pressable>
  );
}

function MasonryList({
  gallery,
}: {
  gallery: ReturnType<typeof useProfile>["gallery"];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<number>();
  if (!gallery.images.length) return <EmptyTab tab="media" />;

  return (
    <HStack className="p-4" space="md">
      {gallery.columns.map((column, index) => (
        <VStack key={index} className="flex-1" space="md">
          {column.map((item) => (
            <MasonryItem
              key={`${item.source}-${item.id}`}
              uri={item.url}
              onPress={() => setSelected(item.index)}
            />
          ))}
        </VStack>
      ))}
      {selected !== undefined && (
        <ImageViewerModal
          images={gallery.images}
          initialIndex={selected}
          noteIds={gallery.noteIds}
          onClose={() => setSelected(undefined)}
          onOpenNote={(noteId) => {
            setSelected(undefined);
            router.push({ pathname: "/home/view-note", params: { noteId } });
          }}
        />
      )}
    </HStack>
  );
}

function ProfileNoteList({
  tab,
  data,
  visible,
  header,
  onEndReached,
}: {
  tab: ProfileTab;
  data: Note[];
  visible: boolean;
  header: ReactElement;
  onEndReached: () => void;
}) {
  return (
    <FlatList
      className="flex-1 bg-background"
      style={{ display: visible ? "flex" : "none" }}
      data={data}
      keyExtractor={(item) => String(item.id)}
      removeClippedSubviews={false}
      onEndReached={onEndReached}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyTab tab={tab} />}
      renderItem={({ item }) => (
        <NoteLinkShell note={item}>
          {item.fixed && <Fixed />}
          {item.noteType === "repost" && <Repost />}
          <NoteHeader>
            <Author />
            <Actions />
          </NoteHeader>
          <NoteBodyShell>
            {item.content.length > 0 && <Content />}
            <ImageCarousel images={item.noteImages} />
            <NoteTagsShell>
              <MoodTags />
              <ThoughtTags />
              <EmotionTags />
              <ReactionTags />
              <BehaviorTags />
            </NoteTagsShell>
            {item.behaviorReport.length > 0 && (
              <BehaviorReportBlock text={item.behaviorReport} />
            )}
          </NoteBodyShell>
          <NoteFooterShell>
            <HStack space="sm">
              <Link asChild href={`/home/reply-note/${item.id}`}>
                <ContinueButton />
              </Link>
              <RepostDrawer />
              <KeepButton />
            </HStack>
          </NoteFooterShell>
        </NoteLinkShell>
      )}
    />
  );
}

export default function ProfilePage() {
  const { liked, threads, gallery, notes, loadMore } = useProfile();
  const [activeTab, setActiveTab] = useState<ProfileTab>("notes");
  const [visitedTabs, setVisitedTabs] = useState<Record<ProfileTab, boolean>>({
    notes: true,
    threads: false,
    liked: false,
    media: false,
  });

  const handleTabChange = (next: ProfileTab) => {
    setVisitedTabs((prev) => (prev[next] ? prev : { ...prev, [next]: true }));
    setActiveTab(next);
  };

  const header = (
    <ProfileHeader activeTab={activeTab} onTabChange={handleTabChange} />
  );

  return (
    <View className="flex-1 bg-background">
      <ProfileNoteList
        tab="notes"
        data={notes}
        visible={activeTab === "notes"}
        header={header}
        onEndReached={loadMore}
      />

      {visitedTabs.threads && (
        <ProfileNoteList
          tab="threads"
          data={threads}
          visible={activeTab === "threads"}
          header={header}
          onEndReached={loadMore}
        />
      )}

      {visitedTabs.liked && (
        <ProfileNoteList
          tab="liked"
          data={liked}
          visible={activeTab === "liked"}
          header={header}
          onEndReached={loadMore}
        />
      )}

      {visitedTabs.media && (
        <FlatList<never>
          className="flex-1 bg-background"
          style={{ display: activeTab === "media" ? "flex" : "none" }}
          data={[]}
          renderItem={() => null}
          onEndReached={loadMore}
          ListHeaderComponent={header}
          ListFooterComponent={<MasonryList gallery={gallery} />}
        />
      )}
    </View>
  );
}
