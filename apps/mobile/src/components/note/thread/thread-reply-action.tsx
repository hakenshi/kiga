import { useThemeColors } from "@/components/theme/theme-provider";
import { ReplyIcon } from "lucide-react-native";
import { View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

interface ThreadReplyActionProps {
  progress: SharedValue<number>;
}

export default function ThreadReplyAction({
  progress,
}: ThreadReplyActionProps) {
  const colors = useThemeColors();
  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      progress.get(),
      [0, 0.75, 1, 1.25],
      [0.4, 0.85, 1.1, 1.15],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      progress.get(),
      [0, 0.35, 0.9],
      [0, 0.5, 1],
      Extrapolation.CLAMP,
    );
    const translateX = interpolate(
      progress.get(),
      [0, 1],
      [12, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }, { scale }],
    };
  });

  return (
    <View className="items-end justify-center px-4 w-1/4">
      <Animated.View style={animatedStyle}>
        <ReplyIcon color={colors.foreground} />
      </Animated.View>
    </View>
  );
}
