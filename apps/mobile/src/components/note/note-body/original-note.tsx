import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable } from "react-native";
import { ImageCarousel } from "@/components/image-carousel";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { formatNoteDate } from "@/lib/utils";
import NoteContextProvider from "../note-context";
import { BehaviorReportBlock } from "./behavior-report-block";
import NoteTagsShell from "./note-tags";
import BehaviorTags from "./note-tags/behavior-tags";
import EmotionTags from "./note-tags/emotion-tags";
import MoodTags from "./note-tags/mood-tags";
import ReactionTags from "./note-tags/reaction-tags";
import ThoughtTags from "./note-tags/thought-tags";

export default function OriginalNote({ note }: { note?: NoteReply }) {
  const router = useRouter();
  const colors = useThemeColors();
  if (!note) {
    return (
      <Text variant="muted" size="sm">
        Nota original indisponível.
      </Text>
    );
  }

  return (
    <NoteContextProvider note={note}>
      <Pressable
        accessibilityRole="link"
        onPress={(event) => {
          event.stopPropagation();
          router.push({
            pathname: "/home/view-note",
            params: { noteId: note.id },
          });
        }}
        className="rounded-2xl border border-border bg-background p-3 gap-2 active:bg-secondary"
      >
        <HStack className="items-center gap-2">
          <Text variant="primary" size="xs" weight="semibold">
            Nota original
          </Text>
          <Text variant="muted" size="xs" className="flex-1">
            {formatNoteDate(note.date)}
          </Text>
          <ChevronRight size={16} color={colors.mutedForeground} />
        </HStack>
        {note.content.length > 0 && (
          <Text variant="body" numberOfLines={5} className="leading-5">
            {note.content}
          </Text>
        )}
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
      </Pressable>
    </NoteContextProvider>
  );
}
