import { Activity, Brain, Drama, Footprints } from "lucide-react-native";
import { View } from "react-native";
import {
  useResolvedThemeVariant,
  useThemeColors,
} from "@/components/theme/theme-provider";
import { Badge, BadgeIcon, BadgeText } from "@/components/ui/badge";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { HEATMAP_LEGEND_LEVELS, HEATMAP_MOOD_COLORS } from "@/lib/mood-utils";
import type { FaqVisualKind } from "@/stores/faq-store";

const RPD_ITEMS = [
  {
    variant: "thought",
    label: "Pensamento",
    Icon: Brain,
    description:
      "A frase ou interpretação automática que passou pela sua mente naquele momento.",
  },
  {
    variant: "emotion",
    label: "Emoção",
    Icon: Drama,
    description:
      "O que você sentiu emocionalmente, como ansiedade, alívio, raiva ou calma.",
  },
  {
    variant: "reaction",
    label: "Reação física",
    Icon: Activity,
    description:
      "Sinais no corpo, como aperto no peito, tensão nos ombros ou cansaço.",
  },
  {
    variant: "behavior",
    label: "Ação",
    Icon: Footprints,
    description:
      "O que você fez diante da situação — caminhar, conversar, pausar ou evitar.",
  },
] as const;

interface FaqVisualLegendProps {
  kind: FaqVisualKind;
}

export default function FaqVisualLegend({ kind }: FaqVisualLegendProps) {
  const variant = useResolvedThemeVariant();
  const colors = useThemeColors();

  if (kind === "rpd-tags") {
    return (
      <VStack
        className="rounded-xl border border-border/85 bg-background p-3"
        space="sm"
      >
        {RPD_ITEMS.map((item) => (
          <VStack key={item.variant} space="xs">
            <View className="self-start">
              <Badge variant={item.variant} size="sm" rounding="lg">
                <BadgeIcon as={item.Icon} />
                <BadgeText>{item.label}</BadgeText>
              </Badge>
            </View>
            <Text variant="secondary" size="xs" className="leading-5">
              {item.description}
            </Text>
          </VStack>
        ))}
      </VStack>
    );
  }

  const moodColors = HEATMAP_MOOD_COLORS[variant];

  return (
    <VStack
      className="rounded-xl border border-border/85 bg-background p-3"
      space="sm"
    >
      <HStack className="flex-wrap gap-x-3 gap-y-2 items-center">
        {HEATMAP_LEGEND_LEVELS.map((entry) => {
          const fill =
            entry.level === 0 ? colors.secondary : moodColors[entry.level];
          return (
            <HStack key={entry.level} className="items-center" space="xs">
              <View
                className="w-3.5 h-3.5 rounded-[4px]"
                style={{
                  backgroundColor: fill,
                  borderWidth: entry.level === 0 ? 1 : 0,
                  borderColor: colors.border,
                }}
              />
              <Text variant="primary" size="xs" weight="medium">
                {entry.label}
              </Text>
            </HStack>
          );
        })}
      </HStack>
    </VStack>
  );
}
