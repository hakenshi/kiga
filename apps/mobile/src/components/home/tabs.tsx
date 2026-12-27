import { MaterialTopTabBarProps } from "expo-router/js-top-tabs";
import { HStack } from "../ui/hstack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../theme/theme-provider";
import { Pressable, View } from "react-native";
import { Text } from "../ui/text";
export default function HomeTabs({
  state,
  descriptors,
  navigation,
}: MaterialTopTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const colors = useThemeColors();
  return (
    <HStack
      className="bg-card border-t border-border pt-2.5
          px-2 w-full justify-around"
      style={{ paddingBottom: Math.max(bottom, 12) }}
    >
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
              className={`flex-1 items-center justify-center py-2
    		px-1 rounded-2xl active:opacity-70 ${isFocused ? "bg-secondary" : ""}`}
            >
              <View
                className="w-6 h-6 items-center
                justify-center"
              >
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
        })}
    </HStack>
  );
}
