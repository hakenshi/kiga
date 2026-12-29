import { MaterialTopTabBarProps } from "expo-router/js-top-tabs";
import { useState } from "react";
import { Animated, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../theme/theme-provider";
import { HStack } from "../ui/hstack";
import { Text } from "../ui/text";

export default function HomeTabs({
  state,
  descriptors,
  navigation,
  position,
}: MaterialTopTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const colors = useThemeColors();
  const [rowWidth, setRowWidth] = useState(0);

  const count = state.routes.length;
  const tabWidth = count > 0 && rowWidth > 0 ? rowWidth / count : 0;
  const inputRange = state.routes.map((_: unknown, index: number) => index);
  const translateX =
    tabWidth > 0 && count > 1
      ? position.interpolate({
          inputRange,
          outputRange: inputRange.map((index: number) => index * tabWidth),
          extrapolate: "clamp",
        })
      : 0;

  return (
    <View
      className="bg-card border-t border-border pt-2.5 px-2 w-full"
      style={{ paddingBottom: Math.max(bottom, 12) }}
    >
      <HStack
        className="w-full justify-around relative"
        onLayout={(e) => {
          const width = e.nativeEvent.layout.width;
          if (width > 0 && width !== rowWidth) setRowWidth(width);
        }}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            className="absolute top-0 bottom-0 left-0 rounded-2xl bg-secondary"
            style={{
              width: tabWidth,
              transform: [{ translateX }],
            }}
          />
        )}
        {state.routes.map(
          (route: { key: string; name: string }, index: number) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const label =
              typeof options.title === "string" ? options.title : route.name;
            const color = isFocused ? colors.foreground : colors.mutedForeground;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                className="flex-1 items-center justify-center py-2 px-1 rounded-2xl active:opacity-70"
              >
                <View className="w-6 h-6 items-center justify-center">
                  {options.tabBarIcon?.({
                    focused: isFocused,
                    color,
                  })}
                </View>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                  variant={isFocused ? "primary" : "muted"}
                  size="xs"
                  className="mt-1"
                >
                  {label}
                </Text>
              </Pressable>
            );
          },
        )}
      </HStack>
    </View>
  );
}
