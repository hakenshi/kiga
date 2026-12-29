import { useNotes, useNoteSearch } from "@/queries/notes/hooks";
import { useAuthStore } from "@/stores/auth-store";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { useEffect } from "react";
import { Text } from "@/components/ui/text";
import { View } from "react-native";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import NoteBodyShell from "./note-body";
import Content from "./note-body/content";
import { BehaviorReportBlock } from "./note-body/behavior-report-block";
import NoteTagsShell from "./note-body/note-tags";
import BehaviorTags from "./note-body/note-tags/behavior-tags";
import EmotionTags from "./note-body/note-tags/emotion-tags";
import ReactionTags from "./note-body/note-tags/reaction-tags";
import ThoughtTags from "./note-body/note-tags/thought-tags";
import NoteFooterShell from "./note-footer";
import ContinueButton from "./note-footer/continue-button";
import KeepButton from "./note-footer/keep-button";
import NoteHeader from "./note-header";
import Actions from "./note-header/actions";
import Author from "./note-header/author";
import Fixed from "./note-header/fixed";
import Repost from "./note-header/repost";
import NoteLinkShell from "./note-link-shell";
import { RepostDrawer } from "./repost-drawer";
import { ImageCarousel } from "@/components/image-carousel";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Sparkles } from "lucide-react-native";
import { useRouter } from "expo-router";

function EmptyList({
  isSearching,
  emptyHint,
}: {
  isSearching: boolean;
  emptyHint: string;
}) {
  const colors = useThemeColors();

  return (
    <VStack className="py-24 items-center justify-center px-6 gap-3">
      <View className="w-14 h-14 rounded-full bg-secondary items-center justify-center">
        <Sparkles size={24} color={colors.mutedForeground} />
      </View>
      <Text variant="heading" size="base" className="text-center">
        {isSearching ? "Nenhuma nota encontrada" : "Seu diário está em branco"}
      </Text>
      <Text variant="muted" className="text-center max-w-65">
        {isSearching
          ? emptyHint
          : "Registre como você está se sentindo ou um pensamento que passou pela sua cabeça."}
      </Text>
    </VStack>
  );
}
const ITEM_LAYOUT_ANIMATION = LinearTransition.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export default function NoteList() {
  const user = useAuthStore((state) => state.user!);
  const query = useFeedFilterStore((state) => state.query);
  const dateRange = useFeedFilterStore((state) => state.dateRange);
  const syncFilters = useFeedFilterStore((state) => state.sync);
  const search = useNoteSearch(query, dateRange);
  const feed = useNotes({ enabled: !search.isSearching });
  const { notes, loadMore } = search.isSearching ? search : feed;
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    syncFilters(user.id, user.createdAt);
  }, [notes.length, syncFilters, user.createdAt, user.id]);

  const router = useRouter();

  return (
    <Animated.FlatList
      itemLayoutAnimation={ITEM_LAYOUT_ANIMATION}
      ListEmptyComponent={
        <EmptyList
          isSearching={search.isSearching}
          emptyHint={search.emptyHint}
        />
      }
      data={notes}
      keyExtractor={(n) => String(n.id)}
      contentContainerStyle={{ paddingBottom: bottom + 88 }}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      initialNumToRender={20}
      maxToRenderPerBatch={20}
      windowSize={5}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      renderItem={({ item }) => {
        return (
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
                <ContinueButton
                  onPress={() => {
                    router.push(`/home/reply-note/${item.id}`);
                  }}
                />
                <RepostDrawer />
                <KeepButton />
              </HStack>
            </NoteFooterShell>
          </NoteLinkShell>
        );
      }}
    />
  );
}
