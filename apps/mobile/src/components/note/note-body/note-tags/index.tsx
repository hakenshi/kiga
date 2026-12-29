import { VStack } from "@/components/ui/vstack";
import { PropsWithChildren } from "react";
import Animated, {
  Easing,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";

const TAGS_LAYOUT = LinearTransition.duration(200)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export default function NoteTagsShell({ children }: PropsWithChildren) {
  return (
    <VStack className="gap-2 pt-0.5">
      <Animated.View
        layout={TAGS_LAYOUT}
        className="flex-row flex-wrap items-center gap-1.5 pt-0.5"
      >
        {children}
      </Animated.View>
    </VStack>
  );
}
