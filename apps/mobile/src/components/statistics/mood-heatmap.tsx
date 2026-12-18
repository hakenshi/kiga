import { View } from "react-native";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { HeatmapViewModel } from "@/lib/statistics-utils";

interface MoodHeatmapProps {
  heatmap: HeatmapViewModel;
}

export default function MoodHeatmap({ heatmap }: MoodHeatmapProps) {
  return (
    <VStack
      className="w-full bg-card border-b border-border/90 px-4 py-3.5"
      space="md"
    >
      <HStack className="items-center justify-between" space="sm">
        <Text variant="heading" size="base">
          Mapa de humor
        </Text>
        <View className="rounded-full border border-border/85 bg-secondary px-2.5 py-0.5">
          <Text
            variant="muted"
            size="xs"
            weight="semibold"
            className="text-[11px]"
          >
            {heatmap.summaryLabel}
          </Text>
        </View>
      </HStack>

      <VStack space="xs">
        <HStack className="pl-8 justify-between items-center">
          {heatmap.monthLabels.map((month) => (
            <Text
              key={month.key}
              variant="muted"
              size="xs"
              weight="medium"
              className="text-[11px]"
            >
              {month.label}
            </Text>
          ))}
        </HStack>

        <HStack className="items-stretch" space="sm">
          <VStack className="w-6 justify-between py-0.5">
            {heatmap.weekdayLabels.map((label, index) => (
              <View key={index} className="flex-1 justify-center">
                {label.length > 0 && (
                  <Text
                    variant="muted"
                    size="xs"
                    weight="medium"
                    className="text-[10px]"
                  >
                    {label}
                  </Text>
                )}
              </View>
            ))}
          </VStack>

          <VStack className="flex-1 gap-1">
            {heatmap.rows.map((row, rowIndex) => (
              <HStack key={rowIndex} className="w-full gap-1">
                {row.map((cell) => (
                  <View
                    key={cell.key}
                    className="flex-1 aspect-square rounded-[4px]"
                    style={{
                      backgroundColor: cell.fill,
                      borderWidth: cell.borderColor ? 1 : 0,
                      borderColor: cell.borderColor,
                    }}
                  />
                ))}
              </HStack>
            ))}
          </VStack>
        </HStack>
      </VStack>

      <HStack className="items-center justify-between flex-wrap gap-y-1.5 pt-1">
        {heatmap.legend.map((item) => (
          <HStack key={item.level} className="items-center gap-1">
            <View
              className="w-2.5 h-2.5 rounded-[3px]"
              style={{
                backgroundColor: item.fill,
                borderWidth: item.borderColor ? 1 : 0,
                borderColor: item.borderColor,
              }}
            />
            <Text
              variant="muted"
              size="xs"
              weight="medium"
              className="text-[10px]"
            >
              {item.label}
            </Text>
          </HStack>
        ))}
      </HStack>
    </VStack>
  );
}
