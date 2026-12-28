import { useThemeColors } from "@/components/theme/theme-provider";
import { GripVertical } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const SPRING = { damping: 22, stiffness: 300 };

interface DraggableListProps<T extends { id: number }> {
  items: T[];
  rowHeight: number;
  gap?: number;
  renderItem: (item: T, index: number, dragHandle: ReactNode) => ReactNode;
  onReorder: (orderedIds: number[]) => void;
  onDragStateChange?: (dragging: boolean) => void;
}

interface DraggableRowProps<T extends { id: number }> {
  item: T;
  index: number;
  total: number;
  rowHeight: number;
  gap: number;
  slotHeight: number;
  activeIndex: SharedValue<number>;
  hoverIndex: SharedValue<number>;
  dragY: SharedValue<number>;
  renderItem: (item: T, index: number, dragHandle: ReactNode) => ReactNode;
  onCommit: (from: number, to: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
}

function DraggableRow<T extends { id: number }>({
  item,
  index,
  total,
  rowHeight,
  gap,
  slotHeight,
  activeIndex,
  hoverIndex,
  dragY,
  renderItem,
  onCommit,
  onDragStateChange,
}: DraggableRowProps<T>) {
  const colors = useThemeColors();

  const panGesture = Gesture.Pan()
    .activeOffsetY([-4, 4])
    .onStart(() => {
      activeIndex.set(index);
      hoverIndex.set(index);
      dragY.set(0);
      if (onDragStateChange) scheduleOnRN(onDragStateChange, true);
    })
    .onUpdate((e) => {
      dragY.set(e.translationY);
      const offset = Math.round(e.translationY / slotHeight);
      const next = Math.min(Math.max(index + offset, 0), total - 1);
      hoverIndex.set(next);
    })
    .onEnd(() => {
      const from = activeIndex.get();
      const to = hoverIndex.get();
      activeIndex.set(-1);
      hoverIndex.set(-1);
      dragY.set(0);
      if (onDragStateChange) scheduleOnRN(onDragStateChange, false);
      if (from >= 0 && to >= 0 && from !== to) {
        scheduleOnRN(onCommit, from, to);
      }
    })
    .onFinalize(() => {
      if (activeIndex.get() === index) {
        activeIndex.set(-1);
        hoverIndex.set(-1);
        dragY.set(0);
        if (onDragStateChange) scheduleOnRN(onDragStateChange, false);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const active = activeIndex.get();
    const hover = hoverIndex.get();

    if (active === index) {
      return {
        zIndex: 20,
        opacity: 0.96,
        transform: [
          { translateY: dragY.get() },
          { scale: withSpring(1.02, SPRING) },
        ],
      };
    }

    let shift = 0;
    if (active >= 0 && hover >= 0) {
      if (active < index && index <= hover) {
        shift = -slotHeight;
      } else if (active > index && index >= hover) {
        shift = slotHeight;
      }
    }

    return {
      zIndex: 1,
      opacity: 1,
      transform: [
        { translateY: withSpring(shift, SPRING) },
        { scale: withSpring(1, SPRING) },
      ],
    };
  });

  const dragHandle = (
    <GestureDetector gesture={panGesture}>
      <View className="px-2 py-2 items-center justify-center">
        <GripVertical size={16} color={colors.mutedForeground} />
      </View>
    </GestureDetector>
  );

  return (
    <Animated.View
      style={[
        {
          height: rowHeight,
          marginBottom: index === total - 1 ? 0 : gap,
        },
        animatedStyle,
      ]}
    >
      {renderItem(item, index, dragHandle)}
    </Animated.View>
  );
}

export function DraggableList<T extends { id: number }>({
  items,
  rowHeight,
  gap = 0,
  renderItem,
  onReorder,
  onDragStateChange,
}: DraggableListProps<T>) {
  const activeIndex = useSharedValue(-1);
  const hoverIndex = useSharedValue(-1);
  const dragY = useSharedValue(0);
  const slotHeight = rowHeight + gap;

  const handleCommit = (from: number, to: number) => {
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorder(next.map((entry) => entry.id));
  };

  return (
    <View>
      {items.map((item, index) => (
        <DraggableRow
          key={item.id}
          item={item}
          index={index}
          total={items.length}
          rowHeight={rowHeight}
          gap={gap}
          slotHeight={slotHeight}
          activeIndex={activeIndex}
          hoverIndex={hoverIndex}
          dragY={dragY}
          renderItem={renderItem}
          onCommit={handleCommit}
          onDragStateChange={onDragStateChange}
        />
      ))}
    </View>
  );
}
