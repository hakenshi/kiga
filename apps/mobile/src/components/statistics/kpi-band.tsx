import { Flame } from "lucide-react-native";
import { View } from "react-native";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type {
  ConsistencyViewModel,
  PredominantMoodViewModel,
} from "@/lib/statistics-utils";

interface StatisticsKpiBandProps {
  predominantMood: PredominantMoodViewModel;
  consistency: ConsistencyViewModel;
}

export default function StatisticsKpiBand({
  predominantMood,
  consistency,
}: StatisticsKpiBandProps) {
  const colors = useThemeColors();
  const MoodIcon = predominantMood.Icon;

  return (
    <HStack className="w-full bg-card border-b border-border/90 items-stretch">
      <VStack className="flex-1 px-4 py-3.5" space="sm">
        <Text variant="muted" size="xs" weight="medium">
          Humor predominante
        </Text>
        <HStack className="items-center" space="sm">
          <View
            className="w-7 h-7 rounded-lg border items-center justify-center shrink-0"
            style={{
              backgroundColor: predominantMood.badgeBg,
              borderColor: predominantMood.badgeBorder,
            }}
          >
            <MoodIcon size={16} color={predominantMood.badgeColor} />
          </View>
          <HStack className="items-baseline flex-1 flex-wrap" space="xs">
            <Text variant="heading" size="lg" numberOfLines={1}>
              {predominantMood.label}
            </Text>
            {predominantMood.hasData && (
              <Text
                size="xs"
                weight="bold"
                style={{ color: predominantMood.badgeColor }}
              >
                {predominantMood.percentageLabel}
              </Text>
            )}
          </HStack>
        </HStack>
        <Text variant="muted" size="xs" numberOfLines={1}>
          {predominantMood.subtitle}
        </Text>
      </VStack>

      <View className="w-px bg-border/90 my-3" />

      <VStack className="flex-1 px-4 py-3.5" space="sm">
        <Text variant="muted" size="xs" weight="medium">
          Constância
        </Text>
        <HStack className="items-center" space="sm">
          <View className="w-7 h-7 rounded-lg border border-border/85 bg-secondary items-center justify-center shrink-0">
            <Flame size={15} color={colors.foreground} />
          </View>
          <Text variant="heading" size="lg" numberOfLines={1}>
            {consistency.streakLabel}
          </Text>
        </HStack>
        <Text variant="muted" size="xs" numberOfLines={1}>
          {consistency.subtitle}
        </Text>
      </VStack>
    </HStack>
  );
}
