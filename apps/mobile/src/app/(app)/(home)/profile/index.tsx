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
import ProfileShell from "@/components/profile";
import ProfileTabs from "@/components/profile/tabs";
import ProfileUserShell from "@/components/profile/user";
import ProfileActionButton from "@/components/profile/user/action";
import ProfileUser from "@/components/profile/user/profile";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { useNotes, useNoteStats } from "@/queries/notes/hooks";
import { Link, router } from "expo-router";
import { FlatList } from "react-native";

export default function ProfilePage() {
  const { notes, loadMore } = useNotes();
  const stats = useNoteStats();

  return (
    <FlatList
      className="flex-1 bg-zinc-50"
      data={notes}
      keyExtractor={item => String(item.id)}
      onEndReached={loadMore}
      ListHeaderComponent={
        <ProfileShell>
          <ProfileUserShell>
            <ProfileUser />
            <Link asChild href="/profile/edit">
              <ProfileActionButton >
                Editar
              </ProfileActionButton>
            </Link>
          </ProfileUserShell>
          <HStack space="md" className="items-center justify-evenly py-4">
            <HStack space="xs">
              <Text className="font-bold">
                {stats.notesCount}
              </Text>
              <Text className="font-normal text-zinc-500">
                Notas
              </Text>
            </HStack>
            <HStack space="xs">
              <Text className="font-bold">
                {stats.threadsCount}
              </Text>
              <Text className="font-normal text-zinc-500">
                Threads
              </Text>
            </HStack>
            <HStack space="xs">
              <Text className="font-bold">
                {stats.likeCount}
              </Text>
              <Text className="font-normal text-zinc-500">
                Guardadados
              </Text>
            </HStack>
            <HStack space="xs">
              <Text className="font-bold">
                {stats.mediaCount}
              </Text>
              <Text className="font-normal text-zinc-500">
                Mídias
              </Text>
            </HStack>
          </HStack>
          <ProfileTabs />
        </ProfileShell>
      }
      renderItem={({ item }) => {
        return (
          <NoteLinkShell note={item} >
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
              {item.behaviorReport.length > 0 && <BehaviorReportBlock text={item.behaviorReport} />}
            </NoteBodyShell>
            <NoteFooterShell>
              <HStack space="sm">
                <ContinueButton
                  onPress={() => {
                    router.push(`/home/reply-note/${item.id}`)
                  }}
                />
                <RepostDrawer />
                <KeepButton />
              </HStack>
            </NoteFooterShell>
          </NoteLinkShell>
        )
      }}
    />

  );
}
