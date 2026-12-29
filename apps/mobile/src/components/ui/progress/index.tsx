"use client";
import { createProgress } from "@gluestack-ui/core/progress/creator";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import {
  tva,
  useStyleContext,
  withStyleContext,
} from "@gluestack-ui/utils/nativewind-utils";
import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const SCOPE = "PROGRESS";
export const UIProgress = createProgress({
  Root: withStyleContext(View, SCOPE),
  FilledTrack: Animated.View,
});

const TIMING_CONFIG = {
  duration: 280,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.System,
};

const progressStyle = tva({
  base: "bg-primary/20 relative h-2 w-full overflow-hidden rounded-full",
  variants: {
    orientation: {
      horizontal: "w-full h-2",
      vertical: "h-full w-2 justify-end",
    },
  },
});

const progressFilledTrackStyle = tva({
  base: "bg-primary",
  variants: {
    orientation: {
      horizontal: "h-full",
      vertical: "w-full",
    },
  },
});

type IProgressProps = VariantProps<typeof progressStyle> &
  React.ComponentProps<typeof UIProgress>;
type IProgressFilledTrackProps = VariantProps<typeof progressFilledTrackStyle> &
  React.ComponentProps<typeof Animated.View> & { className?: string };

const Progress = React.forwardRef<
  React.ComponentRef<typeof UIProgress>,
  IProgressProps
>(function Progress(
  { className, orientation = "horizontal", value = 0, min = 0, max = 100, ...props },
  ref,
) {
  const clamped =
    max > min ? Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100) : 0;

  return (
    <UIProgress
      ref={ref}
      {...props}
      value={value}
      min={min}
      max={max}
      className={progressStyle({ orientation, class: className })}
      context={{ orientation, percent: clamped }}
      orientation={orientation}
    />
  );
});

const ProgressFilledTrack = React.forwardRef<
  React.ComponentRef<typeof Animated.View>,
  IProgressFilledTrackProps
>(function ProgressFilledTrack({ className, style, ...props }, ref) {
  const { orientation: parentOrientation, percent = 0 } = useStyleContext(SCOPE);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(percent, TIMING_CONFIG));
  }, [percent, progress]);

  const animatedStyle = useAnimatedStyle(() =>
    parentOrientation === "vertical"
      ? { height: `${progress.get()}%`, width: "100%" }
      : { width: `${progress.get()}%`, height: "100%" },
  );

  return (
    <Animated.View
      ref={ref}
      className={progressFilledTrackStyle({
        orientation: parentOrientation,
        class: className,
      })}
      {...props}
      style={[style, animatedStyle]}
    />
  );
});

export { Progress, ProgressFilledTrack };
