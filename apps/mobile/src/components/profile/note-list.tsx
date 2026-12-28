import { useProfile } from "@/queries/notes/hooks";
import { Link } from "expo-router";
import { Tabs } from "react-native-collapsible-tab-view";
import { ImageCarousel } from "../image-carousel";
import NoteBodyShell from "../note/note-body";
import { BehaviorReportBlock } from "../note/note-body/behavior-report-block";
import Content from "../note/note-body/content";
import NoteTagsShell from "../note/note-body/note-tags";
import BehaviorTags from "../note/note-body/note-tags/behavior-tags";
import EmotionTags from "../note/note-body/note-tags/emotion-tags";
import ReactionTags from "../note/note-body/note-tags/reaction-tags";
import ThoughtTags from "../note/note-body/note-tags/thought-tags";
import NoteFooterShell from "../note/note-footer";
import ContinueButton from "../note/note-footer/continue-button";
import KeepButton from "../note/note-footer/keep-button";
import NoteHeader from "../note/note-header";
import Actions from "../note/note-header/actions";
import Author from "../note/note-header/author";
import Fixed from "../note/note-header/fixed";
import Repost from "../note/note-header/repost";
import NoteLinkShell from "../note/note-link-shell";
import { RepostDrawer } from "../note/repost-drawer";
import { HStack } from "../ui/hstack";
import EmptyTab from "./empty-tab";

interface Props {
  data: Note[];
  emptyMessage: string;
  emptyHint: string;
}

export default function ProfileNoteList({
  data,
  emptyHint,
  emptyMessage,
}: Props) {
  const { loadMore } = useProfile();

  return (
    <Tabs.FlatList
      className="flex-1 bg-background"
      data={data}
      keyExtractor={(item) => String(item.id)}
      removeClippedSubviews={false}
      onEndReached={loadMore}
      ListEmptyComponent={() => (
        <EmptyTab title={emptyMessage} hint={emptyHint} />
      )}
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
