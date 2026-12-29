import ThemedStack from "@/components/theme/themed-stack";
import { Progress, ProgressFilledTrack } from "@/components/ui/progress";
import { VStack } from "@/components/ui/vstack";
import { usePathname } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PATH_PERCENTAGE: Record<string, number> = {
  "/register": 33,
  "/register/security": 66,
  "/register/identity": 100,
};

export default function RegisterLayout() {
  const pathName = usePathname();
  const { top, bottom } = useSafeAreaInsets();
  const progressValue = PATH_PERCENTAGE[pathName] ?? 33;

  return (
    <VStack
      className="flex-1 bg-background"
      style={{ paddingTop: top + 8, paddingBottom: bottom }}
    >
      <View className="w-full px-5 py-3">
        <Progress
          orientation="horizontal"
          value={progressValue}
          className="bg-secondary"
        >
          <ProgressFilledTrack className="rounded-full bg-primary" />
        </Progress>
      </View>
      <ThemedStack animation="slide_from_right" />
    </VStack>
  );
}
