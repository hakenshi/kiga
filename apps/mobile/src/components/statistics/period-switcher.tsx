import { useEffect, useRef } from "react";
import { type LayoutChangeEvent, Pressable, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Text } from "@/components/ui/text";
import { useNoteStatistics } from "@/queries/notes/hooks";

const TIMING_CONFIG = {
  duration: 220,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.System,
};

export default function PeriodSwitcher() {
  const { period, periods, setPeriod } = useNoteStatistics();
  const layoutsRef = useRef<Record<string, { x: number; width: number }>>({});
  const thumbX = useSharedValue(0);
  const thumbWidth = useSharedValue(0);
  const thumbOpacity = useSharedValue(0);

  useEffect(() => {
    const layout = layoutsRef.current[period];
    if (!layout) return;
    if (thumbOpacity.get() === 0) {
      thumbX.set(layout.x);
      thumbWidth.set(layout.width);
      thumbOpacity.set(1);
    } else {
      thumbX.set(withTiming(layout.x, TIMING_CONFIG));
      thumbWidth.set(withTiming(layout.width, TIMING_CONFIG));
    }
  }, [period, thumbOpacity, thumbWidth, thumbX]);

  const handleOptionLayout = (value: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    layoutsRef.current[value] = { x, width };
    if (value === period) {
      if (thumbOpacity.get() === 0) {
        thumbX.set(x);
        thumbWidth.set(width);
        thumbOpacity.set(1);
      } else {
        thumbX.set(withTiming(x, TIMING_CONFIG));
        thumbWidth.set(withTiming(width, TIMING_CONFIG));
      }
    }
  };

  const thumbStyle = useAnimatedStyle(() => ({
    opacity: thumbOpacity.get(),
    width: thumbWidth.get(),
    transform: [{ translateX: thumbX.get() }],
  }));

  return (
    <View className="relative flex-row items-center rounded-full border border-border/85 bg-secondary p-0.5 gap-0.5">
      <Animated.View
        pointerEvents="none"
        style={thumbStyle}
        className="absolute top-0.5 bottom-0.5 left-0 rounded-full bg-primary"
      />
      {periods.map((option) => {
        const isActive = option.value === period;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isActive }}
            hitSlop={6}
            onLayout={(e) => handleOptionLayout(option.value, e)}
            onPress={() => setPeriod(option.value)}
            className="rounded-full px-3 py-1 items-center justify-center active:opacity-80"
          >
            <Text
              size="xs"
              weight={isActive ? "bold" : "medium"}
              className={
                isActive ? "text-primary-foreground" : "text-muted-foreground"
              }
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
