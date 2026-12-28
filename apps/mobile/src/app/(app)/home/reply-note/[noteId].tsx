import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import Media from "@/components/composer/media";
import { Avatar, AvatarFallbackText } from "@/components/ui/avatar";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { resolveMoodConfig } from "@/lib/mood-utils";
import { formatNoteDate } from "@/lib/utils";
import { useReplyNoteCacheStore } from "@/stores/reply-note-cache-store";
import { useViewedNote } from "@/queries/notes/hooks";
import ReplyNoteHeader from "@/components/composer/reply-note-header";
import ComposerShell from "@/components/composer/composer-shell";
import { useAuthStore } from "@/stores/auth-store";
import { useLocalSearchParams } from "expo-router";
import { CornerDownRight } from "lucide-react-native";
import { ScrollView, TextInput, View } from "react-native";
//
// function formatParentTime(rawDate?: Date | string | number | null) {
//   if (!rawDate) return "";
//   const d = new Date(rawDate);
//   const now = new Date();
//   const isToday =
//     d.getDate() === now.getDate() &&
//     d.getMonth() === now.getMonth() &&
//     d.getFullYear() === now.getFullYear();
//
//   const timeStr = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
//   if (isToday) return `Hoje · ${timeStr}`;
//
//   const dayMonth = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
//   return `${dayMonth} · ${timeStr}`;
// }
//
export default function ReplyNotePage() {
  const { noteId, quoteId } = useLocalSearchParams<{
    noteId: string;
    quoteId?: string;
  }>();
  const colors = useThemeColors();
  const user = useAuthStore((s) => s.user!);
  const { note, formattedDate, mood } = useViewedNote(noteId);
  const quotedReply = quoteId
    ? note?.thread.find(({ reply }) => String(reply.id) === quoteId)?.reply
    : undefined;
  const targetNote = quotedReply ?? note;
  const targetDate = quotedReply
    ? formatNoteDate(quotedReply.date)
    : formattedDate;
  const targetMood = quotedReply ? resolveMoodConfig(quotedReply) : mood;
  const draft = useReplyNoteCacheStore((s) => s.note);
  const update = useReplyNoteCacheStore((s) => s.update);
  const removeImage = useReplyNoteCacheStore((s) => s.removeImage);
  const replaceImage = useReplyNoteCacheStore((s) => s.replaceImage);
  const reorderImages = useReplyNoteCacheStore((s) => s.reorderImages);

  return (
    <ComposerShell
      draftStore={useReplyNoteCacheStore}
      header={<ReplyNoteHeader />}
    >
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {targetNote ? (
          <VStack className="px-4 pt-4 pb-2">
            <HStack className="gap-3 items-stretch">
              <VStack className="items-center">
                <Avatar className="w-8 h-8">
                  <AvatarFallbackText className="text-xs font-semibold">
                    {`${user.firstName} ${user.secondName}`}
                  </AvatarFallbackText>
                </Avatar>
                <View className="w-0.5 bg-border flex-1 my-1" />
              </VStack>

              <VStack className="flex-1 pb-4 gap-2">
                <HStack className="justify-between items-center">
                  <HStack className="items-center gap-1.5 flex-wrap">
                    <Text variant="primary">
                      {user.firstName} {user.secondName}
                    </Text>
                    <Text variant="caption">·</Text>
                    <Text variant="muted">{targetDate}</Text>
                  </HStack>

                  {targetMood && (
                    <HStack
                      className="items-center px-2 py-0.5 rounded-full border gap-1"
                      style={{
                        backgroundColor: targetMood.bg,
                        borderColor: targetMood.border,
                      }}
                    >
                      <targetMood.Icon size={11} color={targetMood.color} />
                      <Text
                        size="xs"
                        weight="medium"
                        style={{ color: targetMood.color }}
                      >
                        {targetMood.label}
                      </Text>
                    </HStack>
                  )}
                </HStack>

                <Text numberOfLines={3} variant="body" className="leading-5">
                  {targetNote.content}
                </Text>

                <HStack className="gap-1.5 flex-wrap pt-0.5">
                  {targetNote.noteThoughts.map(({ thought }) => (
                    <View
                      key={thought.id}
                      className="bg-violet-100 border border-violet-200 px-2 py-0.5 rounded-md"
                    >
                      <Text
                        numberOfLines={1}
                        variant="body"
                        size="xs"
                        weight="medium"
                        color="violet"
                      >
                        “{thought.name}”
                      </Text>
                    </View>
                  ))}
                  {targetNote.noteEmotions.map(({ emotion }) => (
                    <View
                      key={emotion.id}
                      className="bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md"
                    >
                      <Text
                        numberOfLines={1}
                        variant="body"
                        size="xs"
                        weight="medium"
                        color="blue"
                      >
                        {emotion.name}
                      </Text>
                    </View>
                  ))}
                </HStack>

                <HStack className="items-center gap-1.5 pt-0.5">
                  <CornerDownRight size={12} color={colors.mutedForeground} />
                  <Text variant="muted">
                    {quotedReply
                      ? `Respondendo à sua reflexão de ${targetDate}`
                      : `Respondendo à sua nota de ${targetDate}`}
                  </Text>
                </HStack>
              </VStack>
            </HStack>

            <HStack className="gap-3 items-start pt-1">
              <Avatar className="w-8 h-8 bg-primary">
                <AvatarFallbackText className="text-primary-foreground text-xs font-semibold">
                  {`${user.firstName} ${user.secondName}`}
                </AvatarFallbackText>
              </Avatar>
              <VStack className="flex-1 gap-2">
                <HStack className="items-center gap-2">
                  <Text variant="primary">
                    {user.firstName} {user.secondName}
                  </Text>
                  <View className="bg-secondary border border-border/85 rounded-full px-2 py-0.5">
                    <Text variant="label">Reflexão</Text>
                  </View>
                </HStack>

                <TextInput
                  value={draft.content ?? ""}
                  onChangeText={(content) => update({ content })}
                  placeholder="Continuar esta nota..."
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  scrollEnabled={false}
                  style={{
                    minHeight: 72,
                    textAlignVertical: "top",
                    color: colors.foreground,
                    fontSize: 16,
                    lineHeight: 22,
                  }}
                />
                <Media
                  images={draft.noteImages ?? []}
                  onRemove={removeImage}
                  onReplace={replaceImage}
                  onReorder={reorderImages}
                />
              </VStack>
            </HStack>
          </VStack>
        ) : (
          <View className="py-12 items-center justify-center">
            <Text variant="muted" size="sm">
              Nota não encontrada
            </Text>
          </View>
        )}
      </ScrollView>
    </ComposerShell>
  );
}
