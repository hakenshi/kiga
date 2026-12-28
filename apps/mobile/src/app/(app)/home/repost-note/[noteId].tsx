import { Text } from "@/components/ui/text";
import ComposerTextArea from "@/components/composer/author-row";
import { Avatar, AvatarFallbackText } from "@/components/ui/avatar";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { useViewedNote } from "@/queries/notes/hooks";
import RepostNoteHeader from "@/components/composer/repost-note-header";
import ComposerShell from "@/components/composer/composer-shell";
import { useAuthStore } from "@/stores/auth-store";
import { useRepostNoteCacheStore } from "@/stores/repost-note-cache-store";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";

export default function RepostNotePage() {
  const { noteId } = useLocalSearchParams<{ noteId: string }>();
  const user = useAuthStore((s) => s.user!);
  const { note, formattedDate, mood } = useViewedNote(noteId);
  const draft = useRepostNoteCacheStore((s) => s.note);
  const update = useRepostNoteCacheStore((s) => s.update);
  const removeImage = useRepostNoteCacheStore((s) => s.removeImage);
  const replaceImage = useRepostNoteCacheStore((s) => s.replaceImage);
  const reorderImages = useRepostNoteCacheStore((s) => s.reorderImages);

  return (
    <ComposerShell
      draftStore={useRepostNoteCacheStore}
      header={<RepostNoteHeader />}
    >
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ComposerTextArea
          placeholder="O que mudou desde então? Ou o que você percebe ao reler esta nota?"
          content={draft.content ?? ""}
          onChange={(content) => update({ content })}
          images={draft.noteImages ?? []}
          onRemoveImage={removeImage}
          onReplaceImage={replaceImage}
          onReorderImages={reorderImages}
        />

        {note ? (
          <VStack className="mx-5 mb-4 p-4 bg-card border border-border/85 rounded-2xl gap-2.5">
            <HStack className="justify-between items-center">
              <HStack className="items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallbackText className="text-xs font-semibold">
                    {`${user.firstName} ${user.secondName}`}
                  </AvatarFallbackText>
                </Avatar>
                <Text variant="label">
                  {user.firstName} {user.secondName}
                </Text>
                <Text variant="caption">·</Text>
                <Text variant="muted">{formattedDate}</Text>
              </HStack>

              {mood && (
                <HStack
                  className="items-center px-2 py-0.5 rounded-full border gap-1"
                  style={{ backgroundColor: mood.bg, borderColor: mood.border }}
                >
                  <mood.Icon size={10} color={mood.color} />
                  <Text size="xs" weight="medium" style={{ color: mood.color }}>
                    {mood.label}
                  </Text>
                </HStack>
              )}
            </HStack>

            <Text numberOfLines={4} variant="body" className="leading-5">
              {note.content}
            </Text>

            <HStack className="gap-1.5 flex-wrap pt-0.5">
              {note.noteThoughts.map(({ thought }) => (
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
              {note.noteEmotions.map(({ emotion }) => (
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
          </VStack>
        ) : (
          <View className="py-6 items-center justify-center">
            <Text variant="muted" size="sm">
              Nota não encontrada
            </Text>
          </View>
        )}
      </ScrollView>
    </ComposerShell>
  );
}
