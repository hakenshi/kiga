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
import NoteContextProvider from "@/components/note/note-context";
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
import { useThemeColors } from "@/components/theme/theme-provider";
import {
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
} from "@/components/ui/drawer";
import { HStack } from "@/components/ui/hstack";
import { CloseIcon, Icon } from "@/components/ui/icon";
import { VStack } from "@/components/ui/vstack";
import { useViewedNote } from "@/queries/notes/hooks";
import { noteMutations } from "@/queries/notes/mutations";
import { useMutation } from "@tanstack/react-query";
import { differenceInDays, format, intervalToDuration } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CornerDownRight,
  PencilIcon,
  TrashIcon,
} from "lucide-react-native";
import { useState } from "react";
import { Text } from "@/components/ui/text";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
function formatDifference(start: Date, end: Date): string {
  const days = differenceInDays(end, start);

  if (days > 1) {
    return `${days} dia${days === 1 ? "" : "s"} depois`;
  }
  const { hours = 0, minutes = 0 } = intervalToDuration({
    start,
    end,
  });

  if (hours > 0 && minutes > 0) {
    return `+${hours}h ${minutes}m depois`;
  }

  if (hours > 0) {
    return `+${hours}h depois`;
  }

  return `+${minutes}m depois`;
}
export default function ViewNotePage() {
  const insets = useSafeAreaInsets();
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
      <View
        style={{ paddingTop: insets.top }}
        className="bg-card border-b border-border/90"
      >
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

      <FlatList
        className="flex-1"
        data={note.thread}
        keyExtractor={({ reply }) => String(reply.id)}
        contentContainerStyle={{ paddingBottom: insets.bottom + 72 }}
        ListHeaderComponent={
          <>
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
                  <MoodTags size="xs" />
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
          </>
        }
        renderItem={({ item: { reply }, index }) => {
          const differnce = formatDifference(note.date, reply.date);
          const isLast = index === note.thread.length - 1;

          return (
            <Pressable onLongPress={() => setSelectedReplyId(reply.id)}>
              <HStack
                space="md"
                className={`px-3 ${index === 0 ? "pt-4" : ""}`}
              >
                <VStack className="items-center">
                  <View className="bg-primary size-7 items-center justify-center rounded-full">
                    <Text variant="primary" className="text-primary-foreground">
                      {index + 1}
                    </Text>
                  </View>
                  {!isLast && (
                    <View className="w-0.5 flex-1 bg-border my-1.5" />
                  )}
                </VStack>
                <NoteContextProvider note={reply}>
                  <VStack
                    className="flex-1 mb-4 border-border/85 bg-card border rounded-xl p-2 "
                    space="md"
                  >
                    <NoteHeader>
                      <VStack className="flex-1 justify-center">
                        <HStack className="items-center gap-1.5 justify-between flex-wrap">
                          <View className="flex-row gap-2">
                            <Text variant="primary" className="capitalize">
                              {format(reply.date, "E - HH:mm", {
                                locale: ptBR,
                              })}
                            </Text>
                            <Text variant="muted" size="sm" weight="semibold">
                              {differnce}
                            </Text>
                          </View>
                          <MoodTags />
                        </HStack>
                      </VStack>
                    </NoteHeader>
                    <NoteBodyShell>
                      {reply.content.length > 0 && <Content />}
                      {reply.noteImages.length > 0 && (
                        <ImageCarousel images={reply.noteImages} />
                      )}
                      <NoteTagsShell>
                        <ThoughtTags />
                        <EmotionTags />
                        <ReactionTags />
                        <BehaviorTags />
                      </NoteTagsShell>
                      {reply.behaviorReport.length > 0 && (
                        <BehaviorReportBlock text={reply.behaviorReport} />
                      )}
                    </NoteBodyShell>
                  </VStack>
                </NoteContextProvider>
              </HStack>
            </Pressable>
          );
        }}
      />

      {selectedReplyId !== undefined && (
        <Drawer
          isOpen
          anchor="bottom"
          size="sm"
          onClose={() => setSelectedReplyId(undefined)}
        >
          <DrawerBackdrop />
          <DrawerContent className="rounded-t-3xl h-auto">
            <DrawerHeader className="justify-between flex-row">
              <Text weight="bold">Reflexão</Text>
              <DrawerCloseButton>
                <Icon as={CloseIcon} className="stroke-foreground" />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody className="gap-1 pb-2">
              <Pressable
                onPress={() => {
                  setSelectedReplyId(undefined);
                  router.push(`/home/edit-note/${selectedReplyId}`);
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <PencilIcon size={20} color={colors.mutedForeground} />
                <Text variant="primary">Editar</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setSelectedReplyId(undefined);
                  remove.mutate(selectedReplyId);
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <TrashIcon size={20} color={colors.destructive} />
                <Text variant="destructive" weight="semibold">
                  Excluir
                </Text>
              </Pressable>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      )}

      <View
        style={{ paddingBottom: insets.bottom + 8 }}
        className="absolute bottom-0 left-0 right-0 bg-card border-t border-border/90 px-4 pt-2.5"
      >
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
