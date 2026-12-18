import React from "react";
import { StyleSheet, View, type LayoutRectangle } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { tabsAnimationConfig } from "./animation-config";

type TabsAnimatedIndicatorProps = React.ComponentPropsWithRef<typeof View> & {
  layout: LayoutRectangle;
};

export function TabsAnimatedIndicator({
  ref,
  layout: { x, y, width, height },
  style,
  ...props
}: TabsAnimatedIndicatorProps) {
  const bounds = useSharedValue({ x, y, width, height });

  React.useEffect(() => {
    bounds.set(
      withTiming(
        { x, y, width, height },
        {
          duration: tabsAnimationConfig.indicatorDuration,
          reduceMotion: ReduceMotion.System,
        },
      ),
    );
  }, [x, y, width, height, bounds]);

  const animatedStyle = useAnimatedStyle(() => {
    const current = bounds.get();
    return {
      transform: [
        { translateX: current.x },
        { translateY: current.y },
        { scaleX: current.width / width },
        { scaleY: current.height / height },
      ],
    };
  }, [width, height]);

  return (
    <Animated.View
      {...props}
      ref={ref}
      accessible={false}
      aria-hidden
      pointerEvents="none"
      style={[styles.indicator, { width, height }, animatedStyle, style]}
    />
  );
}

const styles = StyleSheet.create({
  indicator: {
    position: "absolute",
    top: 0,
    left: 0,
    transformOrigin: "top left",
    zIndex: 0,
  },
});
