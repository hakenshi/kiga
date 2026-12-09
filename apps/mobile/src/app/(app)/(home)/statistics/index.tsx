import { Text } from "@/components/ui/text";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StatisticsPage() {
  const { top } = useSafeAreaInsets();

  return (
    <View className="bg-background" style={{ paddingTop: top + 16, flex: 1, paddingHorizontal: 20 }}>
      <Text>Statistics page</Text>
    </View>
  );
}
