import { Button, ButtonGroup, ButtonText } from "@/components/ui/button";
import { useFeedFilterStore } from "@/stores/feed-filter-store";

export default function WeekDays() {
  const days = useFeedFilterStore((f) => f.days);
  const updateWeekDaysCurrent = useFeedFilterStore((f) => f.updateCurrent);

  return (
    <ButtonGroup className="w-full justify-between" space="xs">
      {days.map((day) => (
        <Button
          key={day.value}
          size="sm"
          variant={day.isSelected ? "default" : "secondary"}
          disabled={day.disabled}
          onPress={() => updateWeekDaysCurrent(day.date)}
          className={`flex-1 px-0 py-1.5 flex-col gap-0.5 ${day.disabled ? "opacity-40" : ""}`}
        >
          <ButtonText numberOfLines={1}>{day.dayName}</ButtonText>
          <ButtonText numberOfLines={1}>{day.dayNumber}</ButtonText>
        </Button>
      ))}
    </ButtonGroup>
  );
}
