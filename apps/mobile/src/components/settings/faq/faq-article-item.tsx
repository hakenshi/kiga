import { ChevronDownIcon, ChevronRightIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";
import FaqVisualLegend from "@/components/settings/faq/faq-visual-legend";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useFaqStore, type FaqItem } from "@/stores/faq-store";

interface FaqArticleItemProps {
  item: FaqItem;
  borderVisible: boolean;
}

export default function FaqArticleItem({
  item,
  borderVisible,
}: FaqArticleItemProps) {
  const colors = useThemeColors();
  const isExpanded = useFaqStore((s) => s.expandedId === item.id);
  const toggleItem = useFaqStore((s) => s.toggleItem);
  const Chevron = isExpanded ? ChevronDownIcon : ChevronRightIcon;

  return (
    <VStack
      className={borderVisible ? "border-t border-border/85 pt-3" : ""}
      space="sm"
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        onPress={() => toggleItem(item.id)}
        className="flex-row items-center justify-between gap-3 py-1 active:opacity-70"
      >
        <Text
          variant="primary"
          size="sm"
          weight={isExpanded ? "bold" : "semibold"}
          className="flex-1 leading-5"
        >
          {item.question}
        </Text>
        <Chevron
          size={16}
          color={isExpanded ? colors.foreground : colors.mutedForeground}
        />
      </Pressable>

      {isExpanded && (
        <VStack className="pb-2" space="md">
          <Text variant="secondary" size="sm" className="leading-6">
            {item.intro}
          </Text>

          {item.visual && <FaqVisualLegend kind={item.visual} />}

          {item.steps && item.steps.length > 0 && (
            <VStack space="sm">
              {item.steps.map((step, index) => (
                <HStack key={step.title} className="items-start" space="sm">
                  <View className="w-6 h-6 rounded-full bg-secondary border border-border/85 items-center justify-center mt-0.5 shrink-0">
                    <Text variant="primary" size="xs" weight="bold">
                      {index + 1}
                    </Text>
                  </View>
                  <VStack className="flex-1" space="xs">
                    <Text variant="primary" size="sm">
                      {step.title}
                    </Text>
                    <Text variant="secondary" size="sm" className="leading-5">
                      {step.description}
                    </Text>
                  </VStack>
                </HStack>
              ))}
            </VStack>
          )}

          {item.tip && (
            <View className="border-l-2 border-primary bg-secondary/60 rounded-r-lg px-3 py-2.5">
              <Text variant="secondary" size="xs" className="leading-5">
                {item.tip}
              </Text>
            </View>
          )}
        </VStack>
      )}
    </VStack>
  );
}
