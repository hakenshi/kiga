import { getDraftImages } from "@/stores/note-draft";
import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { ImageCarousel } from "../image-carousel";
import { Text } from "../ui/text";
import ImageCropperModal from "./drawers/image-cropper-modal";

interface Props {
  images: string[];
  onRemove: (uri: string) => void;
  onReplace: (uri: string, replacement: string) => void;
  onReorder?: (from: number, to: number) => void;
}

const THUMB_SIZE = 56;
const THUMB_GAP = 8;
const SLOT_WIDTH = THUMB_SIZE + THUMB_GAP;
const SPRING = { damping: 22, stiffness: 300 };
const MEDIA_LAYOUT = LinearTransition.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const MEDIA_ENTER = FadeIn.duration(220).reduceMotion(ReduceMotion.System);
const MEDIA_EXIT = FadeOut.duration(180).reduceMotion(ReduceMotion.System);

interface DraggableThumbProps {
  uri: string;
  index: number;
  total: number;
  activeIndex: SharedValue<number>;
  hoverIndex: SharedValue<number>;
  dragX: SharedValue<number>;
  onDragStateChange: (dragging: boolean) => void;
  onReorder: (from: number, to: number) => void;
}

function DraggableThumb({
  uri,
  index,
  total,
  activeIndex,
  hoverIndex,
  dragX,
  onDragStateChange,
  onReorder,
}: DraggableThumbProps) {
  const gesture = Gesture.Pan()
    .activateAfterLongPress(160)
    .onStart(() => {
      activeIndex.set(index);
      hoverIndex.set(index);
      dragX.set(0);
      scheduleOnRN(onDragStateChange, true);
    })
    .onUpdate((e) => {
      dragX.set(e.translationX);
      const offset = Math.round(e.translationX / SLOT_WIDTH);
      const next = Math.min(Math.max(index + offset, 0), total - 1);
      hoverIndex.set(next);
    })
    .onEnd(() => {
      const from = activeIndex.get();
      const to = hoverIndex.get();
      activeIndex.set(-1);
      hoverIndex.set(-1);
      dragX.set(0);
      scheduleOnRN(onDragStateChange, false);
      if (from >= 0 && to >= 0 && from !== to) {
        scheduleOnRN(onReorder, from, to);
      }
    })
    .onFinalize(() => {
      if (activeIndex.get() === index) {
        activeIndex.set(-1);
        hoverIndex.set(-1);
        dragX.set(0);
        scheduleOnRN(onDragStateChange, false);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const active = activeIndex.get();
    const hover = hoverIndex.get();

    if (active === index) {
      return {
        zIndex: 20,
        transform: [{ translateX: dragX.get() }, { scale: withSpring(1.08, SPRING) }],
      };
    }

    let shift = 0;
    if (active >= 0 && hover >= 0) {
      if (active < index && index <= hover) {
        shift = -SLOT_WIDTH;
      } else if (active > index && index >= hover) {
        shift = SLOT_WIDTH;
      }
    }

    return {
      zIndex: 1,
      transform: [
        { translateX: withSpring(shift, SPRING) },
        { scale: withSpring(1, SPRING) },
      ],
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          {
            width: THUMB_SIZE,
            height: THUMB_SIZE,
            marginRight: index === total - 1 ? 0 : THUMB_GAP,
          },
          animatedStyle,
        ]}
        className="rounded-lg overflow-hidden border border-border bg-secondary"
      >
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
        <View className="absolute bottom-1 right-1 bg-black/70 rounded-full min-w-[18px] h-[18px] px-1 items-center justify-center">
          <Text color="white" size="xs" weight="semibold">
            {index + 1}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

export default function Media({
  images,
  onRemove,
  onReplace,
  onReorder,
}: Props) {
  const [editingUri, setEditingUri] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [animateEnter, setAnimateEnter] = useState(images.length === 0);
  const [animateReorderEnter, setAnimateReorderEnter] = useState(
    images.length <= 1,
  );
  const activeIndex = useSharedValue(-1);
  const hoverIndex = useSharedValue(-1);
  const dragX = useSharedValue(0);

  if (images.length === 0 && !animateEnter) {
    setAnimateEnter(true);
  }
  if (images.length <= 1 && !animateReorderEnter) {
    setAnimateReorderEnter(true);
  }

  return (
    <>
      {images.length > 0 && (
        <Animated.View
          key="media-block"
          entering={animateEnter ? MEDIA_ENTER : undefined}
          exiting={MEDIA_EXIT}
          layout={MEDIA_LAYOUT}
          className="gap-3"
        >
          <ImageCarousel
            images={getDraftImages(images)}
            onRemove={onRemove}
            onEdit={(uri) => setEditingUri(uri)}
          />

          {images.length > 1 && onReorder && (
            <Animated.View
              entering={animateReorderEnter ? MEDIA_ENTER : undefined}
              exiting={MEDIA_EXIT}
              layout={MEDIA_LAYOUT}
              className="gap-1.5"
            >
              <Text variant="muted" size="xs">
                Segure e arraste para reordenar as fotos
              </Text>
              <ScrollView
                horizontal
                scrollEnabled={!isDragging}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 4 }}
              >
                {images.map((uri, index) => (
                  <DraggableThumb
                    key={`${uri}-${index}`}
                    uri={uri}
                    index={index}
                    total={images.length}
                    activeIndex={activeIndex}
                    hoverIndex={hoverIndex}
                    dragX={dragX}
                    onDragStateChange={setIsDragging}
                    onReorder={onReorder}
                  />
                ))}
              </ScrollView>
            </Animated.View>
          )}
        </Animated.View>
      )}

      <ImageCropperModal
        visible={editingUri !== null}
        uri={editingUri}
        onClose={() => setEditingUri(null)}
        onComplete={(newUri) => {
          if (editingUri) onReplace(editingUri, newUri);
          setEditingUri(null);
        }}
      />
    </>
  );
}
