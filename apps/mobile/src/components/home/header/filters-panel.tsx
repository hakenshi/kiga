import { VStack } from "@/components/ui/vstack";
import { type PropsWithChildren, useEffect, useRef } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useHomeHeader } from "./header-context";

export default function FiltersPanel({ children }: PropsWithChildren) {
  const { hidden } = useHomeHeader();
  const progress = useSharedValue(hidden ? 0 : 1);
  const contentHeight = useSharedValue(0);
  const prevHiddenRef = useRef(hidden);

  useEffect(() => {
    if (prevHiddenRef.current === hidden) return;
    prevHiddenRef.current = hidden;
    progress.set(
      withTiming(hidden ? 0 : 1, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [hidden, progress]);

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
      pointerEvents={hidden ? "none" : "auto"}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
    >
      <View
        onLayout={handleLayout}
        className="absolute top-0 left-0 right-0"
      >
        <VStack space="md" className="border-b border-border px-3 pb-3">
          {children}
        </VStack>
      </View>
    </Animated.View>
  );
}
