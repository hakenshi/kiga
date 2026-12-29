import { useThemeColors } from "@/components/theme/theme-provider";
import { ButtonGroup } from "@/components/ui/button";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { useEffect, useRef } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface WeekDayItemProps {
  dayName: string;
  dayNumber: string;
  isSelected: boolean;
  disabled: boolean;
  onPress: () => void;
}

function WeekDayItem({
  dayName,
  dayNumber,
  isSelected,
  disabled,
  onPress,
}: WeekDayItemProps) {
  const colors = useThemeColors();
  const progress = useSharedValue(isSelected ? 1 : 0);
  const prevSelectedRef = useRef(isSelected);

  useEffect(() => {
    if (prevSelectedRef.current === isSelected) return;
    prevSelectedRef.current = isSelected;
    progress.set(
      withTiming(isSelected ? 1 : 0, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [isSelected, progress]);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.get(),
      [0, 1],
      [colors.secondary, colors.primary],
    ),
    borderColor: interpolateColor(
      progress.get(),
      [0, 1],
      [colors.border, colors.primary],
    ),
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.get(),
      [0, 1],
      [colors.secondaryForeground, colors.primaryForeground],
    ),
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected, disabled }}
      style={containerStyle}
      className={`flex-1 min-h-8 rounded-xl border px-0 py-1.5 flex-col items-center justify-center gap-0.5 active:opacity-80 ${disabled ? "opacity-40" : ""}`}
    >
      <Animated.Text
        numberOfLines={1}
        style={[
          {
            fontFamily: "PlusJakartaSans_600SemiBold",
            fontWeight: "normal",
            fontSize: 12,
          },
          textStyle,
        ]}
      >
        {dayName}
      </Animated.Text>
      <Animated.Text
        numberOfLines={1}
        style={[
          {
            fontFamily: "PlusJakartaSans_600SemiBold",
            fontWeight: "normal",
            fontSize: 12,
          },
          textStyle,
        ]}
      >
        {dayNumber}
      </Animated.Text>
    </AnimatedPressable>
  );
}

export default function WeekDays() {
  const days = useFeedFilterStore((f) => f.days);
  const updateWeekDaysCurrent = useFeedFilterStore((f) => f.updateCurrent);

  return (
    <ButtonGroup className="w-full justify-between" space="xs">
      {days.map((day) => (
        <WeekDayItem
          key={day.value}
          dayName={day.dayName}
          dayNumber={String(day.dayNumber)}
          isSelected={day.isSelected}
          disabled={day.disabled}
          onPress={() => updateWeekDaysCurrent(day.date)}
        />
      ))}
    </ButtonGroup>
  );
}
