import { Badge, BadgeGroup, BadgeIcon, BadgeText } from "@/components/ui/badge";
import { Activity, ChevronDown, ChevronUp } from "lucide-react-native";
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
  reactions: NoteReply["noteReactions"];
  onCollapse: () => void;
}

function Summary({ size, count, onExpand }: SummaryProps) {
  return (
    <Badge variant="reaction" size={size} rounding="full" onPress={onExpand}>
      <BadgeIcon as={Activity} />
      <BadgeText className="font-heading">
        {`${count} ${count === 1 ? "reação" : "reações"}`}
      </BadgeText>
      <BadgeIcon as={ChevronDown} />
    </Badge>
  );
}

function Expanded({ size, reactions, onCollapse }: ExpandedProps) {
  return (
    <BadgeGroup wrap className="max-w-full">
      {reactions.map(({ reaction }) => (
        <Badge key={reaction.id} variant="reaction" size={size}>
          <BadgeIcon as={Activity} />
          <BadgeText className="font-medium">{reaction.name}</BadgeText>
        </Badge>
      ))}
      <Badge variant="muted" size={size} rounding="full" onPress={onCollapse}>
        <BadgeIcon as={ChevronUp} />
        <BadgeText>Recolher reações</BadgeText>
      </Badge>
    </BadgeGroup>
  );
}

export default function ReactionTags({ size = "sm" }: Props) {
  const [expandedTags, setExpandedTags] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const {
    note: { noteReactions: reactions },
  } = useNote();

  if (reactions.length === 0) return null;
  if (!expandedTags) {
    return (
      <Animated.View
        key="summary"
        layout={TAG_LAYOUT}
        entering={hasInteracted ? TAG_FADE_IN : undefined}
      >
        <Summary
          size={size}
          count={reactions.length}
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
        reactions={reactions}
        onCollapse={() => {
          setHasInteracted(true);
          setExpandedTags(false);
        }}
      />
    </Animated.View>
  );
}
