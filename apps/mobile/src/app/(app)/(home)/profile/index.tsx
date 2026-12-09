import { Image } from "expo-image";
import { Link } from "expo-router";
import { type ReactElement, useState } from "react";
import { FlatList, View } from "react-native";
import { ImageCarousel } from "@/components/image-carousel";
import NoteBodyShell from "@/components/note/note-body";
import { BehaviorReportBlock } from "@/components/note/note-body/behavior-report-block";
import Content from "@/components/note/note-body/content";
import NoteTagsShell from "@/components/note/note-body/note-tags";
import BehaviorTags from "@/components/note/note-body/note-tags/behavior-tags";
import EmotionTags from "@/components/note/note-body/note-tags/emotion-tags";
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
import type { ProfileMediaItem } from "@/repositories/note-repository";

function MansonryItem({ uri }: { uri: string }) {
  const [ratio, setRatio] = useState(1);

  return (
    <View className="w-full overflow-hidden rounded-xl border border-border/85">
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
    </View>
  );
}

function MansonryList({ items }: { items: ProfileMediaItem[] }) {
  const rightColumn = items.filter((_, i) => i % 2 === 0);
  const leftColumn = items.filter((_, i) => i % 2 === 1);

  return (
    <HStack className="p-4" space="md">
      <VStack className="flex-1" space="md">
        {leftColumn.map((i) => (
          <MansonryItem key={`${i.source}-${i.id}`} uri={i.url} />
        ))}
      </VStack>
      <VStack className="flex-1" space="md">
        {rightColumn.map((i) => (
          <MansonryItem key={`${i.source}-${i.id}`} uri={i.url} />
        ))}
      </VStack>
    </HStack>
  );
}

function ProfileNoteList({
  data,
  visible,
  header,
  onEndReached,
}: {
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
  const { liked, threads, media, notes, loadMore } = useProfile();
  const [activeTab, setActiveTab] = useState<ProfileTab>("notes");
  const [visitedTabs, setVisitedTabs] = useState<Record<ProfileTab, boolean>>({
    notes: true,
    threads: false,
    liked: false,
    media: false,
  });

  const handleTabChange = (next: ProfileTab) => {
    setVisitedTabs((prev) =>
      prev[next] ? prev : { ...prev, [next]: true }
    );
    setActiveTab(next);
  };

  const header = (
    <ProfileHeader activeTab={activeTab} onTabChange={handleTabChange} />
  );

  return (
    <View className="flex-1 bg-background">
      <ProfileNoteList
        data={notes}
        visible={activeTab === "notes"}
        header={header}
        onEndReached={loadMore}
      />

      {visitedTabs.threads && (
        <ProfileNoteList
          data={threads}
          visible={activeTab === "threads"}
          header={header}
          onEndReached={loadMore}
        />
      )}

      {visitedTabs.liked && (
        <ProfileNoteList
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
          ListFooterComponent={<MansonryList items={media} />}
        />
      )}
    </View>
  );
}
