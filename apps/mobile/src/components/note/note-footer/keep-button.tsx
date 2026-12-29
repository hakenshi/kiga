import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { noteMutations } from "@/queries/notes/mutations";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HeartIcon } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Pressable, type PressableProps } from "react-native";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useNote } from "../note-context";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const BUTTON_LAYOUT = LinearTransition.duration(180)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export default function KeepButton(rest: PressableProps) {
  const {
    note: { id: noteId, liked },
    preview,
    onPreviewUpdate,
  } = useNote();
  const colors = useThemeColors();
  const update = useMutation(noteMutations.update());
  const scale = useSharedValue(1);
  const prevRef = useRef({ noteId, liked });

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = { noteId, liked };
    if (prev.noteId !== noteId || prev.liked === liked) return;

    if (liked) {
      scale.set(
        withSequence(
          withTiming(1.32, {
            duration: 110,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withSpring(1, {
            damping: 12,
            stiffness: 260,
            mass: 0.7,
            reduceMotion: ReduceMotion.System,
          }),
        ),
      );
    } else {
      scale.set(
        withSequence(
          withTiming(0.84, {
            duration: 90,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withTiming(1, {
            duration: 120,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
        ),
      );
    }
  }, [liked, noteId, scale]);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const likeNote = () => {
    if (preview) {
      onPreviewUpdate({ liked: !liked });
      return;
    }
    update.mutate({ noteId, data: { liked: !liked } });
  };

  return (
    <AnimatedPressable
      layout={BUTTON_LAYOUT}
      hitSlop={8}
      onPress={likeNote}
      accessibilityLabel={liked ? "Remover dos guardados" : "Guardar"}
      className="flex-row items-center bg-secondary py-2 px-3 rounded-full gap-1.5 active:opacity-60"
      {...rest}
    >
      <Animated.View style={heartStyle}>
        <HeartIcon
          fill={liked ? colors.destructive : "none"}
          strokeWidth={liked ? 0 : 2}
          size={12}
          color={liked ? colors.destructive : colors.mutedForeground}
        />
      </Animated.View>
      <Text className="text-secondary-foreground" size="xs" weight="semibold">
        {liked ? "Guardada" : "Guardar"}
      </Text>
    </AnimatedPressable>
  );
}
