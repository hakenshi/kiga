import {
  Angry,
  Frown,
  Laugh,
  type LucideIcon,
  Meh,
  Smile,
} from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { HStack } from "../ui/hstack";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const MOOD_OPTIONS = [
  { value: 1, label: "Muito Mal", Icon: Angry },
  { value: 2, label: "Mal", Icon: Frown },
  { value: 3, label: "Neutro", Icon: Meh },
  { value: 4, label: "Bem", Icon: Smile },
  { value: 5, label: "Muito Bem", Icon: Laugh },
] as const;

interface MoodOptionButtonProps {
  label: string;
  Icon: LucideIcon;
  isSelected: boolean;
  onPress: () => void;
}

function MoodOptionButton({
  label,
  Icon,
  isSelected,
  onPress,
}: MoodOptionButtonProps) {
  const colors = useThemeColors();
  const progress = useSharedValue(isSelected ? 1 : 0);
  const scale = useSharedValue(1);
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

    if (isSelected) {
      scale.set(
        withSequence(
          withTiming(1.16, {
            duration: 100,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withSpring(1, {
            damping: 14,
            stiffness: 280,
            mass: 0.7,
            reduceMotion: ReduceMotion.System,
          }),
        ),
      );
    } else {
      scale.set(
        withTiming(1, {
          duration: 120,
          easing: Easing.out(Easing.cubic),
          reduceMotion: ReduceMotion.System,
        }),
      );
    }
  }, [isSelected, progress, scale]);

  const buttonStyle = useAnimatedStyle(() => ({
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
    transform: [{ scale: scale.get() }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
      style={buttonStyle}
      className="size-9 rounded-full border items-center justify-center active:opacity-70"
    >
      <Icon
        size={20}
        color={isSelected ? colors.primaryForeground : colors.secondaryForeground}
      />
    </AnimatedPressable>
  );
}

interface Props {
  moodId: NoteUpdate["moodId"];
  onSelect: (moodId: number) => void;
}

export default function MoodRow({ moodId, onSelect }: Props) {
  return (
    <HStack className="justify-between px-4 py-3 items-center border-b border-border">
      <Text variant="muted" size="sm">
        Como você está?
      </Text>
      <HStack className="items-center" space="xs">
        {MOOD_OPTIONS.map(({ value, label, Icon }) => (
          <MoodOptionButton
            key={value}
            label={label}
            Icon={Icon}
            isSelected={moodId === value}
            onPress={() => onSelect(value)}
          />
        ))}
      </HStack>
    </HStack>
  );
}
