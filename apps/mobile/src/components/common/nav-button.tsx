import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { usePathname } from "expo-router";
import { LucideIcon } from "lucide-react-native";
import { type PropsWithChildren, useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

interface Props extends PropsWithChildren {
  Icon: LucideIcon;
  path?: string;
  className?: string;
  onPress?: VoidFunction;
  badge?: number;
}

export default function NavButton({
  Icon,
  onPress,
  path,
  className,
  children,
  badge,
}: Props) {
  const currentPath = usePathname();
  const colors = useThemeColors();
  const isActive = path ? currentPath.includes(path) : false;
  const count = badge ?? 0;
  const hasBadge = count > 0;
  const isHighlighted = isActive || hasBadge;
  const [displayedCount, setDisplayedCount] = useState(count);

  if (count > 0 && count !== displayedCount) {
    setDisplayedCount(count);
  }

  const visibility = useSharedValue(hasBadge ? 1 : 0);
  const popScale = useSharedValue(1);
  const prevCountRef = useRef(count);

  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = count;
    if (prev === count) return;

    if (count > 0 && prev === 0) {
      visibility.set(
        withSpring(1, {
          damping: 14,
          stiffness: 300,
          mass: 0.7,
          reduceMotion: ReduceMotion.System,
        }),
      );
    } else if (count === 0) {
      visibility.set(
        withTiming(0, {
          duration: 160,
          easing: Easing.out(Easing.cubic),
          reduceMotion: ReduceMotion.System,
        }),
      );
    } else {
      popScale.set(
        withSequence(
          withTiming(1.24, {
            duration: 90,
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
    }
  }, [count, popScale, visibility]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: visibility.get(),
    transform: [{ scale: visibility.get() * popScale.get() }],
  }));

  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 items-center justify-center py-2 px-1 rounded-2xl active:opacity-70 ${
        isActive ? "bg-secondary" : ""
      } ${className ?? ""}`}
    >
      <View className="w-7 h-6 items-center justify-center relative">
        <Icon
          size={20}
          color={isHighlighted ? colors.foreground : colors.mutedForeground}
          strokeWidth={isHighlighted ? 2.1 : 1.8}
        />
        {displayedCount > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                top: -5,
                right: -6,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: colors.primary,
                borderWidth: 1.5,
                borderColor: colors.card,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 3,
              },
              badgeStyle,
            ]}
          >
            <Text
              weight="bold"
              style={{
                fontSize: 10,
                lineHeight: 12,
                color: colors.primaryForeground,
                includeFontPadding: false,
                textAlign: "center",
              }}
            >
              {displayedCount}
            </Text>
          </Animated.View>
        )}
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        variant={isHighlighted ? "primary" : "muted"}
        size="xs"
        className="mt-1 text-center w-full"
      >
        {children}
      </Text>
    </Pressable>
  );
}
