import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { X } from "lucide-react-native";
import { Pressable } from "react-native";

export default function ActiveFilterBanner() {
  const colors = useThemeColors();
  const activeFilterLabel = useFeedFilterStore((f) => f.activeFilterLabel);
  const resetFilters = useFeedFilterStore((f) => f.reset);

  if (!activeFilterLabel) {
    return null;
  }

  return (
    <HStack className="bg-secondary border-b border-border px-3 py-2 items-center gap-2">
      <Text className="flex-1" variant="secondary" size="xs" weight="medium">
        {activeFilterLabel}
      </Text>
      <Pressable
        onPress={resetFilters}
        hitSlop={8}
        className="flex-row items-center gap-1 active:opacity-70"
      >
        <X size={13} color={colors.foreground} />
        <Text variant="primary" size="xs">
          Ver todos
        </Text>
      </Pressable>
    </HStack>
  );
}
