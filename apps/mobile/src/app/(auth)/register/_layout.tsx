import { Slot, usePathname } from "expo-router";
import { VStack } from "@/components/ui/vstack";
import { View } from "react-native";
import { Progress, ProgressFilledTrack } from "@/components/ui/progress";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PATH_PERCENTAGE = {
  "/register": 33,
  "/register/security": 66,
  "/register/identity": 100,
};

export default function RegisterLayout() {
  const pathName = usePathname();
  const { top, bottom } = useSafeAreaInsets();

  return (
    <VStack
      className="flex-1 bg-background"
      style={{ paddingTop: top + 8, paddingBottom: bottom }}
    >
      <View className="w-full px-5 py-3">
        <Progress
          orientation="horizontal"
          value={PATH_PERCENTAGE[pathName as keyof typeof PATH_PERCENTAGE]}
          className="bg-secondary"
        >
          <ProgressFilledTrack className="rounded-full bg-primary" />
        </Progress>
      </View>
      <Slot />
    </VStack>
  );
}
