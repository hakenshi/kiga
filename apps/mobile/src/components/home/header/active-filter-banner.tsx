import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { type LayoutChangeEvent, Pressable, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export default function ActiveFilterBanner() {
  const colors = useThemeColors();
  const activeFilterLabel = useFeedFilterStore((f) => f.activeFilterLabel);
  const resetFilters = useFeedFilterStore((f) => f.reset);
  const [renderedLabel, setRenderedLabel] = useState(activeFilterLabel);

  if (activeFilterLabel && activeFilterLabel !== renderedLabel) {
    setRenderedLabel(activeFilterLabel);
  }

  const isVisible = Boolean(activeFilterLabel);
  const progress = useSharedValue(isVisible ? 1 : 0);
  const contentHeight = useSharedValue(0);
  const prevVisibleRef = useRef(isVisible);

  useEffect(() => {
    if (prevVisibleRef.current === isVisible) return;
    prevVisibleRef.current = isVisible;
    progress.set(
      withTiming(isVisible ? 1 : 0, {
        duration: 200,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [isVisible, progress]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextHeight = event.nativeEvent.layout.height;
    if (nextHeight > 0 && nextHeight !== contentHeight.get()) {
      contentHeight.set(nextHeight);
    }
  };

  const containerStyle = useAnimatedStyle(() => {
    const p = progress.get();
    const measured = contentHeight.get();
    if (measured === 0) {
      return p === 0 ? { height: 0, opacity: 0 } : { opacity: 1 };
    }
    return {
      height: measured * p,
      opacity: p,
    };
  });

  return (
    <Animated.View
      style={containerStyle}
      className="overflow-hidden"
      pointerEvents={isVisible ? "auto" : "none"}
      accessibilityElementsHidden={!isVisible}
      importantForAccessibility={isVisible ? "auto" : "no-hide-descendants"}
    >
      <View onLayout={handleLayout} className="absolute top-0 left-0 right-0">
        <HStack className="bg-secondary border-b border-border px-3 py-2 items-center gap-2">
          <Text className="flex-1" variant="secondary" size="xs" weight="medium">
            {renderedLabel ?? ""}
          </Text>
          <Pressable
            onPress={resetFilters}
            hitSlop={8}
            className="flex-row items-center gap-1 active:opacity-70"
          >
            <X size={13} color={colors.foreground} />
            <Text variant="primary" size="xs">
              Ver todos
            </Text>
          </Pressable>
        </HStack>
      </View>
    </Animated.View>
  );
}
