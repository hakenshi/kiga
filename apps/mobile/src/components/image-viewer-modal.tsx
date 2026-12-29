import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Text } from "@/components/ui/text";
import {
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  useWindowDimensions,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

interface ImageViewerModalProps {
  images: string[];
  initialIndex?: number;
  noteIds?: (number | null)[];
  onOpenNote?: (noteId: number) => void;
  onClose: () => void;
}

interface ZoomableImageProps {
  uri: string;
  width: number;
  height: number;
  isActive: boolean;
  isZoomed: boolean;
  dismissY: SharedValue<number>;
  onZoomChange: (zoomed: boolean) => void;
  onClose: () => void;
}

const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const SPRING_CONFIG = { damping: 22, stiffness: 260 };

function clamp(value: number, min: number, max: number) {
  "worklet";
  return Math.min(Math.max(value, min), max);
}

function ViewerDot({ isActive }: { isActive: boolean }) {
  const progress = useSharedValue(isActive ? 1 : 0);
  const prevActiveRef = useRef(isActive);

  useEffect(() => {
    if (prevActiveRef.current === isActive) return;
    prevActiveRef.current = isActive;
    progress.set(
      withTiming(isActive ? 1 : 0, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [isActive, progress]);

  const dotStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.get(), [0, 1], [6, 16]),
    opacity: interpolate(progress.get(), [0, 1], [0.4, 1]),
  }));

  return (
    <Animated.View
      style={[{ backgroundColor: "#FFFFFF" }, dotStyle]}
      className="h-1.5 rounded-full"
    />
  );
}

function ZoomableImage({
  uri,
  width,
  height,
  isActive,
  isZoomed,
  dismissY,
  onZoomChange,
  onClose,
}: ZoomableImageProps) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  useEffect(() => {
    if (!isActive) {
      scale.set(1);
      savedScale.set(1);
      translateX.set(0);
      translateY.set(0);
      savedX.set(0);
      savedY.set(0);
    }
  }, [isActive, scale, savedScale, translateX, translateY, savedX, savedY]);

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      savedScale.set(scale.get());
    })
    .onUpdate((e) => {
      const next = clamp(savedScale.get() * e.scale, 1, MAX_SCALE);
      scale.set(next);
      if (next > 1.02) {
        scheduleOnRN(onZoomChange, true);
      }
    })
    .onEnd(() => {
      const current = scale.get();
      if (current <= 1.05) {
        scale.set(withSpring(1, SPRING_CONFIG));
        translateX.set(withSpring(0, SPRING_CONFIG));
        translateY.set(withSpring(0, SPRING_CONFIG));
        savedScale.set(1);
        savedX.set(0);
        savedY.set(0);
        scheduleOnRN(onZoomChange, false);
      } else {
        savedScale.set(current);
        const maxX = ((current - 1) * width) / 2;
        const maxY = ((current - 1) * height) / 2;
        const nextX = clamp(translateX.get(), -maxX, maxX);
        const nextY = clamp(translateY.get(), -maxY, maxY);
        translateX.set(withSpring(nextX, SPRING_CONFIG));
        translateY.set(withSpring(nextY, SPRING_CONFIG));
        savedX.set(nextX);
        savedY.set(nextY);
        scheduleOnRN(onZoomChange, true);
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(250)
    .onEnd((e) => {
      if (scale.get() > 1.05) {
        scale.set(withSpring(1, SPRING_CONFIG));
        translateX.set(withSpring(0, SPRING_CONFIG));
        translateY.set(withSpring(0, SPRING_CONFIG));
        savedScale.set(1);
        savedX.set(0);
        savedY.set(0);
        scheduleOnRN(onZoomChange, false);
      } else {
        const target = DOUBLE_TAP_SCALE;
        const maxX = ((target - 1) * width) / 2;
        const maxY = ((target - 1) * height) / 2;
        const tapOffsetX = clamp((width / 2 - e.x) * (target - 1), -maxX, maxX);
        const tapOffsetY = clamp(
          (height / 2 - e.y) * (target - 1),
          -maxY,
          maxY,
        );
        scale.set(withSpring(target, SPRING_CONFIG));
        translateX.set(withSpring(tapOffsetX, SPRING_CONFIG));
        translateY.set(withSpring(tapOffsetY, SPRING_CONFIG));
        savedScale.set(target);
        savedX.set(tapOffsetX);
        savedY.set(tapOffsetY);
        scheduleOnRN(onZoomChange, true);
      }
    });

  const zoomedPanGesture = Gesture.Pan()
    .enabled(isZoomed)
    .onStart(() => {
      savedX.set(translateX.get());
      savedY.set(translateY.get());
    })
    .onUpdate((e) => {
      const current = scale.get();
      const maxX = ((current - 1) * width) / 2;
      const maxY = ((current - 1) * height) / 2;
      translateX.set(clamp(savedX.get() + e.translationX, -maxX, maxX));
      translateY.set(clamp(savedY.get() + e.translationY, -maxY, maxY));
    })
    .onEnd(() => {
      savedX.set(translateX.get());
      savedY.set(translateY.get());
    });

  const dismissPanGesture = Gesture.Pan()
    .enabled(!isZoomed)
    .activeOffsetY(14)
    .failOffsetX([-20, 20])
    .onUpdate((e) => {
      dismissY.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > 120 || e.velocityY > 800) {
        dismissY.set(
          withTiming(height, { duration: 180 }, (finished) => {
            if (finished) {
              scheduleOnRN(onClose);
            }
          }),
        );
      } else {
        dismissY.set(withSpring(0, SPRING_CONFIG));
      }
    });

  const composedGesture = Gesture.Simultaneous(
    pinchGesture,
    doubleTapGesture,
    zoomedPanGesture,
    dismissPanGesture,
  );

  const imageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.get() },
      { translateY: translateY.get() + dismissY.get() },
      { scale: scale.get() },
    ],
  }));

  return (
    <GestureDetector gesture={composedGesture}>
      <View
        style={{ width, height }}
        className="justify-center items-center px-2 overflow-hidden"
      >
        <Animated.View
          style={[{ width: "100%", height: "100%" }, imageAnimatedStyle]}
        >
          <Image
            source={{ uri }}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

export function ImageViewerModal({
  images,
  initialIndex = 0,
  noteIds,
  onOpenNote,
  onClose,
}: ImageViewerModalProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const dismissY = useSharedValue(0);

  const total = images.length;
  const noteId = noteIds?.[currentIndex];

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / screenWidth);
      if (index >= 0 && index < total && index !== currentIndex) {
        setCurrentIndex(index);
        setIsZoomed(false);
      }
    },
    [screenWidth, total, currentIndex],
  );

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      dismissY.get(),
      [0, screenHeight * 0.45],
      [1, 0.25],
      Extrapolation.CLAMP,
    ),
  }));

  const chromeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      dismissY.get(),
      [0, 80],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  if (total === 0) return null;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex-1 relative">
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "#000000",
              },
              backdropStyle,
            ]}
          />

          <StatusBar
            barStyle="light-content"
            translucent
            backgroundColor="transparent"
          />

          {/* Barra superior de controle */}
          <Animated.View
            style={[{ paddingTop: Math.max(top, 16) }, chromeStyle]}
            className="absolute top-0 left-0 right-0 z-30 px-4 pb-3 flex-row justify-between items-center bg-black/60"
          >
            {/* Botão fechar */}
            <Pressable
              onPress={onClose}
              hitSlop={12}
              className="w-10 h-10 rounded-full bg-white/10 active:bg-white/20 items-center justify-center"
            >
              <X size={22} color="#FFFFFF" />
            </Pressable>

            {/* Contador de páginas */}
            {total > 1 ? (
              <View className="px-3 py-1 rounded-full bg-white/15">
                <Text color="white" size="xs" weight="semibold">
                  {currentIndex + 1} / {total}
                </Text>
              </View>
            ) : (
              <View className="w-10" />
            )}

            {/* Espaçador para balancear o cabeçalho */}
            <View className="w-10" />
          </Animated.View>

          {/* Lista de fotos em tela cheia (100% uncropped com contain) */}
          <FlatList
            ref={flatListRef}
            data={images}
            keyExtractor={(uri, idx) => `viewer-${uri}-${idx}`}
            horizontal
            pagingEnabled
            scrollEnabled={!isZoomed}
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={initialIndex < total ? initialIndex : 0}
            getItemLayout={(_, index) => ({
              length: screenWidth,
              offset: screenWidth * index,
              index,
            })}
            onScrollToIndexFailed={(info) => {
              setTimeout(() => {
                flatListRef.current?.scrollToIndex({
                  index: info.index,
                  animated: false,
                });
              }, 50);
            }}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            renderItem={({ item: uri, index }) => (
              <ZoomableImage
                uri={uri}
                width={screenWidth}
                height={screenHeight}
                isActive={index === currentIndex}
                isZoomed={isZoomed}
                dismissY={dismissY}
                onZoomChange={setIsZoomed}
                onClose={onClose}
              />
            )}
          />

          {noteId != null && onOpenNote && (
            <Animated.View
              style={[{ bottom: bottom + 36 }, chromeStyle]}
              className="absolute self-center"
            >
              <Pressable
                onPress={() => onOpenNote(noteId)}
                className="bg-black/70 rounded-full px-5 py-3"
              >
                <Text color="white" weight="semibold">
                  Ver nota
                </Text>
              </Pressable>
            </Animated.View>
          )}
          {total > 1 && total <= 12 && (
            <Animated.View
              style={[{ paddingBottom: Math.max(bottom, 16) }, chromeStyle]}
              className="absolute bottom-0 left-0 right-0 z-20 flex-row justify-center items-center gap-1.5 py-3 bg-gradient-to-t from-black/80 to-transparent"
            >
              {images.map((_, idx) => (
                <ViewerDot
                  key={`viewer-dot-${idx}`}
                  isActive={idx === currentIndex}
                />
              ))}
            </Animated.View>
          )}
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
