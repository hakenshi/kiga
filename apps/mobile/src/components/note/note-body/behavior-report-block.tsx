import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Footprints } from "lucide-react-native";
import { useState } from "react";
import { Text } from "@/components/ui/text";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";

const EXPAND_LAYOUT = LinearTransition.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export function BehaviorReportBlock({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 140;

  return (
    <Animated.View layout={EXPAND_LAYOUT}>
      <VStack className="bg-green-50 border border-green-200 rounded-xl px-3.5 py-2.5 gap-1">
        <HStack className="items-center gap-1.5">
          <Footprints size={13} color="#166534" />
          <Text variant="label" color="green" shade={800}>
            O que eu fiz (Comportamento)
          </Text>
        </HStack>
        <Text
          numberOfLines={expanded ? undefined : 3}
          variant="body"
          color="green"
          className="leading-5"
        >
          {text}
        </Text>
        {isLong && (
          <Pressable
            onPress={() => setExpanded((v) => !v)}
            className="self-start pt-0.5"
          >
            <Text variant="label" color="green" shade={800} className="underline">
              {expanded ? "Mostrar menos" : "Ver mais"}
            </Text>
          </Pressable>
        )}
      </VStack>
    </Animated.View>
  );
}
