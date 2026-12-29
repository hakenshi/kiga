import { VStack } from "@/components/ui/vstack";
import { useState } from "react";
import { Text } from "@/components/ui/text";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";
import { useNote } from "../note-context";
import { Button, ButtonText } from "@/components/ui/button";

const EXPAND_LAYOUT = LinearTransition.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export default function Content() {
  const [expand, setExpand] = useState(false);
  const maxChars = 400;

  const {
    note: { content },
  } = useNote();

  const shouldTruncate = content.length > maxChars;

  const getCleanPreview = (str: string, limit: number) => {
    const sub = str.slice(0, limit);
    const lastSpace = sub.lastIndexOf(" ");
    return lastSpace > 0 ? sub.slice(0, lastSpace) : sub;
  };

  const displayText =
    !expand && shouldTruncate ? getCleanPreview(content, maxChars) : content;

  return (
    <Animated.View layout={EXPAND_LAYOUT}>
      <VStack space="lg">
        <Text className="text-base font-medium">
          {shouldTruncate && !expand ? `${displayText}...` : displayText}
        </Text>
        {shouldTruncate && (
          <Button
            onPress={() => setExpand((e) => !e)}
            size="sm"
            className={"self-start"}
          >
            <ButtonText>{expand ? "Mostrar menos" : "Ver mais"}</ButtonText>
          </Button>
        )}
      </VStack>
    </Animated.View>
  );
}
