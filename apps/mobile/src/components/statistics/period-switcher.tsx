import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { useNoteStatistics } from "@/queries/notes/hooks";
export default function PeriodSwitcher() {
  const { period, periods, setPeriod } = useNoteStatistics();

  return (
    <View className="flex-row items-center rounded-full border border-border/85 bg-secondary p-0.5 gap-0.5">
      {periods.map((option) => {
        const isActive = option.value === period;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isActive }}
            hitSlop={6}
            onPress={() => setPeriod(option.value)}
            className={`rounded-full px-3 py-1 items-center justify-center active:opacity-80 ${
              isActive ? "bg-primary" : ""
            }`}
          >
            <Text
              size="xs"
              weight={isActive ? "bold" : "medium"}
              className={
                isActive ? "text-primary-foreground" : "text-muted-foreground"
              }
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
