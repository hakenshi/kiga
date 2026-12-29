import Logo from "@/components/common/logo";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField, InputIcon } from "@/components/ui/input";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useHomeHeader } from "./header-context";

export default function HomeSearchBar() {
  const { hidden, toggleFilters } = useHomeHeader();
  const borderOpacity = useSharedValue(hidden ? 1 : 0);
  const prevHiddenRef = useRef(hidden);

  const query = useFeedFilterStore((f) => f.query);
  const updateQuery = useFeedFilterStore((f) => f.updateQuery);

  useEffect(() => {
    if (prevHiddenRef.current === hidden) return;
    prevHiddenRef.current = hidden;
    borderOpacity.set(
      withTiming(hidden ? 1 : 0, {
        duration: 200,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [borderOpacity, hidden]);

  const borderStyle = useAnimatedStyle(() => ({
    opacity: borderOpacity.get(),
  }));

  return (
    <View className="relative">
      <HStack className="p-3 items-center" space="md">
        <Logo size="xs" />
        <Input className="flex-1">
          <InputIcon as={SearchIcon} />
          <InputField
            placeholder="Procure uma nota..."
            value={query}
            onChangeText={updateQuery}
          />
        </Input>
        <Button onPress={toggleFilters}>
          <ButtonText>Filtros</ButtonText>
          <ButtonIcon size="lg" as={SlidersHorizontalIcon} />
        </Button>
      </HStack>
      <Animated.View
        pointerEvents="none"
        style={borderStyle}
        className="absolute bottom-0 left-0 right-0 h-px bg-border"
      />
    </View>
  );
}
