import { Activity, Brain, Drama } from "lucide-react-native";
import { View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";
import { Badge, BadgeIcon, BadgeText } from "@/components/ui/badge";
import { HStack } from "@/components/ui/hstack";
import { Progress, ProgressFilledTrack } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getBehaviorIcon } from "@/lib/behavior-icons";
import type {
  PatternsViewModel,
  RecurringPatternViewModel,
} from "@/lib/statistics-utils";

function resolvePatternIcon(item: RecurringPatternViewModel) {
  switch (item.kind) {
    case "thought":
      return Brain;
    case "emotion":
      return Drama;
    case "reaction":
      return Activity;
    case "behavior":
      return getBehaviorIcon(item.icon);
  }
}

const ITEM_LAYOUT = LinearTransition.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const ITEM_ENTER = FadeIn.duration(200).reduceMotion(ReduceMotion.System);

interface CognitivePatternsProps {
  patterns: PatternsViewModel;
}

export default function CognitivePatterns({
  patterns,
}: CognitivePatternsProps) {
  return (
    <VStack
      className="w-full bg-card border-b border-border/90 px-4 py-3.5"
      space="md"
    >
      <HStack className="items-center justify-between" space="sm">
        <Text variant="heading" size="base">
          Padrões recorrentes
        </Text>
        <Text variant="muted" size="xs" weight="medium">
          {patterns.periodLabel}
        </Text>
      </HStack>

      {patterns.items.length === 0 ? (
        <View className="py-3">
          <Text variant="muted" size="sm">
            {patterns.emptyMessage}
          </Text>
        </View>
      ) : (
        <VStack space="md">
          {patterns.items.map((item) => (
            <Animated.View
              key={item.key}
              layout={ITEM_LAYOUT}
              entering={ITEM_ENTER}
            >
              <VStack space="xs">
                <HStack className="items-center justify-between gap-2">
                  <View className="flex-1 flex-row items-center">
                    <Badge
                      variant={item.kind}
                      size="sm"
                      rounding="lg"
                      className="max-w-full"
                      style={{
                        backgroundColor: item.badgeBg,
                        borderColor: item.badgeBorder,
                      }}
                    >
                      <BadgeIcon
                        as={resolvePatternIcon(item)}
                        color={item.badgeTextColor}
                      />
                      <BadgeText
                        numberOfLines={1}
                        style={{ color: item.badgeTextColor }}
                      >
                        {item.badgeText}
                      </BadgeText>
                    </Badge>
                  </View>

                  <HStack className="items-center shrink-0" space="xs">
                    <Text variant="primary" size="xs" weight="bold">
                      {item.countLabel}
                    </Text>
                    <Text variant="muted" size="xs" weight="medium">
                      {item.percentageLabel}
                    </Text>
                  </HStack>
                </HStack>

                <Progress value={item.progress} className="h-1.5 bg-secondary">
                  <ProgressFilledTrack
                    className="rounded-full"
                    style={{ backgroundColor: item.barColor }}
                  />
                </Progress>
              </VStack>
            </Animated.View>
          ))}
        </VStack>
      )}
    </VStack>
  );
}
