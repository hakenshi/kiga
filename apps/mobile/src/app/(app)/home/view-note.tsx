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
import NoteShell from "@/components/note/note-shell";
import { RepostDrawer } from "@/components/note/repost-drawer";
import ThreadReplyItem from "@/components/note/thread/thread-reply-item";
import { useThemeColors } from "@/components/theme/theme-provider";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerItem,
} from "@/components/ui/drawer";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useViewedNote } from "@/queries/notes/hooks";
import { noteMutations } from "@/queries/notes/mutations";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CornerDownRight,
  PencilIcon,
  TrashIcon,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";

const ITEM_LAYOUT_ANIMATION = LinearTransition.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export default function ViewNotePage() {
  const router = useRouter();
  const colors = useThemeColors();
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const { note } = useViewedNote(noteId);
  const remove = useMutation(noteMutations.delete());

  const [selectedReplyId, setSelectedReplyId] = useState<number>();

  if (!note) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text>Nota não encontrada</Text>
        <Pressable onPress={() => router.back()}>
          <Text>Voltar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <VStack className="flex-1 bg-background">
      <View className="bg-card border-b border-border/90">
        <HStack className="px-4 h-14 items-center justify-between">
          <HStack className="items-center gap-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              className="w-9 h-9 rounded-full items-center justify-center active:bg-secondary"
            >
              <ArrowLeft size={20} color={colors.foreground} />
            </Pressable>
            <Text variant="heading" size="sm" className="mt-1">
              Reflexões
            </Text>
          </HStack>
        </HStack>
      </View>

      <Animated.FlatList
        className="flex-1"
        itemLayoutAnimation={ITEM_LAYOUT_ANIMATION}
        contentContainerStyle={{ paddingBottom: 72 }}
        data={note.thread}
        keyExtractor={({ reply }) => String(reply.id)}
        ListHeaderComponent={
          <NoteShell note={note}>
            {note.fixed && <Fixed />}
            {note.noteType === "repost" && <Repost />}
            <NoteHeader>
              <Author />
              <Actions />
            </NoteHeader>
            <NoteBodyShell>
              {note.content.length > 0 && <Content />}
              <ImageCarousel images={note.noteImages} />
              <NoteTagsShell>
                <ThoughtTags size="xs" />
                <EmotionTags size="xs" />
                <ReactionTags size="xs" />
                <BehaviorTags size="xs" />
              </NoteTagsShell>
              {note.behaviorReport.length > 0 && (
                <BehaviorReportBlock text={note.behaviorReport} />
              )}
            </NoteBodyShell>
            <NoteFooterShell>
              <HStack space="sm">
                <ContinueButton
                  onPress={() => {
                    router.push(`/home/reply-note/${note.id}`);
                  }}
                />
                <RepostDrawer />
                <KeepButton />
              </HStack>
            </NoteFooterShell>
          </NoteShell>
        }
        renderItem={({ item: { reply }, index }) => (
          <ThreadReplyItem
            rootDate={note.date}
            reply={reply}
            index={index}
            isLast={index === note.thread.length - 1}
            onLongPress={setSelectedReplyId}
            onReplySwipe={(replyId) =>
              router.push({
                pathname: "/home/reply-note/[noteId]",
                params: { noteId: String(note.id), quoteId: String(replyId) },
              })
            }
          />
        )}
      />

      {selectedReplyId !== undefined && (
        <Drawer isOpen onClose={() => setSelectedReplyId(undefined)}>
          <DrawerContent>
            <DrawerHeader>
              <Text variant="heading" size="sm">
                Reflexão
              </Text>
              <DrawerCloseButton />
            </DrawerHeader>
            <DrawerBody className="gap-1">
              <DrawerItem
                icon={PencilIcon}
                onPress={() => {
                  setSelectedReplyId(undefined);
                  router.push(`/home/edit-note/${selectedReplyId}`);
                }}
              >
                Editar
              </DrawerItem>
              <DrawerItem
                icon={TrashIcon}
                variant="destructive"
                onPress={() => {
                  setSelectedReplyId(undefined);
                  remove.mutate([selectedReplyId]);
                }}
              >
                Excluir
              </DrawerItem>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      )}

      <View className="absolute bottom-0 left-0 right-0 bg-card border-t border-border/90 px-4 pt-2.5 pb-2.5">
        <Link href={`/home/reply-note/${note.id}`} push asChild>
          <Pressable className="bg-secondary rounded-full px-4 py-2.5 flex-row items-center justify-between active:opacity-75">
            <Text variant="muted">Continuar esta nota...</Text>
            <CornerDownRight size={15} color={colors.foreground} />
          </Pressable>
        </Link>
      </View>
    </VStack>
  );
}
