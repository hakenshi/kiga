import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import {
  useThemeSwitcher,
  type ThemeMode,
} from "@/stores/theme-switcher-store";
import { Moon, Smartphone, Sun, type LucideIcon } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

const MODE_CONFIG: Record<ThemeMode, { label: string; Icon: LucideIcon }> = {
  light: { label: "Claro", Icon: Sun },
  dark: { label: "Escuro", Icon: Moon },
  system: { label: "Sistema", Icon: Smartphone },
};

const TRACK_PADDING = 3;
const TRACK_BORDER = 1;
const PILL_HEIGHT = 34;
const INACTIVE_WIDTH = 36;
const ACTIVE_WIDTH = 94;
const GAP = 2;

const TIMING_CONFIG = {
  duration: 240,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.System,
};

interface SwitcherOptionProps {
  index: number;
  label: string;
  Icon: LucideIcon;
  isActive: boolean;
  activeIndex: SharedValue<number>;
  onPress: () => void;
}

function SwitcherOption({
  index,
  label,
  Icon,
  isActive,
  activeIndex,
  onPress,
}: SwitcherOptionProps) {
  const colors = useThemeColors();

  const optionStyle = useAnimatedStyle(() => {
    const distance = Math.abs(activeIndex.get() - index);
    const amount = interpolate(distance, [0, 1], [1, 0], Extrapolation.CLAMP);
    return {
      width: INACTIVE_WIDTH + amount * (ACTIVE_WIDTH - INACTIVE_WIDTH),
    };
  });

  const labelStyle = useAnimatedStyle(() => {
    const distance = Math.abs(activeIndex.get() - index);
    const amount = interpolate(distance, [0, 1], [1, 0], Extrapolation.CLAMP);
    return {
      maxWidth: interpolate(amount, [0, 1], [0, 60], Extrapolation.CLAMP),
      marginLeft: interpolate(amount, [0, 1], [0, 5], Extrapolation.CLAMP),
      opacity: interpolate(amount, [0.45, 1], [0, 1], Extrapolation.CLAMP),
    };
  });

  const iconColor = isActive
    ? colors.primaryForeground
    : colors.mutedForeground;

  return (
    <Animated.View
      style={[
        {
          height: PILL_HEIGHT,
          width: isActive ? ACTIVE_WIDTH : INACTIVE_WIDTH,
        },
        optionStyle,
      ]}
    >
      <Pressable
        hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: isActive }}
        onPress={onPress}
        className="flex-1 flex-row items-center justify-center rounded-full overflow-hidden"
      >
        <Icon size={15} color={iconColor} />
        <Animated.View style={[{ overflow: "hidden" }, labelStyle]}>
          <Text
            numberOfLines={1}
            size="xs"
            weight="semibold"
            style={{ color: colors.primaryForeground }}
          >
            {label}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

interface ThemeSwitcherProps<T extends ThemeMode = ThemeMode> {
  variants?: readonly T[];
  value?: T;
  onChange?: (value: T) => void;
}

export default function ThemeSwitcher<T extends ThemeMode = ThemeMode>({
  variants: controlledVariants,
  value: controlledValue,
  onChange: controlledOnChange,
}: ThemeSwitcherProps<T>) {
  const colors = useThemeColors();
  const storeModes = useThemeSwitcher((ts) => ts.modes);
  const storeMode = useThemeSwitcher((ts) => ts.mode);
  const setStoreMode = useThemeSwitcher((ts) => ts.setMode);

  const options = (controlledVariants ?? storeModes) as readonly T[];
  const active = (controlledValue ?? storeMode) as T;

  const handleSelect = (next: T) => {
    if (controlledOnChange) {
      controlledOnChange(next);
      return;
    }

    setStoreMode(next);
  };

  const totalWidth =
    TRACK_PADDING * 2 +
    TRACK_BORDER * 2 +
    ACTIVE_WIDTH +
    Math.max(0, options.length - 1) * (INACTIVE_WIDTH + GAP);

  const currentIndex = Math.max(0, options.indexOf(active));
  const activeIndex = useSharedValue(currentIndex);

  useEffect(() => {
    activeIndex.set(withTiming(currentIndex, TIMING_CONFIG));
  }, [activeIndex, currentIndex]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeIndex.get() * (INACTIVE_WIDTH + GAP) }],
  }));

  return (
    <View
      className="flex-row items-center rounded-full border border-border/85 bg-secondary"
      style={{
        width: totalWidth,
        flexShrink: 0,
        overflow: "hidden",
        padding: TRACK_PADDING,
        gap: GAP,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: TRACK_PADDING,
            left: TRACK_PADDING,
            width: ACTIVE_WIDTH,
            height: PILL_HEIGHT,
            borderRadius: 999,
            backgroundColor: colors.primary,
          },
          thumbStyle,
        ]}
      />
      {options.map((item, index) => {
        const { label, Icon } = MODE_CONFIG[item];
        return (
          <SwitcherOption
            key={item}
            index={index}
            label={label}
            Icon={Icon}
            isActive={item === active}
            activeIndex={activeIndex}
            onPress={() => handleSelect(item)}
          />
        );
      })}
    </View>
  );
}
