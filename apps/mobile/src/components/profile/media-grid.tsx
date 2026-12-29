import { ImageViewerModal } from "@/components/image-viewer-modal";
import EmptyTab from "@/components/profile/empty-tab";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { useProfile } from "@/queries/notes/hooks";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable } from "react-native";
import { Tabs } from "react-native-collapsible-tab-view";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const IMAGE_LAYOUT = LinearTransition.duration(200)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

function MasonryItem({ uri, onPress }: { uri: string; onPress: () => void }) {
  const [ratio, setRatio] = useState(1);

  return (
    <AnimatedPressable
      layout={IMAGE_LAYOUT}
      accessibilityRole="button"
      accessibilityLabel="Ampliar imagem"
      onPress={onPress}
      className="w-full overflow-hidden rounded-xl border border-border/85 active:opacity-75"
    >
      <Image
        source={{ uri }}
        recyclingKey={uri}
        cachePolicy="memory-disk"
        transition={200}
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
    </AnimatedPressable>
  );
}

export default function ProfileMediaGrid() {
  const { gallery } = useProfile();
  const router = useRouter();
  const [selected, setSelected] = useState<number>();

  return (
    <Tabs.ScrollView className="flex-1 bg-background">
      {!gallery.images.length ? (
        <EmptyTab
          hint="As fotos das suas notas e do seu perfil aparecerão aqui."
          title="Nenhuma imagem ainda"
        />
      ) : (
        <HStack className="p-4 bg-background" space="md">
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
        </HStack>
      )}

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
    </Tabs.ScrollView>
  );
}
