import { Badge, BadgeGroup, BadgeIcon, BadgeText } from "@/components/ui/badge";
import { getBehaviorIcon } from "@/lib/behavior-icons";
import { ChevronDown, ChevronUp, Footprints } from "lucide-react-native";
import { useState } from "react";
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  ReduceMotion,
} from "react-native-reanimated";
import { useNote } from "../../note-context";
import type { Props } from "./default-props";

const TAG_LAYOUT = LinearTransition.duration(200)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const TAG_FADE_IN = FadeIn.duration(180).reduceMotion(ReduceMotion.System);

interface SummaryProps extends Props {
  count: number;
  onExpand: () => void;
}

interface ExpandedProps extends Props {
  behaviors: NoteReply["noteBehaviors"];
  onCollapse: () => void;
}

function Summary({ size, count, onExpand }: SummaryProps) {
  return (
    <Badge variant="behavior" size={size} rounding="full" onPress={onExpand}>
      <BadgeIcon as={Footprints} />
      <BadgeText className="font-heading">
        {`${count} ${count === 1 ? "ação" : "ações"}`}
      </BadgeText>
      <BadgeIcon as={ChevronDown} />
    </Badge>
  );
}

function Expanded({ size, behaviors, onCollapse }: ExpandedProps) {
  return (
    <BadgeGroup wrap className="max-w-full">
      {behaviors.map(({ behavior }) => (
        <Badge key={behavior.id} variant="behavior" size={size}>
          <BadgeIcon as={getBehaviorIcon(behavior.icon)} />
          <BadgeText className="font-medium">{behavior.name}</BadgeText>
        </Badge>
      ))}
      <Badge variant="muted" size={size} rounding="full" onPress={onCollapse}>
        <BadgeIcon as={ChevronUp} />
        <BadgeText>Recolher ações</BadgeText>
      </Badge>
    </BadgeGroup>
  );
}

export default function BehaviorTags({ size = "sm" }: Props) {
  const [expandedTags, setExpandedTags] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const {
    note: { noteBehaviors: behaviors },
  } = useNote();

  if (behaviors.length === 0) return null;
  if (!expandedTags) {
    return (
      <Animated.View
        key="summary"
        layout={TAG_LAYOUT}
        entering={hasInteracted ? TAG_FADE_IN : undefined}
      >
        <Summary
          size={size}
          count={behaviors.length}
          onExpand={() => {
            setHasInteracted(true);
            setExpandedTags(true);
          }}
        />
      </Animated.View>
    );
  }
  return (
    <Animated.View
      key="expanded"
      layout={TAG_LAYOUT}
      entering={TAG_FADE_IN}
      className="max-w-full"
    >
      <Expanded
        size={size}
        behaviors={behaviors}
        onCollapse={() => {
          setHasInteracted(true);
          setExpandedTags(false);
        }}
      />
    </Animated.View>
  );
}
